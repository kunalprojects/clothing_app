'use client'

import { useState } from 'react'
import Image from 'next/image'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { Heart, ShoppingBag, Zap } from 'lucide-react'
import { useStore } from '@/lib/store'
import type { Product } from '@/lib/store'
import { formatPrice } from '@/lib/utils'
import { toast } from 'react-hot-toast'

interface ProductCardProps {
  product: Product
}

export function ProductCard({ product: initialProduct }: ProductCardProps) {
  const router = useRouter()

  // Always read the LIVE product from the store so stock status stays in sync
  const liveProduct        = useStore(s => s.products.find(p => p.id === initialProduct.id)) ?? initialProduct
  const addToWishlist      = useStore(s => s.addToWishlist)
  const removeFromWishlist = useStore(s => s.removeFromWishlist)
  const isInWishlist       = useStore(s => s.isInWishlist(liveProduct.id))
  const addToCart          = useStore(s => s.addToCart)

  const [showSizePicker, setShowSizePicker] = useState(false)
  const [selectedSize, setSelectedSize]     = useState('')
  const [pendingAction, setPendingAction]   = useState<'cart' | 'buy' | null>(null)

  const handleWishlistToggle = (e: React.MouseEvent) => {
    e.preventDefault()
    if (isInWishlist) {
      removeFromWishlist(liveProduct.id)
      toast.success('Removed from wishlist')
    } else {
      addToWishlist(liveProduct)
      toast.success('Added to wishlist')
    }
  }

  const openSizePicker = (e: React.MouseEvent, action: 'cart' | 'buy') => {
    e.preventDefault()
    if (!liveProduct.inStock) { toast.error('Out of stock'); return }
    setSelectedSize('')
    setPendingAction(action)
    setShowSizePicker(true)
  }

  const closeSizePicker = (e?: React.MouseEvent) => {
    e?.preventDefault()
    setShowSizePicker(false)
    setSelectedSize('')
    setPendingAction(null)
  }

  const confirmAction = (e: React.MouseEvent) => {
    e.preventDefault()
    if (!selectedSize) { toast.error('Please select a size'); return }

    addToCart(liveProduct, selectedSize, liveProduct.colors[0] ?? 'Default')
    setShowSizePicker(false)
    setSelectedSize('')

    if (pendingAction === 'buy') {
      router.push('/checkout')
    } else {
      toast.success(`Added to cart — Size ${selectedSize}`)
    }
    setPendingAction(null)
  }

  return (
    <div className="group relative">
      <Link href={`/product/${liveProduct.id}`}>
        <div className="relative aspect-[3/4] bg-gray-100 rounded-lg overflow-hidden mb-3">
          <Image
            src={liveProduct.image}
            alt={liveProduct.name}
            fill
            className={`object-cover group-hover:scale-105 transition-transform duration-300 ${!liveProduct.inStock ? 'opacity-60' : ''}`}
            unoptimized={liveProduct.image.startsWith('data:')}
          />

          {/* Badges — top left */}
          <div className="absolute top-2 left-2 flex flex-col gap-1.5">
            {!liveProduct.inStock ? (
              <span className="px-2 py-1 bg-red-600 text-white text-xs font-bold rounded shadow">OUT OF STOCK</span>
            ) : liveProduct.lowStock ? (
              <span className="px-2 py-1 bg-orange-500 text-white text-xs font-bold rounded shadow">LOW STOCK</span>
            ) : null}
            {liveProduct.isNew && liveProduct.inStock && (
              <span className="px-2 py-1 bg-black text-white text-xs font-semibold rounded">NEW</span>
            )}
            {liveProduct.isBestSeller && liveProduct.inStock && !liveProduct.lowStock && (
              <span className="px-2 py-1 bg-white text-black text-xs font-semibold rounded shadow-sm">BEST SELLER</span>
            )}
          </div>

          {/* Wishlist — top right */}
          <div className="absolute top-2 right-2 opacity-0 group-hover:opacity-100 transition-opacity">
            <button
              onClick={handleWishlistToggle}
              className={`p-2 rounded-full shadow ${isInWishlist ? 'bg-red-500 text-white' : 'bg-white text-black'} hover:scale-110 transition-transform`}
            >
              <Heart size={16} fill={isInWishlist ? 'currentColor' : 'none'} />
            </button>
          </div>

          {/* Add to Cart + Buy Now — bottom, shown on hover */}
          {liveProduct.inStock && !showSizePicker && (
            <div className="absolute bottom-2 left-2 right-2 flex gap-1.5 opacity-0 group-hover:opacity-100 transition-opacity">
              <button
                onClick={(e) => openSizePicker(e, 'cart')}
                className="flex-1 py-2 bg-white text-black text-xs font-semibold rounded-md hover:bg-gray-100 shadow flex items-center justify-center gap-1 transition"
              >
                <ShoppingBag size={13} />
                Add to Cart
              </button>
              <button
                onClick={(e) => openSizePicker(e, 'buy')}
                className="flex-1 py-2 bg-black text-white text-xs font-semibold rounded-md hover:bg-gray-800 shadow flex items-center justify-center gap-1 transition"
              >
                <Zap size={13} />
                Buy Now
              </button>
            </div>
          )}

          {/* Size Picker overlay */}
          {showSizePicker && (
            <div
              className="absolute inset-0 bg-black/70 flex flex-col items-center justify-center p-3 rounded-lg"
              onClick={(e) => e.preventDefault()}
            >
              <p className="text-white text-xs font-bold mb-2 tracking-wide uppercase">
                {pendingAction === 'buy' ? 'Buy Now — Select Size' : 'Add to Cart — Select Size'}
              </p>

              <div className="flex flex-wrap justify-center gap-1.5 mb-3">
                {['S','M','L','XL','XXL'].map((size) => {
                  const available = liveProduct.sizes.includes(size)
                  const active    = selectedSize === size
                  return (
                    <button
                      key={size}
                      onClick={(e) => { e.preventDefault(); if (available) setSelectedSize(size) }}
                      disabled={!available}
                      className={`w-10 h-9 text-xs font-bold rounded border-2 transition
                        ${active    ? 'bg-white text-black border-white' : ''}
                        ${available && !active ? 'bg-transparent text-white border-white/60 hover:border-white' : ''}
                        ${!available ? 'bg-transparent text-white/30 border-white/20 cursor-not-allowed line-through' : ''}
                      `}
                    >
                      {size}
                    </button>
                  )
                })}
              </div>

              <div className="flex gap-2 w-full">
                <button
                  onClick={closeSizePicker}
                  className="flex-1 py-1.5 text-xs font-semibold rounded bg-white/20 text-white hover:bg-white/30 transition"
                >
                  Cancel
                </button>
                <button
                  onClick={confirmAction}
                  disabled={!selectedSize}
                  className={`flex-1 py-1.5 text-xs font-bold rounded transition
                    ${selectedSize
                      ? pendingAction === 'buy'
                        ? 'bg-white text-black hover:bg-gray-100'
                        : 'bg-white text-black hover:bg-gray-100'
                      : 'bg-white/30 text-white/50 cursor-not-allowed'
                    }
                  `}
                >
                  {pendingAction === 'buy' ? '⚡ Buy Now' : '✓ Add to Cart'}
                </button>
              </div>
            </div>
          )}
        </div>

        {/* Product info */}
        <div>
          <h3 className="font-semibold text-sm sm:text-base mb-1 group-hover:underline line-clamp-2 leading-snug">
            {liveProduct.name}
          </h3>
          <p className="text-xs text-gray-500 mb-1">{liveProduct.category}</p>
          <div className="flex items-center gap-2 flex-wrap">
            <span className="font-bold text-sm sm:text-base">{formatPrice(liveProduct.price)}</span>
            {liveProduct.originalPrice && (
              <span className="text-xs text-gray-400 line-through">{formatPrice(liveProduct.originalPrice)}</span>
            )}
          </div>
          {liveProduct.rating && (
            <div className="flex items-center gap-1 mt-1">
              <div className="flex">
                {[...Array(5)].map((_, i) => (
                  <span key={i} className={`text-xs ${i < Math.floor(liveProduct.rating!) ? 'text-yellow-400' : 'text-gray-300'}`}>★</span>
                ))}
              </div>
              <span className="text-xs text-gray-500">({liveProduct.reviews})</span>
            </div>
          )}
          {!liveProduct.inStock && (
            <p className="text-xs text-red-600 font-semibold mt-1">Out of stock</p>
          )}
          {liveProduct.lowStock && liveProduct.inStock && (
            <p className="text-xs text-orange-600 font-semibold mt-1">Only {liveProduct.inventory} left!</p>
          )}
          {/* Available sizes preview */}
          {liveProduct.inStock && (
            <div className="flex gap-1 mt-1.5 flex-wrap">
              {['S','M','L','XL','XXL'].map(size => (
                liveProduct.sizes.includes(size) ? (
                  <span key={size} className="text-[10px] border border-gray-300 rounded px-1 text-gray-500">{size}</span>
                ) : null
              ))}
            </div>
          )}
        </div>
      </Link>
    </div>
  )
}
