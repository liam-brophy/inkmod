export default function ChapterNav({ book, currentChapter, onChapterChange }) {
  const total = book.spine.length
  const item = book.spine[currentChapter]

  // Prefer a readable label: try the spine item's id, fall back to position
  const rawId = item?.id || ''
  const label = rawId
    .replace(/[-_]/g, ' ')
    .replace(/\b\w/g, c => c.toUpperCase())
    || `Section ${currentChapter + 1}`

  return (
    <nav className="chapter-nav">
      <button
        className="nav-btn"
        onClick={() => onChapterChange(currentChapter - 1)}
        disabled={currentChapter === 0}
        aria-label="Previous chapter"
      >
        &#8592;
      </button>
      <div className="chapter-info">
        <span className="chapter-label">{label}</span>
        <span className="chapter-count">{currentChapter + 1} / {total}</span>
      </div>
      <button
        className="nav-btn"
        onClick={() => onChapterChange(currentChapter + 1)}
        disabled={currentChapter >= total - 1}
        aria-label="Next chapter"
      >
        &#8594;
      </button>
    </nav>
  )
}
