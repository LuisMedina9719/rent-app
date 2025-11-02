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
  
}