export function isoToday() {
  return new Date().toISOString().slice(0, 10)
}

export function today() {
  return isoToday()
}

export function weekDates() {
  const n = new Date()
  const dow = (n.getDay() + 6) % 7
  const mon = new Date(n)
  mon.setDate(n.getDate() - dow)
  const arr = []
  for (let i = 0; i < 7; i++) {
    const d = new Date(mon)
    d.setDate(mon.getDate() + i)
    arr.push(d.toISOString().slice(0, 10))
  }
  return arr
}

export function weekNum() {
  const n = new Date()
  const s = new Date(n.getFullYear(), 0, 1)
  return Math.ceil(((+n - +s) / 86400000 + s.getDay() + 1) / 7)
}

export function cnWeekday() {
  return '日一二三四五六'[new Date().getDay()]
}

export function dateStr() {
  const n = new Date()
  return `${n.getFullYear()}年${n.getMonth() + 1}月${n.getDate()}日 周${cnWeekday()}`
}
