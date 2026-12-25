import { NextResponse } from 'next/server'
import { supabaseAdmin } from '@/lib/supabase-admin'
import { localDB } from '@/lib/local-db'

function toCustomer(row: Record<string, unknown>) {
  const earned = Number(row.cashback_earned ?? 0)
  const used   = Number(row.cashback_used   ?? 0)
  return {
    id:               String(row.id),
    name:             String(row.name),
    email:            String(row.email),
    phone:            String(row.phone ?? ''),
    address:          String(row.address ?? ''),
    totalOrders:      Number(row.total_orders  ?? 0),
    totalSpent:       Number(row.total_spent   ?? 0),
    cashbackEarned:   earned,
    cashbackUsed:     used,
    cashbackBalance:  earned - used,
    joinedDate:       String(row.created_at ?? '').split('T')[0],
    lastOrder:        String(row.created_at ?? '').split('T')[0],
  }
}

// GET /api/customers
export async function GET() {
  try {
    const { data, error } = await supabaseAdmin
      .from('customers')
      .select('*')
      .order('created_at', { ascending: false })

    if (error) throw new Error(error.message)
    return NextResponse.json(data.map(toCustomer))
  } catch {
    return NextResponse.json(localDB.customers.getAll().map(toCustomer))
  }
}
