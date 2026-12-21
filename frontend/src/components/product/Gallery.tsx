import { useEffect, useMemo, useState } from 'react'
import { ProductImage } from '../ui/ProductImage'

export function Gallery({ images, alt }: { images: string[]; alt: string }) {
  const unique = useMemo(() => Array.from(new Set(images.filter(Boolean))), [images])
  const [active, setActive] = useState(0)

  useEffect(() => {
    setActive(0)
  }, [unique.join('|')])

  if (unique.length === 0) {
    return <ProductImage src={null} alt={alt} ratio="aspect-[4/5]" />
  }

  return (
    <div className="flex flex-col gap-3">
      <ProductImage src={unique[active]} alt={alt} ratio="aspect-[4/5]" eager fit="contain" className="bg-paper-deep" />

      {unique.length > 1 && (
        <div className="grid grid-cols-4 gap-3">
          {unique.map((image, index) => (
            <button
              key={image}
              type="button"
              onClick={() => setActive(index)}
              aria-label={`View image ${index + 1}`}
              className={`border transition-colors ${
                index === active ? 'border-ink' : 'border-transparent hover:border-line-strong'
              }`}
            >
              <ProductImage src={image} alt={`${alt} ${index + 1}`} ratio="aspect-square" fit="contain" className="bg-paper-deep" />
            </button>
          ))}
        </div>
      )}
    </div>
  )
}
