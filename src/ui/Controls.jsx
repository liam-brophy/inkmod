import { FONTS } from '../fonts'

const FONT_OPTIONS = Object.keys(FONTS)

function Slider({ label, value, display, min, max, step, onChange }) {
  return (
    <div className="control-group">
      <label>
        <span>{label}</span>
        <span className="control-value">{display}</span>
      </label>
      <input
        type="range"
        min={min}
        max={max}
        step={step}
        value={value}
        onChange={e => onChange(Number(e.target.value))}
      />
    </div>
  )
}

export default function Controls({ settings, onChange }) {
  const set = (key, value) => onChange({ ...settings, [key]: value })

  return (
    <div className="controls">
      <div className="control-group">
        <label><span>Font</span></label>
        <select
          value={settings.fontFamily}
          onChange={e => set('fontFamily', e.target.value)}
        >
          {FONT_OPTIONS.map(name => (
            <option key={name} value={name}>{name}</option>
          ))}
        </select>
      </div>

      <Slider
        label="Size"
        value={settings.fontSize}
        display={`${settings.fontSize}px`}
        min={12} max={24} step={1}
        onChange={v => set('fontSize', v)}
      />
      <Slider
        label="Line height"
        value={settings.lineHeight}
        display={settings.lineHeight.toFixed(1)}
        min={1.2} max={2.0} step={0.1}
        onChange={v => set('lineHeight', v)}
      />
      <Slider
        label="Paragraph spacing"
        value={settings.paragraphSpacing}
        display={`${settings.paragraphSpacing}em`}
        min={0} max={2} step={0.25}
        onChange={v => set('paragraphSpacing', v)}
      />
      <Slider
        label="Margins"
        value={settings.margins}
        display={`${settings.margins}px`}
        min={8} max={48} step={4}
        onChange={v => set('margins', v)}
      />
    </div>
  )
}
