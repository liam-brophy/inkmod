import { useEffect } from 'react'
import { FONTS } from '../fonts'

export default function FontLoader({ fontFamily }) {
  useEffect(() => {
    const font = FONTS[fontFamily]
    if (!font) return

    const attr = `data-inkmod-font`
    if (document.querySelector(`link[${attr}="${fontFamily}"]`)) return

    const url = `https://fonts.googleapis.com/css2?family=${font.googleFamily}&display=swap`
    const link = document.createElement('link')
    link.rel = 'stylesheet'
    link.href = url
    link.setAttribute(attr, fontFamily)
    document.head.appendChild(link)
  }, [fontFamily])

  return null
}
