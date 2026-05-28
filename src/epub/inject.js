import { FONTS } from '../fonts'

export function generateInkModCSS(settings) {
  const font = FONTS[settings.fontFamily]
  const googleUrl = `https://fonts.googleapis.com/css2?family=${font.googleFamily}&display=swap`

  return `/* InkMod styles — applied by InkMod v1.0 */
@import url('${googleUrl}');

body, p, div, span, li, blockquote, h1, h2, h3, h4, h5, h6 {
  font-family: ${font.stack} !important;
}

body {
  font-size: ${settings.fontSize}px !important;
  line-height: ${settings.lineHeight} !important;
  margin: ${settings.margins}px !important;
  padding: 0 !important;
  background: #f5f0e8 !important;
  color: #1a1a1a !important;
  max-width: 100% !important;
}

p, li {
  font-size: ${settings.fontSize}px !important;
  line-height: ${settings.lineHeight} !important;
  margin-bottom: ${settings.paragraphSpacing}em !important;
  margin-top: 0 !important;
}`
}

export function injectStyles(book, settings) {
  const css = generateInkModCSS(settings)
  const styleBlock = `\n<style>\n${css}\n</style>`
  const modifiedFiles = { ...book.files }

  for (const item of book.spine) {
    const bytes = book.files[item.href]
    if (!bytes) continue

    let html = new TextDecoder('utf-8').decode(bytes)

    if (html.includes('</head>')) {
      html = html.replace('</head>', `${styleBlock}\n</head>`)
    } else if (html.match(/<body[^>]*>/)) {
      html = html.replace(/(<body[^>]*>)/, `${styleBlock}\n$1`)
    } else {
      html = styleBlock + '\n' + html
    }

    modifiedFiles[item.href] = new TextEncoder().encode(html)
  }

  return { ...book, files: modifiedFiles }
}
