import { useNavigate } from 'react-router-dom'
import Icon from './Icon.jsx'

export default function TopBar({ title, sub, back = false, right = null }) {
  const navigate = useNavigate()
  return (
    <div className="topbar">
      {back && (
        <button type="button" className="icon-btn" onClick={() => navigate(-1)} aria-label="Go back">
          <Icon name="back" />
        </button>
      )}
      <div style={{ flex: 1, minWidth: 0 }}>
        <h1>{title}</h1>
        {sub && <div className="sub">{sub}</div>}
      </div>
      {right}
    </div>
  )
}
