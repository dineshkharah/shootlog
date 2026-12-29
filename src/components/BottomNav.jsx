import { NavLink } from 'react-router-dom'
import Icon from './Icon.jsx'

const items = [
  { to: '/', icon: 'home', label: 'Home', end: true },
  { to: '/bookings', icon: 'list', label: 'Bookings' },
  { to: '/new', icon: 'plus', label: 'Add', add: true },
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
          className={({ isActive }) =>
            'nav-item' + (isActive ? ' active' : '') + (item.add ? ' add' : '')
          }
        >
          {item.add ? (
            <span className="nav-add">
              <Icon name="plus" size={22} strokeWidth={2.2} />
            </span>
          ) : (
            <Icon name={item.icon} size={21} />
          )}
          <span>{item.label}</span>
        </NavLink>
      ))}
    </nav>
  )
}
