import { Injectable, Inject, BadRequestException } from "@nestjs/common";
import { JsonDB } from "src/storage/json-db";
import {randomUUID} from 'crypto'
import { Debt, DebtsStore, DebtItem } from "src/types/rental.types";



@Injectable()
export class DebtServices {
  private db: JsonDB<DebtsStore>

  constructor(@Inject('DATA_DIR') dataDir: string) {
    this.db = new JsonDB<DebtsStore>(dataDir, 'debts.json', { debts: []})
  }

  async list(filter? : { tenantId?: string; month?: string}) {
    const { debts } = await this.db.read()
    let res = debts
    if (filter?.tenantId) res = res.filter(d => d.tenantRUT === Number(filter.tenantId))
    if (filter?.month) res = res.filter(d => d.month === filter.month)
      
    return res
  }

  async create(body: Debt) {
    const { tenantRUT, month, items } = body
    if (!tenantRUT|| !month|| !items|| items.length === 0) throw new BadRequestException('tenantId, month y item son requeridos')
    const cleanItems = items.map(i => ({ ...i, amount: Math.max(0, Number(i.amount) || 0) }))
    const d: Debt = {
      id: randomUUID(),
      tenantRUT,
      month,
      items: cleanItems,
    }
    await this.db.write(({ debts }) => ({ debts: [...debts, d] }))
    return d
  }
  
}