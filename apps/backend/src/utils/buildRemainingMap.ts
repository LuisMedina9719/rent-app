export function buildRemainingMap(debts, payments) {
  const remaining = {}

  debts.debts.forEach(d => {
    d.items.forEach(it => {
      remaining[`${d.id}::${it.code}`] = it.amount
    })
  })

  payments.payments.forEach(p => {
    (p.allocations || []).forEach(a => {
      const key = `${a.debtId}::${a.itemCode}`
      if (remaining[key] !== undefined) {
        remaining[key] = Math.max(0, remaining[key] - a.amount)
      } 
    })
  })

  return remaining
}