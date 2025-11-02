import { Injectable, BadRequestException, Inject } from '@nestjs/common'
import { randomUUID } from 'crypto'
import { JsonDB } from '../storage/json-db'

type Payment = { id: string; tenantRUT: number; amount: number; month: string; paidAt: string }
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

  async create(input: { tenantRUT: number; amount: number; month: string }) {
    if (!isMonthWithin3(input.month)) {
      throw new BadRequestException('Solo puedes abonar hasta 3 meses hacia atrás (incluyendo el mes actual).')
    }
    if (input.amount <= 0) {
      throw new BadRequestException('Monto inválido')
    }
    const payment: Payment = { id: randomUUID(), paidAt: new Date().toISOString(), ...input }
    await this.db.write(({ payments }) => ({ payments: [...payments, payment] }))
    return payment
  }
}