import { useEffect, useRef } from 'react'
import { generateInkModCSS } from '../epub/inject'

// Xteink X4 screen dimensions (portrait)
const X4 = { width: 758, height: 1024 }
const SCALE = 0.65

export default function Preview({ chapter, settings }) {
  const iframeRef = useRef(null)
  const blobUrlRef = useRef(null)

  useEffect(() => {
    const iframe = iframeRef.current
    if (!chapter || !iframe) return

    const css = generateInkModCSS(settings)
    const styleBlock = `<style>\n${css}\n</style>`

    let html = chapter.text

    if (html.includes('</head>')) {
      html = html.replace('</head>', `${styleBlock}\n</head>`)
    } else if (html.match(/<body[^>]*>/)) {
      html = html.replace(/(<body[^>]*>)/, `${styleBlock}\n$1`)
    } else {
      html = `<html><head>${styleBlock}</head><body>${html}</body></html>`
    }

    if (blobUrlRef.current) {
      URL.revokeObjectURL(blobUrlRef.current)
    }

    const blob = new Blob([html], { type: 'text/html' })
    const url = URL.createObjectURL(blob)
    blobUrlRef.current = url
    iframe.src = url

    return () => {
      URL.revokeObjectURL(url)
      blobUrlRef.current = null
    }
  }, [chapter, settings])

  const containerStyle = {
    width: X4.width * SCALE,
    height: X4.height * SCALE,
    overflow: 'hidden',
    position: 'relative',
    flexShrink: 0,
  }

  const iframeStyle = {
    width: X4.width,
    height: X4.height,
    transform: `scale(${SCALE})`,
    transformOrigin: 'top left',
    border: 'none',
    display: 'block',
    background: '#f5f0e8',
  }

  return (
    <div className="device-frame">
      <div className="device-label">Xteink X4 — {Math.round(SCALE * 100)}%</div>
      <div style={containerStyle}>
        <iframe
          ref={iframeRef}
          title="Chapter preview"
          sandbox="allow-same-origin"
          style={iframeStyle}
        />
      </div>
    </div>
  )
}
