import type { DiaryDay } from '../types/diary'

const BACKUP_START = 'BACKUP_DATA_START'
const BACKUP_END = 'BACKUP_DATA_END'

export const buildMarkdownBackup = (data: DiaryDay[]) => {
  const readable = data
    .map(day => {
      const entries = day.entries
        .map(
          entry =>
            [
              `### ${entry.time}`,
              '',
              `- 跑步距离：${entry.distance === null ? '未填写' : `${entry.distance} km`}`,
              `- 配速：${entry.pace || '未填写'}`,
              '',
              `1. ${entry.q1}`,
              `2. ${entry.q2}`,
              `3. ${entry.q3}`,
              `4. ${entry.q4}`,
              `5. ${entry.q5}`,
              `6. ${entry.q6}`,
              `7. ${entry.q7}`,
            ].join('\n'),
        )
        .join('\n\n')

      return [`## ${day.date}`, '', entries].join('\n')
    })
    .join('\n\n')

  const rawJson = JSON.stringify(data)

  return [
    '# 道痕日记备份',
    '',
    `导出时间：${new Date().toLocaleString()}`,
    '',
    readable || '_暂无记录_',
    '',
    `<!-- ${BACKUP_START}${rawJson}${BACKUP_END} -->`,
  ].join('\n')
}

export const parseMarkdownBackup = (content: string): DiaryDay[] => {
  const matcher = content.match(new RegExp(`${BACKUP_START}(.+?)${BACKUP_END}`))
  if (!matcher || !matcher[1]) {
    throw new Error('备份文件中未找到可恢复的数据段')
  }

  const parsed = JSON.parse(matcher[1]) as DiaryDay[]
  if (!Array.isArray(parsed)) {
    throw new Error('备份数据格式无效')
  }

  return parsed
}
