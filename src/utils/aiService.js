/**
 * Extract the raw base64 string (without the data URL prefix).
 */
function stripDataUrl(dataUrl) {
  return dataUrl.replace(/^data:[^;]+;base64,/, '')
}

/**
 * Remove the background from an image using remove.bg.
 * @param {string} base64Image - base64 data URL
 * @returns {Promise<string|null>} base64 data URL with transparent background, or null on failure
 */
export async function removeBg(base64Image) {
  const apiKey = import.meta.env.VITE_REMOVEBG_API_KEY
  if (!apiKey || apiKey === 'your_key_here') return null

  try {
    const base64 = stripDataUrl(base64Image)
    const formData = new FormData()
    formData.append('image_file_b64', base64)
    formData.append('size', 'auto')

    const response = await fetch('https://api.remove.bg/v1.0/removebg', {
      method: 'POST',
      headers: {
        'X-Api-Key': apiKey,
      },
      body: formData,
    })

    if (!response.ok) return null

    const blob = await response.blob()
    return new Promise((resolve) => {
      const reader = new FileReader()
      reader.onloadend = () => resolve(reader.result)
      reader.readAsDataURL(blob)
    })
  } catch {
    return null
  }
}

/**
 * Remove the background from an image using remove.bg API.
 * @param {string} base64Image - base64 data URL
 * @returns {Promise<string|null>} base64 data URL (PNG, transparent background), or null on failure
 */
export async function removeBackground(base64Image) {
  const apiKey = import.meta.env.VITE_REMOVEBG_API_KEY
  if (!apiKey || apiKey === 'your_key_here') return null

  try {
    const base64 = stripDataUrl(base64Image)
    const formData = new FormData()
    formData.append('image_file_b64', base64)
    formData.append('size', 'auto')

    const response = await fetch('https://api.remove.bg/v1.0/removebg', {
      method: 'POST',
      headers: {
        'X-Api-Key': apiKey,
      },
      body: formData,
    })

    if (!response.ok) return null

    // Force blob type to image/png — remove.bg sometimes returns
    // application/octet-stream which would corrupt the data URL prefix.
    const rawBlob = await response.blob()
    const pngBlob = new Blob([rawBlob], { type: 'image/png' })

    return new Promise((resolve) => {
      const reader = new FileReader()
      reader.onloadend = () => {
        const result = reader.result
        // Belt-and-suspenders: ensure the prefix is correct
        if (typeof result === 'string' && !result.startsWith('data:image/png')) {
          const b64 = result.split(',')[1]
          resolve(b64 ? `data:image/png;base64,${b64}` : null)
        } else {
          resolve(result || null)
        }
      }
      reader.readAsDataURL(pngBlob)
    })
  } catch {
    return null
  }
}

/**
 * Estimate calories for a food item using Claude.
 * @param {string} foodName
 * @returns {Promise<number|null>} estimated calories, or null on failure
 */
export async function estimateCalories(foodName) {
  const apiKey = import.meta.env.VITE_ANTHROPIC_API_KEY
  if (!apiKey || apiKey === 'your_key_here') return null

  try {
    const response = await fetch('https://api.anthropic.com/v1/messages', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'x-api-key': apiKey,
        'anthropic-version': '2023-06-01',
        'anthropic-dangerous-direct-browser-access': 'true',
      },
      body: JSON.stringify({
        model: 'claude-haiku-4-5-20251001',
        max_tokens: 16,
        messages: [
          {
            role: 'user',
            content: `Estimate the calories for one typical serving of: ${foodName}. Reply with ONLY a number, no units, no explanation.`,
          },
        ],
      }),
    })

    if (!response.ok) return null
    const data = await response.json()
    const text = data?.content?.[0]?.text?.trim() || ''
    const num = parseInt(text.replace(/[^0-9]/g, ''), 10)
    return isNaN(num) ? null : num
  } catch {
    return null
  }
}
