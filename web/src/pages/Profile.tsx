import { useState, type FormEvent } from 'react'
import { motion } from 'motion/react'
import { UserRound, Save, LoaderCircle } from 'lucide-react'
import { useAuth } from '../auth/AuthContext'
import { api } from '../lib/api'
import { Field } from '../components/Field'
import { useToast } from '../components/Toast'

export default function Profile() {
  const { user, refreshUser } = useAuth()
  const toast = useToast()

  const [name, setName] = useState(user?.name ?? '')
  const [currentPassword, setCurrentPassword] = useState('')
  const [password, setPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')

  async function onSubmit(e: FormEvent) {
    e.preventDefault()
    setError('')

    if (password !== confirmPassword) {
      setError('Las contrasenas no coinciden')
      return
    }

    setSaving(true)

    try {
      await api('/auth/me', {
        method: 'PATCH',
        body: JSON.stringify({
          name,
          currentPassword,
          ...(password ? { password } : {}),
        }),
      })

      await refreshUser()

      setCurrentPassword('')
      setPassword('')
      setConfirmPassword('')

      toast('Perfil actualizado correctamente', 'success')
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : 'No se pudo actualizar el perfil'
      )
    } finally {
      setSaving(false)
    }
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 15 }}
      animate={{ opacity: 1, y: 0 }}
      className="mx-auto max-w-3xl"
    >
      <h1 className="font-display text-4xl font-semibold">
        Mi perfil
      </h1>

      <p className="mt-2 text-muted">
        Consulta y actualiza tu informacion personal.
      </p>

      <div className="mt-8 rounded-2xl border border-line bg-surface p-6 sm:p-8">

        <div className="mb-8 flex items-center gap-4">
          <div className="grid size-16 place-items-center rounded-full bg-brand/10 text-brand">
            <UserRound className="size-8" />
          </div>

          <div>
            <h2 className="text-xl font-semibold">
              {user?.name}
            </h2>

            <p className="text-sm text-muted">
              {user?.email}
            </p>

            <span className="text-sm font-medium text-brand">
              {user?.role === 'ADMIN' ? 'Administrador' : 'Usuario'}
            </span>
          </div>
        </div>

        <form onSubmit={onSubmit} className="space-y-5">

          <Field
            label="Nombre completo"
            value={name}
            onChange={(e) => setName(e.target.value)}
            required
            minLength={2}
            maxLength={80}
          />

          <Field
            label="Correo electronico"
            value={user?.email ?? ''}
            disabled
          />

          <div className="border-t border-line pt-5">
            <h3 className="mb-4 text-lg font-semibold">
              Seguridad de la cuenta
            </h3>

            <div className="space-y-4">

              <Field
                label="Contrasena actual"
                type="password"
                value={currentPassword}
                onChange={(e) => setCurrentPassword(e.target.value)}
                required
              />

              <Field
                label="Nueva contrasena"
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                minLength={8}
                hint="Dejala vacia si no deseas cambiarla."
              />

              <Field
                label="Confirmar nueva contrasena"
                type="password"
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
              />

            </div>
          </div>

          {error && (
            <p className="rounded-lg bg-danger/10 p-3 text-sm text-danger">
              {error}
            </p>
          )}

          <button
            type="submit"
            disabled={saving}
            className="flex items-center gap-2 rounded-lg bg-brand px-5 py-3 font-medium text-white transition hover:bg-brand-dark disabled:opacity-60"
          >
            {saving
              ? <LoaderCircle className="size-4 animate-spin" />
              : <Save className="size-4" />
            }

            {saving ? 'Guardando...' : 'Guardar cambios'}
          </button>

        </form>
      </div>
    </motion.div>
  )
}
