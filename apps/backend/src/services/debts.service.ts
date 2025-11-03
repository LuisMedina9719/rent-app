import { Injectable, Inject, BadRequestException } from "@nestjs/common";
import { JsonDB } from "src/storage/json-db";
import {randomUUID} from 'crypto'

type DebtItem = { code: string; label: string; amount: number}
type Debt = {
  id: string,
  tenantId: string,
  month: string,
  items: DebtItem[],
  total: number,
  createdAt: string,
  notes?: string
}
type DebtStore = {debts: Debt[]}

@Injectable()
export class DebtServices {
  private db: JsonDB<DebtStore>

  constructor(@Inject('DATA_DIR') dataDir: string) {
    this.db = new JsonDB<DebtStore>(dataDir, 'debts.json', { debts: []})
  }

  async list(filter? : { tenantId?: string; month?: string}) {
    const { debts } = await this.db.read()
    let res = debts
    if (filter?.tenantId) res = res.filter(d => d.tenantId === filter.tenantId)
    if (filter?.month) res = res.filter(d => d.month === filter.month)
      
    return res
  }

  async create(input: { tenantId: string; month: string; items: DebtItem[]; notes?: string}) {
    const { tenantId, month, items, notes } = input
    if (!tenantId|| !month|| !items|| items.length === 0) throw new BadRequestException('tenantId, month y item son requeridos')
    const cleanItems = items.map(i => ({ ...i, amount: Math.max(0, Number(i.amount) || 0) }))
    const total = cleanItems.reduce((s, it) => s + it.amount, 0)
    const d: Debt = {
      id: randomUUID(),
      tenantId,
      month,
      items: cleanItems,
      total,
      createdAt: new Date().toISOString(),
      notes
    }
    await this.db.write(({ debts }) => ({ debts: [...debts, d] }))
    return d
  }

  async totalForTenantMonth(tenantId: string, month: string) {
    const debts = await this.list({ tenantId, month })
    return debts.reduce((s, d) => s + (d.total || 0), 0)
  }
  
}