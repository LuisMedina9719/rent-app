// apps/renderer/src/services/api.ts
const API_URL = process.env.API_URL || 'http://localhost:3000'

// ===== Helpers HTTP básicos =====
async function http<T>(input: RequestInfo, init?: RequestInit): Promise<T> {
  const res = await fetch(input, init)
  if (!res.ok) {
    let detail: any = null
    try { detail = await res.json() } catch {}
    const msg = detail?.message || `${res.status} ${res.statusText}`
    throw new Error(msg)
  }
  return res.json() as Promise<T>
}

function get<T>(path: string) { return http<T>(`${API_URL}${path}`) }
function post<T>(path: string, body: unknown) {
  return http<T>(`${API_URL}${path}`, {
    method: 'POST', headers: { 'Content-Type':'application/json' }, body: JSON.stringify(body)
  })
}
function patch<T>(path: string, body: unknown) {
  return http<T>(`${API_URL}${path}`, {
    method: 'PATCH', headers: { 'Content-Type':'application/json' }, body: JSON.stringify(body)
  })
}
function del<T>(path: string) {
  return http<T>(`${API_URL}${path}`, { method: 'DELETE' })
}

// ===== Tipos =====
// id: base numérica del RUT (sin puntos, sin guion, sin dv), ej: "12345678"
// dv: dígito verificador (puede ser "k" en minúscula)
export type Tenant = {
  rut: string        // puedes guardar el RUT “amigable” con puntos/guion si quieres mostrarlo
  dv: string
  name: string
  email: string
  phone: string
  active: boolean
  createdAt: string
  updatedAt: string
}

export type CreateTenantDto = {
  rut: number   // recomendado: el RUT como lo ingresa el usuario (con o sin formato)
  dv: string
  name: string
  email: string
  phone: string
}

export type UpdateTenantDto = Partial<Pick<CreateTenantDto, 'rut' | 'dv' | 'name' | 'email' | 'phone' >>

export type Payment = { id: string; tenantId: string; amount: number; month: string; paidAt: string }

// ===== API =====
//FIXME: cambiar el id por rut tipo number
export const api = {
  tenants: {
    list: () => get<Tenant[]>('/tenants'),
    create: (dto: CreateTenantDto) => post<Tenant>('/tenants', dto),
    update: (id: string, dto: UpdateTenantDto) => patch<Tenant>(`/tenants/${id}`, dto),
    remove: (id: string) => del<{ ok: true }>(`/tenants/${id}`),
  },
  payments: {
    list: () => get<Payment[]>('/payments'),
    create: (dto: { tenantId: string; amount: number; month: string }) => post<Payment>('/payments', dto),
  },
  debts: {
    list: (tenantId?: string, month?: string) => get<any[]>(`/debts${tenantId||month ? '?' + new URLSearchParams({ tenantId: tenantId||'', month: month||''}): ''}`),
    create: (b: { tenantId:string; month:string; items:{code:string;label:string;amount:number}[]; notes?:string }) => post('/debts', b),
    outstanding: (tenantId:string, month:string) => get<{ totalDebt:number; totalPaid:number; balance:number }>(`/debts/outstanding?${new URLSearchParams({ tenantId, month })}`)
  }
}

// ===== Helpers RUT (front) =====
export function normalizeRutBase(rutOrBase: string) {
  // devuelve solo la parte numérica, sin dv
  const clean = rutOrBase.replace(/[^\dkK]/g, '')
  if (!clean) return ''
  // si trae dv, corta el último carácter
  return clean.slice(0, -1).replace(/\D/g, '') || clean.replace(/\D/g, '')
}

export function extractDv(rutOrBase: string) {
  const clean = rutOrBase.replace(/[^\dkK]/g, '')
  if (!clean) return ''
  const dv = clean.at(-1) || ''
  return dv.toLowerCase()
}

export function splitrut(raw: string) {
  const clean = raw.replace(/\D/g, '')
  if (!clean) return { base: '', dv: ''}
  const base = clean.slice(0, -1)
  const dv = clean.slice(-1).toLocaleLowerCase()
  return { base, dv}
}

export function formatRut(base: string, dv: string) {
  if (!base) return ''
  const rev = base.split("").reverse().join("")
  const chunks = rev.match(/.{1,3}/g) || []
  const withDots = chunks.join(".").split("").reverse().join("")
  return `${withDots}-${dv}`
}