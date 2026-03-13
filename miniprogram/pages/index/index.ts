import { addDays, formatFullDateLabel, toLogicalDate } from '../../utils/date'
import { loadDiaryData } from '../../utils/storage'
import type { DiaryDay, DiaryEntry } from '../../types/diary'

interface DiaryCardItem extends DiaryEntry {
  summary: string
}

interface DiaryPageData {
  logicalToday: string
  todayLabel: string
  todayEntries: DiaryCardItem[]
  hasEntries: boolean
  totalEntries: number
  streakDays: number
  totalDiaryCount: number
}

const truncateText = (value: string, length = 34) => {
  const normalized = value.replace(/\s+/g, ' ').trim()
  if (normalized.length <= length) {
    return normalized
  }

  return `${normalized.slice(0, length)}...`
}

const buildSummary = (entry: DiaryEntry) => truncateText(entry.q6 || entry.q1)

const getStreakDays = (days: DiaryDay[], today: string) => {
  const dayMap = days.reduce<Record<string, number>>((acc, item) => {
    acc[item.date] = item.entries.length
    return acc
  }, {})

  let streak = 0
  let cursor = today
  while (dayMap[cursor] > 0) {
    streak += 1
    cursor = addDays(cursor, -1)
  }

  return streak
}

Page({
  data: {
    logicalToday: toLogicalDate(),
    todayLabel: formatFullDateLabel(toLogicalDate()),
    todayEntries: [] as DiaryCardItem[],
    hasEntries: false,
    totalEntries: 0,
    streakDays: 0,
    totalDiaryCount: 0,
  } as DiaryPageData,

  onShow() {
    this.refreshView()
  },

  refreshView() {
    const logicalToday = toLogicalDate()
    const diary = loadDiaryData()
    const todayDay = diary.find(day => day.date === logicalToday)
    const todayEntries = (todayDay ? todayDay.entries : [])
      .slice()
      .sort((left, right) => Number(right.id) - Number(left.id))
      .map(entry => ({
        ...entry,
        summary: buildSummary(entry),
      }))
    const totalDiaryCount = diary.reduce((sum, day) => sum + day.entries.length, 0)

    this.setData({
      logicalToday,
      todayLabel: formatFullDateLabel(logicalToday),
      todayEntries,
      hasEntries: todayEntries.length > 0,
      totalEntries: todayEntries.length,
      streakDays: getStreakDays(diary, logicalToday),
      totalDiaryCount,
    })
  },

  openCompose() {
    wx.navigateTo({
      url: '/pages/compose/compose',
    })
  },
})
