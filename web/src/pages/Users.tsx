import { useCallback, useEffect, useRef, useState, type FormEvent } from 'react'
import { AnimatePresence, motion } from 'motion/react'
import { LoaderCircle, Pencil, Plus, Search, UserX, UserCheck } from 'lucide-react'
import { api, type Role, type User, type PaginatedUsers } from '../lib/api'
import { useAuth } from '../auth/AuthContext'
import { Modal } from '../components/Modal'
import { Field } from '../components/Field'
import { useToast } from '../components/Toast'

interface FormState {
  name: string
  email: string
  password: string
  role: Role
}

const emptyForm: FormState = {
  name: '',
  email: '',
  password: '',
  role: 'USER'
}

export default function UsersPage() {
  const { user: me } = useAuth()
  const toast = useToast()

  const [users, setUsers] = useState<User[]>([])
  const [loading, setLoading] = useState(true)
  const [query, setQuery] = useState('')
  const [roleFilter, setRoleFilter] = useState<Role | ''>('')
  const [page, setPage] = useState(1)
  const [total, setTotal] = useState(0)
  const [totalPages, setTotalPages] = useState(1)
  const [pageSize, setPageSize] = useState(5)
  const requestId = useRef(0)

  // Modal para crear y editar
  const [formOpen, setFormOpen] = useState(false)
  const [editing, setEditing] = useState<User | null>(null)
  const [form, setForm] = useState<FormState>(emptyForm)
  const [formError, setFormError] = useState('')
  const [saving, setSaving] = useState(false)

  // Modal para cambiar estado
  const [toChange, setToChange] = useState<User | null>(null)
  const [changing, setChanging] = useState(false)

  // Consultar usuarios con filtros y paginacion
  const load = useCallback(async () => {
    const currentRequest = ++requestId.current
    setLoading(true)

    try {
      const params = new URLSearchParams({
        page: String(page),
      })

      if (roleFilter) {
        params.set('role', roleFilter)
      }

      if (query.trim()) {
        params.set('search', query.trim())
      }

      const result = await api<PaginatedUsers>(
        `/users?${params.toString()}`
      )

      if (currentRequest !== requestId.current) return

      setUsers(result.users)
      setTotal(result.total)
      setTotalPages(result.totalPages)
      setPageSize(result.pageSize)
      setPage(result.page)

    } catch (err) {
      if (currentRequest !== requestId.current) return

      toast(
        err instanceof Error
          ? err.message
          : 'No se pudo cargar',
        'error'
      )
    } finally {
      if (currentRequest === requestId.current) {
        setLoading(false)
      }
    }
  }, [toast, page, roleFilter, query])

  useEffect(() => {
    load()

    return () => {
      requestId.current++
    }
  }, [load])

  // Abrir formulario de registro
  function openCreate() {
    setEditing(null)
    setForm(emptyForm)
    setFormError('')
    setFormOpen(true)
  }

  // Abrir formulario de edicion
  function openEdit(u: User) {
    setEditing(u)

    setForm({
      name: u.name,
      email: u.email,
      password: '',
      role: u.role
    })

    setFormError('')
    setFormOpen(true)
  }

  // Registrar o actualizar usuario
  async function onSubmit(e: FormEvent) {
    e.preventDefault()
    setSaving(true)
    setFormError('')

    try {
      if (editing) {
        const body = {
          ...form,
          password: form.password || undefined
        }

        await api(`/users/${editing.id}`, {
          method: 'PATCH',
          body: JSON.stringify(body)
        })

        toast('Usuario actualizado')
      } else {
        await api('/users', {
          method: 'POST',
          body: JSON.stringify(form)
        })

        toast('Usuario creado')
      }

      setFormOpen(false)
      await load()

    } catch (err) {
      setFormError(
        err instanceof Error
          ? err.message
          : 'No se pudo guardar'
      )
    } finally {
      setSaving(false)
    }
  }

  // Activar o desactivar usuario
  async function confirmChange() {
    if (!toChange) return

    setChanging(true)

    try {
      if (toChange.active) {
        await api(`/users/${toChange.id}`, {
          method: 'DELETE'
        })

        toast('Usuario desactivado correctamente')
      } else {
        await api(`/users/${toChange.id}/activate`, {
          method: 'PATCH'
        })

        toast('Usuario activado correctamente')
      }

      setToChange(null)
      await load()

    } catch (err) {
      toast(
        err instanceof Error
          ? err.message
          : 'No se pudo cambiar el estado',
        'error'
      )
    } finally {
      setChanging(false)
    }
  }

  return (
    <div>

      {/* Encabezado */}
      <div className="flex flex-wrap items-end justify-between gap-4">

        <div>
          <h1 className="font-display text-4xl">
            Usuarios
          </h1>

          <p className="mt-1 text-muted">
            {loading
              ? 'Cargando...'
              : `${total} ${
                  total === 1
                    ? 'persona registrada'
                    : 'personas registradas'
                }`}
          </p>
        </div>

        <motion.button
          whileTap={{ scale: 0.97 }}
          onClick={openCreate}
          className="flex items-center gap-2 rounded-lg bg-brand px-4 py-2.5 font-medium text-white transition hover:bg-brand-dark"
        >
          <Plus className="size-4" />
          Nuevo usuario
        </motion.button>

      </div>

      {/* Buscador y filtro por rol */}
      <div className="mt-8 flex flex-wrap items-center gap-3">

        <div className="relative w-full max-w-sm">

          <Search className="absolute top-1/2 left-3.5 size-4 -translate-y-1/2 text-muted" />

          <input
            value={query}
            onChange={(e) => {
              setQuery(e.target.value)
              setPage(1)
            }}
            maxLength={100}
            placeholder="Buscar por nombre o correo"
            className="w-full rounded-lg border border-line bg-surface py-2.5 pr-3.5 pl-10 text-sm outline-none transition focus:border-brand focus:ring-4 focus:ring-brand/10"
          />

        </div>

        <select
          aria-label="Filtrar por rol"
          value={roleFilter}
          onChange={(e) => {
            setRoleFilter(e.target.value as Role | '')
            setPage(1)
          }}
          className="rounded-lg border border-line bg-surface px-4 py-2.5 text-sm outline-none transition focus:border-brand focus:ring-4 focus:ring-brand/10"
        >
          <option value="">Todos los roles</option>
          <option value="ADMIN">Administradores</option>
          <option value="USER">Usuarios</option>
        </select>

      </div>

      {/* Tabla de usuarios */}
      <div className="mt-5 overflow-x-auto rounded-2xl border border-line bg-surface">

        <table className="w-full text-left text-sm">

          <thead>
            <tr className="border-b border-line text-xs tracking-wide text-muted uppercase">

              <th className="px-5 py-3.5 font-medium">
                Nombre
              </th>

              <th className="px-5 py-3.5 font-medium">
                Rol
              </th>

              <th className="hidden px-5 py-3.5 font-medium sm:table-cell">
                Alta
              </th>

              <th className="px-5 py-3.5 font-medium">
                Estado
              </th>

              <th className="px-5 py-3.5" />

            </tr>
          </thead>

          <tbody>

            {loading &&
              Array.from({ length: 4 }).map((_, i) => (
                <tr
                  key={i}
                  className="border-b border-line last:border-0"
                >
                  <td className="px-5 py-4" colSpan={5}>
                    <div className="h-5 animate-pulse rounded bg-line/70" />
                  </td>
                </tr>
              ))}

            <AnimatePresence initial={false}>

              {!loading &&
                users.map((u, i) => (

                  <motion.tr
                    key={u.id}
                    layout
                    initial={{ opacity: 0, y: 10 }}
                    animate={{
                      opacity: 1,
                      y: 0,
                      transition: { delay: i * 0.04 }
                    }}
                    exit={{ opacity: 0, x: -20 }}
                    className="border-b border-line transition-colors last:border-0 hover:bg-paper/60"
                  >

                    <td className="px-5 py-3.5">

                      <div className="flex items-center gap-3">

                        <div className="grid size-9 shrink-0 place-items-center rounded-full bg-brand/10 text-sm font-semibold text-brand">
                          {u.name.slice(0, 1).toUpperCase()}
                        </div>

                        <div className="min-w-0">

                          <p className="truncate font-medium">
                            {u.name}
                          </p>

                          <p className="truncate text-muted">
                            {u.email}
                          </p>

                        </div>
                      </div>

                    </td>

                    <td className="px-5 py-3.5">

                      <span
                        className={`rounded-full px-2.5 py-1 text-xs font-medium ${
                          u.role === 'ADMIN'
                            ? 'bg-brand/10 text-brand'
                            : 'bg-line text-muted'
                        }`}
                      >
                        {u.role === 'ADMIN'
                          ? 'Administrador'
                          : 'Usuario'}
                      </span>

                    </td>

                    <td className="hidden px-5 py-3.5 text-muted sm:table-cell">

                      {new Date(u.createdAt).toLocaleDateString(
                        'es-MX',
                        { dateStyle: 'medium' }
                      )}

                    </td>

                    <td className="px-5 py-3.5">
                      <span
                        className={`rounded-full px-2.5 py-1 text-xs font-medium ${
                          u.active
                            ? 'bg-green-100 text-green-700'
                            : 'bg-red-100 text-red-700'
                        }`}
                      >
                        {u.active ? 'Activo' : 'Inactivo'}
                      </span>
                    </td>

                    <td className="px-5 py-3.5">

                      <div className="flex justify-end gap-1">

                        <button
                          onClick={() => openEdit(u)}
                          aria-label={`Editar a ${u.name}`}
                          className="rounded-lg p-2 text-muted transition hover:bg-brand/10 hover:text-brand"
                        >
                          <Pencil className="size-4" />
                        </button>

                        <button
                          onClick={() => setToChange(u)}
                          disabled={u.id === me?.id}
                          aria-label={`${u.active ? 'Desactivar' : 'Activar'} a ${u.name}`}
                          title={
                            u.id === me?.id
                              ? 'No puedes desactivar tu propia cuenta'
                              : u.active ? 'Desactivar usuario' : 'Activar usuario'
                          }
                          className={`rounded-lg p-2 transition disabled:cursor-not-allowed disabled:opacity-30 ${
                            u.active
                              ? 'text-danger hover:bg-danger/10'
                              : 'text-brand hover:bg-brand/10'
                          }`}
                        >
                          {u.active
                            ? <UserX className="size-4" />
                            : <UserCheck className="size-4" />}
                        </button>

                      </div>

                    </td>

                  </motion.tr>

                ))}

            </AnimatePresence>

          </tbody>

        </table>

        {!loading && users.length === 0 && (
          <p className="px-5 py-12 text-center text-muted">
            No hay usuarios que coincidan.
          </p>
        )}

      </div>

      {/* Controles de paginacion */}
      <div className="mt-5 flex flex-wrap items-center justify-between gap-4">

        <p className="text-sm text-muted">
          Mostrando {total === 0 ? 0 : (page - 1) * pageSize + 1}
          {' - '}
          {Math.min(page * pageSize, total)}
          {' de '}
          {total} usuarios
        </p>

        <div className="flex items-center gap-3">

          <button
            type="button"
            disabled={page <= 1 || loading}
            onClick={() => setPage((p) => p - 1)}
            className="rounded-lg border border-line bg-surface px-4 py-2 text-sm font-medium transition hover:bg-paper disabled:cursor-not-allowed disabled:opacity-40"
          >
            Anterior
          </button>

          <span className="text-sm text-muted">
            Página {page} de {totalPages}
          </span>

          <button
            type="button"
            disabled={page >= totalPages || loading}
            onClick={() => setPage((p) => p + 1)}
            className="rounded-lg bg-brand px-4 py-2 text-sm font-medium text-white transition hover:bg-brand-dark disabled:cursor-not-allowed disabled:opacity-40"
          >
            Siguiente
          </button>

        </div>

      </div>

      {/* Modal para crear y editar usuarios */}
      <Modal
        open={formOpen}
        onClose={() => setFormOpen(false)}
        title={editing ? 'Editar usuario' : 'Nuevo usuario'}
      >

        <form onSubmit={onSubmit} className="space-y-4">

          <Field
            label="Nombre"
            name="name"
            value={form.name}
            onChange={(e) =>
              setForm({ ...form, name: e.target.value })
            }
            required
            minLength={2}
            autoFocus
          />

          <Field
            label="Correo electrónico"
            name="email"
            type="email"
            value={form.email}
            onChange={(e) =>
              setForm({ ...form, email: e.target.value })
            }
            required
          />

          <Field
            label="Contraseña"
            name="password"
            type="password"
            value={form.password}
            onChange={(e) =>
              setForm({ ...form, password: e.target.value })
            }
            required={!editing}
            minLength={
              editing && !form.password ? undefined : 8
            }
            hint={
              editing
                ? 'Déjala vacía para conservar la actual.'
                : 'Mínimo 8 caracteres.'
            }
            autoComplete="new-password"
          />

          <div>

            <label
              htmlFor="role"
              className="mb-1.5 block text-sm font-medium"
            >
              Rol
            </label>

            <select
              id="role"
              value={form.role}
              onChange={(e) =>
                setForm({
                  ...form,
                  role: e.target.value as Role
                })
              }
              className="w-full rounded-lg border border-line bg-white px-3.5 py-2.5 text-[15px] outline-none transition focus:border-brand focus:ring-4 focus:ring-brand/10"
            >

              <option value="USER">
                Usuario
              </option>

              <option value="ADMIN">
                Administrador
              </option>

            </select>

          </div>

          {formError && (
            <p className="rounded-lg bg-danger/8 px-3.5 py-2.5 text-sm whitespace-pre-line text-danger">
              {formError}
            </p>
          )}

          <div className="flex justify-end gap-2 pt-2">

            <button
              type="button"
              onClick={() => setFormOpen(false)}
              className="rounded-lg px-4 py-2.5 text-sm font-medium text-muted transition hover:bg-paper hover:text-ink"
            >
              Cancelar
            </button>

            <button
              type="submit"
              disabled={saving}
              className="flex items-center gap-2 rounded-lg bg-brand px-5 py-2.5 text-sm font-medium text-white transition hover:bg-brand-dark disabled:opacity-70"
            >

              {saving && (
                <LoaderCircle className="size-4 animate-spin" />
              )}

              {editing
                ? 'Guardar cambios'
                : 'Crear usuario'}

            </button>

          </div>

        </form>

      </Modal>

      {/* Modal para confirmar cambio de estado */}
      <Modal
        open={Boolean(toChange)}
        onClose={() => {
          if (!changing) setToChange(null)
        }}
        title={toChange?.active ? 'Desactivar usuario' : 'Activar usuario'}
      >

        <p className="text-muted">
          {toChange?.active
            ? 'Se desactivara la cuenta de '
            : 'Se activara la cuenta de '}

          <strong className="text-ink">
            {toChange?.name}
          </strong>.

          {' '}

          {toChange?.active
            ? 'El usuario no podra acceder al sistema, pero sus datos se conservaran.'
            : 'El usuario podra acceder nuevamente al sistema.'}
        </p>

        <div className="mt-6 flex justify-end gap-2">

          <button
            onClick={() => setToChange(null)}
            disabled={changing}
            className="rounded-lg px-4 py-2.5 text-sm font-medium text-muted transition hover:bg-paper hover:text-ink"
          >
            Cancelar
          </button>

          <button
            onClick={confirmChange}
            disabled={changing}
            className={`flex items-center gap-2 rounded-lg px-5 py-2.5 text-sm font-medium text-white transition hover:opacity-90 disabled:opacity-70 ${
              toChange?.active ? 'bg-danger' : 'bg-brand'
            }`}
          >

            {changing && (
              <LoaderCircle className="size-4 animate-spin" />
            )}

            {toChange?.active ? 'Desactivar' : 'Activar'}

          </button>

        </div>

      </Modal>

    </div>
  )
}

