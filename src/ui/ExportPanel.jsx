import { useState } from 'react'

export default function ExportPanel({ onExport }) {
  const [exporting, setExporting] = useState(false)

  const handleExport = async () => {
    setExporting(true)
    try {
      await onExport()
    } finally {
      setExporting(false)
    }
  }

  return (
    <div className="export-panel">
      <h3 className="export-heading">Export</h3>

      <div className="format-options">
        <label className="format-option">
          <input type="radio" name="format" value="epub" defaultChecked />
          <div className="format-body">
            <span className="format-name">EPUB</span>
            <span className="format-desc">
              Your device renders the book. Faster to export, works on any e-reader.
              Typography may vary slightly by device.
            </span>
          </div>
        </label>

        <label className="format-option format-option--disabled">
          <input type="radio" name="format" value="xtc" disabled />
          <div className="format-body">
            <span className="format-name">
              XTC / XTCH
              <span className="coming-soon">coming soon</span>
            </span>
            <span className="format-desc">
              InkMod pre-renders every page as an image matched to your device screen.
              What you see in preview is exactly what you get. Larger file, Xteink devices only.
            </span>
          </div>
        </label>
      </div>

      <button
        className="export-btn"
        onClick={handleExport}
        disabled={exporting}
      >
        {exporting ? 'Exporting...' : 'Download EPUB'}
      </button>
    </div>
  )
}
