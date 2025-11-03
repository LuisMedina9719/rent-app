import { Injectable, BadRequestException, Inject } from '@nestjs/common'
import { randomUUID } from 'crypto'
import { JsonDB } from '../storage/json-db'
import { buildRemainingMap } from 'src/utils/buildRemainingMap'
import { calcOutstanding } from 'src/utils/calcOutstanding'

type Payment = { id: string; tenantRUT: number; amount: number; month: string; paidAt: string; note?: any[]; allocations: any[] }
type PaymentsStore = { payments: Payment[] }

function isMonthWithin3(month: string) {
  const now = new Date()
  const current = new Date(now.getFullYear(), now.getMonth(), 1)
  const [y, m] = month.split('-').map(Number)
  const target = new Date(y, m - 1, 1)
  const diffMonths = (current.getFullYear() - target.getFullYear()) * 12 + (current.getMonth() - target.getMonth())
  return diffMonths >= 0 && diffMonths <= 2
}

@Injectable()
export class PaymentsService {
  private db: JsonDB<PaymentsStore>

  constructor(@Inject('DATA_DIR') dataDir: string) {
    this.db = new JsonDB<PaymentsStore>(dataDir, 'payments.json', { payments: [] })
  }

  async list() {
    return (await this.db.read()).payments
  }

  async create(input) {
    const { tenantId, month, amount, note, allocations = []} = input
    
    if (!tenantId || !month || !amount) {
      throw new BadRequestException("Datos incompletos")
    }

    if (amount < 0 ){
      throw new BadRequestException("Monto invalido")
    }

    if (!isMonthWithin3(month)) {
      throw new BadRequestException("solo se permiten pagos de los ultimos 3 meses")
    }

    const sumAlloc = allocations.reduce((s, a) => s + Number(a.amount || 0),0)
    if (sumAlloc > amount) {
      throw new BadRequestException("Las asignaciones superan el monto total")
    }

    const debts = await new JsonDB('DATA_DIR','debts.json', { debts : []})
    const payments = this.db.read()

    const remainigMap = buildRemainingMap(debts, payments)

    for (const a of allocations) {
      const key = `${a.debtId}::${a.itemCode}`
      const remainig = remainigMap[key] ?? 0
      if (Number(a.amount) > remainig) {
        throw new BadRequestException(`El monto para ${a.itemCode} excede el saldo pendiente`)
      }
    }

    const payment: Payment = {
      id: randomUUID(),
      tenantRUT: tenantId,
      month,
      amount,
      note: note || null,
      allocations,
      paidAt: new Date().toISOString()
    }

    await this.db.write(({ payments }) => ({
      payments: [...payments, payment]
    }))

    return payment
  }

   async getOutstanding(tenantId: string, month: string) {
    const debts = await new JsonDB('DATA_DIR','debts.json', { debts : []})
    const payments = await this.db.read()
    const tenantDebts = debts.filter(d => d.tenantId === tenantId && d.month === month)
    const tenantPayments = payments.payments.filter(p => p.tenantRUT === Number(tenantId) && p.month === month)

    return calcOutstanding(tenantDebts, tenantPayments)
  }


  async totalPaidForTenantMonth(tenantId: string, month: string) {
    const store = await this.db.read()
    return store.payments
      .filter(p => p.tenantRUT === Number(tenantId) && p.month === month)
      .reduce((s, p) => s + (p.amount ||0 ), 0)
  }
}