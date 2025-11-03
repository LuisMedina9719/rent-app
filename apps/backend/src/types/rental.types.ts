// apps/backend/src/types/rental.types.ts

export type DebtItem = {
  code: string
  label: string
  amount: number
}

export type Debt = {
  id: string
  tenantRUT: number
  month: string
  items: DebtItem[]
}

export type DebtsStore = {
  debts: Debt[]
}

export type Allocation = {
  debtId: string
  itemCode: string
  amount: number
}

export type Payment = {
  id: string
  tenantRUT: number
  amount: number
  month: string
  paidAt: string
  note?: string | null
  allocations: Allocation[]
}

export type PaymentsStore = {
  payments: Payment[]
}
