import { DIARY_STORAGE_KEY, SETTINGS_STORAGE_KEY } from './constants'
import { compareDate, formatClockTime, normalizeDateKey, toLogicalDate } from './date'
import type { AppSettings, DiaryDay, DiaryEntry } from '../types/diary'

const defaultSettings: AppSettings = {
  ai: {
    enabled: false,
  },
}

const isValidEntry = (entry: Partial<DiaryEntry>): entry is DiaryEntry =>
  typeof entry.id === 'string' &&
  typeof entry.time === 'string' &&
  ['q1', 'q2', 'q3', 'q4', 'q5', 'q6', 'q7'].every(key => {
    const value = entry[key as keyof DiaryEntry]
    return typeof value === 'string' && value.trim().length > 0
  })

const sanitizeDiary = (value: unknown): DiaryDay[] => {
  if (!Array.isArray(value)) {
    return []
  }

  return value
    .filter(item => item && typeof item === 'object')
    .map(item => item as DiaryDay)
    .filter(day => typeof day.date === 'string' && Array.isArray(day.entries))
    .map(day => ({
      date: normalizeDateKey(day.date),
      entries: day.entries.filter(entry => isValidEntry(entry)),
    }))
    .sort((left, right) => compareDate(left.date, right.date))
}

export const loadDiaryData = (): DiaryDay[] => sanitizeDiary(wx.getStorageSync(DIARY_STORAGE_KEY))

export const saveDiaryData = (data: DiaryDay[]) => {
  const normalized = sanitizeDiary(data)
  wx.setStorageSync(DIARY_STORAGE_KEY, normalized)
  return normalized
}

export const getDiaryStorageBytes = () => {
  const raw = JSON.stringify(loadDiaryData())
  return raw.length * 2
}

export const upsertDiaryEntry = (entry: Omit<DiaryEntry, 'id' | 'time'> & { id?: string; time?: string }) => {
  const data = loadDiaryData()
  const logicalDate = toLogicalDate()
  const nextEntry: DiaryEntry = {
    id: entry.id || `${Date.now()}`,
    time: entry.time || formatClockTime(),
    distance: typeof entry.distance === 'number' ? entry.distance : null,
    pace: entry.pace || null,
    q1: entry.q1,
    q2: entry.q2,
    q3: entry.q3,
    q4: entry.q4,
    q5: entry.q5,
    q6: entry.q6,
    q7: entry.q7,
  }
  const dayIndex = data.findIndex(day => day.date === logicalDate)

  if (dayIndex >= 0) {
    data[dayIndex].entries.push(nextEntry)
  } else {
    data.push({
      date: logicalDate,
      entries: [nextEntry],
    })
  }

  return saveDiaryData(data)
}

export const loadSettings = (): AppSettings => {
  const raw = wx.getStorageSync(SETTINGS_STORAGE_KEY) as Partial<AppSettings> | ''
  if (!raw || typeof raw !== 'object') {
    return defaultSettings
  }

  return {
    ai: {
      enabled: raw.ai && typeof raw.ai.enabled === 'boolean' ? raw.ai.enabled : defaultSettings.ai.enabled,
    },
  }
}

export const saveSettings = (settings: AppSettings) => {
  wx.setStorageSync(SETTINGS_STORAGE_KEY, settings)
  return settings
}
