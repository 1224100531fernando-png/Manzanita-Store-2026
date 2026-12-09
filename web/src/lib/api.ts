const API_URL = import.meta.env.VITE_API_URL ?? 'http://localhost:3000'

export type Role = 'ADMIN' | 'USER'

export interface User {
  active: boolean
  id: number
  email: string
  name: string
  role: Role
  createdAt: string
  updatedAt: string
}

export type SessionUser = Pick<User, 'id' | 'email' | 'name' | 'role'>

export class ApiError extends Error {
  status: number

  constructor(status: number, message: string) {
    super(message)
    this.status = status
  }
}

let token: string | null = localStorage.getItem('token')

export function getToken() {
  return token
}

export function setToken(value: string | null) {
  token = value

  if (value) localStorage.setItem('token', value)
  else localStorage.removeItem('token')
}

export async function api<T>(
  path: string,
  options: RequestInit = {}
): Promise<T> {
  const res = await fetch(`${API_URL}${path}`, {
    ...options,
    headers: {
      'Content-Type': 'application/json',
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      ...options.headers,
    },
  })

  const data = await res.json().catch(() => null)

  if (!res.ok) {
    if (res.status === 401 && token) {
      setToken(null)
      window.dispatchEvent(new Event('auth:logout'))
    }

    const message = Array.isArray(data?.message)
      ? data.message.join('\n')
      : (data?.message ?? 'Ocurrió un error inesperado')

    throw new ApiError(res.status, message)
  }

  return data as T
}

export interface PaginatedUsers {
  users: User[]
  total: number
  page: number
  pageSize: number
  totalPages: number
}

