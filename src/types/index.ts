export type UserRole = 'Admin' | 'Manager' | 'Worker'

export interface User {
  id: number
  email: string
  password_hash: string
  salt: string
  role: UserRole
  full_name: string
  is_active: number
  created_at: string
  last_login?: string | null
}

export interface Product {
  id: number
  name: string
  brand: string
  model?: string | null
  specs?: string | null
  color?: string | null
  price: number
  original_price: number
  category: string
  stock_qty: number
  image_url?: string | null
  is_popular: number
  ram_gb: number
  storage_gb: number
  rating: number
  review_count: number
  image_flag: number
  created_at: string
  discount_pct?: number
}

export interface CartItem {
  id: number
  session_id: string
  product_id: number
  quantity: number
  selected_specs?: string | null
  selected_color?: string | null
  discount_pct: number
  created_at: string
  product?: Product
  line_total?: number
}

export interface Order {
  id: number
  order_number: string
  worker_id: number
  worker_name: string
  items: string
  subtotal: number
  discount: number
  total_amount: number
  payment_method: string
  status: string
  timestamp: string
  parsedItems?: CartItem[]
}

export interface WorkerLog {
  id: number
  worker_id: number
  worker_name: string
  action_type: string
  description?: string | null
  amount: number
  timestamp: string
}

export interface Customer {
  id: number
  name: string
  phone?: string | null
  email?: string | null
  total_spend: number
  order_count: number
  last_purchase?: string | null
  created_at: string
}

export interface Setting {
  id: number
  setting_key: string
  setting_value: string
}

export interface SaleItem {
  product_id: number
  productName: string
  qty: number
  unitPrice: number
  subtotal: number
}

export interface AuthUser {
  id: number
  role: UserRole
  email: string
  full_name: string
}

export interface CartLine {
  product: Product
  line: CartItem
  line_total: number
}

export interface CartTotals {
  items: CartLine[]
  subtotal: number
  discount: number
  tax: number
  total: number
  count: number
}
