import { useState } from 'react'
import type { Product } from '../lib/types'

export default function ProductAvatar({
  product,
  size = 'h-11 w-11',
  emojiSize = 'text-xl',
}: {
  product: Pick<Product, 'emoji' | 'imageUrl' | 'name'>
  size?: string
  emojiSize?: string
}) {
  const [failed, setFailed] = useState(false)
  const showImage = Boolean(product.imageUrl) && !failed
  return (
    <div className={`${size} flex shrink-0 items-center justify-center overflow-hidden rounded-xl border border-slate-200/70 bg-cream-100`}>
      {showImage ? (
        <img
          src={product.imageUrl}
          alt={product.name}
          className="h-full w-full object-cover"
          loading="lazy"
          onError={() => setFailed(true)}
        />
      ) : (
        <span className={emojiSize}>{product.emoji || '🛒'}</span>
      )}
    </div>
  )
}
