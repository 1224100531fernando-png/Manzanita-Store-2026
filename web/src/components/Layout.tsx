import { ThemeToggle } from './ThemeToggle'
import { NavLink, useLocation, useOutlet } from 'react-router'
import { AnimatePresence, motion } from 'motion/react'
import { House, LogOut, Users, UserRound } from 'lucide-react'
import { useAuth } from '../auth/AuthContext'

export function Layout() {
  const { user, logout } = useAuth()
  const location = useLocation()
  const outlet = useOutlet()

  const links = [
    { to: '/', label: 'Inicio', icon: House, show: true },
    { to: '/perfil', label: 'Mi perfil', icon: UserRound, show: true },
    { to: '/usuarios', label: 'Usuarios', icon: Users, show: user?.role === 'ADMIN' },
  ].filter((l) => l.show)

  return (
    <div className="min-h-screen md:grid md:grid-cols-[250px_1fr]">

      {/* Barra lateral de escritorio */}
      <aside className="sticky top-0 hidden h-screen flex-col border-r border-line bg-surface p-5 md:flex">

        <div className="mb-10 flex items-center gap-3 px-2">
          <div className="grid size-9 place-items-center rounded-lg bg-brand font-display text-lg text-white">
            M
          </div>

          <span className="font-display text-xl">
            Manzanita Store
          </span>
        </div>

        <nav className="flex flex-col gap-1">
          {links.map(({ to, label, icon: Icon }) => (
            <NavLink
              key={to}
              to={to}
              end={to === '/'}
              className={({ isActive }) =>
                `relative flex items-center gap-3 rounded-lg px-3 py-2.5 text-[15px] transition-colors ${
                  isActive ? 'text-brand' : 'text-muted hover:text-ink'
                }`
              }
            >
              {({ isActive }) => (
                <>
                  {isActive && (
                    <motion.span
                      layoutId="nav-active"
                      className="absolute inset-0 rounded-lg bg-brand/8"
                      transition={{
                        type: 'spring',
                        stiffness: 420,
                        damping: 34
                      }}
                    />
                  )}

                  <Icon className="relative size-[18px]" />

                  <span className="relative font-medium">
                    {label}
                  </span>
                </>
              )}
            </NavLink>
          ))}
        </nav>

        <div className="mt-auto mb-3">
          <ThemeToggle />
        </div>

        {/* Informacion del usuario */}
        <div className="rounded-xl border border-line p-3">
          <div className="flex items-center gap-3">

            <div className="grid size-9 shrink-0 place-items-center rounded-full bg-brand/10 text-sm font-semibold text-brand">
              {user?.name.slice(0, 1).toUpperCase()}
            </div>

            <div className="min-w-0">
              <p className="truncate text-sm font-medium">
                {user?.name}
              </p>

              <p className="truncate text-xs text-muted">
                {user?.email}
              </p>
            </div>

          </div>

          <button
            onClick={logout}
            className="mt-3 flex w-full items-center justify-center gap-2 rounded-lg border border-line py-2 text-sm text-muted transition hover:border-ink/20 hover:text-ink"
          >
            <LogOut className="size-4" />
            Cerrar sesión
          </button>
        </div>

      </aside>

      <div className="min-w-0">

        {/* Barra superior para dispositivos moviles */}
        <header className="sticky top-0 z-30 flex items-center justify-between border-b border-line bg-surface/90 px-4 py-3 backdrop-blur md:hidden">

          <nav className="flex gap-1">
            {links.map(({ to, label }) => (
              <NavLink
                key={to}
                to={to}
                end={to === '/'}
                className={({ isActive }) =>
                  `rounded-lg px-3 py-1.5 text-sm font-medium ${
                    isActive ? 'bg-brand/10 text-brand' : 'text-muted'
                  }`
                }
              >
                {label}
              </NavLink>
            ))}
          </nav>

          <ThemeToggle compact />

          <button
            onClick={logout}
            aria-label="Cerrar sesión"
            className="p-2 text-muted"
          >
            <LogOut className="size-5" />
          </button>

        </header>

        {/* Transiciones entre pantallas */}
        <AnimatePresence mode="wait">
          <motion.main
            key={location.pathname}
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{
              duration: 0.28,
              ease: 'easeOut'
            }}
            className="mx-auto max-w-5xl px-5 py-8 md:px-10 md:py-12"
          >
            {outlet}
          </motion.main>
        </AnimatePresence>

      </div>
    </div>
  )
}


