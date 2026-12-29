import { NavLink } from 'react-router-dom'
import Icon from './Icon.jsx'

const items = [
  { to: '/', icon: 'home', label: 'Home', end: true },
  { to: '/bookings', icon: 'list', label: 'Bookings' },
  { to: '/money', icon: 'money', label: 'Money' },
  { to: '/learnings', icon: 'notes', label: 'Learnings' },
]

export default function BottomNav() {
  return (
    <nav className="bottom-nav">
      {items.map((item) => (
        <NavLink
          key={item.to}
          to={item.to}
          end={item.end}
          className={({ isActive }) => 'nav-item' + (isActive ? ' active' : '')}
        >
          <Icon name={item.icon} size={22} />
          <span>{item.label}</span>
        </NavLink>
      ))}
    </nav>
  )
}
