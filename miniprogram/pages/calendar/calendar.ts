import { REFLECTION_QUESTIONS, STORAGE_WARN_BYTES } from '../../utils/constants'
import {
  addDays,
  formatMonthLabel,
  formatShortDateLabel,
  getMonthBounds,
  monthShift,
  toLogicalDate,
} from '../../utils/date'
import { getDiaryStorageBytes, loadDiaryData } from '../../utils/storage'
import type { CalendarCell, DiaryDay, DiaryEntry } from '../../types/diary'

interface QAItem {
  key: string
  question: string
  answer: string
}

interface CalendarEntryView extends DiaryEntry {
  expanded: boolean
  preview: string
  qaItems: QAItem[]
}

interface CalendarPageData {
  logicalToday: string
  currentMonth: string
  monthLabel: string
  selectedDate: string
  selectedDateLabel: string
  weekdays: string[]
  calendarCells: CalendarCell[]
  selectedEntries: CalendarEntryView[]
  hasSelectedEntries: boolean
  storageWarning: boolean
  expandedEntryIds: string[]
  touchStartX: number
}

const buildEntryView = (entry: DiaryEntry, expandedEntryIds: string[]): CalendarEntryView => ({
  ...entry,
  expanded: expandedEntryIds.includes(entry.id),
  preview: entry.q1,
  qaItems: [
    { key: 'q1', question: REFLECTION_QUESTIONS[0], answer: entry.q1 },
    { key: 'q2', question: REFLECTION_QUESTIONS[1], answer: entry.q2 },
    { key: 'q3', question: REFLECTION_QUESTIONS[2], answer: entry.q3 },
    { key: 'q4', question: REFLECTION_QUESTIONS[3], answer: entry.q4 },
    { key: 'q5', question: REFLECTION_QUESTIONS[4], answer: entry.q5 },
    { key: 'q6', question: REFLECTION_QUESTIONS[5], answer: entry.q6 },
    { key: 'q7', question: REFLECTION_QUESTIONS[6], answer: entry.q7 },
  ],
})

Page({
  data: {
    logicalToday: toLogicalDate(),
    currentMonth: `${toLogicalDate().slice(0, 7)}-01`,
    monthLabel: formatMonthLabel(`${toLogicalDate().slice(0, 7)}-01`),
    selectedDate: toLogicalDate(),
    selectedDateLabel: formatShortDateLabel(toLogicalDate()),
    weekdays: ['日', '一', '二', '三', '四', '五', '六'],
    calendarCells: [] as CalendarCell[],
    selectedEntries: [] as CalendarEntryView[],
    hasSelectedEntries: false,
    storageWarning: false,
    expandedEntryIds: [] as string[],
    touchStartX: 0,
  } as CalendarPageData,

  onShow() {
    this.refreshView()
  },

  refreshView() {
    const logicalToday = toLogicalDate()
    const currentMonth = this.data.currentMonth
    const selectedDate = this.data.selectedDate
    const diary = loadDiaryData()
    const selectedDay = diary.find(day => day.date === selectedDate)
    const selectedEntries = selectedDay ? selectedDay.entries : []

    this.setData({
      logicalToday,
      monthLabel: formatMonthLabel(currentMonth),
      selectedDateLabel: formatShortDateLabel(selectedDate),
      calendarCells: buildCalendar(currentMonth, diary, logicalToday, selectedDate),
      selectedEntries: selectedEntries
        .slice()
        .sort((left, right) => Number(right.id) - Number(left.id))
        .map(entry => buildEntryView(entry, this.data.expandedEntryIds)),
      hasSelectedEntries: selectedEntries.length > 0,
      storageWarning: getDiaryStorageBytes() >= STORAGE_WARN_BYTES,
    })
  },

  goPrevMonth() {
    this.setData({
      currentMonth: monthShift(this.data.currentMonth, -1),
    })
    this.refreshView()
  },

  goNextMonth() {
    this.setData({
      currentMonth: monthShift(this.data.currentMonth, 1),
    })
    this.refreshView()
  },

  onTouchStart(event: WechatMiniprogram.TouchEvent) {
    const firstTouch = event.changedTouches[0]
    this.setData({
      touchStartX: firstTouch ? firstTouch.clientX : 0,
    })
  },

  onTouchEnd(event: WechatMiniprogram.TouchEvent) {
    const firstTouch = event.changedTouches[0]
    const endX = firstTouch ? firstTouch.clientX : 0
    const deltaX = endX - this.data.touchStartX

    if (Math.abs(deltaX) < 40) {
      return
    }

    if (deltaX < 0) {
      this.goNextMonth()
      return
    }

    this.goPrevMonth()
  },

  selectDate(event: WechatMiniprogram.BaseEvent) {
    const { date, active } = event.currentTarget.dataset as { date: string; active: boolean }
    if (!active) {
      return
    }

    this.setData({
      selectedDate: date,
      expandedEntryIds: [],
    })
    this.refreshView()
  },

  toggleEntry(event: WechatMiniprogram.BaseEvent) {
    const { id } = event.currentTarget.dataset as { id: string }
    const expandedEntryIds = this.data.expandedEntryIds.includes(id)
      ? this.data.expandedEntryIds.filter(item => item !== id)
      : [...this.data.expandedEntryIds, id]

    this.setData({ expandedEntryIds })
    this.refreshView()
  },
})

const buildCalendar = (
  monthDate: string,
  diary: DiaryDay[],
  logicalToday: string,
  selectedDate: string,
): CalendarCell[] => {
  const { start, startWeekday, daysInMonth } = getMonthBounds(monthDate)
  const diaryMap = diary.reduce<Record<string, number>>((acc, day) => {
    acc[day.date] = day.entries.length
    return acc
  }, {})

  return Array.from({ length: 42 }, (_, index) => {
    const offset = index - startWeekday
    const date = addDays(start, offset)
    const entryCount = diaryMap[date] || 0
    const inMonth = offset >= 0 && offset < daysInMonth

    return {
      key: `${date}-${index}`,
      dayNumber: Number(date.slice(-2)),
      date,
      inMonth,
      isToday: date === logicalToday,
      isSelected: date === selectedDate,
      entryCount,
      heatLevel: entryCount === 0 ? 0 : entryCount === 1 ? 1 : 2,
    }
  })
}
