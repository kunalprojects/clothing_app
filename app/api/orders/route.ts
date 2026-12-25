import { NextRequest, NextResponse } from 'next/server'
import { supabaseAdmin } from '@/lib/supabase-admin'
import { localDB } from '@/lib/local-db'
import type { DBOrder } from '@/lib/local-db'

// Delivery = order date + 7 days
const DELIVERY_DAYS = 7

function toOrder(row: Record<string, unknown>) {
  return {
    id:               String(row.id),
    orderNumber:      String(row.order_number),
    customer: {
      name:  String(row.customer_name),
      email: String(row.customer_email),
      phone: String(row.customer_phone),
    },
    shippingAddress:  String(row.shipping_address),
    items:            row.items as unknown[],
    subtotal:         Number(row.subtotal),
    shipping:         Number(row.shipping),
    cashback:         Number(row.cashback),
    total:            Number(row.total),
    paymentMethod:    String(row.payment_method),
    status:           String(row.status),
    expectedDelivery: row.expected_delivery ? String(row.expected_delivery) : '',
    statusHistory:    row.status_history as unknown[],
    date:             String(row.created_at).split('T')[0],
  }
}

/** Fire-and-forget confirmation email — never blocks the order response */
async function sendConfirmationEmail(order: ReturnType<typeof toOrder>, baseUrl: string) {
  try {
    await fetch(`${baseUrl}/api/send-email`, {
      method:  'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        customerEmail:    order.customer.email,
        customerName:     order.customer.name,
        orderNumber:      order.orderNumber,
        items:            order.items,
        subtotal:         order.subtotal,
        shipping:         order.shipping,
        cashback:         order.cashback,
        total:            order.total,
        paymentMethod:    order.paymentMethod,
        shippingAddress:  order.shippingAddress,
        expectedDelivery: order.expectedDelivery,
      }),
    })
  } catch (err) {
    // Email failure must never break order placement
    console.error('Email send failed (non-fatal):', err)
  }
}

// GET /api/orders
export async function GET() {
  try {
    const { data, error } = await supabaseAdmin
      .from('orders')
      .select('*')
      .order('created_at', { ascending: false })

    if (error) throw new Error(error.message)
    return NextResponse.json(data.map(toOrder))
  } catch {
    return NextResponse.json(localDB.orders.getAll().map(toOrder))
  }
}

// POST /api/orders — place new order from checkout
export async function POST(req: NextRequest) {
  const body = await req.json()

  // Validate required fields
  if (!body.email || !body.phone) {
    return NextResponse.json({ error: 'Email and phone number are required' }, { status: 400 })
  }

  const orderNumber = `#ORD-${Date.now()}`
  const cashback    = Math.round(body.subtotal * 0.05)
  const today    = new Date()
  const delivery = new Date(today.setDate(today.getDate() + DELIVERY_DAYS))
    .toISOString().split('T')[0]

  const now = new Date()
  const row: DBOrder = {
    id:                crypto.randomUUID(),
    order_number:      orderNumber,
    customer_name:     `${body.firstName} ${body.lastName}`,
    customer_email:    body.email,
    customer_phone:    body.phone,
    shipping_address:  `${body.address}, ${body.city}, ${body.state} - ${body.pincode}`,
    items:             body.items,
    subtotal:          body.subtotal,
    shipping:          body.shipping ?? 0,
    cashback,
    total:             body.total,
    payment_method:    body.paymentMethod,
    status:            'Pending',
    expected_delivery: delivery,
    status_history:    [{
      status: 'Pending',
      date:   now.toISOString().split('T')[0],
      time:   now.toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' }),
    }],
    created_at: now.toISOString(),
  }

  let savedOrder: ReturnType<typeof toOrder>

  try {
    const { data, error } = await supabaseAdmin
      .from('orders')
      .insert({
        order_number:      row.order_number,
        customer_name:     row.customer_name,
        customer_email:    row.customer_email,
        customer_phone:    row.customer_phone,
        shipping_address:  row.shipping_address,
        items:             row.items,
        subtotal:          row.subtotal,
        shipping:          row.shipping,
        cashback:          row.cashback,
        total:             row.total,
        payment_method:    row.payment_method,
        status:            row.status,
        expected_delivery: row.expected_delivery,
        status_history:    row.status_history,
      })
      .select()
      .single()

    if (error) throw new Error(error.message)

    // Upsert customer in Supabase
    await supabaseAdmin.from('customers').upsert({
      email:           body.email,
      name:            `${body.firstName} ${body.lastName}`,
      phone:           body.phone,
      address:         `${body.address}, ${body.city}, ${body.state} - ${body.pincode}`,
      total_orders:    1,
      total_spent:     body.total,
      cashback_earned: cashback,
    }, { onConflict: 'email', ignoreDuplicates: false })

    savedOrder = toOrder(data)
  } catch {
    // Fallback to local in-memory store
    const saved = localDB.orders.insert(row)
    localDB.customers.upsert({
      name:            `${body.firstName} ${body.lastName}`,
      email:           body.email,
      phone:           body.phone,
      address:         `${body.address}, ${body.city}, ${body.state} - ${body.pincode}`,
      total_orders:    1,
      total_spent:     body.total,
      cashback_earned: cashback,
    })
    savedOrder = toOrder(saved as Record<string, unknown>)
  }

  // Send confirmation email (non-blocking)
  const baseUrl = req.nextUrl.origin
  sendConfirmationEmail(savedOrder, baseUrl)

  return NextResponse.json(savedOrder)
}

// PATCH /api/orders — update status or delivery date
export async function PATCH(req: NextRequest) {
  const body = await req.json()
  const { id, status, expectedDelivery, statusHistory } = body

  const patch: Record<string, unknown> = {}
  if (status           !== undefined) patch.status            = status
  if (expectedDelivery !== undefined) patch.expected_delivery = expectedDelivery
  if (statusHistory    !== undefined) patch.status_history    = statusHistory

  try {
    const { data, error } = await supabaseAdmin
      .from('orders')
      .update(patch)
      .eq('id', id)
      .select()
      .single()

    if (error) throw new Error(error.message)
    return NextResponse.json(toOrder(data))
  } catch {
    const updated = localDB.orders.update(id, patch as Partial<DBOrder>)
    if (!updated) return NextResponse.json({ error: 'Not found' }, { status: 404 })
    return NextResponse.json(toOrder(updated as Record<string, unknown>))
  }
}
