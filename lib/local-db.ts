/**
 * In-process fallback store — used when Supabase is unreachable.
 * Data survives for the lifetime of the Next.js server process.
 * Shape mirrors the Supabase DB rows exactly so the API mappers work unchanged.
 */

export type DBProduct = {
  id: string
  name: string
  price: number
  original_price: number | null
  image: string
  category: string
  sizes: string[]
  colors: string[]
  inventory: number
  sold: number
  is_new: boolean
  is_best_seller: boolean
  rating: number | null
  reviews: number | null
  created_at: string
}

export type DBOrder = {
  id: string
  order_number: string
  customer_name: string
  customer_email: string
  customer_phone: string
  shipping_address: string
  items: unknown[]
  subtotal: number
  shipping: number
  cashback: number
  total: number
  payment_method: string
  status: string
  expected_delivery: string
  status_history: unknown[]
  created_at: string
}

export type DBCustomer = {
  id: string
  name: string
  email: string
  phone: string
  address: string
  total_orders: number
  total_spent: number
  cashback_earned: number
  cashback_used: number
  created_at: string
}

const seed: DBProduct[] = [
  { id:'1',  name:'Oversized Graphic Tee',      price:1299, original_price:1999, image:'https://images.unsplash.com/photo-1521572163474-6864f9cf17ab?w=500&h=700&fit=crop', category:'T-Shirts', sizes:['S','M','L','XL','XXL'], colors:['Black','White','Navy'],              inventory:10, sold:5,  is_new:true,  is_best_seller:true,  rating:4.8, reviews:156, created_at: new Date().toISOString() },
  { id:'2',  name:'Classic Crew Neck Tee',       price:899,  original_price:1499, image:'https://images.unsplash.com/photo-1618354691373-d851c5c3a990?w=500&h=700&fit=crop', category:'T-Shirts', sizes:['S','M','L','XL'],       colors:['White','Black','Grey'],              inventory:5,  sold:8,  is_new:false, is_best_seller:true,  rating:4.7, reviews:203, created_at: new Date().toISOString() },
  { id:'3',  name:'Vintage Band Tee',            price:1499, original_price:null, image:'https://images.unsplash.com/photo-1583743814966-8936f5b7be1a?w=500&h=700&fit=crop', category:'T-Shirts', sizes:['S','M','L','XL'],       colors:['Black','Charcoal'],                  inventory:15, sold:3,  is_new:true,  is_best_seller:false, rating:4.9, reviews:142, created_at: new Date().toISOString() },
  { id:'4',  name:'Striped Rugby Tee',           price:1799, original_price:2299, image:'https://images.unsplash.com/photo-1622445275463-afa2ab738c34?w=500&h=700&fit=crop', category:'T-Shirts', sizes:['S','M','L','XL'],       colors:['Navy-White','Red-White','Green-White'],inventory:8, sold:12, is_new:false, is_best_seller:false, rating:4.6, reviews:89,  created_at: new Date().toISOString() },
  { id:'5',  name:'Pocket Tee - Essential',      price:999,  original_price:null, image:'https://images.unsplash.com/photo-1586363104862-3a5e2ab60d99?w=500&h=700&fit=crop', category:'T-Shirts', sizes:['S','M','L','XL','XXL'], colors:['Olive','Navy','Black','White'],       inventory:20, sold:2,  is_new:false, is_best_seller:true,  rating:4.8, reviews:267, created_at: new Date().toISOString() },
  { id:'6',  name:'Oversized Drop Shoulder Tee', price:1399, original_price:1899, image:'https://images.unsplash.com/photo-1562157873-818bc0726f68?w=500&h=700&fit=crop', category:'T-Shirts', sizes:['S','M','L','XL'],       colors:['Beige','Sage','Dusty Pink'],          inventory:3,  sold:15, is_new:true,  is_best_seller:false, rating:4.9, reviews:178, created_at: new Date().toISOString() },
  { id:'7',  name:'Minimalist Logo Tee',         price:1199, original_price:null, image:'https://images.unsplash.com/photo-1576566588028-4147f3842f27?w=500&h=700&fit=crop', category:'T-Shirts', sizes:['S','M','L','XL','XXL'], colors:['Black','White','Grey'],              inventory:12, sold:4,  is_new:false, is_best_seller:false, rating:4.7, reviews:134, created_at: new Date().toISOString() },
  { id:'8',  name:'Tie Dye Oversized Tee',       price:1599, original_price:2199, image:'https://images.unsplash.com/photo-1529374255404-311a2a4f1fd9?w=500&h=700&fit=crop', category:'T-Shirts', sizes:['S','M','L','XL'],       colors:['Multi','Purple Mix','Blue Mix'],      inventory:2,  sold:18, is_new:true,  is_best_seller:false, rating:4.8, reviews:95,  created_at: new Date().toISOString() },
  { id:'9',  name:'V-Neck Basic Tee',            price:799,  original_price:null, image:'https://images.unsplash.com/photo-1503341504253-dff4815485f1?w=500&h=700&fit=crop', category:'T-Shirts', sizes:['S','M','L','XL'],       colors:['White','Black','Navy','Grey'],        inventory:18, sold:6,  is_new:false, is_best_seller:true,  rating:4.6, reviews:312, created_at: new Date().toISOString() },
  { id:'10', name:'Longline Curved Hem Tee',     price:1299, original_price:null, image:'https://images.unsplash.com/photo-1581655353564-df123a1eb820?w=500&h=700&fit=crop', category:'T-Shirts', sizes:['S','M','L','XL'],       colors:['Black','White','Khaki'],              inventory:0,  sold:10, is_new:false, is_best_seller:false, rating:4.7, reviews:156, created_at: new Date().toISOString() },
  { id:'11', name:'Ringer Tee - Retro',          price:1099, original_price:null, image:'https://images.unsplash.com/photo-1489987707025-afc232f7ea0f?w=500&h=700&fit=crop', category:'T-Shirts', sizes:['S','M','L','XL'],       colors:['White-Navy','White-Red','Grey-Black'], inventory:14, sold:2,  is_new:false, is_best_seller:false, rating:4.5, reviews:87,  created_at: new Date().toISOString() },
  { id:'12', name:'Heavyweight Box Tee',         price:1699, original_price:2299, image:'https://images.unsplash.com/photo-1523381210434-271e8be1f52b?w=500&h=700&fit=crop', category:'T-Shirts', sizes:['S','M','L','XL','XXL'], colors:['Sand','Charcoal','Olive'],            inventory:4,  sold:14, is_new:true,  is_best_seller:true,  rating:4.9, reviews:124, created_at: new Date().toISOString() },
]

// Module-level singletons — survive hot-reload in dev via globalThis
declare global {
  // eslint-disable-next-line no-var
  var __localProducts: DBProduct[] | undefined
  // eslint-disable-next-line no-var
  var __localOrders: DBOrder[] | undefined
  // eslint-disable-next-line no-var
  var __localCustomers: DBCustomer[] | undefined
}

if (!globalThis.__localProducts)  globalThis.__localProducts  = [...seed]
if (!globalThis.__localOrders)    globalThis.__localOrders    = []
if (!globalThis.__localCustomers) globalThis.__localCustomers = []

export const localDB = {
  // ── Products ──────────────────────────────────────────────────────────────
  products: {
    getAll: (): DBProduct[] => [...globalThis.__localProducts!].sort(
      (a, b) => a.created_at.localeCompare(b.created_at)
    ),
    upsert: (row: DBProduct): DBProduct => {
      const idx = globalThis.__localProducts!.findIndex(p => p.id === row.id)
      if (idx >= 0) globalThis.__localProducts![idx] = row
      else globalThis.__localProducts!.push(row)
      return row
    },
    update: (id: string, patch: Partial<DBProduct>): DBProduct | null => {
      const idx = globalThis.__localProducts!.findIndex(p => p.id === id)
      if (idx < 0) return null
      globalThis.__localProducts![idx] = { ...globalThis.__localProducts![idx], ...patch }
      return globalThis.__localProducts![idx]
    },
    delete: (id: string): void => {
      globalThis.__localProducts = globalThis.__localProducts!.filter(p => p.id !== id)
    },
  },

  // ── Orders ────────────────────────────────────────────────────────────────
  orders: {
    getAll: (): DBOrder[] => [...globalThis.__localOrders!].sort(
      (a, b) => b.created_at.localeCompare(a.created_at)
    ),
    insert: (row: DBOrder): DBOrder => {
      globalThis.__localOrders!.push(row)
      return row
    },
    update: (id: string, patch: Partial<DBOrder>): DBOrder | null => {
      const idx = globalThis.__localOrders!.findIndex(o => o.id === id)
      if (idx < 0) return null
      globalThis.__localOrders![idx] = { ...globalThis.__localOrders![idx], ...patch }
      return globalThis.__localOrders![idx]
    },
  },

  // ── Customers ─────────────────────────────────────────────────────────────
  customers: {
    getAll: (): DBCustomer[] => [...globalThis.__localCustomers!].sort(
      (a, b) => b.created_at.localeCompare(a.created_at)
    ),
    upsert: (row: Omit<DBCustomer, 'id' | 'cashback_used' | 'created_at'> & { email: string }): DBCustomer => {
      const existing = globalThis.__localCustomers!.find(c => c.email === row.email)
      if (existing) {
        const updated: DBCustomer = {
          ...existing,
          name:           row.name,
          phone:          row.phone,
          address:        row.address,
          total_orders:   existing.total_orders + (row.total_orders ?? 1),
          total_spent:    existing.total_spent  + (row.total_spent  ?? 0),
          cashback_earned: existing.cashback_earned + (row.cashback_earned ?? 0),
        }
        const idx = globalThis.__localCustomers!.findIndex(c => c.email === row.email)
        globalThis.__localCustomers![idx] = updated
        return updated
      }
      const newCust: DBCustomer = {
        id:              String(Date.now()),
        cashback_used:   0,
        created_at:      new Date().toISOString(),
        ...row,
      }
      globalThis.__localCustomers!.push(newCust)
      return newCust
    },
  },
}
