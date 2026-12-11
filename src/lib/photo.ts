/**
 * Turns a photo from the phone camera, photo library or computer into a small square JPEG
 * stored as a data URL. It is saved straight into the product (no file storage needed), so it
 * is kept small: 480×480 at ~80% quality is roughly 30–80 KB, well under Firestore's 1 MB limit.
 */
const SIZE = 480
const MAX_BYTES = 300_000

export async function photoToDataUrl(file: File): Promise<string> {
  if (!file.type.startsWith('image/')) throw new Error('Please choose a photo.')

  let source: ImageBitmap | HTMLImageElement
  try {
    // Applies the phone's rotation (EXIF) so photos aren't sideways
    source = await createImageBitmap(file, { imageOrientation: 'from-image' })
  } catch {
    source = await loadImage(file) // e.g. HEIC on browsers without createImageBitmap support
  }

  const w = source.width
  const h = source.height
  const side = Math.min(w, h) // centre square crop, like the product thumbnails
  const canvas = document.createElement('canvas')
  canvas.width = SIZE
  canvas.height = SIZE
  const ctx = canvas.getContext('2d')
  if (!ctx) throw new Error('This browser cannot process photos.')
  ctx.fillStyle = '#ffffff'
  ctx.fillRect(0, 0, SIZE, SIZE)
  ctx.drawImage(source, (w - side) / 2, (h - side) / 2, side, side, 0, 0, SIZE, SIZE)
  if ('close' in source) source.close()

  for (const quality of [0.8, 0.65, 0.5]) {
    const url = canvas.toDataURL('image/jpeg', quality)
    if (url.length <= MAX_BYTES) return url
  }
  throw new Error('That photo is too large. Try a different one.')
}

function loadImage(file: File): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const url = URL.createObjectURL(file)
    const img = new Image()
    img.onload = () => {
      URL.revokeObjectURL(url)
      resolve(img)
    }
    img.onerror = () => {
      URL.revokeObjectURL(url)
      reject(new Error("That photo format isn't supported. Try a JPEG or PNG."))
    }
    img.src = url
  })
}

export const isUploadedPhoto = (url: string) => url.startsWith('data:image/')
