import { STORAGE_WARN_BYTES } from '../../utils/constants'
import { buildMarkdownBackup, parseMarkdownBackup } from '../../utils/backup'
import { getDiaryStorageBytes, loadDiaryData, loadSettings, saveDiaryData, saveSettings } from '../../utils/storage'
import type { AppSettings } from '../../types/diary'

interface MineData {
  aiEnabled: boolean
  storageKbText: string
  overWarning: boolean
}

Page({
  data: {
    aiEnabled: false,
    storageKbText: '0.0',
    overWarning: false,
  } as MineData,

  onShow() {
    this.refresh()
  },

  refresh() {
    const settings = loadSettings()
    const storageBytes = getDiaryStorageBytes()
    this.setData({
      aiEnabled: settings.ai.enabled,
      storageKbText: (storageBytes / 1024).toFixed(1),
      overWarning: storageBytes >= STORAGE_WARN_BYTES,
    })
  },

  toggleAI(event: WechatMiniprogram.SwitchChange) {
    this.setData({
      aiEnabled: event.detail.value,
    })
    this.persistSettings()
  },

  async exportBackup() {
    const content = buildMarkdownBackup(loadDiaryData())
    const fs = wx.getFileSystemManager()
    const fileName = `daohen-backup-${Date.now()}.md`
    const filePath = `${wx.env.USER_DATA_PATH}/${fileName}`

    try {
      fs.writeFileSync(filePath, content, 'utf8')

      const saveFileToDisk = (wx as WechatMiniprogram.Wx & {
        saveFileToDisk?: (options: {
          filePath: string
          success?: () => void
          fail?: () => void
        }) => void
      }).saveFileToDisk

      if (saveFileToDisk) {
        try {
          await new Promise<void>((resolve, reject) => {
            saveFileToDisk({
              filePath,
              success: () => resolve(),
              fail: () => reject(new Error('保存到系统失败')),
            })
          })

          wx.showToast({
            title: '已导出 .md 文件',
            icon: 'success',
          })
          return
        } catch {
          wx.showModal({
            title: '备份已生成',
            content: `已生成 .md 文件：${fileName}\n系统保存失败，但备份文件已经在小程序本地生成，可继续用于恢复。`,
            showCancel: false,
          })
          return
        }
      }

      wx.showModal({
        title: '备份已生成',
        content: `已生成 .md 文件：${fileName}\n当前环境不支持直接导出到系统，可继续用于恢复备份。`,
        showCancel: false,
      })
    } catch (error) {
      const message = error instanceof Error ? error.message : '导出失败'
      wx.showToast({ title: message, icon: 'none' })
    }
  },

  async importBackup() {
    const confirmed = await new Promise<boolean>(resolve => {
      wx.showModal({
        title: '恢复备份',
        content: '恢复会覆盖当前本地数据，确定继续吗？',
        confirmText: '继续恢复',
        confirmColor: '#b03a2e',
        success: res => resolve(res.confirm),
        fail: () => resolve(false),
      })
    })

    if (!confirmed) {
      return
    }

    try {
      const file = await new Promise<{ path: string }>((resolve, reject) => {
        wx.chooseMessageFile({
          count: 1,
          type: 'file',
          extension: ['md'],
          success: res => {
            const selected = res.tempFiles[0]
            if (!selected) {
              reject(new Error('未选择备份文件'))
              return
            }
            resolve({ path: selected.path })
          },
          fail: () => reject(new Error('选择文件失败')),
        })
      })

      const fs = wx.getFileSystemManager()
      const fileContent = fs.readFileSync(file.path, 'utf8') as string
      const diary = parseMarkdownBackup(fileContent)
      saveDiaryData(diary)
      this.refresh()
      wx.showToast({ title: '已恢复备份', icon: 'success' })
    } catch (error) {
      const message = error instanceof Error ? error.message : '恢复失败'
      wx.showToast({ title: message, icon: 'none', duration: 2500 })
    }
  },

  showAbout() {
    wx.showModal({
      title: '使用说明',
      content: '只记录当天内容，过去日期仅可阅读。一天可以记录多次，数据只保存在本机，按自然日 00:00 切换。',
      showCancel: false,
    })
  },

  showFeedback() {
    wx.showModal({
      title: '反馈',
      content: 'V1 可先接入邮箱、问卷链接或客服消息作为反馈入口。',
      showCancel: false,
    })
  },

  persistSettings() {
    const nextSettings: AppSettings = {
      ai: {
        enabled: this.data.aiEnabled,
      },
    }

    saveSettings(nextSettings)
  },
})
