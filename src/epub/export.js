import JSZip from 'jszip'

export async function exportEpub(book) {
  const zip = new JSZip()

  // mimetype must be first and uncompressed per EPUB spec
  zip.file('mimetype', 'application/epub+zip', { compression: 'STORE' })

  for (const [path, bytes] of Object.entries(book.files)) {
    if (path === 'mimetype') continue
    zip.file(path, bytes)
  }

  const blob = await zip.generateAsync({
    type: 'blob',
    mimeType: 'application/epub+zip',
    compression: 'DEFLATE',
    compressionOptions: { level: 6 },
  })

  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = `${book.fileName}-inkmod.epub`
  document.body.appendChild(a)
  a.click()
  document.body.removeChild(a)
  URL.revokeObjectURL(url)
}
