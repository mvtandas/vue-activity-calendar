export interface Activity {
  date: string
  count: number
  level: 0 | 1 | 2 | 3 | 4
}

export interface CalendarTheme {
  light?: string[]
  dark?: string[]
}

export interface ActivityCalendarProps {
  data: Activity[]
  blockMargin?: number
  blockRadius?: number
  blockSize?: number
  colorScheme?: 'light' | 'dark'
  fontSize?: number
  hideColorLegend?: boolean
  hideMonthLabels?: boolean
  hideTotalCount?: boolean
  labels?: Partial<Labels>
  maxLevel?: number
  showWeekdayLabels?: boolean
  theme?: CalendarTheme
  weekStart?: 0 | 1 | 2 | 3 | 4 | 5 | 6
}

export interface Labels {
  months: string[]
  weekdays: string[]
  totalCount: string
  less: string
  more: string
}

export const DEFAULT_THEME: Required<CalendarTheme> = {
  light: ['#ebedf0', '#9be9a8', '#40c463', '#30a14e', '#216e39'],
  dark: ['#161b22', '#0e4429', '#006d32', '#26a641', '#39d353'],
}

export const DEFAULT_LABELS: Labels = {
  months: ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'],
  weekdays: ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'],
  totalCount: '{{count}} activities in {{year}}',
  less: 'Less',
  more: 'More',
}
