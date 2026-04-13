<script setup lang="ts">
import { computed } from 'vue'
import { DEFAULT_LABELS, DEFAULT_THEME } from './types'
import type { Activity, ActivityCalendarProps, CalendarTheme, Labels } from './types'
import { getMonthLabels, groupByWeeks } from './utils'

const props = withDefaults(defineProps<ActivityCalendarProps>(), {
  blockMargin: 4,
  blockRadius: 2,
  blockSize: 12,
  colorScheme: 'light',
  fontSize: 14,
  hideColorLegend: false,
  hideMonthLabels: false,
  hideTotalCount: false,
  maxLevel: 4,
  showWeekdayLabels: false,
  weekStart: 0,
})

const emit = defineEmits<{
  (e: 'block-click', activity: Activity, event: MouseEvent): void
}>()

const mergedLabels = computed<Labels>(() => ({
  ...DEFAULT_LABELS,
  ...props.labels,
}))

const colors = computed<string[]>(() => {
  const themeColors: CalendarTheme = {
    ...DEFAULT_THEME,
    ...props.theme,
  }
  return (props.colorScheme === 'dark' ? themeColors.dark : themeColors.light) || DEFAULT_THEME.light
})

const weeks = computed(() => groupByWeeks(props.data, props.weekStart))

const monthLabels = computed(() =>
  getMonthLabels(weeks.value, mergedLabels.value.months),
)

const totalCount = computed(() =>
  props.data.reduce((sum, d) => sum + d.count, 0),
)

const year = computed(() => {
  if (props.data.length === 0) return new Date().getFullYear()
  const dates = props.data.map((d) => new Date(d.date).getFullYear())
  return Math.max(...dates)
})

const totalText = computed(() =>
  mergedLabels.value.totalCount
    .replace('{{count}}', String(totalCount.value))
    .replace('{{year}}', String(year.value)),
)

const weekdayLabelOffset = computed(() =>
  props.showWeekdayLabels ? 40 : 0,
)

const svgWidth = computed(() =>
  weeks.value.length * (props.blockSize + props.blockMargin)
  - props.blockMargin
  + weekdayLabelOffset.value,
)

const svgHeight = computed(() =>
  7 * (props.blockSize + props.blockMargin)
  - props.blockMargin
  + (props.hideMonthLabels ? 0 : props.fontSize + 8),
)

const weekdayLabels = computed(() => {
  const labels = mergedLabels.value.weekdays
  return [1, 3, 5].map((i) => ({
    label: labels[(i + props.weekStart) % 7]!,
    y:
      (props.hideMonthLabels ? 0 : props.fontSize + 8)
      + i * (props.blockSize + props.blockMargin)
      + props.blockSize / 2,
  }))
})

function getColor(level: number): string {
  const clamped = Math.min(level, props.maxLevel)
  const index = Math.round((clamped / props.maxLevel) * (colors.value.length - 1))
  return colors.value[index] || colors.value[0]!
}

function getBlockX(weekIndex: number): number {
  return weekdayLabelOffset.value + weekIndex * (props.blockSize + props.blockMargin)
}

function getBlockY(dayIndex: number): number {
  return (props.hideMonthLabels ? 0 : props.fontSize + 8) + dayIndex * (props.blockSize + props.blockMargin)
}

function formatDate(date: string): string {
  return new Date(date).toLocaleDateString(undefined, {
    weekday: 'long',
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  })
}
</script>

<template>
  <div class="vue-activity-calendar">
    <svg :width="svgWidth" :height="svgHeight">
      <!-- Month labels -->
      <g v-if="!hideMonthLabels">
        <text
          v-for="month in monthLabels"
          :key="month.weekIndex"
          :x="getBlockX(month.weekIndex)"
          :y="fontSize - 2"
          :font-size="fontSize"
          fill="currentColor"
          class="vue-activity-calendar__month-label"
        >
          {{ month.label }}
        </text>
      </g>

      <!-- Weekday labels -->
      <g v-if="showWeekdayLabels">
        <text
          v-for="wd in weekdayLabels"
          :key="wd.label"
          :x="weekdayLabelOffset - 8"
          :y="wd.y"
          :font-size="fontSize * 0.85"
          text-anchor="end"
          dominant-baseline="central"
          fill="currentColor"
          class="vue-activity-calendar__weekday-label"
        >
          {{ wd.label }}
        </text>
      </g>

      <!-- Activity blocks -->
      <g
        v-for="(week, weekIndex) in weeks"
        :key="weekIndex"
      >
        <rect
          v-for="(day, dayIndex) in week"
          :key="dayIndex"
          v-show="day !== null"
          :x="getBlockX(weekIndex)"
          :y="getBlockY(dayIndex)"
          :width="blockSize"
          :height="blockSize"
          :rx="blockRadius"
          :ry="blockRadius"
          :fill="day ? getColor(day.level) : 'transparent'"
          class="vue-activity-calendar__block"
          @click="day && emit('block-click', day, $event)"
        >
          <title v-if="day">{{ day.count }} activities on {{ formatDate(day.date) }}</title>
        </rect>
      </g>
    </svg>

    <!-- Footer -->
    <div
      v-if="!hideTotalCount || !hideColorLegend"
      class="vue-activity-calendar__footer"
    >
      <span v-if="!hideTotalCount" class="vue-activity-calendar__total">
        {{ totalText }}
      </span>

      <div v-if="!hideColorLegend" class="vue-activity-calendar__legend">
        <span class="vue-activity-calendar__legend-label">{{ mergedLabels.less }}</span>
        <svg
          :width="colors.length * (blockSize + 3) - 3"
          :height="blockSize"
        >
          <rect
            v-for="(color, i) in colors"
            :key="i"
            :x="i * (blockSize + 3)"
            :y="0"
            :width="blockSize"
            :height="blockSize"
            :rx="blockRadius"
            :ry="blockRadius"
            :fill="color"
          />
        </svg>
        <span class="vue-activity-calendar__legend-label">{{ mergedLabels.more }}</span>
      </div>
    </div>
  </div>
</template>

<style>
.vue-activity-calendar {
  display: inline-flex;
  flex-direction: column;
  gap: 8px;
  font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Helvetica, Arial, sans-serif;
}

.vue-activity-calendar__block {
  cursor: pointer;
  outline: 1px solid rgba(27, 31, 35, 0.06);
  outline-offset: -1px;
  shape-rendering: geometricPrecision;
  transition: opacity 0.15s ease;
}

.vue-activity-calendar__block:hover {
  opacity: 0.75;
}

.vue-activity-calendar__month-label,
.vue-activity-calendar__weekday-label {
  opacity: 0.7;
}

.vue-activity-calendar__footer {
  display: flex;
  justify-content: space-between;
  align-items: center;
  font-size: 12px;
  color: currentColor;
  opacity: 0.7;
}

.vue-activity-calendar__legend {
  display: flex;
  align-items: center;
  gap: 4px;
}

.vue-activity-calendar__legend-label {
  font-size: 11px;
}
</style>
