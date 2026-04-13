import type { Activity } from './types'

export function groupByWeeks(
  data: Activity[],
  weekStart: number,
): (Activity | null)[][] {
  if (data.length === 0) return []

  const sorted = [...data].sort(
    (a, b) => new Date(a.date).getTime() - new Date(b.date).getTime(),
  )

  const firstDate = new Date(sorted[0]!.date)
  const lastDate = new Date(sorted[sorted.length - 1]!.date)

  const dateMap = new Map<string, Activity>()
  for (const item of sorted) {
    dateMap.set(item.date, item)
  }

  const weeks: (Activity | null)[][] = []
  let currentWeek: (Activity | null)[] = []

  const current = new Date(firstDate)

  // Pad the first week with nulls
  const firstDay = current.getDay()
  const offset = (firstDay - weekStart + 7) % 7
  for (let i = 0; i < offset; i++) {
    currentWeek.push(null)
  }

  while (current <= lastDate) {
    const dateStr = current.toISOString().split('T')[0]!
    const activity = dateMap.get(dateStr) || {
      date: dateStr,
      count: 0,
      level: 0 as const,
    }

    currentWeek.push(activity)

    if (currentWeek.length === 7) {
      weeks.push(currentWeek)
      currentWeek = []
    }

    current.setDate(current.getDate() + 1)
  }

  // Push remaining days
  if (currentWeek.length > 0) {
    weeks.push(currentWeek)
  }

  return weeks
}

export function getMonthLabels(
  weeks: (Activity | null)[][],
  monthNames: string[],
): { label: string; weekIndex: number }[] {
  const labels: { label: string; weekIndex: number }[] = []
  let lastMonth = -1

  for (let i = 0; i < weeks.length; i++) {
    const week = weeks[i]!
    const firstDay = week.find((d) => d !== null)
    if (!firstDay) continue

    const month = new Date(firstDay.date).getMonth()
    if (month !== lastMonth) {
      labels.push({ label: monthNames[month]!, weekIndex: i })
      lastMonth = month
    }
  }

  return labels
}
