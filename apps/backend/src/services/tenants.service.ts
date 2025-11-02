import { Injectable, BadRequestException, NotFoundException, Inject } from '@nestjs/common'
import { JsonDB } from '../storage/json-db'

type Tenant = {
  rut: number
  dv: string
  name: string
  email: string
  phone: string
  active: boolean
  createdAt: string
  updatedAt: string
}
type TenantsStore = { tenants: Tenant[] }

@Injectable()
export class TenantsService {
  private db: JsonDB<TenantsStore>

  constructor(@Inject('DATA_DIR') dataDir: string) {
    this.db = new JsonDB<TenantsStore>(dataDir, 'tenants.json', { tenants: [] })
  }

  async list(): Promise<Tenant[]> {
    const { tenants } = await this.db.read()
    // podrías ordenar por fecha
    return tenants
  }

  async create(input: Omit<Tenant, 'active' | 'createdAt' | 'updatedAt'>): Promise<Tenant> {
    // validaciones mínimas
    if (!input.rut || !input.name) throw new BadRequestException('rut y name son requeridos')
    const now = new Date().toISOString()
    const newTenant: Tenant = {
      active: true,
      createdAt: now,
      updatedAt: now,
      ...input,
    }
    await this.db.write(({ tenants }) => {
      // evitar duplicado de RUT
      if (tenants.some(t => t.rut === input.rut)) {
        throw new BadRequestException('RUT ya existe')
      }
      return { tenants: [...tenants, newTenant] }
    })
    return newTenant
  }

  async update(rut: number, patch: Partial<Omit<Tenant, 'createdAt'>>): Promise<Tenant> {
    const now = new Date().toISOString()
    let updated: Tenant | undefined
    await this.db.write(({ tenants }) => {
      const idx = tenants.findIndex(t => t.rut === rut)
      if (idx === -1) throw new NotFoundException('Arrendatario no encontrado')
      const current = tenants[idx]
      // si cambia RUT, verifica duplicado
      if (patch.rut && patch.rut !== current.rut && tenants.some(t => t.rut === patch.rut)) {
        throw new BadRequestException('RUT ya existe')
      }
      updated = { ...current, ...patch, updatedAt: now }
      const copy = tenants.slice()
      copy[idx] = updated!
      return { tenants: copy }
    })
    return updated!
  }

  async remove(rut: number) {
    await this.db.write(({ tenants }) => {
      const exists = tenants.some(t => t.rut === rut)
      if (!exists) throw new NotFoundException('Arrendatario no encontrado')
      return { tenants: tenants.filter(t => t.rut !== rut) }
    })
    return { ok: true }
  }
}