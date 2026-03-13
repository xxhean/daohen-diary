export interface DiaryEntry {
  id: string
  time: string
  distance: number | null
  pace: string | null
  q1: string
  q2: string
  q3: string
  q4: string
  q5: string
  q6: string
  q7: string
}

export interface DiaryDay {
  date: string
  entries: DiaryEntry[]
}

export interface AIConfig {
  enabled: boolean
}

export interface AppSettings {
  ai: AIConfig
}

export interface CalendarCell {
  key: string
  dayNumber: number
  date: string
  inMonth: boolean
  isToday: boolean
  isSelected: boolean
  entryCount: number
  heatLevel: 0 | 1 | 2
}
