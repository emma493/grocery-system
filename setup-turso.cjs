const { createClient } = require('@libsql/client/node');

// Configuration
const TURSO_AUTH_TOKEN = 'eyJhbGciOiJFZERTQSIsInR5cCI6IkpXVCJ9.eyJhIjoicnciLCJpYXQiOjE3OTU3MDIzMTcsImlkIjoiMDFhMjE4MmQtZGQwMS03YzFjLWIwM2MtNjAxYjY1ZGVlOGM0Iiwia2lkIjoiSndLc2Vlb0xXTFlIaVFjeWMxRUwtWEJBNEVUdi1LQVZOU3R4b3p3TjNRYyIsInJpZCI6IjNhNjE4ZGEyLTk1YjQtNDQxNS1hOWJlLWQxMjBmYjNlODhkYiJ9.b3_VTV7IYq09TlOwekK1i8kGV9-vzZconu0kukFk8cA3-UvyIy4Lq-4UPEaL4vLGsAo3D6J_RsibVVvi8HqCBg';
const TURSO_URL = 'libsql://grocery-system-emma493.aws-eu-central-1.turso.io';

// Create Turso client
const turso = createClient({
  authToken: TURSO_AUTH_TOKEN,
  url: TURSO_URL,
});

async function main() {
  console.log('Connecting to Turso database...');
  
  // 1. Create schema tables
  console.log('Creating database tables...');
  
  await turso.execute(`
    CREATE TABLE IF NOT EXISTS users (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      email TEXT UNIQUE NOT NULL,
      password_hash TEXT NOT NULL,
      salt TEXT NOT NULL,
      role TEXT NOT NULL DEFAULT 'Worker',
      full_name TEXT NOT NULL,
      is_active INTEGER NOT NULL DEFAULT 1,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      last_login DATETIME
    )
  `);
  
  await turso.execute(`
    CREATE TABLE IF NOT EXISTS products (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL,
      brand TEXT NOT NULL,
      model TEXT,
      specs TEXT,
      color TEXT,
      price REAL NOT NULL DEFAULT 0,
      original_price REAL NOT NULL DEFAULT 0,
      category TEXT DEFAULT 'Mobile',
      stock_qty INTEGER NOT NULL DEFAULT 0,
      image_url TEXT,
      is_popular INTEGER NOT NULL DEFAULT 0,
      ram_gb INTEGER DEFAULT 0,
      storage_gb INTEGER DEFAULT 0,
      rating REAL DEFAULT 0,
      review_count INTEGER DEFAULT 0,
      image_flag INTEGER NOT NULL DEFAULT 0,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP
    )
  `);
  
  await turso.execute(`
    CREATE TABLE IF NOT EXISTS cart (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      session_id TEXT NOT NULL,
      product_id INTEGER NOT NULL,
      quantity INTEGER NOT NULL DEFAULT 1,
      selected_specs TEXT,
      selected_color TEXT,
      discount_pct INTEGER NOT NULL DEFAULT 0,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP
    )
  `);
  
  await turso.execute(`
    CREATE TABLE IF NOT EXISTS orders (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      order_number TEXT UNIQUE NOT NULL,
      worker_id INTEGER NOT NULL,
      worker_name TEXT NOT NULL,
      items TEXT NOT NULL,
      subtotal REAL NOT NULL DEFAULT 0,
      discount REAL NOT NULL DEFAULT 0,
      total_amount REAL NOT NULL DEFAULT 0,
      payment_method TEXT DEFAULT 'Cash',
      status TEXT DEFAULT 'Completed',
      timestamp DATETIME DEFAULT CURRENT_TIMESTAMP
    )
  `);
  
  await turso.execute(`
    CREATE TABLE IF NOT EXISTS worker_logs (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      worker_id INTEGER NOT NULL,
      worker_name TEXT NOT NULL,
      action_type TEXT NOT NULL,
      description TEXT,
      amount REAL DEFAULT 0,
      timestamp DATETIME DEFAULT CURRENT_TIMESTAMP
    )
  `);
  
  await turso.execute(`
    CREATE TABLE IF NOT EXISTS customers (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL,
      phone TEXT,
      email TEXT,
      total_spend REAL NOT NULL DEFAULT 0,
      order_count INTEGER NOT NULL DEFAULT 0,
      last_purchase DATETIME,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP
    )
  `);
  
  await turso.execute(`
    CREATE TABLE IF NOT EXISTS settings (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      setting_key TEXT UNIQUE NOT NULL,
      setting_value TEXT NOT NULL
    )
  `);
  
  console.log('All tables created successfully!');
  
  // 2. Seed default Manager account
  console.log('Seeding default Manager account...');
  
  const salt = Math.random().toString(36).substring(2, 10);
  const encoder = new TextEncoder();
  const data = encoder.encode(salt + ':' + 'Emma7233');
  const hashBuffer = await crypto.subtle.digest('SHA-256', data);
  const hashArray = Array.from(new Uint8Array(hashBuffer));
  const passwordHash = hashArray.map((b) => b.toString(16).padStart(2, '0')).join('');
  
  await turso.execute(`
    INSERT OR IGNORE INTO users (email, password_hash, salt, role, full_name, is_active, created_at)
    VALUES ('peprahe893@gmail.com', ?, ?, 'Manager', 'Store Manager', 1, CURRENT_TIMESTAMP)
  `, [passwordHash, salt]);
  
  console.log('Manager account seeded!');
  
  // 3. Seed sample products - use raw SQL with embedded values
  console.log('Seeding sample products...');
  
  const sampleProducts = [
    ['iPhone 17 Pro','Apple','17 Pro','8/256','Silver',20100,21000,'Mobile',24,0,8,256,4.8,412,0],
    ['iPhone 17','Apple','17','8/256','Black',11700,12300,'Mobile',29,0,8,256,4.7,356,0],
    ['iPhone Air','Apple','Air','8/256','Blue',13350,13950,'Mobile',16,1,8,256,4.6,198,0],
    ['Apple iPhone 13 128GB','Apple','13','4/128','Black',4999,5999,'Mobile',14,1,4,128,4.5,1204,0],
    ['Samsung Galaxy S25 Ultra','Samsung','S25 Ultra','12/512','Black',18750,20250,'Mobile',18,1,12,512,4.8,689,0],
    ['Samsung Galaxy A15 128GB','Samsung','A15','4/128','Blue',1499,1799,'Mobile',38,1,4,128,4.5,2210,0],
    ['Tecno Spark 20 Pro 256GB','Tecno','Spark 20 Pro','8/256','Sunset Blush',1649,1999,'Mobile',44,1,8,256,4.5,1750,0],
    ['Tecno Pop 8 64GB','Tecno','Pop 8','3/64','Endless Black',850,999,'Mobile',55,1,3,64,4.2,2340,0],
    ['Infinix Hot 40i 128GB','Infinix','Hot 40i','4/128','Starlit Black',1199,1449,'Mobile',46,1,4,128,4.4,2140,0],
    ['Xiaomi Redmi 13C 128GB','Xiaomi','Redmi 13C','6/128','Black',1099,1299,'Mobile',37,1,6,128,4.4,1560,0],
    ['Nokia 105 Dual SIM','Nokia','105','0/0','Black',177,220,'Mobile',60,0,0,0,4.0,1320,0],
    ['Oppo A18 128GB','Oppo','A18','4/128','Black',1299,1499,'Mobile',24,0,4,128,4.3,540,0],
  ];
  
  for (const p of sampleProducts) {
    const [name, brand, model, specs, color, price, original_price, category, stock_qty, is_popular, ram_gb, storage_gb, rating, review_count, image_flag] = p;
    await turso.execute(`
      INSERT INTO products (name, brand, model, specs, color, price, original_price, category, stock_qty, is_popular, ram_gb, storage_gb, rating, review_count, image_flag, created_at)
      VALUES ('${name}', '${brand}', '${model}', '${specs}', '${color}', ${price}, ${original_price}, '${category}', ${stock_qty}, ${is_popular}, ${ram_gb}, ${storage_gb}, ${rating}, ${review_count}, ${image_flag}, CURRENT_TIMESTAMP)
    `);
  }
  
  console.log(`Seeded ${sampleProducts.length} sample products`);
  
  // 3. Seed default settings
  console.log('Seeding default settings...');
  
  await turso.execute(`
    INSERT OR IGNORE INTO settings (setting_key, setting_value)
    VALUES ('promo_pct', '12')
  `);
  
  await turso.execute(`
    INSERT OR IGNORE INTO settings (setting_key, setting_value)
    VALUES ('default_tax_pct', '0')
  `);
  
  console.log('Database setup complete!');
  
  console.log(`
==================================================
  Turso Database Setup Complete
==================================================
  
  URL: libsql://grocery-system-emma493.aws-eu-central-1.turso.io
  
  Tables created:
  - users (with Manager account: peprahe893@gmail.com / Emma7233)
  - products (12 sample products seeded)
  - cart
  - orders
  - worker_logs
  - customers
  - settings (promo_pct=12, default_tax_pct=0)
  
  Next steps:
  1. Create Cloudflare Workers API
  2. Refactor frontend to use Workers API
  3. Connect Cloudflare Pages
==================================================
  `);
}

main().catch(err => {
  console.error('Error setting up Turso database:', err);
  process.exit(1);
});