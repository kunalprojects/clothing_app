import { NextRequest, NextResponse } from 'next/server'
import { Resend } from 'resend'

const resend = new Resend(process.env.RESEND_API_KEY)

function formatPrice(amount: number) {
  return `₹${amount.toLocaleString('en-IN')}`
}

function formatDate(dateStr: string) {
  return new Date(dateStr).toLocaleDateString('en-IN', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  })
}

function buildEmailHtml(order: {
  orderNumber: string
  customerName: string
  items: { name: string; size: string; color: string; quantity: number; price: number }[]
  subtotal: number
  shipping: number
  cashback: number
  total: number
  paymentMethod: string
  shippingAddress: string
  expectedDelivery: string
}) {
  const itemRows = order.items.map(item => `
    <tr>
      <td style="padding:12px 16px;border-bottom:1px solid #f0f0f0;">
        <p style="margin:0;font-weight:600;font-size:14px;color:#111;">${item.name}</p>
        <p style="margin:4px 0 0;font-size:12px;color:#888;">Size: ${item.size} &nbsp;|&nbsp; Qty: ${item.quantity}</p>
      </td>
      <td style="padding:12px 16px;border-bottom:1px solid #f0f0f0;text-align:right;font-weight:600;font-size:14px;color:#111;">
        ${formatPrice(item.price * item.quantity)}
      </td>
    </tr>
  `).join('')

  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8"/>
  <meta name="viewport" content="width=device-width,initial-scale=1"/>
  <title>Order Confirmed — VIBE</title>
</head>
<body style="margin:0;padding:0;background:#f5f5f5;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',sans-serif;">

  <table width="100%" cellpadding="0" cellspacing="0" style="background:#f5f5f5;padding:32px 16px;">
    <tr><td align="center">
      <table width="600" cellpadding="0" cellspacing="0" style="max-width:600px;width:100%;">

        <!-- Header -->
        <tr>
          <td style="background:#000;padding:28px 32px;border-radius:12px 12px 0 0;text-align:center;">
            <h1 style="margin:0;color:#fff;font-size:28px;font-weight:900;letter-spacing:4px;">VIBE</h1>
            <p style="margin:6px 0 0;color:#aaa;font-size:13px;letter-spacing:1px;">GEN Z FASHION STORE</p>
          </td>
        </tr>

        <!-- Green confirmed banner -->
        <tr>
          <td style="background:#16a34a;padding:20px 32px;text-align:center;">
            <p style="margin:0;color:#fff;font-size:22px;font-weight:700;">✓ &nbsp;Order Confirmed!</p>
            <p style="margin:6px 0 0;color:#dcfce7;font-size:14px;">Thank you for shopping with us 🎉</p>
          </td>
        </tr>

        <!-- Main card -->
        <tr>
          <td style="background:#fff;padding:32px;border-radius:0 0 12px 12px;">

            <!-- Greeting -->
            <p style="margin:0 0 8px;font-size:18px;font-weight:700;color:#111;">Hey ${order.customerName.split(' ')[0]}! 👋</p>
            <p style="margin:0 0 24px;font-size:14px;color:#555;line-height:1.6;">
              Your order <strong>${order.orderNumber}</strong> has been placed successfully.
              We're already packing it up for you!
            </p>

            <!-- Delivery date highlight -->
            <table width="100%" cellpadding="0" cellspacing="0" style="background:#f0fdf4;border:2px solid #16a34a;border-radius:10px;margin-bottom:28px;">
              <tr>
                <td style="padding:16px 20px;">
                  <p style="margin:0;font-size:12px;font-weight:600;color:#16a34a;letter-spacing:1px;text-transform:uppercase;">🚚 Expected Delivery</p>
                  <p style="margin:6px 0 0;font-size:20px;font-weight:800;color:#111;">${formatDate(order.expectedDelivery)}</p>
                  <p style="margin:4px 0 0;font-size:12px;color:#555;">Delivered within 7 business days of order placement</p>
                </td>
              </tr>
            </table>

            <!-- Order items -->
            <p style="margin:0 0 12px;font-size:15px;font-weight:700;color:#111;">Order Items</p>
            <table width="100%" cellpadding="0" cellspacing="0" style="border:1px solid #eee;border-radius:8px;overflow:hidden;margin-bottom:24px;">
              <thead>
                <tr style="background:#f9f9f9;">
                  <th style="padding:10px 16px;text-align:left;font-size:12px;font-weight:600;color:#888;text-transform:uppercase;">Product</th>
                  <th style="padding:10px 16px;text-align:right;font-size:12px;font-weight:600;color:#888;text-transform:uppercase;">Amount</th>
                </tr>
              </thead>
              <tbody>${itemRows}</tbody>
            </table>

            <!-- Price breakdown -->
            <table width="100%" cellpadding="0" cellspacing="0" style="margin-bottom:28px;">
              <tr>
                <td style="padding:6px 0;font-size:14px;color:#555;">Subtotal</td>
                <td style="padding:6px 0;font-size:14px;color:#555;text-align:right;">${formatPrice(order.subtotal)}</td>
              </tr>
              <tr>
                <td style="padding:6px 0;font-size:14px;color:#555;">Shipping</td>
                <td style="padding:6px 0;font-size:14px;color:#555;text-align:right;">${order.shipping === 0 ? 'FREE' : formatPrice(order.shipping)}</td>
              </tr>
              <tr>
                <td style="padding:6px 0;font-size:14px;color:#16a34a;font-weight:600;">Cashback Earned (5%)</td>
                <td style="padding:6px 0;font-size:14px;color:#16a34a;font-weight:600;text-align:right;">+${formatPrice(order.cashback)}</td>
              </tr>
              <tr>
                <td colspan="2" style="padding:4px 0;"><hr style="border:none;border-top:1px solid #eee;margin:4px 0;"/></td>
              </tr>
              <tr>
                <td style="padding:8px 0;font-size:16px;font-weight:800;color:#111;">Total Paid</td>
                <td style="padding:8px 0;font-size:16px;font-weight:800;color:#111;text-align:right;">${formatPrice(order.total)}</td>
              </tr>
            </table>

            <!-- Two columns: shipping + payment -->
            <table width="100%" cellpadding="0" cellspacing="0" style="margin-bottom:28px;">
              <tr>
                <td width="50%" style="padding-right:10px;vertical-align:top;">
                  <div style="background:#f9f9f9;border-radius:8px;padding:16px;">
                    <p style="margin:0 0 6px;font-size:11px;font-weight:700;color:#888;text-transform:uppercase;letter-spacing:1px;">📦 Shipping To</p>
                    <p style="margin:0;font-size:13px;color:#333;line-height:1.5;">${order.shippingAddress}</p>
                  </div>
                </td>
                <td width="50%" style="padding-left:10px;vertical-align:top;">
                  <div style="background:#f9f9f9;border-radius:8px;padding:16px;">
                    <p style="margin:0 0 6px;font-size:11px;font-weight:700;color:#888;text-transform:uppercase;letter-spacing:1px;">💳 Payment</p>
                    <p style="margin:0;font-size:13px;color:#333;font-weight:600;">${order.paymentMethod.toUpperCase()}</p>
                    <p style="margin:4px 0 0;font-size:12px;color:#888;">Payment confirmed</p>
                  </div>
                </td>
              </tr>
            </table>

            <!-- Cashback note -->
            <table width="100%" cellpadding="0" cellspacing="0" style="background:#fefce8;border:1px solid #fde047;border-radius:8px;margin-bottom:28px;">
              <tr>
                <td style="padding:14px 18px;">
                  <p style="margin:0;font-size:14px;font-weight:700;color:#854d0e;">💰 You earned ${formatPrice(order.cashback)} cashback!</p>
                  <p style="margin:4px 0 0;font-size:12px;color:#a16207;">Cashback will be credited to your VIBE account within 24 hours of delivery.</p>
                </td>
              </tr>
            </table>

            <!-- CTA -->
            <div style="text-align:center;margin-bottom:24px;">
              <a href="https://clothing-brand-demo-nine.vercel.app/shop"
                style="display:inline-block;background:#000;color:#fff;padding:14px 36px;border-radius:8px;font-size:14px;font-weight:700;text-decoration:none;letter-spacing:1px;">
                Continue Shopping →
              </a>
            </div>

            <!-- Footer note -->
            <p style="margin:0;font-size:12px;color:#aaa;text-align:center;line-height:1.6;">
              Questions? Reply to this email or WhatsApp us.<br/>
              <strong style="color:#555;">VIBE Fashion</strong> · Gen Z Fashion Store
            </p>

          </td>
        </tr>

      </table>
    </td></tr>
  </table>

</body>
</html>`
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json()
    const {
      customerEmail,
      customerName,
      orderNumber,
      items,
      subtotal,
      shipping,
      cashback,
      total,
      paymentMethod,
      shippingAddress,
      expectedDelivery,
    } = body

    if (!customerEmail || !orderNumber) {
      return NextResponse.json({ error: 'Missing required fields' }, { status: 400 })
    }

    // Until a custom domain is verified on resend.com/domains,
    // Resend only allows sending to the account owner's email.
    // Once you verify a domain, change `from` to: 'VIBE Fashion <orders@yourdomain.com>'
    // and remove the `to` override below.
    const toAddress = process.env.RESEND_VERIFIED_EMAIL ?? customerEmail

    const { data, error } = await resend.emails.send({
      from:    'VIBE Fashion <onboarding@resend.dev>',
      to:      toAddress,
      replyTo: customerEmail,
      subject: `✅ Order Confirmed — ${orderNumber} | VIBE Fashion`,
      html:    buildEmailHtml({
        orderNumber,
        customerName,
        items,
        subtotal,
        shipping,
        cashback,
        total,
        paymentMethod,
        shippingAddress,
        expectedDelivery,
      }),
    })

    if (error) {
      console.error('Resend error:', error)
      return NextResponse.json({ error: error.message }, { status: 500 })
    }

    return NextResponse.json({ success: true, emailId: data?.id })
  } catch (err) {
    console.error('Send email error:', err)
    return NextResponse.json({ error: String(err) }, { status: 500 })
  }
}
