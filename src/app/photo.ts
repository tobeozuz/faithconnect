/** Makes a photo small enough to store with a post or profile. `square` crops to the middle. */
export async function shrink(file: File, max = 1000, square = false) {
  const img = await createImageBitmap(file)
  const side = Math.min(img.width, img.height)
  const [sx, sy, sw, sh] = square ? [(img.width - side) / 2, (img.height - side) / 2, side, side] : [0, 0, img.width, img.height]
  const k = Math.min(1, max / Math.max(sw, sh))
  const c = document.createElement('canvas')
  c.width = Math.round(sw * k); c.height = Math.round(sh * k)
  const x = c.getContext('2d')!
  x.fillStyle = '#fff'; x.fillRect(0, 0, c.width, c.height); x.drawImage(img, sx, sy, sw, sh, 0, 0, c.width, c.height)
  return c.toDataURL('image/jpeg', .74)
}
