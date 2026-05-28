import { useState, useEffect, useRef, useCallback } from 'react'
import { FONTS } from '../fonts'

const DEVICES = {
  X4: { width: 480, height: 800 },
  X3: { width: 528, height: 792 },
}

// 6px side bezel, 10px top/bottom bezel per spec
const BEZEL_X = 6
const BEZEL_Y = 10

function buildPreviewHTML(rawHtml, settings, width, height) {
  const font = FONTS[settings.fontFamily]
  if (!font) return rawHtml

  const googleUrl = `https://fonts.googleapis.com/css2?family=${font.googleFamily}&display=swap`

  const css = `
@import url('${googleUrl}');

*, *::before, *::after {
  color: #1a1a18 !important;
  background: transparent !important;
  -webkit-font-smoothing: grayscale !important;
  text-rendering: optimizeLegibility !important;
  box-sizing: border-box !important;
}

html {
  width: ${width}px !important;
  height: ${height}px !important;
  overflow: hidden !important;
  margin: 0 !important;
  padding: 0 !important;
}

body {
  width: ${width}px !important;
  height: ${height}px !important;
  overflow: hidden !important;
  margin: 0 !important;
  padding: ${settings.margins}px !important;
  background: #f0ece4 !important;
  font-family: ${font.stack} !important;
  font-size: ${settings.fontSize}px !important;
  line-height: ${settings.lineHeight} !important;
  color: #1a1a18 !important;
}

p, li, blockquote {
  font-family: ${font.stack} !important;
  font-size: ${settings.fontSize}px !important;
  line-height: ${settings.lineHeight} !important;
  margin-bottom: ${settings.paragraphSpacing}em !important;
  margin-top: 0 !important;
}

h1, h2, h3, h4, h5, h6 {
  font-family: ${font.stack} !important;
  color: #1a1a18 !important;
}

a {
  color: #1a1a18 !important;
  text-decoration: none !important;
}

img {
  filter: grayscale(100%) !important;
  max-width: 100% !important;
  height: auto !important;
}

::-webkit-scrollbar { display: none !important; }
`

  const styleBlock = `<style>${css}</style>`
  let html = rawHtml

  if (html.includes('</head>')) {
    html = html.replace('</head>', `${styleBlock}\n</head>`)
  } else if (html.match(/<body[^>]*>/)) {
    html = html.replace(/(<body[^>]*>)/, `${styleBlock}\n$1`)
  } else {
    html = `<html><head>${styleBlock}</head><body>${html}</body></html>`
  }

  return html
}

export default function Preview({ book, currentChapter, onChapterChange, settings }) {
  const [device, setDevice] = useState('X4')
  const [page, setPage] = useState(0)
  const [totalPages, setTotalPages] = useState(1)
  const [scale, setScale] = useState(0.8)

  const containerRef = useRef(null)
  const iframeRef = useRef(null)
  const blobUrlRef = useRef(null)
  // Refs for stable event handler closures
  const pageRef = useRef(0)
  const totalPagesRef = useRef(1)

  pageRef.current = page
  totalPagesRef.current = totalPages

  const { width, height } = DEVICES[device]
  const bezelW = width + BEZEL_X * 2
  const bezelH = height + BEZEL_Y * 2

  // Dynamic scale: fit the device+bezel inside the available container
  useEffect(() => {
    const el = containerRef.current
    if (!el) return

    const compute = () => {
      // Reserve space for status bar (~32px) and page nav (~48px) and padding (48px)
      const availW = el.clientWidth - 48
      const availH = el.clientHeight - 128
      const s = Math.min(availW / bezelW, availH / bezelH, 1)
      setScale(Math.max(0.3, parseFloat(s.toFixed(2))))
    }

    compute()
    const ro = new ResizeObserver(compute)
    ro.observe(el)
    return () => ro.disconnect()
  }, [bezelW, bezelH])

  // Build iframe HTML whenever book, chapter, settings, or device changes
  useEffect(() => {
    if (!book || !iframeRef.current) return

    const item = book.spine[currentChapter]
    if (!item) return

    const bytes = book.files[item.href]
    if (!bytes) return

    const rawHtml = new TextDecoder('utf-8').decode(bytes)
    const previewHtml = buildPreviewHTML(rawHtml, settings, width, height)

    if (blobUrlRef.current) URL.revokeObjectURL(blobUrlRef.current)

    const blob = new Blob([previewHtml], { type: 'text/html' })
    const url = URL.createObjectURL(blob)
    blobUrlRef.current = url
    iframeRef.current.src = url

    return () => {
      if (blobUrlRef.current === url) {
        URL.revokeObjectURL(url)
        blobUrlRef.current = null
      }
    }
  }, [book, currentChapter, settings, width, height])

  // After iframe loads: wrap content in a pager div and set up CSS columns
  const handleIframeLoad = useCallback(() => {
    const iframe = iframeRef.current
    if (!iframe?.contentDocument?.body) return

    const doc = iframe.contentDocument
    const body = doc.body

    // Read actual content dimensions from computed styles
    const cs = iframe.contentWindow.getComputedStyle(body)
    const pl = parseFloat(cs.paddingLeft)
    const pr = parseFloat(cs.paddingRight)
    const pt = parseFloat(cs.paddingTop)
    const pb = parseFloat(cs.paddingBottom)
    const cw = body.clientWidth - pl - pr
    const ch = body.clientHeight - pt - pb

    // Wrap body content in a single pager element
    let pager = doc.getElementById('inkmod-pager')
    if (!pager) {
      pager = doc.createElement('div')
      pager.id = 'inkmod-pager'
      while (body.firstChild) pager.appendChild(body.firstChild)
      body.appendChild(pager)
    }

    Object.assign(pager.style, {
      height: `${ch}px`,
      columnWidth: `${cw}px`,
      columnGap: '0',
      columnFill: 'auto',
      transform: 'translateX(0)',
    })

    const measure = () => {
      const total = Math.max(1, Math.ceil(pager.scrollWidth / cw))
      setTotalPages(total)
      totalPagesRef.current = total
    }

    measure()
    // Refine after fonts finish loading (Google Fonts may shift layout)
    doc.fonts?.ready?.then(measure)

    setPage(0)
    pageRef.current = 0
  }, [])

  // Translate pager to show a specific page (no iframe reload)
  const goToPage = useCallback((target) => {
    const iframe = iframeRef.current
    if (!iframe?.contentDocument?.body) return

    const pager = iframe.contentDocument.getElementById('inkmod-pager')
    if (!pager) return

    const cs = iframe.contentWindow.getComputedStyle(iframe.contentDocument.body)
    const cw = iframe.contentDocument.body.clientWidth
      - parseFloat(cs.paddingLeft)
      - parseFloat(cs.paddingRight)

    pager.style.transform = `translateX(-${target * cw}px)`
    setPage(target)
    pageRef.current = target
  }, [])

  const handleNext = useCallback(() => {
    const pg = pageRef.current
    const total = totalPagesRef.current

    if (pg < total - 1) {
      goToPage(pg + 1)
    } else if (book && currentChapter < book.spine.length - 1) {
      onChapterChange(currentChapter + 1)
    }
  }, [book, currentChapter, onChapterChange, goToPage])

  const handlePrev = useCallback(() => {
    if (pageRef.current > 0) {
      goToPage(pageRef.current - 1)
    } else if (currentChapter > 0) {
      onChapterChange(currentChapter - 1)
    }
  }, [currentChapter, onChapterChange, goToPage])

  // Keyboard navigation — skip when a form control is focused
  useEffect(() => {
    const onKey = e => {
      const tag = document.activeElement?.tagName
      if (tag === 'INPUT' || tag === 'SELECT' || tag === 'TEXTAREA') return
      if (e.key === 'ArrowRight') { e.preventDefault(); handleNext() }
      if (e.key === 'ArrowLeft') { e.preventDefault(); handlePrev() }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [handleNext, handlePrev])

  const scalePct = Math.round(scale * 100)
  const isAtStart = page === 0 && currentChapter === 0
  const isAtEnd = book && page >= totalPages - 1 && currentChapter >= book.spine.length - 1

  return (
    <div className="preview-outer" ref={containerRef}>
      <div className="preview-status-bar">
        <span className="preview-device-label">XTEINK {device} &mdash; {scalePct}%</span>
        <div className="device-toggle">
          {Object.keys(DEVICES).map(d => (
            <button
              key={d}
              className={`device-toggle-btn${device === d ? ' device-toggle-btn--active' : ''}`}
              onClick={() => { setDevice(d); setPage(0) }}
            >
              {d}
            </button>
          ))}
        </div>
      </div>

      <div className="preview-main">
        {/* Ghost element sized to the scaled device so flexbox centers correctly */}
        <div style={{ width: bezelW * scale, height: bezelH * scale, position: 'relative', flexShrink: 0 }}>
          <div
            className="device-bezel"
            style={{
              width: bezelW,
              height: bezelH,
              transform: `scale(${scale})`,
              transformOrigin: 'top left',
              position: 'absolute',
              top: 0,
              left: 0,
            }}
          >
            <div className="device-screen" style={{ filter: 'grayscale(100%)' }}>
              <iframe
                ref={iframeRef}
                title="Chapter preview"
                sandbox="allow-same-origin"
                onLoad={handleIframeLoad}
                style={{ width, height, border: 'none', display: 'block' }}
              />
            </div>
          </div>
        </div>
      </div>

      <nav className="page-nav">
        <button
          className="nav-btn"
          onClick={handlePrev}
          disabled={isAtStart}
          aria-label="Previous page"
        >
          &#8592;
        </button>
        <span className="page-count">Page {page + 1} / {totalPages}</span>
        <button
          className="nav-btn"
          onClick={handleNext}
          disabled={!!isAtEnd}
          aria-label="Next page"
        >
          &#8594;
        </button>
      </nav>
    </div>
  )
}
