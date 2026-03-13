import { AI_API_URL, AI_MODEL, AI_SYSTEM_PROMPT, LOCAL_AI_ENCOURAGEMENTS } from './constants'
import { loadSettings } from './storage'
import type { DiaryEntry } from '../types/diary'

const formatUserPrompt = (entry: DiaryEntry) =>
  [
    `时间：${entry.time}`,
    `Q1：${entry.q1}`,
    `Q2：${entry.q2}`,
    `Q3：${entry.q3}`,
    `Q4：${entry.q4}`,
    `Q5：${entry.q5}`,
    `Q6：${entry.q6}`,
    `Q7：${entry.q7}`,
  ].join('\n')

const getLocalEncouragement = (entry: DiaryEntry) => {
  const seed = Number(entry.id.slice(-4)) || entry.q1.length || Date.now()
  return LOCAL_AI_ENCOURAGEMENTS[seed % LOCAL_AI_ENCOURAGEMENTS.length]
}

export const requestEncouragement = (entry: DiaryEntry) =>
  new Promise<string>(resolve => {
    const settings = loadSettings()
    const { ai } = settings

    if (!ai.enabled) {
      resolve('')
      return
    }

    if (!AI_API_URL || !AI_MODEL) {
      resolve(getLocalEncouragement(entry))
      return
    }

    wx.request({
      url: AI_API_URL,
      method: 'POST',
      header: {
        'Content-Type': 'application/json',
      },
      data: {
        model: AI_MODEL,
        messages: [
          { role: 'system', content: AI_SYSTEM_PROMPT },
          { role: 'user', content: formatUserPrompt(entry) },
        ],
      },
      success: res => {
        const response = res.data as {
          choices?: Array<{ message?: { content?: string } }>
        }
        const choices = response && response.choices ? response.choices : []
        const firstChoice = choices[0]
        const message = firstChoice && firstChoice.message ? firstChoice.message : undefined
        const content = ((message && message.content) || '').trim()

        if (!content) {
          resolve(getLocalEncouragement(entry))
          return
        }

        resolve(content)
      },
      fail: () => resolve(getLocalEncouragement(entry)),
    })
  })
