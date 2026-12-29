import { useEffect, useRef, useState } from 'react'

export default function SuggestInput({
  id,
  value,
  onChange,
  onPick,
  options = [],
  placeholder,
  type = 'text',
}) {
  const [open, setOpen] = useState(false)
  const closeTimer = useRef(null)

  useEffect(() => () => clearTimeout(closeTimer.current), [])

  const typed = (value || '').trim().toLowerCase()
  const matches = options
    .filter((option) => option && option.toLowerCase() !== typed)
    .filter((option) => !typed || option.toLowerCase().includes(typed))
    .slice(0, 6)

  function choose(option) {
    clearTimeout(closeTimer.current)
    onChange(option)
    if (onPick) onPick(option)
    setOpen(false)
  }

  return (
    <div className="suggest">
      <input
        id={id}
        type={type}
        className="input"
        value={value}
        autoComplete="off"
        placeholder={placeholder}
        onChange={(e) => {
          onChange(e.target.value)
          setOpen(true)
        }}
        onFocus={() => setOpen(true)}
        onBlur={() => {
          closeTimer.current = setTimeout(() => setOpen(false), 140)
        }}
      />
      {open && matches.length > 0 && (
        <div className="suggest-list">
          {matches.map((option) => (
            <button
              key={option}
              type="button"
              className="suggest-item"
              onMouseDown={(e) => e.preventDefault()}
              onClick={() => choose(option)}
            >
              {option}
            </button>
          ))}
        </div>
      )}
    </div>
  )
}
