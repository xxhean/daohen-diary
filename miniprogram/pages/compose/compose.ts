import { REFLECTION_QUESTIONS } from '../../utils/constants'
import { formatClockTime, toLogicalDate } from '../../utils/date'
import { requestEncouragement } from '../../utils/ai'
import { upsertDiaryEntry } from '../../utils/storage'
import type { DiaryEntry } from '../../types/diary'

interface ComposeData {
  logicalToday: string
  questions: string[]
  currentQuestion: number
  answers: string[]
  isSubmitting: boolean
}

Page({
  data: {
    logicalToday: toLogicalDate(),
    questions: [...REFLECTION_QUESTIONS],
    currentQuestion: 0,
    answers: Array.from({ length: 7 }, () => ''),
    isSubmitting: false,
  } as ComposeData,

  onShow() {
    this.setData({
      logicalToday: toLogicalDate(),
    })
  },

  inputAnswer(event: WechatMiniprogram.Input) {
    const index = Number(event.currentTarget.dataset.index)
    const nextAnswers = [...this.data.answers]
    nextAnswers[index] = event.detail.value
    this.setData({ answers: nextAnswers })
  },

  goPrev() {
    if (this.data.currentQuestion === 0) {
      return
    }
    this.setData({
      currentQuestion: this.data.currentQuestion - 1,
    })
  },

  goNext() {
    const currentAnswer = this.data.answers[this.data.currentQuestion].trim()
    if (!currentAnswer) {
      wx.showToast({ title: '先写完当前问题', icon: 'none' })
      return
    }

    if (this.data.currentQuestion === REFLECTION_QUESTIONS.length - 1) {
      return
    }

    this.setData({
      currentQuestion: this.data.currentQuestion + 1,
    })
  },

  async submitEntry() {
    if (this.data.isSubmitting) {
      return
    }

    const answers = this.data.answers.map(item => item.trim())
    if (answers.some(answer => !answer)) {
      wx.showToast({ title: '7 个问题都必须填写', icon: 'none' })
      return
    }

    this.setData({ isSubmitting: true })

    const entry: DiaryEntry = {
      id: `${Date.now()}`,
      time: formatClockTime(),
      distance: null,
      pace: null,
      q1: answers[0],
      q2: answers[1],
      q3: answers[2],
      q4: answers[3],
      q5: answers[4],
      q6: answers[5],
      q7: answers[6],
    }

    upsertDiaryEntry(entry)

    try {
      const encouragement = await requestEncouragement(entry)
      if (encouragement) {
        await new Promise<void>(resolve => {
          wx.showModal({
            title: 'AI 陪伴',
            content: encouragement,
            showCancel: false,
            confirmText: '收下',
            complete: () => resolve(),
          })
        })
      }
    } catch (error) {
      const message = error instanceof Error ? error.message : 'AI 调用失败'
      wx.showToast({
        title: message,
        icon: 'none',
        duration: 2500,
      })
    } finally {
      this.setData({ isSubmitting: false })
    }

    wx.navigateBack()
  },
})
