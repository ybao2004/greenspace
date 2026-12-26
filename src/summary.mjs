export function monthOf(date) {
  return new Date(new Date(date).getTime() + 7 * 3600000).toISOString().slice(0, 7)
}
export function summarize(products, orders, month) {
  const months = { [month]: 0 }
  const plants = new Map()
  for (const o of orders) {
    if (o.status !== 'Đã giao hàng' || !o.delivered) continue
    const key = monthOf(o.delivered)
    months[key] = (months[key] || 0) + (o.subtotal ?? o.total)
    if (key !== month) continue
    for (const { id, name, qty } of o.items) {
      plants.set(id, { id, name, qty: (plants.get(id)?.qty || 0) + qty })
    }
  }
  const low = products.filter((p) => p.stock > 0 && p.stock <= 3)
  return {
    months,
    revenue: months[month],
    low,
    sales: [...plants.values()].sort((a, b) => b.qty - a.qty),
  }
}
