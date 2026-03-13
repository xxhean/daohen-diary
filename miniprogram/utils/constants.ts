export const DIARY_STORAGE_KEY = 'daohen_diary_data'
export const SETTINGS_STORAGE_KEY = 'daohen_diary_settings'
export const LOGICAL_DAY_SPLIT_HOUR = 0
export const STORAGE_WARN_BYTES = 8 * 1024 * 1024

export const REFLECTION_QUESTIONS = [
  '今天最起波澜的一件事是什么？',
  '当时我的第一反应是什么？',
  '我其实想得到什么？',
  '我其实在害怕什么？',
  '我给自己找了什么理由？',
  '今天捞出来的主石头是什么？',
  '如果明天再遇到同样的事，我准备怎么选？',
] as const

export const AI_SYSTEM_PROMPT =
  '你是一个极其克制的倾听者。根据用户的反思，给出50字以内纯粹的鼓励和肯定。绝对不可说教、不可评价、不可给建议。'

export const AI_API_URL = ''
export const AI_MODEL = 'gpt-4.1-mini'

export const LOCAL_AI_ENCOURAGEMENTS = [
  '你已经在认真面对自己，这很珍贵。',
  '能把这些写下来，说明你没有回避。',
  '今天的看见，本身就是一种力量。',
  '你愿意诚实地记录，已经很不容易。',
  '这一步很小，但它确实在带你往前走。',
]
