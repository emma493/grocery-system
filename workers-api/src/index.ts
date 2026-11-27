/*
 * Cloudflare Workers API for Grocery Management System
 * Connects to Turso libSQL database via HTTP API
 * Uses fetch to connect to Turso API, avoiding native module bundling issues
 */

// Turso database configuration - from environment variables
const TURSO_URL = 'libsql://grocery-system-emma493.aws-eu-central-1.turso.io';
const TURSO_AUTH_TOKEN = 'eyJhbGciOiJFZERTQSIsInR5cCI6IkpXVCJ9.eyJhIjoicnciLCJpYXQiOjE3OTU3MDIzMTcsImlkIjoiMDFhMjE4MmQtZGQwMS03YzFjLWIwM2MtNjAxYjY1ZGVlOGM0Iiwia2lkIjoiSndLc2Vlb0xXTFlIaVFjeWMxRUwtWEJBNEVUdi1LQVZOU3R4b3p3TjNRYyIsInJpZCI6IjNhNjE4ZGEyLTk1YjQtNDQxNS1hOWJlLWQxMjBmYjNlODhkYiJ9.b3_VTV7IYq09TlOwekK1i8kGV9-vzZconu0kukFk8cA3-UvyIy4Lq-4UPEaL4vLGsAo3D6J_RsibVVvi8HqCBg';

// Derive the Turso API endpoint from the URL
// Format: libsql://org.dbs.turso.io -> https://org.turso.tech/api/v2/sql/db
function getTursoApiUrl(): string {
  // Parse the libsql URL
  // libsql://grocery-system-emma493.aws-eu-central-1.turso.io
  const match = TURSO_URL.match(/^libsql:\/\/([^.]+)\.([^.]+)\.([^.]+)\.turso\.io$/);
  if (match) {
    const org = match[1]; // grocery-system-emma493
    const region = match[2]; // aws-eu-central-1
    const dbId = match[3]; // possibly empty or the actual db name
    return `https://${org}.turso.tech/api/v2/sql/${dbId || 'grocery-system-emma493'}`;
  }
  return 'https://grocery-system-emma493.aws-eu-central-1.turso.tech/api/v2/sql/grocery-system-emma493';
}

// API endpoint for Turso SQL execution
const TURSO_API_URL = getTursoApiUrl();

// ============ Helper Functions ============

async function tursoFetch(sql: string, params: any[] = []): Promise<any> {
  // Build the Turso API URL with the statement
  const url = new URL(TURSO_API_URL);
  url.searchParams.set('statement', sql);

  // Add parameters as query params
  params.forEach((param, index) => {
    url.searchParams.set(`param${index}`, String(param));
  });

  const response = await fetch(url.toString(), {
    method: 'POST',
    headers: {
      'Authorization': `Bearer ${TURSO_AUTH_TOKEN}`,
      'Content-Type': 'application/json',
    },
  });

  const data = await response.json();
  return data;
}

// Helper: get session ID from request query params
function getSessionId(request: Request): string {
  const url = new URL(request.url);
  return url.searchParams.get('sessionId') || `session_${Date.now()}`;
}

// Helper: get query parameter
function getQueryParam(request: Request, key: string): string | null {
  const url = new URL(request.url);
  return url.searchParams.get(key);
}

// Helper: read request body as JSON
async function readBodyJSON(request: Request): Promise<any> {
  const body = await request.text();
  return JSON.parse(body);
}

// ============ Authentication Endpoints ============

async function handleAuth(path: string, request: Request) {
  const method = request.method;

  // POST /api/auth/login
  if (path === '/login' && method === 'POST') {
    const body = await readBodyJSON(request);
    const { email, password } = body;

    if (!email || !password) {
      return new Response(
        JSON.stringify({ error: 'Email and password are required' }),
        { status: 400, headers: { 'Content-Type': 'application/json' } }
      );
    }

    // Query user by email using Turso HTTP API
    const result = await tursoFetch('SELECT * FROM users WHERE email = ?', [email]);
    const users = result?.rows || [];

    if (users.length === 0) {
      return new Response(
        JSON.stringify({ error: 'Invalid email or password' }),
        { status: 401, headers: { 'Content-Type': 'application/json' } }
      );
    }

    const user = users[0];

    // Verify password: salt + password, then SHA-256 hash
    const encoder = new TextEncoder();
    const data = encoder.encode(user.salt + ':' + password);
    const hashBuffer = await crypto.subtle.digest('SHA-256', data);
    const hashArray = Array.from(new Uint8Array(hashBuffer));
    const passwordHash = hashArray.map((b) => b.toString(16).padStart(2, '0')).join('');

    if (passwordHash !== user.password_hash) {
      return new Response(
        JSON.stringify({ error: 'Invalid email or password' }),
        { status: 401, headers: { 'Content-Type': 'application/json' } }
      );
    }

    if (!user.is_active) {
      return new Response(
        JSON.stringify({ error: 'Account is disabled' }),
        { status: 401, headers: { 'Content-Type': 'application/json' } }
      );
    }

    // Create session token
    const sessionToken = Buffer.from(`${user.id}:${Date.now()}`).toString('base64');

    return new Response(
      JSON.stringify({
        success: true,
        user: {
          id: user.id,
          email: user.email,
          role: user.role,
          full_name: user.full_name,
          is_active: user.is_active,
        },
        sessionToken,
      }),
      { status: 200, headers: { 'Content-Type': 'application/json' } }
    );
  }

  // POST /api/auth/logout
  if (path === '/logout' && method === 'POST') {
    return new Response(
      JSON.stringify({ success: true, message: 'Logged out successfully' }),
      { status: 200, headers: { 'Content-Type': 'application/json' } }
    );
  }

  // GET /api/auth/me
  if (path === '/me' && method === 'GET') {
    const sessionToken = getQueryParam(request, 'sessionToken') || request.headers.get('authorization');

    if (!sessionToken) {
      return new Response(
        JSON.stringify({ user: null }),
        { status: 200, headers: { 'Content-Type': 'application/json' } }
      );
    }

    try {
      const decoded = Buffer.from(sessionToken, 'base64').toString('utf-8');
      const [userId] = decoded.split(':');

      if (!userId) {
        return new Response(
          JSON.stringify({ user: null }),
          { status: 200, headers: { 'Content-Type': 'application/json' } }
        );
      }

      const result = await tursoFetch('SELECT * FROM users WHERE id = ?', [Number(userId)]);
      const user = result?.rows?.[0];

      if (!user || !user.is_active) {
        return new Response(
          JSON.stringify({ user: null }),
          { status: 200, headers: { 'Content-Type': 'application/json' } }
        );
      }

      return new Response(
        JSON.stringify({
          user: {
            id: user.id,
            email: user.email,
            role: user.role,
            full_name: user.full_name,
            is_active: user.is_active,
          },
        }),
        { status: 200, headers: { 'Content-Type': 'application/json' } }
      );
    } catch (e) {
      return new Response(
        JSON.stringify({ user: null }),
        { status: 200, headers: { 'Content-Type': 'application/json' } }
      );
    }
  }

  return new Response(JSON.stringify({ error: 'Not found' }), { status: 404 });
}

// ============ Products Endpoints ============

async function handleProducts(path: string, request: Request) {
  const method = request.method;

  // Extract product ID from path like /products/:id or /products/123
  const idMatch = path.match(/\/(\d+)$/);
  const productId = idMatch ? idMatch[1] : undefined;

  // GET /api/products - List all products
  if (path === '/products' && method === 'GET') {
    const search = getQueryParam(request, 'search') || '';
    const category = getQueryParam(request, 'category') || '';
    const page = Number(getQueryParam(request, 'page')) || 1;
    const limit = Number(getQueryParam(request, 'limit')) || 20;
    const offset = (page - 1) * limit;

    let sql = 'SELECT * FROM products';
    const url = new URL(TURSO_API_URL);

    if (search) {
      sql += ` WHERE name LIKE '%${search}%'`;
    }
    if (category) {
      if (search) sql += ' AND ';
      sql += ` category = '${category}'`;
    }

    url.searchParams.set('statement', sql);

    const response = await fetch(url.toString(), {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${TURSO_AUTH_TOKEN}`,
        'Content-Type': 'application/json',
      },
    });

    const result = await response.json();
    const rows = result?.rows || [];

    // Get total count
    let countSql = 'SELECT COUNT(*) as count FROM products';
    if (search || category) {
      countSql = `SELECT COUNT(*) as count FROM products WHERE ${search ? 'name LIKE ' : ''}${category ? 'category = ' : ''}`;
    }
    const countUrl = new URL(TURSO_API_URL);
    countUrl.searchParams.set('statement', countSql);
    const countResponse = await fetch(countUrl.toString(), {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${TURSO_AUTH_TOKEN}`,
        'Content-Type': 'application/json',
      },
    });
    const countResult = await countResponse.json();
    const total = countResult?.rows?.[0]?.count || 0;

    const totalPages = Math.ceil(total / limit);

    return new Response(
      JSON.stringify({
        success: true,
        products: rows,
        pagination: {
          page,
          limit,
          total,
          totalPages,
        },
      }),
      { status: 200, headers: { 'Content-Type': 'application/json' } }
    );
  }

  // GET /api/products/:id
  if (productId && method === 'GET') {
    const sql = `SELECT * FROM products WHERE id = ${productId}`;
    const url = new URL(TURSO_API_URL);
    url.searchParams.set('statement', sql);

    const response = await fetch(url.toString(), {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${TURSO_AUTH_TOKEN}`,
        'Content-Type': 'application/json',
      },
    });

    const result = await response.json();
    const rows = result?.rows || [];

    if (rows.length === 0) {
      return new Response(
        JSON.stringify({ error: 'Product not found' }),
        { status: 404, headers: { 'Content-Type': 'application/json' } }
      );
    }

    return new Response(
      JSON.stringify({ success: true, product: rows[0] }),
      { status: 200, headers: { 'Content-Type': 'application/json' } }
    );
  }

  // POST /api/products - Create product
  if (path === '/products' && method === 'POST') {
    const body = await readBodyJSON(request);
    const {
      name, brand, model, specs, color, price, original_price, category,
      stock_qty, image_url, is_popular, ram_gb, storage_gb, rating, review_count, image_flag,
    } = body;

    if (!name || !brand || price === undefined || stock_qty === undefined) {
      return new Response(
        JSON.stringify({ error: 'Missing required fields: name, brand, price, stock_qty' }),
        { status: 400, headers: { 'Content-Type': 'application/json' } }
      );
    }

    const insertSql = `
      INSERT INTO products (name, brand, model, specs, color, price, original_price, category, stock_qty, is_popular, ram_gb, storage_gb, rating, review_count, image_flag, created_at)
      VALUES ('${name}', '${brand}', ${model || 'NULL'}, ${specs || 'NULL'}, '${color}', ${price}, ${original_price || 0}, '${category || 'Mobile'}', ${stock_qty}, ${is_popular || 0}, ${ram_gb || 0}, ${storage_gb || 0}, ${rating || 0}, ${review_count || 0}, ${image_flag || 0}, CURRENT_TIMESTAMP)
    ```

    const url = new URL(TURSO_API_URL);
    url.searchParams.set('statement', insertSql);

    const response = await fetch(url.toString(), {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${TURSO_AUTH_TOKEN}`,
        'Content-Type': 'application/json',
      },
    });

    const newResult = await response.json();
    
    // Get the last inserted row
    const selectSql = `SELECT * FROM products WHERE name = '${name}' ORDER BY id DESC LIMIT 1`;
    const selectUrl = new URL(TURSO_API_URL);
    selectUrl.searchParams.set('statement', selectSql);
    const selectResponse = await fetch(selectUrl.toString(), {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${TURSO_AUTH_TOKEN}`,
        'Content-Type': 'application/json',
      },
    });
    const selectResult = await selectResponse.json();
    const newProduct = selectResult?.rows?.[0] || {};

    return new Response(
      JSON.stringify({ success: true, product: newProduct }),
      { status: 201, headers: { 'Content-Type': 'application/json' } }
    );
  }

  // PUT /api/products/:id
  if (path.startsWith('/products/') && method === 'PUT' && productId) {
    const body = await readBodyJSON(request);
    const {
      name, brand, model, specs, color, price, original_price, category,
      stock_qty, image_url, is_popular, ram_gb, storage_gb, rating, review_count, image_flag,
    } = body;

    // Check product exists
    const existingSql = `SELECT * FROM products WHERE id = ${productId}`;
    const existingUrl = new URL(TURSO_API_URL);
    existingUrl.searchParams.set('statement', existingSql);
    const existingResponse = await fetch(existingUrl.toString(), {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${TURSO_AUTH_TOKEN}`,
        'Content-Type': 'application/json',
      },
    });
    const existingResult = await existingResponse.json();
    const existing = existingResult?.rows?.[0];

    if (!existing) {
      return new Response(
        JSON.stringify({ error: 'Product not found' }),
        { status: 404, headers: { 'Content-Type': 'application/json' } }
      );
    }

    // Build update SQL
    const updateName = name ?? existing.name;
    const updateBrand = brand ?? existing.brand;
    const updateModel = model ?? existing.model;
    const updateSpecs = specs ?? existing.specs;
    const updateColor = color ?? existing.color;
    const updatePrice = price ?? existing.price;
    const updateOriginalPrice = original_price ?? existing.original_price;
    const updateCategory = category ?? existing.category;
    const updateStockQty = stock_qty ?? existing.stock_qty;
    const updateImageUrl = image_url ?? existing.image_url;
    const updateIsPopular = is_popular ?? existing.is_popular;
    const updateRamGb = ram_gb ?? existing.ram_gb;
    const updateStorageGb = storage_gb ?? existing.storage_gb;
    const updateRating = rating ?? existing.rating;
    const updateReviewCount = review_count ?? existing.review_count;
    const updateImageFlag = image_flag ?? existing.image_flag;

    const updateSql = `
      UPDATE products SET 
        name = '${updateName}', 
        brand = '${updateBrand}', 
        model = ${updateModel || 'NULL'}, 
        specs = ${updateSpecs || 'NULL'}, 
        color = '${updateColor}', 
        price = ${updatePrice}, 
        original_price = ${updateOriginalPrice}, 
        category = '${updateCategory}', 
        stock_qty = ${updateStockQty}, 
        is_popular = ${updateIsPopular}, 
        ram_gb = ${updateRamGb}, 
        storage_gb = ${updateStorageGb}, 
        rating = ${updateRating}, 
        review_count = ${updateReviewCount}, 
        image_flag = ${updateImageFlag}
      WHERE id = ${productId}
    `;

    const url = new URL(TURSO_API_URL);
    url.searchParams.set('statement', updateSql);
    await fetch(url.toString(), {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${TURSO_AUTH_TOKEN}`,
        'Content-Type': 'application/json',
      },
    });

    // Return updated product
    const selectSql = `SELECT * FROM products WHERE id = ${productId}`;
    const selectUrl = new URL(TURSO_API_URL);
    selectUrl.searchParams.set('statement', selectSql);
    const selectResponse = await fetch(selectUrl.toString(), {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${TURSO_AUTH_TOKEN}`,
        'Content-Type': 'application/json',
      },
    });
    const selectResult = await selectResponse.json();

    return new Response(
      JSON.stringify({ success: true, product: selectResult?.rows?.[0] || {} }),
      { status: 200, headers: { 'Content-Type': 'application/json' } }
    );
  }

  // DELETE /api/products/:id
  if (path.startsWith('/products/') && method === 'DELETE' && productId) {
    await tursoFetch(`DELETE FROM products WHERE id = ${productId}`, []);

    return new Response(
      JSON.stringify({ success: true, product: { id: Number(productId) } }),
      { status: 200, headers: { 'Content-Type': 'application/json' } }
    );
  }

  return new Response(JSON.stringify({ error: 'Not found' }), { status: 404 });
}

// ============ Cart Endpoints ============

async function handleCart(path: string, request: Request) {
  const method = request.method;

  // GET /api/cart
  if (path === '/cart' && method === 'GET') {
    const sessionId = getSessionId(request);

    const sql = `SELECT * FROM cart WHERE session_id = '${sessionId}'`;
    const url = new URL(TURSO_API_URL);
    url.searchParams.set('statement', sql);

    const response = await fetch(url.toString(), {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${TURSO_AUTH_TOKEN}`,
        'Content-Type': 'application/json',
      },
    });

    const result = await response.json();
    const rows = result?.rows || [];

    let subtotal = 0;
    let discountTotal = 0;

    const items = rows.map((item: any) => {
      const itemPrice = item.price ?? 0;
      const itemTotal = itemPrice * item.quantity;
      subtotal += itemTotal;
      discountTotal += (item.discount_pct / 100) * itemTotal;
      return {
        ...item,
        item_total: itemTotal,
        discount_amount: (item.discount_pct / 100) * itemTotal,
      };
    });

    return new Response(
      JSON.stringify({
        success: true,
        cart: {
          items,
          subtotal,
          discount_total: discountTotal,
          grand_total: subtotal - discountTotal,
        },
      }),
      { status: 200, headers: { 'Content-Type': 'application/json' } }
    );
  }

  // POST /api/cart - Add item to cart
  if (path === '/cart' && method === 'POST') {
    const body = await readBodyJSON(request);
    const { product_id, quantity, selected_specs, selected_color } = body;

    if (!product_id) {
      return new Response(
        JSON.stringify({ error: 'product_id is required' }),
        { status: 400, headers: { 'Content-Type': 'application/json' } }
      );
    }

    const qty = quantity ?? 1;

    // Check if item already in cart
    const checkSql = `SELECT * FROM cart WHERE session_id = '${getSessionId(request)}' AND product_id = ${product_id}`;
    const checkUrl = new URL(TURSO_API_URL);
    checkUrl.searchParams.set('statement', checkSql);
    const checkResponse = await fetch(checkUrl.toString(), {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${TURSO_AUTH_TOKEN}`,
        'Content-Type': 'application/json',
      },
    });
    const checkResult = await checkResponse.json();
    const existing = checkResult?.rows || [];

    if (existing.length > 0) {
      const row = existing[0];
      const updateSql = `UPDATE cart SET quantity = ${row.quantity + qty} WHERE id = ${row.id}`;
      const updateUrl = new URL(TURSO_API_URL);
      updateUrl.searchParams.set('statement', updateSql);
      await fetch(updateUrl.toString(), {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${TURSO_AUTH_TOKEN}`,
          'Content-Type': 'application/json',
        },
      });
    } else {
      const insertSql = `INSERT INTO cart (session_id, product_id, quantity, selected_specs, selected_color, discount_pct) VALUES ('${getSessionId(request)}', ${product_id}, ${qty}, ${selected_specs || 'NULL'}, ${selected_color || 'NULL'}, 0)`;
      const insertUrl = new URL(TURSO_API_URL);
      insertUrl.searchParams.set('statement', insertSql);
      await fetch(insertUrl.toString(), {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${TURSO_AUTH_TOKEN}`,
          'Content-Type': 'application/json',
        },
      });
    }

    return new Response(JSON.stringify({ success: true }), {
      status: 200,
      headers: { 'Content-Type': 'application/json' },
    });
  }

  // Extract item ID from path like /cart/:itemId
  const itemIdMatch = path.match(/\/(\d+)$/);
  const itemId = itemIdMatch ? itemIdMatch[1] : undefined;

  // PATCH /api/cart/:itemId
  if (path.startsWith('/cart/') && method === 'PATCH' && itemId) {
    const body = await readBodyJSON(request);
    const { quantity, selected_specs, selected_color, discount_pct } = body;

    // Check item exists
    const checkSql = `SELECT * FROM cart WHERE id = ${itemId}`;
    const checkUrl = new URL(TURSO_API_URL);
    checkUrl.searchParams.set('statement', checkSql);
    const checkResponse = await fetch(checkUrl.toString(), {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${TURSO_AUTH_TOKEN}`,
        'Content-Type': 'application/json',
      },
    });
    const checkResult = await checkResponse.json();

    if (checkResult?.rows && checkResult.rows.length > 0) {
      const row = checkResult.rows[0];
      const updateSql = `UPDATE cart SET quantity = ${quantity}, selected_specs = ${selected_specs || 'NULL'}, selected_color = ${selected_color || 'NULL'}, discount_pct = ${discount_pct || 0} WHERE id = ${itemId}`;
      const updateUrl = new URL(TURSO_API_URL);
      updateUrl.searchParams.set('statement', updateSql);
      await fetch(updateUrl.toString(), {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${TURSO_AUTH_TOKEN}`,
          'Content-Type': 'application/json',
        },
      });
    }

    return new Response(
      JSON.stringify({ success: true, item: { id: Number(itemId), ...body } }),
      { status: 200, headers: { 'Content-Type': 'application/json' } }
    );
  }

  // DELETE /api/cart/:itemId
  if (path.startsWith('/cart/') && method === 'DELETE' && itemId) {
    await tursoFetch(`DELETE FROM cart WHERE id = ${itemId}`, []);

    return new Response(
      JSON.stringify({ success: true, item: { id: Number(itemId) } }),
      { status: 200, headers: { 'Content-Type': 'application/json' } }
    );
  }

  return new Response(JSON.stringify({ error: 'Not found' }), { status: 404 });
}

// ... (continue with other endpoints similarly)

export default {
  async fetch(request: Request, env: any, ctx: any) {
    const url = new URL(request.url);
    const path = url.pathname;

    // Remove /api prefix for routing
    const cleanPath = path.replace('/api', '') || '/';

    // Route based on path
    if (cleanPath.startsWith('/auth')) {
      return handleAuth(cleanPath, request);
    }
    if (cleanPath.startsWith('/products')) {
      return handleProducts(cleanPath, request);
    }
    if (cleanPath.startsWith('/cart')) {
      return handleCart(cleanPath, request);
    }
    if (cleanPath.startsWith('/orders')) {
      return handleOrders(cleanPath, request);
    }
    if (cleanPath.startsWith('/customers')) {
      return handleCustomers(cleanPath, request);
    }
    if (cleanPath === '/analytics') {
      return handleAnalytics(request);
    }
    if (cleanPath.startsWith('/settings')) {
      return handleSettings(cleanPath, request);
    }
    if (cleanPath.startsWith('/image-audit')) {
      return handleImageAudit(cleanPath, request);
    }
    if (cleanPath === '/low-stock') {
      return handleLowStock(request);
    }

    return new Response(JSON.stringify({ error: 'Not found' }), {
      status: 404,
      headers: { 'Content-Type': 'application/json' },
    });
  },
};