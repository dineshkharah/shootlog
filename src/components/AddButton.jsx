import { Link, useLocation } from 'react-router-dom'
import Icon from './Icon.jsx'

export default function AddButton() {
  const { pathname } = useLocation()
  if (pathname === '/new') return null

  return (
    <div className="fab-wrap">
      <Link to="/new" className="fab" aria-label="Add a booking">
        <Icon name="plus" size={26} strokeWidth={2.3} />
      </Link>
    </div>
  )
}
