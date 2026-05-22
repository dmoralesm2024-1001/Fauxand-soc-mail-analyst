import { useState } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import {
  LayoutDashboard, Upload, List, Users, Shield,
  LogOut, ChevronLeft, ChevronRight, Settings,
  KeyRound, X, User, BadgeCheck,
} from 'lucide-react'
import { useAuth } from '../contexts/AuthContext'
import ChangePasswordModal from './ChangePasswordModal'

export default function Sidebar() {
  const loc      = useLocation()
  const navigate = useNavigate()
  const { user, logout } = useAuth()

  const [collapsed,     setCollapsed]     = useState<boolean>(() => {
    try {
      const saved = localStorage.getItem('sidebar-collapsed')
      return saved === null ? true : saved === 'true'
    } catch { return true }
  })
  const [showProfile,   setShowProfile]   = useState(false)
  const [showChangePwd, setShowChangePwd] = useState(false)

  const toggle = () => {
    setCollapsed(v => {
      const next = !v
      try { localStorage.setItem('sidebar-collapsed', String(next)) } catch {}
      return next
    })
  }

  const links = [
    ...(user?.role === 'admin' || user?.role === 'analyst'
      ? [{ to: '/', icon: LayoutDashboard, label: 'Dashboard' }]
      : []),
    { to: '/upload',   icon: Upload,   label: 'Analizar'        },
    { to: '/analyses', icon: List,     label: 'Historial'       },
    ...(user?.role === 'admin'
      ? [{ to: '/users',    icon: Users,    label: 'Usuarios'        }]
      : []),
    ...(user?.role === 'admin'
      ? [{ to: '/settings', icon: Settings, label: 'Configuraciones' }]
      : []),
  ]

  const roleColor =
    user?.role === 'admin'   ? 'bg-accent-purple/15 text-accent-purple' :
    user?.role === 'analyst' ? 'bg-accent-orange/15 text-accent-orange' :
                               'bg-accent-cyan/15 text-accent-cyan'

  return (
    <>
      {/* ── Sidebar ──────────────────────────────────────────────────── */}
      <aside
        className="flex-shrink-0 flex flex-col bg-surface-panel border-r border-surface-border h-full overflow-hidden"
        style={{ width: collapsed ? '3.5rem' : '13.5rem', transition: 'width 0.2s ease' }}
      >
        {/* Header / Toggle */}
        <div className="flex items-center border-b border-surface-border" style={{ minHeight: '3.25rem' }}>
          {!collapsed && (
            <div className="flex items-center gap-2 px-3 flex-1 min-w-0">
              <div className="relative flex-shrink-0">
                <Shield size={18} className="text-accent-cyan" />
                <span className="absolute -top-0.5 -right-0.5 w-1.5 h-1.5 rounded-full bg-accent-cyan pulse-dot" />
              </div>
              <div className="min-w-0">
                <span className="font-bold text-ink-primary text-sm leading-tight block truncate">Fauxand</span>
                <span className="text-xs text-accent-cyan font-semibold tracking-wider">SECURITY PLATFORM</span>
              </div>
            </div>
          )}
          <button
            onClick={toggle}
            title={collapsed ? 'Expandir sidebar' : 'Colapsar sidebar'}
            className="flex items-center justify-center flex-shrink-0 text-ink-muted hover:text-accent-cyan hover:bg-accent-cyan/10 transition-colors rounded"
            style={{ width: '3.5rem', height: '3.25rem' }}
          >
            {collapsed ? <ChevronRight size={18} /> : <ChevronLeft size={18} />}
          </button>
        </div>

        {/* Navigation */}
        <nav className="flex-1 py-2 space-y-0.5 px-1.5 overflow-hidden">
          {links.map(({ to, icon: Icon, label }) => {
            const active = loc.pathname === to
            return (
              <Link
                key={to}
                to={to}
                title={collapsed ? label : undefined}
                className={`relative flex items-center gap-2.5 py-2.5 rounded-lg text-sm font-medium transition-colors whitespace-nowrap overflow-hidden ${
                  active
                    ? 'bg-accent-cyan/10 text-accent-cyan'
                    : 'text-ink-secondary hover:bg-surface-secondary hover:text-ink-primary'
                }`}
                style={{ paddingLeft: '0.625rem', paddingRight: '0.625rem' }}
              >
                {active && (
                  <span className="absolute left-0 top-1/2 -translate-y-1/2 w-0.5 h-5 bg-accent-cyan rounded-r" />
                )}
                <Icon size={16} className="flex-shrink-0" />
                {!collapsed && <span className="truncate">{label}</span>}
              </Link>
            )
          })}
        </nav>

        {/* Footer */}
        <div className="border-t border-surface-border px-1.5 py-2 overflow-hidden">

          {/* ── Bloque usuario — clickeable para ver perfil ── */}
          {user && (
            <button
              onClick={() => setShowProfile(true)}
              title={collapsed ? `${user.username} — Ver perfil` : 'Ver perfil'}
              className={`w-full flex items-center gap-2 mb-1.5 rounded-lg transition-colors hover:bg-surface-secondary group overflow-hidden ${
                collapsed ? 'justify-center px-0 py-2' : 'px-1 py-1.5'
              }`}
            >
              <div className="w-6 h-6 rounded-full bg-accent-cyan/10 border border-accent-cyan/30 flex items-center justify-center flex-shrink-0 group-hover:border-accent-cyan/60 transition-colors">
                <span className="text-xs font-bold text-accent-cyan">
                  {user.username[0].toUpperCase()}
                </span>
              </div>
              {!collapsed && (
                <div className="min-w-0 flex-1 text-left">
                  <p className="text-xs font-semibold text-ink-primary truncate">{user.username}</p>
                  <span className={`text-xs px-1.5 py-0.5 rounded font-bold tracking-wider ${roleColor}`}>
                    {user.role.toUpperCase()}
                  </span>
                </div>
              )}
            </button>
          )}

          {/* Salir */}
          <button
            onClick={() => { logout(); navigate('/login', { replace: true }) }}
            title={collapsed ? 'Salir' : undefined}
            className={`w-full flex items-center gap-2 py-2 rounded-lg text-xs text-ink-muted hover:bg-surface-secondary hover:text-accent-red transition-colors overflow-hidden whitespace-nowrap ${
              collapsed ? 'justify-center px-0' : 'px-2.5'
            }`}
          >
            <LogOut size={14} className="flex-shrink-0" />
            {!collapsed && <span className="font-medium tracking-wide">Salir</span>}
          </button>
        </div>
      </aside>

      {/* ── Panel de perfil ────────────────────────────────────────────── */}
      {showProfile && (
        <div className="fixed inset-0 z-40 flex">
          {/* Overlay */}
          <div
            className="absolute inset-0 bg-black/40 backdrop-blur-sm"
            onClick={() => setShowProfile(false)}
          />

          {/* Panel */}
          <div
            className="relative w-72 bg-surface-panel border-r border-surface-border h-full flex flex-col shadow-2xl"
            style={{ animation: 'slideInLeft 0.2s ease forwards' }}
          >
            {/* Cabecera */}
            <div className="flex items-center justify-between px-5 py-4 border-b border-surface-border">
              <div className="flex items-center gap-2">
                <User size={15} className="text-accent-cyan" />
                <span className="text-sm font-bold text-ink-primary">Mi perfil</span>
              </div>
              <button
                onClick={() => setShowProfile(false)}
                className="text-ink-muted hover:text-ink-primary transition-colors"
              >
                <X size={16} />
              </button>
            </div>

            {/* Avatar */}
            <div className="px-5 py-6 flex flex-col items-center gap-3 border-b border-surface-border">
              <div className="w-16 h-16 rounded-full bg-accent-cyan/10 border-2 border-accent-cyan/30 flex items-center justify-center">
                <span className="text-2xl font-bold text-accent-cyan">
                  {user?.username[0].toUpperCase()}
                </span>
              </div>
              <div className="text-center">
                <p className="font-bold text-ink-primary text-base">{user?.username}</p>
                <span className={`text-xs px-2 py-0.5 rounded font-bold tracking-wider mt-1 inline-block ${roleColor}`}>
                  {user?.role.toUpperCase()}
                </span>
              </div>
            </div>

            {/* Datos */}
            <div className="px-5 py-4 space-y-3 flex-1">
              <p className="text-xs font-bold text-ink-muted uppercase tracking-wider mb-2">
                Información de cuenta
              </p>

              <div className="bg-surface-secondary rounded-lg px-3 py-2.5 border border-surface-border">
                <p className="text-xs text-ink-muted mb-0.5">Usuario</p>
                <p className="text-sm font-semibold text-ink-primary">{user?.username}</p>
              </div>

              <div className="bg-surface-secondary rounded-lg px-3 py-2.5 border border-surface-border">
                <p className="text-xs text-ink-muted mb-0.5 flex items-center gap-1">
                  <BadgeCheck size={11} /> Rol
                </p>
                <p className="text-sm font-semibold text-ink-primary capitalize">{user?.role}</p>
              </div>

              <div className="bg-surface-secondary rounded-lg px-3 py-2.5 border border-surface-border">
                <p className="text-xs text-ink-muted mb-0.5">Contraseña</p>
                <p className="text-sm font-semibold text-ink-primary tracking-widest">••••••••</p>
              </div>

              <button
                onClick={() => { setShowProfile(false); setShowChangePwd(true) }}
                className="w-full flex items-center justify-center gap-2 py-2.5 rounded-lg text-xs font-semibold border border-accent-cyan/30 text-accent-cyan bg-accent-cyan/5 hover:bg-accent-cyan/10 transition-colors mt-2"
              >
                <KeyRound size={13} />
                Cambiar contraseña
              </button>

              <div className="pt-3 border-t border-surface-border mt-3">
                <p className="text-xs text-ink-muted text-center">
                  Más opciones de perfil próximamente
                </p>
              </div>
            </div>

            {/* Footer del panel */}
            <div className="px-5 py-4 border-t border-surface-border">
              <button
                onClick={() => { setShowProfile(false); logout(); navigate('/login', { replace: true }) }}
                className="w-full flex items-center justify-center gap-2 py-2 rounded-lg text-xs font-medium text-ink-muted hover:text-accent-red hover:bg-accent-red/10 transition-colors"
              >
                <LogOut size={13} />
                Cerrar sesión
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Modal cambiar contraseña */}
      {showChangePwd && (
        <ChangePasswordModal onClose={() => setShowChangePwd(false)} />
      )}

      {/* Animación del panel */}
      <style>{`
        @keyframes slideInLeft {
          from { transform: translateX(-100%); opacity: 0; }
          to   { transform: translateX(0);     opacity: 1; }
        }
      `}</style>
    </>
  )
}
