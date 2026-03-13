type TabKey = 'diary' | 'calendar' | 'mine'

const TAB_ROUTES: Record<TabKey, string> = {
  diary: '/pages/index/index',
  calendar: '/pages/calendar/calendar',
  mine: '/pages/mine/mine',
}

Component({
  properties: {
    current: {
      type: String,
      value: 'diary',
    },
  },

  methods: {
    goTab(event: WechatMiniprogram.BaseEvent) {
      const tab = event.currentTarget.dataset.tab as TabKey
      if (!tab || tab === this.data.current) {
        return
      }

      wx.reLaunch({
        url: TAB_ROUTES[tab],
      })
    },
  },
})
