export const FORMATS = {
  JPG: 'image/jpeg',
  PNG: 'image/png',
  WEBP: 'image/webp',
}

export const FORMAT_OPTIONS = Object.keys(FORMATS)

export const UPSCALE_4K = {
  width: 3840,
  height: 2160,
}

export function formatBlob(sourceBlob, format, options = {}) {
  const targetWidth = Number.isInteger(options?.width) && options.width > 0 ? options.width : null
  const targetHeight = Number.isInteger(options?.height) && options.height > 0 ? options.height : null
  const needsResize = Boolean(targetWidth && targetHeight)

  if (format === 'JPG' && !needsResize) return Promise.resolve(sourceBlob)

  return new Promise((resolve, reject) => {
    const sourceUrl = URL.createObjectURL(sourceBlob)
    const image = new Image()
    image.onload = () => {
      const canvas = document.createElement('canvas')
      const outWidth = targetWidth || image.naturalWidth
      const outHeight = targetHeight || image.naturalHeight
      canvas.width = outWidth
      canvas.height = outHeight
      const context = canvas.getContext('2d')
      if (!context) {
        URL.revokeObjectURL(sourceUrl)
        reject(new Error('Image conversion is not supported by this browser.'))
        return
      }

      if (needsResize) {
        context.imageSmoothingEnabled = true
        context.imageSmoothingQuality = 'high'
        if ('filter' in context) {
          context.filter = 'contrast(1.04) saturate(1.03)'
        }
        const srcRatio = image.naturalWidth / image.naturalHeight
        const dstRatio = outWidth / outHeight
        if (Math.abs(srcRatio - dstRatio) <= 0.03) {
          context.drawImage(image, 0, 0, outWidth, outHeight)
        } else {
          context.filter = 'none'
          context.fillStyle = '#000000'
          context.fillRect(0, 0, outWidth, outHeight)
          if ('filter' in context) {
            context.filter = 'contrast(1.04) saturate(1.03)'
          }
          const scale = Math.min(outWidth / image.naturalWidth, outHeight / image.naturalHeight)
          const drawWidth = Math.round(image.naturalWidth * scale)
          const drawHeight = Math.round(image.naturalHeight * scale)
          const offsetX = Math.round((outWidth - drawWidth) / 2)
          const offsetY = Math.round((outHeight - drawHeight) / 2)
          context.drawImage(image, offsetX, offsetY, drawWidth, drawHeight)
        }
      } else {
        context.drawImage(image, 0, 0)
      }

      const quality = format === 'PNG' ? undefined : 0.92
      canvas.toBlob(
        (blob) => {
          URL.revokeObjectURL(sourceUrl)
          if (blob) resolve(blob)
          else reject(new Error(`Could not convert this image to ${format}.`))
        },
        FORMATS[format],
        quality,
      )
    }
    image.onerror = () => {
      URL.revokeObjectURL(sourceUrl)
      reject(new Error('Could not decode this thumbnail image.'))
    }
    image.src = sourceUrl
  })
}

export function downloadBlob(blob, filename) {
  const objectUrl = URL.createObjectURL(blob)
  const link = document.createElement('a')
  link.href = objectUrl
  link.download = filename
  document.body.appendChild(link)
  link.click()
  link.remove()
  window.setTimeout(() => URL.revokeObjectURL(objectUrl), 1000)
}

export function makeZip(files) {
  const encoder = new TextEncoder()
  const crcTable = Array.from({ length: 256 }, (_, index) => {
    let value = index
    for (let bit = 0; bit < 8; bit += 1) {
      value = value & 1 ? 0xedb88320 ^ (value >>> 1) : value >>> 1
    }
    return value >>> 0
  })
  const crc32 = (data) => {
    let crc = 0xffffffff
    for (const byte of data) crc = crcTable[(crc ^ byte) & 0xff] ^ (crc >>> 8)
    return (crc ^ 0xffffffff) >>> 0
  }
  const localParts = []
  const centralParts = []
  let offset = 0
  const write16 = (view, at, value) => view.setUint16(at, value, true)
  const write32 = (view, at, value) => view.setUint32(at, value, true)

  for (const file of files) {
    const name = encoder.encode(file.name)
    const checksum = crc32(file.data)
    const localHeader = new Uint8Array(30 + name.length)
    const localView = new DataView(localHeader.buffer)
    write32(localView, 0, 0x04034b50)
    write16(localView, 4, 20)
    write16(localView, 6, 0x0800)
    write16(localView, 8, 0)
    write32(localView, 14, checksum)
    write32(localView, 18, file.data.length)
    write32(localView, 22, file.data.length)
    write16(localView, 26, name.length)
    localHeader.set(name, 30)
    localParts.push(localHeader, file.data)

    const centralHeader = new Uint8Array(46 + name.length)
    const centralView = new DataView(centralHeader.buffer)
    write32(centralView, 0, 0x02014b50)
    write16(centralView, 4, 20)
    write16(centralView, 6, 20)
    write16(centralView, 8, 0x0800)
    write16(centralView, 10, 0)
    write32(centralView, 16, checksum)
    write32(centralView, 20, file.data.length)
    write32(centralView, 24, file.data.length)
    write16(centralView, 28, name.length)
    write32(centralView, 42, offset)
    centralHeader.set(name, 46)
    centralParts.push(centralHeader)
    offset += localHeader.length + file.data.length
  }

  const centralSize = centralParts.reduce((size, part) => size + part.length, 0)
  const endRecord = new Uint8Array(22)
  const endView = new DataView(endRecord.buffer)
  write32(endView, 0, 0x06054b50)
  write16(endView, 8, files.length)
  write16(endView, 10, files.length)
  write32(endView, 12, centralSize)
  write32(endView, 16, offset)
  return new Blob([...localParts, ...centralParts, endRecord], {
    type: 'application/zip',
  })
}
