import { LOGICAL_DAY_SPLIT_HOUR } from './constants'

const DAY_MS = 24 * 60 * 60 * 1000

const pad = (value: number) => value.toString().padStart(2, '0')

export const normalizeDateKey = (date: string): string => {
  const [year, month, day] = date.split('-').map(Number)
  return `${year}-${pad(month)}-${pad(day)}`
}

export const toLogicalDate = (input: Date | number | string = new Date()): string => {
  const rawDate = typeof input === 'string' ? new Date(input) : new Date(input)
  const shifted = new Date(rawDate.getTime() - LOGICAL_DAY_SPLIT_HOUR * 60 * 60 * 1000)

  return `${shifted.getFullYear()}-${pad(shifted.getMonth() + 1)}-${pad(shifted.getDate())}`
}

export const formatClockTime = (input: Date | number | string = new Date()): string => {
  const date = typeof input === 'string' ? new Date(input) : new Date(input)
  return `${pad(date.getHours())}:${pad(date.getMinutes())}`
}

export const parseDate = (date: string): Date => {
  const [year, month, day] = normalizeDateKey(date).split('-').map(Number)
  return new Date(year, month - 1, day)
}

export const addDays = (date: string, offset: number): string => {
  const next = parseDate(date)
  next.setTime(next.getTime() + offset * DAY_MS)
  return `${next.getFullYear()}-${pad(next.getMonth() + 1)}-${pad(next.getDate())}`
}

export const compareDate = (left: string, right: string): number =>
  normalizeDateKey(left).localeCompare(normalizeDateKey(right))

export const formatMonthLabel = (date: string): string => {
  const parsed = parseDate(date)
  return `${parsed.getFullYear()}年${pad(parsed.getMonth() + 1)}月`
}

export const formatFullDateLabel = (date: string): string => {
  const parsed = parseDate(date)
  return `今天是 ${parsed.getFullYear()}-${pad(parsed.getMonth() + 1)}-${pad(parsed.getDate())}`
}

export const formatShortDateLabel = (date: string): string => {
  const parsed = parseDate(date)
  return `${parsed.getMonth() + 1}月${parsed.getDate()}日`
}

export const getMonthBounds = (date: string) => {
  const current = parseDate(date)
  const year = current.getFullYear()
  const month = current.getMonth()
  const start = new Date(year, month, 1)
  const end = new Date(year, month + 1, 0)

  return {
    start: `${year}-${pad(month + 1)}-01`,
    end: `${year}-${pad(month + 1)}-${pad(end.getDate())}`,
    startWeekday: start.getDay(),
    daysInMonth: end.getDate(),
  }
}

export const monthShift = (date: string, offset: number): string => {
  const current = parseDate(date)
  const next = new Date(current.getFullYear(), current.getMonth() + offset, 1)
  return `${next.getFullYear()}-${pad(next.getMonth() + 1)}-01`
}
