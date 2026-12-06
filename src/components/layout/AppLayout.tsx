import { BookOpen, CalendarHeart, House, Search, Settings2 } from 'lucide-react'
import { useEffect } from 'react'
import { NavLink, Outlet, useLocation } from 'react-router-dom'

const navigation = [
  { to: '/', label: 'Inicio', icon: House },
  { to: '/buscar', label: 'Buscar', icon: Search },
  { to: '/biblioteca', label: 'Mi biblioteca', icon: BookOpen },
  { to: '/mi-ano', label: 'Mi año', icon: CalendarHeart }
]

export function AppLayout() {
  const { pathname } = useLocation()
  useEffect(() => {
    window.scrollTo(0, 0)
  }, [pathname])
  return (
    <div className="app-shell">
      <a className="skip-link" href="#main-content">
        Ir al contenido
      </a>
      <header className="app-header">
        <NavLink to="/" className="brand">
          <img src="/icon.svg" alt="" />
          <span>Conchipedia</span>
        </NavLink>
        <NavLink to="/ajustes" aria-label="Ajustes" className="icon-button">
          <Settings2 size={23} />
        </NavLink>
      </header>
      <main id="main-content">
        <Outlet />
      </main>
      <nav className="bottom-navigation" aria-label="Navegación principal">
        {navigation.map(({ to, label, icon: Icon }) => (
          <NavLink
            key={to}
            to={to}
            end={to === '/'}
            className={({ isActive }) =>
              `nav-item ${isActive ? 'is-active' : ''}`
            }
          >
            <Icon size={24} aria-hidden="true" />
            <span>{label}</span>
          </NavLink>
        ))}
      </nav>
    </div>
  )
}
