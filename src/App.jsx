import { useState, useCallback } from 'react'
import { ingestEpub } from './epub/ingest'
import { getChapterContent } from './epub/spine'
import { injectStyles } from './epub/inject'
import { exportEpub } from './epub/export'
import { DEFAULT_SETTINGS } from './fonts'
import Controls from './ui/Controls'
import Preview from './ui/Preview'
import ChapterNav from './ui/ChapterNav'
import ExportPanel from './ui/ExportPanel'
import FontLoader from './ui/FontLoader'
import './App.css'

function DropZone({ onFile, loading, error }) {
  const handleDrop = useCallback(e => {
    e.preventDefault()
    onFile(e.dataTransfer.files[0])
  }, [onFile])

  return (
    <div
      className="drop-zone"
      onDrop={handleDrop}
      onDragOver={e => e.preventDefault()}
    >
      <div className="drop-zone-inner">
        <h1 className="wordmark">InkMod</h1>
        <p className="drop-prompt">Drop an EPUB to begin</p>
        <label className="browse-label">
          or browse
          <input
            type="file"
            accept=".epub"
            onChange={e => onFile(e.target.files[0])}
            hidden
          />
        </label>
        {loading && <p className="status-msg">Reading file…</p>}
        {error && <p className="status-msg status-msg--error">{error}</p>}
      </div>
    </div>
  )
}

export default function App() {
  const [book, setBook] = useState(null)
  const [currentChapter, setCurrentChapter] = useState(0)
  const [settings, setSettings] = useState(DEFAULT_SETTINGS)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState(null)

  const handleFile = useCallback(async file => {
    if (!file) return
    if (!file.name.toLowerCase().endsWith('.epub')) {
      setError('Please open an .epub file.')
      return
    }
    setLoading(true)
    setError(null)
    try {
      const parsed = await ingestEpub(file)
      setBook(parsed)
      setCurrentChapter(0)
    } catch (e) {
      setError('Could not read this EPUB. It may be DRM-protected or malformed.')
      console.error(e)
    } finally {
      setLoading(false)
    }
  }, [])

  const handleExport = useCallback(async () => {
    if (!book) return
    const modified = injectStyles(book, settings)
    await exportEpub(modified)
  }, [book, settings])

  if (!book) {
    return <DropZone onFile={handleFile} loading={loading} error={error} />
  }

  const chapter = getChapterContent(book, currentChapter)

  return (
    <div className="app">
      <FontLoader fontFamily={settings.fontFamily} />

      <aside className="sidebar">
        <div className="sidebar-header">
          <span className="wordmark">InkMod</span>
          <button
            className="open-new"
            onClick={() => { setBook(null); setError(null) }}
          >
            Open different file
          </button>
        </div>

        <div className="book-meta">
          <p className="book-title">{book.metadata.title}</p>
          {book.metadata.author && (
            <p className="book-author">{book.metadata.author}</p>
          )}
        </div>

        <Controls settings={settings} onChange={setSettings} />
        <ExportPanel onExport={handleExport} />
      </aside>

      <main className="preview-area">
        <ChapterNav
          book={book}
          currentChapter={currentChapter}
          onChapterChange={setCurrentChapter}
        />
        <Preview chapter={chapter} settings={settings} />
      </main>
    </div>
  )
}
