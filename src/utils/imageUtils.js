/**
 * Compress an image file and return a base64 data URL.
 * @param {File} file
 * @param {number} maxWidth
 * @returns {Promise<string>} base64 data URL
 */
export function compressImage(file, maxWidth = 800) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader()
    reader.onload = (e) => {
      const img = new Image()
      img.onload = () => {
        const canvas = document.createElement('canvas')
        let { width, height } = img
        if (width > maxWidth) {
          height = Math.round((height * maxWidth) / width)
          width = maxWidth
        }
        canvas.width = width
        canvas.height = height
        const ctx = canvas.getContext('2d')
        ctx.drawImage(img, 0, 0, width, height)
        resolve(canvas.toDataURL('image/jpeg', 0.82))
      }
      img.onerror = reject
      img.src = e.target.result
    }
    reader.onerror = reject
    reader.readAsDataURL(file)
  })
}

/**
 * Convert a File to a base64 data URL (no compression).
 * @param {File} file
 * @returns {Promise<string>} base64 data URL
 */
export function fileToBase64(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader()
    reader.onload = (e) => resolve(e.target.result)
    reader.onerror = reject
    reader.readAsDataURL(file)
  })
}

/**
 * Crop a sticker image so the subject is centered and fills the frame.
 * Preserves PNG transparency throughout — never fills with white.
 *
 * @param {string} dataUrl - base64 data URL (PNG with transparent bg, or JPEG)
 * @returns {Promise<string>} cropped square PNG data URL
 */
export function cropToSubject(dataUrl) {
  return new Promise((resolve) => {
    const img = new Image()
    img.onload = () => {
      const src = document.createElement('canvas')
      src.width = img.width
      src.height = img.height
      const sctx = src.getContext('2d')
      // 关键：不填充任何背景，保持透明
      sctx.clearRect(0, 0, src.width, src.height)
      sctx.drawImage(img, 0, 0)

      const pixels = sctx.getImageData(0, 0, src.width, src.height).data
      let minX = src.width, maxX = 0, minY = src.height, maxY = 0
      let hasTransparent = false

      for (let y = 0; y < src.height; y++) {
        for (let x = 0; x < src.width; x++) {
          const alpha = pixels[(y * src.width + x) * 4 + 3]
          if (alpha < 250) hasTransparent = true
          if (alpha > 10) {
            if (x < minX) minX = x
            if (x > maxX) maxX = x
            if (y < minY) minY = y
            if (y > maxY) maxY = y
          }
        }
      }

      // 如果没有透明区域（普通JPEG），裁中央75%
      if (!hasTransparent) {
        const side = Math.min(src.width, src.height) * 0.75
        minX = Math.floor((src.width - side) / 2)
        maxX = Math.floor((src.width + side) / 2)
        minY = Math.floor((src.height - side) / 2)
        maxY = Math.floor((src.height + side) / 2)
      }

      // 加 15% padding
      const pw = Math.floor((maxX - minX) * 0.15)
      const ph = Math.floor((maxY - minY) * 0.15)
      const x0 = Math.max(0, minX - pw)
      const y0 = Math.max(0, minY - ph)
      const x1 = Math.min(src.width, maxX + pw)
      const y1 = Math.min(src.height, maxY + ph)
      const cw = x1 - x0
      const ch = y1 - y0

      // 输出正方形，透明背景
      const size = Math.max(cw, ch)
      const out = document.createElement('canvas')
      out.width = size
      out.height = size
      const octx = out.getContext('2d')
      octx.clearRect(0, 0, size, size) // 确保透明，不填白色
      const dx = Math.floor((size - cw) / 2)
      const dy = Math.floor((size - ch) / 2)
      octx.drawImage(src, x0, y0, cw, ch, dx, dy, cw, ch)

      resolve(out.toDataURL('image/png')) // 必须 PNG
    }
    img.onerror = () => resolve(dataUrl)
    img.src = dataUrl
  })
}

/**
 * Burn a white outline border and a natural drop shadow directly into the image.
 * Works on any PNG (transparent or opaque). Output is a PNG with extra canvas
 * space around the subject to accommodate the border and shadow.
 *
 * Technique:
 *  1. Create a pure-white silhouette of the subject (source-in composite).
 *  2. Stamp the silhouette at 24 evenly-spaced angular offsets to form the outline.
 *  3. Draw the grey drop shadow using ctx.shadow*.
 *  4. Draw the original image on top.
 *
 * @param {string} dataUrl - PNG data URL (transparent background)
 * @returns {Promise<string>} PNG data URL with border and shadow baked in
 */
export function addStickerBorder(dataUrl) {
  return new Promise((resolve) => {
    const img = new Image()
    img.onload = () => {
      const borderSize = 20   // white outline radius in px
      const padding = 40
      const shadowBlur = 32
      const shadowOffsetY = 10

      // Canvas is larger than the image to fit border + shadow
      const w = img.width + padding * 2
      const h = img.height + padding * 2 + shadowOffsetY + shadowBlur

      const canvas = document.createElement('canvas')
      canvas.width = w
      canvas.height = h
      const ctx = canvas.getContext('2d')
      ctx.clearRect(0, 0, w, h)

      const cx = padding   // image origin x on canvas
      const cy = padding   // image origin y on canvas

      // ── Step 1: build a white silhouette of the subject ──────────────────
      const silhouette = document.createElement('canvas')
      silhouette.width = img.width
      silhouette.height = img.height
      const sCtx = silhouette.getContext('2d')
      sCtx.drawImage(img, 0, 0)
      // Keep the alpha shape but fill all opaque pixels white
      sCtx.globalCompositeOperation = 'source-in'
      sCtx.fillStyle = 'white'
      sCtx.fillRect(0, 0, img.width, img.height)

      // ── Step 2: stamp silhouette at 24 angular offsets → white outline ───
      const steps = 24
      for (let i = 0; i < steps; i++) {
        const angle = (i / steps) * Math.PI * 2
        const ox = Math.round(Math.cos(angle) * borderSize)
        const oy = Math.round(Math.sin(angle) * borderSize)
        ctx.drawImage(silhouette, cx + ox, cy + oy)
      }

      // ── Step 3: draw soft grey drop shadow behind the image ──────────────
      ctx.save()
      ctx.shadowColor = 'rgba(0, 0, 0, 0.20)'
      ctx.shadowBlur = shadowBlur
      ctx.shadowOffsetX = 0
      ctx.shadowOffsetY = shadowOffsetY
      ctx.drawImage(img, cx, cy)
      ctx.restore()

      // ── Step 4: draw the original image on top ────────────────────────────
      ctx.drawImage(img, cx, cy)

      resolve(canvas.toDataURL('image/png'))
    }
    img.onerror = () => resolve(dataUrl)
    img.src = dataUrl
  })
}
