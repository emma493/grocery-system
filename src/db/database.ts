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

export type UserRole = 'Manager' | 'Worker'

export const DEFAULT_ADMIN = {
  email: 'peprahe893@gmail.com',
  password: 'Emma7233',
  full_name: 'Store Manager',
  role: 'Manager' as UserRole,
}

export const SAMPLE_PRODUCTS: Omit<Product, 'id' | 'created_at'>[] = [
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
    image_url: null,
    is_popular: 1,
    ram_gb: 8,
    storage_gb: 256,
    rating: 4.8,
    review_count: 412,
    image_flag: 0,
  },
  {
    name: 'iPhone 17',
    brand: 'Apple',
    model: '17',
    specs: '8/256',
    color: 'Black',
    price: 11700,
    original_price: 12300,
    category: 'Mobile',
    stock_qty: 29,
    image_url: null,
    is_popular: 0,
    ram_gb: 8,
    storage_gb: 256,
    rating: 4.7,
    review_count: 356,
    image_flag: 0,
  },
  {
    name: 'iPhone Air',
    brand: 'Apple',
    model: 'Air',
    specs: '8/256',
    color: 'Blue',
    price: 13350,
    original_price: 13950,
    category: 'Mobile',
    stock_qty: 16,
    image_url: null,
    is_popular: 1,
    ram_gb: 8,
    storage_gb: 256,
    rating: 4.6,
    review_count: 198,
    image_flag: 0,
  },
  {
    name: 'Apple iPhone 13 128GB',
    brand: 'Apple',
    model: '13',
    specs: '4/128',
    color: 'Black',
    price: 4999,
    original_price: 5999,
    category: 'Mobile',
    stock_qty: 14,
    image_url: null,
    is_popular: 1,
    ram_gb: 4,
    storage_gb: 128,
    rating: 4.5,
    review_count: 1204,
    image_flag: 0,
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
    image_url: null,
    is_popular: 1,
    ram_gb: 12,
    storage_gb: 512,
    rating: 4.8,
    review_count: 689,
    image_flag: 0,
  },
  {
    name: 'Samsung Galaxy A15 128GB',
    brand: 'Samsung',
    model: 'A15',
    specs: '4/128',
    color: 'Blue',
    price: 1499,
    original_price: 1799,
    category: 'Mobile',
    stock_qty: 38,
    image_url: null,
    is_popular: 1,
    ram_gb: 4,
    storage_gb: 128,
    rating: 4.5,
    review_count: 2210,
    image_flag: 0,
  },
  {
    name: 'Tecno Spark 20 Pro 256GB',
    brand: 'Tecno',
    model: 'Spark 20 Pro',
    specs: '8/256',
    color: 'Sunset Blush',
    price: 1649,
    original_price: 1999,
    category: 'Mobile',
    stock_qty: 44,
    image_url: null,
    is_popular: 1,
    ram_gb: 8,
    storage_gb: 256,
    rating: 4.5,
    review_count: 1750,
    image_flag: 0,
  },
  {
    name: 'Tecno Pop 8 64GB',
    brand: 'Tecno',
    model: 'Pop 8',
    specs: '3/64',
    color: 'Endless Black',
    price: 850,
    original_price: 999,
    category: 'Mobile',
    stock_qty: 55,
    image_url: null,
    is_popular: 1,
    ram_gb: 3,
    storage_gb: 64,
    rating: 4.2,
    review_count: 2340,
    image_flag: 0,
  },
  {
    name: 'Infinix Hot 40i 128GB',
    brand: 'Infinix',
    model: 'Hot 40i',
    specs: '4/128',
    color: 'Starlit Black',
    price: 1199,
    original_price: 1449,
    category: 'Mobile',
    stock_qty: 46,
    image_url: null,
    is_popular: 1,
    ram_gb: 4,
    storage_gb: 128,
    rating: 4.4,
    review_count: 2140,
    image_flag: 0,
  },
  {
    name: 'Xiaomi Redmi 13C 128GB',
    brand: 'Xiaomi',
    model: 'Redmi 13C',
    specs: '6/128',
    color: 'Black',
    price: 1099,
    original_price: 1299,
    category: 'Mobile',
    stock_qty: 37,
    image_url: null,
    is_popular: 1,
    ram_gb: 6,
    storage_gb: 128,
    rating: 4.4,
    review_count: 1560,
    image_flag: 0,
  },
  {
    name: 'Nokia 105 Dual SIM',
    brand: 'Nokia',
    model: '105',
    specs: '0/0',
    color: 'Black',
    price: 177,
    original_price: 220,
    category: 'Mobile',
    stock_qty: 60,
    image_url: null,
    is_popular: 0,
    ram_gb: 0,
    storage_gb: 0,
    rating: 4.0,
    review_count: 1320,
    image_flag: 0,
  },
  {
    name: 'Oppo A18 128GB',
    brand: 'Oppo',
    model: 'A18',
    specs: '4/128',
    color: 'Black',
    price: 1299,
    original_price: 1499,
    category: 'Mobile',
    stock_qty: 24,
    image_url: null,
    is_popular: 0,
    ram_gb: 4,
    storage_gb: 128,
    rating: 4.3,
    review_count: 540,
    image_flag: 0,
  },
]

export const DEFAULT_SETTINGS: Omit<Setting, 'id'>[] = [
  { setting_key: 'promo_pct', setting_value: '12' },
  { setting_key: 'default_tax_pct', setting_value: '0' },
]

export async function seedDatabase() {
  const userCount = await db.users.count()
  if (userCount === 0) {
    const salt = crypto.randomUUID().replace(/-/g, '').slice(0, 32)
    const encoder = new TextEncoder()
    const data = encoder.encode(salt + ':' + DEFAULT_ADMIN.password)
    const hashBuffer = await crypto.subtle.digest('SHA-256', data)
    const hashArray = Array.from(new Uint8Array(hashBuffer))
    const passwordHash = hashArray.map((b) => b.toString(16).padStart(2, '0')).join('')

    await db.users.add({
      email: DEFAULT_ADMIN.email,
      password_hash: passwordHash,
      salt,
      role: DEFAULT_ADMIN.role,
      full_name: DEFAULT_ADMIN.full_name,
      is_active: 1,
      created_at: new Date().toISOString(),
      last_login: null,
    } as User)
  }

  const productCount = await db.products.count()
  if (productCount === 0) {
    await db.products.bulkAdd(
      SAMPLE_PRODUCTS.map((p) => ({ ...p, created_at: new Date().toISOString() })) as Product[]
    )
  }

  const settingCount = await db.settings.count()
  if (settingCount === 0) {
    await db.settings.bulkAdd(DEFAULT_SETTINGS as Setting[])
  }
}

export async function hashPassword(salt: string, password: string): Promise<string> {
  const encoder = new TextEncoder()
  const data = encoder.encode(salt + ':' + password)
  const hashBuffer = await crypto.subtle.digest('SHA-256', data)
  const hashArray = Array.from(new Uint8Array(hashBuffer))
  return hashArray.map((b) => b.toString(16).padStart(2, '0')).join('')
}
