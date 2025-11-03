import { DebtsStore, PaymentsStore } from "src/types/rental.types"

export function buildRemainingMap(
  debts: DebtsStore,
  payments: PaymentsStore,
): Record<string, number> {
  const remaining: Record<string, number> = {}

  // Inicializar montos pendientes con los valores de las deudas
  debts.debts.forEach((d) => {
    d.items.forEach((it) => {
      remaining[`${d.id}::${it.code}`] = it.amount
    })
  })

  // Restar lo ya pagado
  payments.payments.forEach((p) => {
    ;(p.allocations || []).forEach((a) => {
      const key = `${a.debtId}::${a.itemCode}`
      if (remaining[key] !== undefined) {
        remaining[key] = Math.max(0, remaining[key] - a.amount)
      }
    })
  })

  return remaining
}
