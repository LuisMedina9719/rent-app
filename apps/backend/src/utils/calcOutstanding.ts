import { Debt, Payment } from 'src/types/rental.types'

export function calcOutstanding(debts: Debt[], payments: Payment[]) {
  const items: any[] = []

  debts.forEach((d) => {
    d.items.forEach((it) => {
      items.push({
        debtId: d.id,
        itemCode: it.code,
        label: it.label,
        debt: it.amount,
        paid: 0,
        remaining: it.amount,
      })
    })
  })

  payments.forEach((p) => {
    ;(p.allocations || []).forEach((a) => {
      const entry = items.find(
        (x) => x.debtId === a.debtId && x.itemCode === a.itemCode,
      )
      if (entry) {
        entry.paid += Number(a.amount || 0)
        entry.remaining = Math.max(0, entry.debt - entry.paid)
      }
    })
  })

  const totalDebt = items.reduce((s, i) => s + i.debt, 0)
  const totalPaidAlloc = items.reduce((s, i) => s + i.paid, 0)
  const totalPaid = payments.reduce((s, p) => s + (p.amount || 0), 0)
  const balance = totalDebt - totalPaidAlloc

  return {
    items,
    totalDebt,
    totalPaid,
    totalPaidAlloc,
    balance,
  }
}
