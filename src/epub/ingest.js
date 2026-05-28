import JSZip from 'jszip'

function getMeta(doc, localName) {
  const byNS = doc.getElementsByTagNameNS('http://purl.org/dc/elements/1.1/', localName)
  if (byNS.length > 0) return byNS[0].textContent.trim()
  const byTag = doc.querySelector(`dc\\:${localName}, ${localName}`)
  return byTag?.textContent.trim() || ''
}

export async function ingestEpub(file) {
  const zip = await JSZip.loadAsync(file)

  const containerXml = await zip.file('META-INF/container.xml').async('text')
  const parser = new DOMParser()
  const containerDoc = parser.parseFromString(containerXml, 'application/xml')
  const opfPath = containerDoc.querySelector('rootfile').getAttribute('full-path')

  const opfText = await zip.file(opfPath).async('text')
  const opfDoc = parser.parseFromString(opfText, 'application/xml')

  const opfDir = opfPath.includes('/')
    ? opfPath.split('/').slice(0, -1).join('/') + '/'
    : ''

  const metadata = {
    title: getMeta(opfDoc, 'title') || file.name.replace(/\.epub$/i, ''),
    author: getMeta(opfDoc, 'creator'),
  }

  const manifest = {}
  opfDoc.querySelectorAll('manifest item').forEach(item => {
    const id = item.getAttribute('id')
    const href = item.getAttribute('href')
    manifest[id] = {
      href: opfDir + href,
      mediaType: item.getAttribute('media-type'),
      properties: item.getAttribute('properties') || '',
    }
  })

  const spine = []
  opfDoc.querySelectorAll('spine itemref').forEach(itemref => {
    const id = itemref.getAttribute('idref')
    if (manifest[id]) {
      spine.push({ id, ...manifest[id] })
    }
  })

  const files = {}
  for (const [path, zipFile] of Object.entries(zip.files)) {
    if (!zipFile.dir) {
      files[path] = await zipFile.async('uint8array')
    }
  }

  return {
    metadata,
    spine,
    manifest,
    files,
    opfPath,
    opfDir,
    fileName: file.name.replace(/\.epub$/i, ''),
  }
}
