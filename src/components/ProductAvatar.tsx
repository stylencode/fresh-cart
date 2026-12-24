import { useState } from 'react'
import type { Product } from '../lib/types'
import { useHousehold } from '../context/HouseholdContext'

export default function ProductAvatar({
  product,
  size = 'h-11 w-11',
  emojiSize = 'text-xl',
}: {
  product: Pick<Product, 'imageUrl' | 'name' | 'category'>
  size?: string
  emojiSize?: string
}) {
  const { categoryMap } = useHousehold()
  // Remember which URL failed, so picking a new photo gets a fresh try
  const [failedUrl, setFailedUrl] = useState<string | null>(null)
  const showImage = Boolean(product.imageUrl) && failedUrl !== product.imageUrl
  return (
    <div className={`${size} flex shrink-0 items-center justify-center overflow-hidden rounded-xl border border-slate-200/70 bg-cream-100`}>
      {showImage ? (
        <img
          src={product.imageUrl}
          alt={product.name}
          className="h-full w-full object-cover"
          loading="lazy"
          onError={() => setFailedUrl(product.imageUrl)}
        />
      ) : (
        <span className={emojiSize} aria-hidden="true">
          {categoryMap.get(product.category)?.icon ?? '🛒'}
        </span>
      )}
    </div>
  )
}
