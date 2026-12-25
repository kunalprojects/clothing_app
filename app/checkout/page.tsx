'use client'

import { useState } from 'react'
import Image from 'next/image'
import Link from 'next/link'
import { useStore } from '@/lib/store'
import { formatPrice } from '@/lib/utils'
import { toast } from 'react-hot-toast'
import { CheckCircle, Package, Mail, Phone } from 'lucide-react'

interface PlacedOrder {
  orderNumber: string
  customerName: string
  customerEmail: string
  expectedDelivery: string
  total: number
  cashback: number
  items: { name: string; quantity: number; price: number; size?: string }[]
}

function formatDeliveryDate(dateStr: string) {
  return new Date(dateStr).toLocaleDateString('en-IN', {
    weekday: 'long', day: 'numeric', month: 'long', year: 'numeric',
  })
}

// ── Order Success Screen ────────────────────────────────────────────────────
function OrderSuccess({ order }: { order: PlacedOrder }) {
  return (
    <div className="container mx-auto px-4 py-12 max-w-2xl text-center">
      {/* Animated checkmark */}
      <div className="flex justify-center mb-6">
        <div className="w-20 h-20 bg-green-100 rounded-full flex items-center justify-center">
          <CheckCircle size={48} className="text-green-600" />
        </div>
      </div>

      <h1 className="text-3xl font-bold mb-2">Order Confirmed! 🎉</h1>
      <p className="text-gray-500 mb-1">Order <span className="font-semibold text-black">{order.orderNumber}</span></p>
      <p className="text-gray-500 mb-8 text-sm">
        A confirmation email has been sent to <span className="font-semibold text-black">{order.customerEmail}</span>
      </p>

      {/* Delivery date */}
      <div className="bg-green-50 border border-green-200 rounded-xl p-5 mb-6 text-left">
        <p className="text-xs font-bold text-green-700 uppercase tracking-wide mb-1">🚚 Expected Delivery</p>
        <p className="text-xl font-bold text-gray-900">{formatDeliveryDate(order.expectedDelivery)}</p>
        <p className="text-sm text-gray-500 mt-1">Estimated 7 business days from order date</p>
      </div>

      {/* Items */}
      <div className="bg-white border border-gray-200 rounded-xl overflow-hidden mb-6 text-left">
        <div className="px-5 py-3 bg-gray-50 border-b border-gray-200">
          <p className="font-semibold text-sm">Your Items</p>
        </div>
        {order.items.map((item, i) => (
          <div key={i} className="flex justify-between items-center px-5 py-3 border-b border-gray-100 last:border-0">
            <div>
              <p className="font-semibold text-sm">{item.name}</p>
              <p className="text-xs text-gray-500">Qty: {item.quantity}{item.size ? ` · Size: ${item.size}` : ''}</p>
            </div>
            <p className="font-semibold text-sm">{formatPrice(item.price * item.quantity)}</p>
          </div>
        ))}
        <div className="px-5 py-3 bg-gray-50 flex justify-between">
          <span className="font-bold">Total</span>
          <span className="font-bold">{formatPrice(order.total)}</span>
        </div>
      </div>

      {/* Cashback */}
      <div className="bg-yellow-50 border border-yellow-200 rounded-xl p-4 mb-8 text-left">
        <p className="font-semibold text-yellow-800">💰 You earned {formatPrice(order.cashback)} cashback!</p>
        <p className="text-xs text-yellow-700 mt-1">Credited to your account within 24 hours of delivery.</p>
      </div>

      <div className="flex gap-3">
        <Link href="/shop" className="flex-1 py-3 border-2 border-black rounded-lg font-semibold hover:bg-gray-50 transition text-center">
          Continue Shopping
        </Link>
        <Link href="/" className="flex-1 py-3 bg-black text-white rounded-lg font-semibold hover:bg-gray-800 transition text-center">
          Back to Home
        </Link>
      </div>
    </div>
  )
}

// ── Checkout Form ───────────────────────────────────────────────────────────
export default function CheckoutPage() {
  const cart      = useStore(state => state.cart)
  const clearCart = useStore(state => state.clearCart)

  const [submitting, setSubmitting]     = useState(false)
  const [placedOrder, setPlacedOrder]   = useState<PlacedOrder | null>(null)
  const [errors, setErrors]             = useState<Record<string, string>>({})

  const [formData, setFormData] = useState({
    email:         '',
    firstName:     '',
    lastName:      '',
    phone:         '',
    address:       '',
    city:          '',
    state:         '',
    pincode:       '',
    paymentMethod: 'upi',
  })

  const subtotal = cart.reduce((sum, item) => sum + item.price * item.quantity, 0)
  const shipping = subtotal > 1999 ? 0 : 99
  const cashback = Math.round(subtotal * 0.05)
  const total    = subtotal + shipping

  const validate = () => {
    const e: Record<string, string> = {}

    if (!formData.email.trim())
      e.email = 'Email is required'
    else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email))
      e.email = 'Enter a valid email address'

    if (!formData.phone.trim())
      e.phone = 'Phone number is required'
    else if (!/^[6-9]\d{9}$/.test(formData.phone.replace(/\D/g, '')))
      e.phone = 'Enter a valid 10-digit Indian mobile number'

    if (!formData.firstName.trim()) e.firstName = 'First name is required'
    if (!formData.lastName.trim())  e.lastName  = 'Last name is required'
    if (!formData.address.trim())   e.address   = 'Address is required'
    if (!formData.city.trim())      e.city      = 'City is required'
    if (!formData.state.trim())     e.state     = 'State is required'
    if (!formData.pincode.trim())   e.pincode   = 'PIN code is required'
    else if (!/^\d{6}$/.test(formData.pincode.trim())) e.pincode = 'Enter a valid 6-digit PIN code'

    setErrors(e)
    return Object.keys(e).length === 0
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!validate()) {
      toast.error('Please fix the errors below')
      return
    }

    setSubmitting(true)
    try {
      const items = cart.map(item => ({
        name:     item.name,
        quantity: item.quantity,
        price:    item.price,
        size:     item.selectedSize,
        color:    item.selectedColor,
      }))

      const res = await fetch('/api/orders', {
        method:  'POST',
        headers: { 'Content-Type': 'application/json' },
        body:    JSON.stringify({ ...formData, items, subtotal, shipping, total }),
      })

      const order = await res.json()

      if (res.ok) {
        clearCart()
        setPlacedOrder({
          orderNumber:      order.orderNumber,
          customerName:     order.customer.name,
          customerEmail:    order.customer.email,
          expectedDelivery: order.expectedDelivery,
          total:            order.total,
          cashback:         order.cashback,
          items:            order.items,
        })
      } else {
        toast.error(order.error ?? 'Something went wrong. Please try again.')
      }
    } catch {
      toast.error('Network error. Please try again.')
    } finally {
      setSubmitting(false)
    }
  }

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target
    setFormData(prev => ({ ...prev, [name]: value }))
    // Clear error on change
    if (errors[name]) setErrors(prev => ({ ...prev, [name]: '' }))
  }

  // Show success screen after order placed
  if (placedOrder) return <OrderSuccess order={placedOrder} />

  if (cart.length === 0) {
    return (
      <div className="container mx-auto px-4 py-20 text-center">
        <Package size={64} className="mx-auto text-gray-300 mb-4" />
        <h1 className="text-2xl font-bold mb-4">Your cart is empty</h1>
        <Link href="/shop" className="text-blue-600 hover:underline">Continue Shopping</Link>
      </div>
    )
  }

  const Field = ({ name, error }: { name: string; error?: string }) => (
    error ? <p className="text-red-500 text-xs mt-1">{error}</p> : null
  )

  const inputClass = (field: string) =>
    `w-full px-4 py-3 border rounded-md focus:outline-none focus:ring-2 transition ${
      errors[field]
        ? 'border-red-400 focus:ring-red-300'
        : 'border-gray-300 focus:ring-black'
    }`

  return (
    <div className="container mx-auto px-4 py-8">
      <h1 className="text-3xl sm:text-4xl font-bold mb-6 sm:mb-8">Checkout</h1>

      <div className="flex flex-col lg:grid lg:grid-cols-2 gap-8 lg:gap-12">

        {/* ── Order Summary ── */}
        <div className="order-first lg:order-last">
          <div className="bg-gray-50 rounded-lg p-4 sm:p-6 lg:sticky lg:top-24">
            <h2 className="text-xl font-bold mb-4 sm:mb-6">Order Summary</h2>

            <div className="space-y-4 mb-6">
              {cart.map((item) => (
                <div key={`${item.id}-${item.selectedSize}-${item.selectedColor}`} className="flex gap-3 sm:gap-4">
                  <div className="relative w-16 h-16 sm:w-20 sm:h-20 bg-white rounded-md overflow-hidden flex-shrink-0">
                    <Image src={item.image} alt={item.name} fill className="object-cover" unoptimized />
                  </div>
                  <div className="flex-1 min-w-0">
                    <h3 className="font-semibold text-sm mb-1 truncate">{item.name}</h3>
                    <p className="text-xs text-gray-600 mb-1">{item.selectedColor} / {item.selectedSize}</p>
                    <p className="text-sm">Qty: {item.quantity} × {formatPrice(item.price)}</p>
                  </div>
                  <p className="font-semibold text-sm flex-shrink-0">{formatPrice(item.price * item.quantity)}</p>
                </div>
              ))}
            </div>

            <div className="border-t border-gray-300 pt-4 space-y-2">
              <div className="flex justify-between text-sm sm:text-base">
                <span>Subtotal</span><span>{formatPrice(subtotal)}</span>
              </div>
              <div className="flex justify-between text-sm sm:text-base">
                <span>Shipping</span><span>{shipping === 0 ? 'FREE' : formatPrice(shipping)}</span>
              </div>
              {shipping > 0 && (
                <p className="text-xs text-gray-500">Add {formatPrice(2000 - subtotal)} more for free shipping</p>
              )}
              <div className="flex justify-between text-green-600 font-semibold text-sm">
                <span>Cashback (5%) <span className="text-xs bg-green-100 px-1.5 py-0.5 rounded">You&apos;ll earn</span></span>
                <span>+{formatPrice(cashback)}</span>
              </div>
              <div className="flex justify-between text-lg font-bold pt-2 border-t border-gray-300">
                <span>Total</span><span>{formatPrice(total)}</span>
              </div>
              <p className="text-xs text-green-600 bg-green-50 p-3 rounded-md mt-2">
                🎉 You&apos;ll earn {formatPrice(cashback)} cashback on this order!
              </p>
            </div>
          </div>
        </div>

        {/* ── Form ── */}
        <div className="order-last lg:order-first">
          <form onSubmit={handleSubmit} className="space-y-6" noValidate>

            {/* Contact Information */}
            <div>
              <h2 className="text-xl font-bold mb-1">Contact Information</h2>
              <p className="text-sm text-gray-500 mb-4">
                <Mail size={13} className="inline mr-1" />Email and
                <Phone size={13} className="inline mx-1" />phone are required to confirm your order.
              </p>

              <div className="space-y-4">
                {/* Email */}
                <div>
                  <label className="block text-sm font-semibold mb-1">
                    Email <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="email"
                    name="email"
                    placeholder="you@example.com"
                    value={formData.email}
                    onChange={handleChange}
                    className={inputClass('email')}
                  />
                  <Field name="email" error={errors.email} />
                  {!errors.email && formData.email && (
                    <p className="text-xs text-gray-400 mt-1">📧 Order confirmation will be sent here</p>
                  )}
                </div>

                {/* Name */}
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-sm font-semibold mb-1">First Name <span className="text-red-500">*</span></label>
                    <input type="text" name="firstName" placeholder="Rahul" value={formData.firstName} onChange={handleChange} className={inputClass('firstName')} />
                    <Field name="firstName" error={errors.firstName} />
                  </div>
                  <div>
                    <label className="block text-sm font-semibold mb-1">Last Name <span className="text-red-500">*</span></label>
                    <input type="text" name="lastName" placeholder="Sharma" value={formData.lastName} onChange={handleChange} className={inputClass('lastName')} />
                    <Field name="lastName" error={errors.lastName} />
                  </div>
                </div>

                {/* Phone */}
                <div>
                  <label className="block text-sm font-semibold mb-1">
                    Phone Number <span className="text-red-500">*</span>
                  </label>
                  <div className="flex gap-2">
                    <span className="flex items-center px-3 py-3 border border-gray-300 rounded-md bg-gray-50 text-sm font-semibold text-gray-600 select-none">
                      +91
                    </span>
                    <input
                      type="tel"
                      name="phone"
                      placeholder="98765 43210"
                      value={formData.phone}
                      onChange={handleChange}
                      maxLength={10}
                      className={`flex-1 px-4 py-3 border rounded-md focus:outline-none focus:ring-2 transition ${errors.phone ? 'border-red-400 focus:ring-red-300' : 'border-gray-300 focus:ring-black'}`}
                    />
                  </div>
                  <Field name="phone" error={errors.phone} />
                </div>
              </div>
            </div>

            {/* Shipping Address */}
            <div>
              <h2 className="text-xl font-bold mb-4">Shipping Address</h2>
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-semibold mb-1">Address <span className="text-red-500">*</span></label>
                  <textarea name="address" placeholder="House/Flat No., Street, Area" rows={3} value={formData.address} onChange={handleChange} className={inputClass('address')} />
                  <Field name="address" error={errors.address} />
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-sm font-semibold mb-1">City <span className="text-red-500">*</span></label>
                    <input type="text" name="city" placeholder="Bangalore" value={formData.city} onChange={handleChange} className={inputClass('city')} />
                    <Field name="city" error={errors.city} />
                  </div>
                  <div>
                    <label className="block text-sm font-semibold mb-1">State <span className="text-red-500">*</span></label>
                    <input type="text" name="state" placeholder="Karnataka" value={formData.state} onChange={handleChange} className={inputClass('state')} />
                    <Field name="state" error={errors.state} />
                  </div>
                </div>
                <div>
                  <label className="block text-sm font-semibold mb-1">PIN Code <span className="text-red-500">*</span></label>
                  <input type="text" name="pincode" placeholder="560001" maxLength={6} value={formData.pincode} onChange={handleChange} className={inputClass('pincode')} />
                  <Field name="pincode" error={errors.pincode} />
                </div>
              </div>
            </div>

            {/* Payment Method */}
            <div>
              <h2 className="text-xl font-bold mb-4">Payment Method</h2>
              <div className="space-y-3">
                {[
                  { value: 'upi',        label: '📱 UPI (GPay, PhonePe, Paytm)' },
                  { value: 'card',       label: '💳 Credit / Debit Card' },
                  { value: 'netbanking', label: '🏦 Net Banking' },
                  { value: 'cod',        label: '💵 Cash on Delivery' },
                ].map(method => (
                  <label key={method.value} className={`flex items-center gap-3 p-3 sm:p-4 border-2 rounded-md cursor-pointer transition ${formData.paymentMethod === method.value ? 'border-black bg-gray-50' : 'border-gray-200 hover:border-gray-400'}`}>
                    <input type="radio" name="paymentMethod" value={method.value} checked={formData.paymentMethod === method.value} onChange={handleChange} className="w-4 h-4 flex-shrink-0" />
                    <span className="text-sm sm:text-base">{method.label}</span>
                  </label>
                ))}
              </div>
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="w-full py-4 bg-black text-white font-bold rounded-md hover:bg-gray-800 transition text-base sm:text-lg disabled:bg-gray-400 disabled:cursor-not-allowed"
            >
              {submitting ? 'Placing Order...' : `Place Order — ${formatPrice(total)}`}
            </button>

            <p className="text-xs text-center text-gray-400">
              By placing this order you agree to our terms. A confirmation email will be sent to your email address.
            </p>
          </form>
        </div>

      </div>
    </div>
  )
}
