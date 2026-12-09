import { useState, type FormEvent } from 'react'
import { Navigate, useNavigate } from 'react-router'
import { AnimatePresence, motion, type Variants } from 'motion/react'
import { ArrowRight, CircleAlert, Eye, EyeOff, LoaderCircle } from 'lucide-react'
import { useAuth } from '../auth/AuthContext'
import { Field } from '../components/Field'

const container: Variants = {
  hidden: {},
  show: {
    transition: {
      staggerChildren: 0.08,
      delayChildren: 0.1
    }
  },
}

const item: Variants = {
  hidden: { opacity: 0, y: 16 },
  show: {
    opacity: 1,
    y: 0,
    transition: {
      duration: 0.5,
      ease: 'easeOut'
    }
  },
}

export default function Login() {
  const { user, login } = useAuth()
  const navigate = useNavigate()

  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  if (user) return <Navigate to="/" replace />

  async function onSubmit(e: FormEvent) {
    e.preventDefault()
    setError('')
    setLoading(true)

    try {
      await login(email, password)
      navigate('/', { replace: true })
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : 'No se pudo iniciar sesión'
      )
      setLoading(false)
    }
  }

  return (
    <div className="grid min-h-screen lg:grid-cols-[1.05fr_1fr]">

      {/* Panel visual */}
      <aside className="relative hidden overflow-hidden bg-brand-dark p-14 text-white lg:flex lg:flex-col lg:justify-between">

        <div className="absolute inset-0 [background-image:radial-gradient(rgba(255,255,255,0.09)_1px,transparent_1px)] [background-size:24px_24px]" />

        <svg
          className="absolute -right-40 -bottom-40 size-[640px] text-white/15"
          viewBox="0 0 600 600"
          fill="none"
          stroke="currentColor"
        >
          <g className="origin-center animate-spin-slow">
            <circle cx="300" cy="300" r="120" />
            <circle cx="300" cy="300" r="190" strokeDasharray="3 9" />
          </g>

          <g className="origin-center animate-spin-slow-reverse">
            <circle cx="300" cy="300" r="260" />
            <circle cx="300" cy="300" r="95" strokeDasharray="2 7" />
          </g>
        </svg>

        <motion.div
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
          className="relative flex items-center gap-3"
        >
          <div className="grid size-9 place-items-center rounded-lg bg-white font-display text-lg text-brand-dark">
            M
          </div>

          <span className="font-display text-xl">
            Manzanita Store
          </span>
        </motion.div>

        <motion.div
          variants={container}
          initial="hidden"
          animate="show"
          className="relative max-w-md"
        >
          <motion.h1
            variants={item}
            className="font-display text-5xl leading-[1.08]"
          >
            Gestiona tu negocio desde un solo lugar.
          </motion.h1>

          <motion.p
            variants={item}
            className="mt-5 text-lg text-white/70"
          >
            Sistema de administración de Manzanita Store.
          </motion.p>
        </motion.div>

        <p className="relative text-sm text-white/50">
          Manzanita Store | Sistema de gestión
        </p>
      </aside>

      {/* Formulario de inicio de sesion */}
      <main className="grid place-items-center px-6 py-12">

        <motion.form
          onSubmit={onSubmit}
          variants={container}
          initial="hidden"
          animate="show"
          className="w-full max-w-sm"
        >
          <motion.h2
            variants={item}
            className="font-display text-4xl"
          >
            Iniciar sesión
          </motion.h2>

          <motion.p
            variants={item}
            className="mt-2 mb-8 text-muted"
          >
            Ingresa con tu correo y contraseña.
          </motion.p>

          <div className="space-y-5">

            <motion.div variants={item}>
              <Field
                label="Correo electrónico"
                name="email"
                type="email"
                autoComplete="email"
                placeholder="nombre@empresa.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
                autoFocus
              />
            </motion.div>

            <motion.div variants={item}>
              <Field
                label="Contraseña"
                name="password"
                type={showPassword ? 'text' : 'password'}
                autoComplete="current-password"
                placeholder="••••••••"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
                trailing={
                  <button
                    type="button"
                    onClick={() => setShowPassword((v) => !v)}
                    aria-label={
                      showPassword
                        ? 'Ocultar contraseña'
                        : 'Mostrar contraseña'
                    }
                    className="rounded-md p-1.5 text-muted transition hover:text-ink"
                  >
                    {showPassword ? (
                      <EyeOff className="size-4" />
                    ) : (
                      <Eye className="size-4" />
                    )}
                  </button>
                }
              />
            </motion.div>

          </div>

          {/* Mensaje de error */}
          <AnimatePresence>
            {error && (
              <motion.div
                initial={{ opacity: 0, height: 0 }}
                animate={{
                  opacity: 1,
                  height: 'auto',
                  x: [0, -6, 6, -4, 4, 0]
                }}
                exit={{ opacity: 0, height: 0 }}
                transition={{ duration: 0.4 }}
                className="overflow-hidden"
              >
                <p className="mt-5 flex items-start gap-2 rounded-lg bg-danger/8 px-3.5 py-2.5 text-sm text-danger">
                  <CircleAlert className="mt-0.5 size-4 shrink-0" />
                  {error}
                </p>
              </motion.div>
            )}
          </AnimatePresence>

          {/* Boton de inicio de sesion */}
          <motion.button
            variants={item}
            type="submit"
            disabled={loading}
            whileTap={{ scale: 0.98 }}
            className="group mt-7 flex w-full items-center justify-center gap-2 rounded-lg bg-brand py-3 font-medium text-white transition hover:bg-brand-dark disabled:opacity-70"
          >
            {loading ? (
              <LoaderCircle className="size-5 animate-spin" />
            ) : (
              <>
                Entrar
                <ArrowRight className="size-4 transition-transform group-hover:translate-x-1" />
              </>
            )}
          </motion.button>

          <motion.p
            variants={item}
            className="mt-6 text-center text-xs text-muted"
          >
            Manzanita Store | Acceso al sistema
          </motion.p>

        </motion.form>
      </main>
    </div>
  )
}
