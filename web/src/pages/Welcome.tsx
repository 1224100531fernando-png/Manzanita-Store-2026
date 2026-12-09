import { useEffect, useState } from 'react'
import { Link } from 'react-router'
import { animate, motion, type Variants } from 'motion/react'
import { ArrowRight, Mail, ShieldCheck, Users } from 'lucide-react'
import { useAuth } from '../auth/AuthContext'
import { api, type PaginatedUsers } from '../lib/api'

const container: Variants = {
  hidden: {},
  show: {
    transition: {
      staggerChildren: 0.09
    }
  },
}

const item: Variants = {
  hidden: { opacity: 0, y: 18 },
  show: {
    opacity: 1,
    y: 0,
    transition: {
      duration: 0.5,
      ease: 'easeOut'
    }
  },
}

function greeting() {
  const h = new Date().getHours()

  if (h < 12) return 'Buenos días'
  if (h < 19) return 'Buenas tardes'

  return 'Buenas noches'
}

// Contador animado de usuarios
function CountUp({ value }: { value: number }) {
  const [n, setN] = useState(0)

  useEffect(() => {
    const controls = animate(0, value, {
      duration: 1.1,
      ease: 'easeOut',
      onUpdate: (v) => setN(Math.round(v)),
    })

    return () => controls.stop()
  }, [value])

  return <>{n}</>
}

export default function Welcome() {
  const { user } = useAuth()
  const [total, setTotal] = useState<number | null>(null)
  const isAdmin = user?.role === 'ADMIN'

  useEffect(() => {
    if (!isAdmin) return

    api<PaginatedUsers>('/users?page=1')
      .then((result) => setTotal(result.total))
      .catch(() => {})
  }, [isAdmin])

  const today = new Date().toLocaleDateString('es-MX', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
  })

  return (
    <motion.div
      variants={container}
      initial="hidden"
      animate="show"
    >

      <motion.p
        variants={item}
        className="text-sm font-medium tracking-wide text-brand uppercase"
      >
        {today}
      </motion.p>

      <motion.h1
        variants={item}
        className="mt-3 font-display text-5xl leading-tight md:text-6xl"
      >
        {greeting()},
        <br />
        <span className="text-brand">
          {user?.name.split(' ')[0]}
        </span>.
      </motion.h1>

      <motion.p
        variants={item}
        className="mt-5 max-w-xl text-lg text-muted"
      >
        Bienvenido al sistema de Manzanita Store.
        Has iniciado sesión correctamente
        {isAdmin
          ? ' y puedes administrar a los usuarios del sistema.'
          : '.'}
      </motion.p>

      <div className="mt-12 grid gap-4 sm:grid-cols-3">

        {/* Tarjeta del rol */}
        <motion.div
          variants={item}
          whileHover={{ y: -3 }}
          className="rounded-2xl border border-line bg-surface p-5"
        >
          <ShieldCheck className="size-5 text-brand" />

          <p className="mt-4 text-sm text-muted">
            Tu rol
          </p>

          <p className="font-display text-3xl">
            {isAdmin ? 'Administrador' : 'Usuario'}
          </p>
        </motion.div>

        {/* Tarjeta del correo */}
        <motion.div
          variants={item}
          whileHover={{ y: -3 }}
          className="rounded-2xl border border-line bg-surface p-5"
        >
          <Mail className="size-5 text-brand" />

          <p className="mt-4 text-sm text-muted">
            Tu correo
          </p>

          <p className="truncate text-lg font-medium">
            {user?.email}
          </p>
        </motion.div>

        {/* Contador exclusivo del administrador */}
        {isAdmin && (
          <motion.div
            variants={item}
            whileHover={{ y: -3 }}
            className="rounded-2xl border border-line bg-surface p-5"
          >
            <Users className="size-5 text-brand" />

            <p className="mt-4 text-sm text-muted">
              Usuarios registrados
            </p>

            <p className="font-display text-3xl lining-nums">
              {total === null ? '—' : <CountUp value={total} />}
            </p>
          </motion.div>
        )}

      </div>

      {/* Boton de administracion */}
      {isAdmin && (
        <motion.div variants={item} className="mt-10">
          <Link
            to="/usuarios"
            className="group inline-flex items-center gap-2 rounded-lg bg-brand px-5 py-3 font-medium text-white transition hover:bg-brand-dark"
          >
            Administrar usuarios

            <ArrowRight className="size-4 transition-transform group-hover:translate-x-1" />
          </Link>
        </motion.div>
      )}

    </motion.div>
  )
}


