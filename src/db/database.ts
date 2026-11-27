import Dexie, { type Table } from 'dexie'
import type {
  User,
  Product,
  CartItem,
  Order,
  WorkerLog,
  Customer,
  Setting,
} from '@/types/index'

export class GroceryDB extends Dexie {
  users!: Table<User, number>
  products!: Table<Product, number>
  cart!: Table<CartItem, number>
  orders!: Table<Order, number>
  worker_logs!: Table<WorkerLog, number>
  customers!: Table<Customer, number>
  settings!: Table<Setting, number>

  constructor() {
    super('GroceryDB')
    this.version(1).stores({
      users: '++id, email, role, is_active',
      products: '++id, name, brand, category, stock_qty, is_popular, image_flag, created_at',
      cart: '++id, session_id, product_id, created_at',
      orders: '++id, order_number, worker_id, timestamp, status',
      worker_logs: '++id, worker_id, timestamp, action_type',
      customers: '++id, name, phone, created_at, total_spend',
      settings: '++id, setting_key',
    })
  }
}

export const db = new GroceryDB()

export type UserRole = 'Admin' | 'Manager' | 'Worker'

export const TEST_USERS = {
  admin: {
    email: 'admin@grocery.com',
    password: 'Admin123',
    full_name: 'System Administrator',
    role: 'Admin' as UserRole,
  },
  manager: {
    email: 'manager@grocery.com',
    password: 'Manager123',
    full_name: 'Store Manager',
    role: 'Manager' as UserRole,
  },
  worker: {
    email: 'worker@grocery.com',
    password: 'Worker123',
    full_name: 'Sales Associate',
    role: 'Worker' as UserRole,
  },
}

export const SAMPLE_PRODUCTS = [
  {
    name: 'iPhone 17 Pro',
    brand: 'Apple',
    model: '17 Pro',
    specs: '8/256',
    color: 'Silver',
    price: 20100,
    original_price: 21000,
    category: 'Mobile',
    stock_qty: 24,
    image_flag: 0,
    is_popular: 1,
    ram_gb: 8,
    storage_gb: 256,
    rating: 4.8,
    review_count: 412,
    image_url: null,
  },
  {
    name: 'Samsung Galaxy S25 Ultra',
    brand: 'Samsung',
    model: 'S25 Ultra',
    specs: '12/512',
    color: 'Black',
    price: 18750,
    original_price: 20250,
    category: 'Mobile',
    stock_qty: 18,
    image_flag: 0,
    is_popular: 1,
    ram_gb: 12,
    storage_gb: 512,
    rating: 4.8,
    review_count: 689,
    image_url: null,
  },
]

export const DEFAULT_SETTINGS = [
  { setting_key: 'promo_pct', setting_value: '12' },
  { setting_key: 'default_tax_pct', setting_value: '0' },
]

export async function seedDatabase() {
  const userCount = await db.users.count()
  if (userCount > 0) {
    console.log('Users already seeded, skipping database initialization')
    return
  }

  // Create test users with hashed passwords
  for (const user of Object.values(TEST_USERS)) {
    const salt = crypto.randomUUID().replace(/-/g, '').slice(0, 32)
    const encoder = new TextEncoder()
    const data = encoder.encode(salt + ':' + user.password)
    const hashBuffer = await crypto.subtle.digest('SHA-256', data)
    const hashArray = Array.from(new Uint8Array(hashBuffer))
    const passwordHash = hashArray.map((b) => b.toString(16).padStart(2, '0')).join('')

    await db.users.add({
      email: user.email,
      password_hash: passwordHash,
      salt,
      role: user.role,
      full_name: user.full_name,
      is_active: 1,
      created_at: new Date().toISOString(),
      last_login: null,
    } as User)
  }

  // Add sample products
  await db.products.bulkAdd(
    SAMPLE_PRODUCTS.map((p) => ({ ...p, created_at: new Date().toISOString() })) as Product[]
  )

  // Add default settings
  await db.settings.bulkAdd(DEFAULT_SETTINGS as Setting[])

  console.log('Database seeded with 3 test accounts: Admin, Manager, Worker')
}

export async function hashPassword(salt: string, password: string): Promise<string> {
  const encoder = new TextEncoder()
  const data = encoder.encode(salt + ':' + password)
  const hashBuffer = await crypto.subtle.digest('SHA-256', data)
  const hashArray = Array.from(new Uint8Array(hashBuffer))
  return hashArray.map((b) => b.toString(16).padStart(2, '0')).join('')
}