'use client'

import { useState, use, Suspense } from 'react'
import Image from 'next/image'
import { useRouter } from 'next/navigation'
import { reviews as allReviews } from '@/lib/data'
import { useStore } from '@/lib/store'
import { formatPrice } from '@/lib/utils'
import { Heart, Share2, TruckIcon, RefreshCw, Shield, ChevronDown, ChevronUp, Zap } from 'lucide-react'
import { ProductCard } from '@/components/ProductCard'
import { toast } from 'react-hot-toast'

function ProductContent({ params }: { params: Promise<{ id: string }> }) {
  const resolvedParams = use(params)
  const router = useRouter()
  const allProducts = useStore(state => state.products)
  const product = allProducts.find(p => p.id === resolvedParams.id)

  const [selectedSize, setSelectedSize] = useState<string>('')
  const [showSizeChart, setShowSizeChart] = useState(false)
  const [quantity, setQuantity] = useState(1)

  const addToCart = useStore(state => state.addToCart)
  const addToWishlist = useStore(state => state.addToWishlist)
  const removeFromWishlist = useStore(state => state.removeFromWishlist)
  const isInWishlist = useStore(state => product ? state.isInWishlist(product.id) : false)

  if (!product) {
    return (
      <div className="container mx-auto px-4 py-20 text-center">
        <h1 className="text-2xl font-bold mb-4">Product not found</h1>
        <a href="/shop" className="text-blue-600 hover:underline">
          Continue Shopping
        </a>
      </div>
    )
  }

  const relatedProducts = allProducts
    .filter(p => p.category === product.category && p.id !== product.id)
    .slice(0, 4)

  const handleAddToCart = () => {
    if (!selectedSize) {
      toast.error('Please select a size')
      return
    }
    for (let i = 0; i < quantity; i++) {
      addToCart(product, selectedSize, product.colors[0] ?? 'Default')
    }
    toast.success('Added to cart!')
  }

  const handleBuyNow = () => {
    if (!selectedSize) {
      toast.error('Please select a size first')
      return
    }
    for (let i = 0; i < quantity; i++) {
      addToCart(product, selectedSize, product.colors[0] ?? 'Default')
    }
    router.push('/checkout')
  }

  const handleWishlistToggle = () => {
    if (isInWishlist) {
      removeFromWishlist(product.id)
      toast.success('Removed from wishlist')
    } else {
      addToWishlist(product)
      toast.success('Added to wishlist')
    }
  }

  return (
    <div className="container mx-auto px-4 py-8">
      <div className="grid md:grid-cols-2 gap-12 mb-16">
        {/* Product Images */}
        <div className="space-y-4">
          <div className="relative aspect-[3/4] bg-gray-100 rounded-lg overflow-hidden">
            <Image
              src={product.image}
              alt={product.name}
              fill
              className="object-cover"
              priority
            />
          </div>
          <div className="grid grid-cols-4 gap-2">
            {[1, 2, 3, 4].map((i) => (
              <div key={i} className="relative aspect-square bg-gray-100 rounded-md overflow-hidden cursor-pointer hover:opacity-75 transition">
                <Image
                  src={product.image}
                  alt={`${product.name} ${i}`}
                  fill
                  className="object-cover"
                />
              </div>
            ))}
          </div>
        </div>

        {/* Product Info */}
        <div>
          {product.isNew && (
            <span className="inline-block px-3 py-1 bg-black text-white text-sm font-semibold rounded mb-4">
              NEW ARRIVAL
            </span>
          )}
          <h1 className="text-3xl font-bold mb-2">{product.name}</h1>
          
          {product.rating && (
            <div className="flex items-center gap-2 mb-4">
              <div className="flex text-yellow-400">
                {[...Array(5)].map((_, i) => (
                  <span key={i} className={i < Math.floor(product.rating!) ? '' : 'text-gray-300'}>
                    ★
                  </span>
                ))}
              </div>
              <span className="text-gray-600">
                {product.rating} ({product.reviews} reviews)
              </span>
            </div>
          )}

          <div className="flex items-center gap-4 mb-6">
            <span className="text-3xl font-bold">{formatPrice(product.price)}</span>
            {product.originalPrice && (
              <>
                <span className="text-xl text-gray-400 line-through">
                  {formatPrice(product.originalPrice)}
                </span>
                <span className="px-2 py-1 bg-red-100 text-red-600 text-sm font-semibold rounded">
                  {Math.round((1 - product.price / product.originalPrice) * 100)}% OFF
                </span>
              </>
            )}
          </div>

          {!product.inStock && (
            <div className="mb-6 p-4 bg-red-50 border border-red-200 rounded-md">
              <p className="text-red-600 font-bold">⛔ Out of Stock</p>
              <p className="text-sm text-red-500 mt-1">This product is currently unavailable.</p>
            </div>
          )}

          {product.lowStock && product.inStock && (
            <div className="mb-6 p-4 bg-orange-50 border border-orange-200 rounded-md">
              <p className="text-orange-600 font-bold">⚡ Only {product.inventory} left in stock!</p>
              <p className="text-sm text-orange-500 mt-1">Order soon before it sells out.</p>
            </div>
          )}

          {/* Size Selection */}
          <div className="mb-6">
            <div className="flex items-center justify-between mb-3">
              <label className="font-semibold">
                Size: {selectedSize && <span className="font-normal text-gray-600">{selectedSize}</span>}
              </label>
              <button
                onClick={() => setShowSizeChart(!showSizeChart)}
                className="text-sm underline flex items-center gap-1"
              >
                Size Chart {showSizeChart ? <ChevronUp size={16} /> : <ChevronDown size={16} />}
              </button>
            </div>
            <div className="flex flex-wrap gap-2">
              {['S','M','L','XL','XXL'].map((size) => {
                const available = product.sizes.includes(size)
                const selected  = selectedSize === size
                return (
                  <button
                    key={size}
                    onClick={() => available && setSelectedSize(size)}
                    disabled={!available}
                    className={`w-14 py-2 border-2 rounded-md text-sm font-semibold transition relative
                      ${selected  ? 'border-black bg-black text-white' : ''}
                      ${available && !selected ? 'border-gray-300 hover:border-black' : ''}
                      ${!available ? 'border-gray-200 text-gray-300 cursor-not-allowed bg-gray-50' : ''}
                    `}
                  >
                    {size}
                    {/* Strike-through line for unavailable sizes */}
                    {!available && (
                      <span className="absolute inset-0 flex items-center justify-center pointer-events-none">
                        <span className="w-full border-t border-gray-300 absolute" style={{transform:'rotate(-45deg)'}} />
                      </span>
                    )}
                  </button>
                )
              })}
            </div>
            <p className="text-xs text-gray-400 mt-2">Grayed out sizes are not available for this product.</p>
            {showSizeChart && (
              <div className="mt-4 p-4 bg-gray-50 rounded-md">
                <p className="text-sm text-gray-600">
                  Model is 5&apos;8&quot; and wearing size M. Check our detailed size guide for measurements.
                </p>
              </div>
            )}
          </div>

          {/* Quantity */}
          <div className="mb-6">
            <label className="block font-semibold mb-3">Quantity</label>
            <div className="flex items-center gap-3">
              <button
                onClick={() => setQuantity(Math.max(1, quantity - 1))}
                className="px-3 py-2 border border-gray-300 rounded-md hover:bg-gray-100"
              >
                -
              </button>
              <span className="w-12 text-center">{quantity}</span>
              <button
                onClick={() => setQuantity(quantity + 1)}
                className="px-3 py-2 border border-gray-300 rounded-md hover:bg-gray-100"
              >
                +
              </button>
            </div>
          </div>

          {/* Action Buttons */}
          <div className="space-y-3 mb-8">
            <button
              onClick={handleBuyNow}
              disabled={!product.inStock}
              className="w-full py-4 bg-black text-white font-bold rounded-md hover:bg-gray-800 transition disabled:bg-gray-300 disabled:cursor-not-allowed flex items-center justify-center gap-2 text-base"
            >
              <Zap size={20} />
              {!product.inStock ? 'Out of Stock' : !selectedSize ? 'Select Size to Buy Now' : 'Buy Now'}
            </button>
            <button
              onClick={handleAddToCart}
              disabled={!product.inStock}
              className="w-full py-3 border-2 border-black text-black font-semibold rounded-md hover:bg-gray-50 transition disabled:border-gray-300 disabled:text-gray-400 disabled:cursor-not-allowed"
            >
              {!product.inStock ? 'Out of Stock' : !selectedSize ? 'Select a Size to Add to Cart' : 'Add to Cart'}
            </button>
            <div className="flex gap-3">
              <button
                onClick={handleWishlistToggle}
                className="flex-1 py-3 border-2 border-gray-300 rounded-md font-semibold hover:border-black transition flex items-center justify-center gap-2"
              >
                <Heart size={20} fill={isInWishlist ? 'currentColor' : 'none'} className={isInWishlist ? 'text-red-500' : ''} />
                {isInWishlist ? 'Wishlisted' : 'Add to Wishlist'}
              </button>
              <button className="py-3 px-4 border-2 border-gray-300 rounded-md hover:border-black transition">
                <Share2 size={20} />
              </button>
            </div>
          </div>

          {/* Size required hint */}
          {!selectedSize && product.inStock && (
            <p className="text-xs text-orange-600 font-medium -mt-5 mb-6">
              ↑ Select a size above to enable checkout
            </p>
          )}

          {/* Features */}
          <div className="space-y-3 text-sm">
            <div className="flex items-center gap-3">
              <TruckIcon size={20} />
              <span>Free shipping on orders over ₹1,999</span>
            </div>
            <div className="flex items-center gap-3">
              <RefreshCw size={20} />
              <span>Easy returns within 7 days</span>
            </div>
            <div className="flex items-center gap-3">
              <Shield size={20} />
              <span>100% authentic products</span>
            </div>
          </div>

          {/* Product Details Accordion */}
          <div className="mt-8 border-t border-gray-200 pt-6 space-y-4">
            <details className="group">
              <summary className="cursor-pointer font-semibold flex items-center justify-between">
                Fabric & Care
                <ChevronDown className="group-open:rotate-180 transition" size={20} />
              </summary>
              <div className="mt-3 text-gray-600 text-sm">
                <p>• 100% Premium Cotton</p>
                <p>• Machine wash cold, tumble dry low</p>
                <p>• Do not bleach or iron directly on print</p>
              </div>
            </details>
            <details className="group">
              <summary className="cursor-pointer font-semibold flex items-center justify-between">
                Fit Guide
                <ChevronDown className="group-open:rotate-180 transition" size={20} />
              </summary>
              <div className="mt-3 text-gray-600 text-sm">
                <p>• Oversized fit for a relaxed look</p>
                <p>• Model is 5'8" and wearing size M</p>
                <p>• Size up for an even baggier fit</p>
              </div>
            </details>
          </div>
        </div>
      </div>

      {/* Reviews Section */}
      <div className="border-t border-gray-200 pt-12 mb-12">
        <h2 className="text-2xl font-bold mb-6">Customer Reviews</h2>
        <div className="grid md:grid-cols-3 gap-6">
          {allReviews.slice(0, 3).map((review) => (
            <div key={review.id} className="border border-gray-200 rounded-lg p-6">
              <div className="flex items-center gap-3 mb-4">
                <div className="relative w-10 h-10 rounded-full overflow-hidden">
                  <Image
                    src={review.image}
                    alt={review.name}
                    fill
                    className="object-cover"
                  />
                </div>
                <div>
                  <p className="font-semibold">{review.name}</p>
                  <div className="flex text-yellow-400">
                    {[...Array(review.rating)].map((_, i) => (
                      <span key={i}>★</span>
                    ))}
                  </div>
                </div>
              </div>
              <p className="text-gray-600">{review.comment}</p>
              {review.verified && (
                <p className="text-sm text-green-600 mt-2">✓ Verified Purchase</p>
              )}
            </div>
          ))}
        </div>
      </div>

      {/* Related Products */}
      {relatedProducts.length > 0 && (
        <div className="border-t border-gray-200 pt-12">
          <h2 className="text-2xl font-bold mb-6">Complete the Look</h2>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
            {relatedProducts.map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
        </div>
      )}
    </div>
  )
}

export default function ProductPage({ params }: { params: Promise<{ id: string }> }) {
  return (
    <Suspense fallback={
      <div className="container mx-auto px-4 py-20 text-center">
        <p>Loading product...</p>
      </div>
    }>
      <ProductContent params={params} />
    </Suspense>
  )
}
