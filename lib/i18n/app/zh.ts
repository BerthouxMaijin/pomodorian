import type { AppCopy } from "./types";

export const zh: AppCopy = {
  modes: {
    pomodoro: "番茄钟",
    shortBreak: "短休息",
    longBreak: "长休息",
  },
  documentTitle: (time, mode) => `${time} - ${mode}`,

  timer: {
    modeGroupLabel: "计时模式",
    remaining: (time) => `剩余 ${time}`,
    start: "开始",
    pause: "暂停",
    resume: "继续",
    skipToBreak: "跳到休息",
    skipBreak: "跳过休息",
    reset: "重置计时器",
    timeToFocus: "开始专注吧！",
  },

  notifications: {
    breakTime: "干得好！休息一下吧。",
    focusTime: "休息结束，继续专注吧！",
  },

  undo: {
    stoppedAt: "番茄钟已停止，剩余",
    undo: "撤销",
    undoHint: "撤销 (Z)",
  },

  miniTimer: {
    open: "打开迷你计时器",
    close: "关闭迷你计时器",
    hint: "迷你计时器（始终置顶）",
    windowTitle: "Pomodorian 迷你计时器",
  },

  header: {
    blog: "博客",
    pomodorosCompleted: "已完成的番茄钟",
    analytics: "统计",
    reportHint: "报告 (R)",
    settings: "设置",
    settingsHint: "设置 (S)",
  },

  focus: {
    focusMode: "番茄钟进行时淡化干扰",
    dailyGoal: "每日目标（番茄钟数）",
    goalProgress: (done, goal) => `今日番茄钟：已完成 ${done} 个，目标 ${goal} 个`,
    goalReached: (done, goal) => `今日目标已达成：已完成 ${done} 个，目标 ${goal} 个`,
  },

  sounds: {
    toggle: "环境音",
    names: {
      rain: "雨声",
      forest: "森林",
      fireplace: "壁炉",
      cafe: "咖啡馆",
      lofi: "Lo-fi",
    },
    volume: (name) => `${name}音量`,
  },

  flow: {
    extend: "+5\u00a0分钟",
    extendLabel: "再专注 5 分钟",
    quietBreaks: "休息时暂停环境音",
  },
  alarm: {
    stop: "停止提示音",
    stopLabel: "停止提示音（Esc）",
  },

  tasks: {
    previousDay: "前一天",
    nextDay: "后一天",
    today: "今天",
    emptyToday: "还没有任务。",
    emptyPast: "这一天没有记录任务。",
    newTaskPlaceholder: "你在做什么？",
    titleLabel: "任务标题",
    cancel: "取消",
    add: "添加",
    addTask: "+ 添加任务",
    planWithAI: "用 AI 规划",
    linked: (title) => `${title}：已关联计时器，点击取消关联`,
    link: (title) => `${title}：将计时器关联到此任务`,
    markDone: "标记为已完成",
    markNotDone: "标记为未完成",
    edit: "编辑任务",
    delete: "删除",
    deleteTask: "删除任务",
    save: "保存",
    reorder: (title) => `调整“${title}”的顺序。用上下方向键移动。`,
    aiBadge: "AI",
    untracked: "未关联任务的专注时间",
    deletedTask: "（已删除的任务）",
    estimateLabel: "番茄钟",
    estimateDecrease: "减少一个番茄钟",
    estimateIncrease: "增加一个番茄钟",
  },

  units: {
    minutes: (n) => `${n}\u00a0分钟`,
    hours: (n) => `${n}h`,
    days: (n) => `${n}天`,
  },

  settings: {
    title: "设置",
    close: "关闭",
    timerSection: "计时器（分钟）",
    longBreakInterval: "长休息前的番茄钟数",
    automation: "自动化",
    autoStartBreaks: "自动开始休息",
    autoStartPomodoros: "自动开始番茄钟",
    sound: "声音",
    alarmSound: "提示音",
    alarmSounds: {
      gentle: "柔和",
      classic: "电子提示",
      bell: "铃声",
    },
    volume: "音量",
    display: "显示",
    language: "语言",
    languageAuto: "自动",
    showTimeInTitle: "在标签页标题中显示时间",
    notifications: "桌面通知",
    theme: "主题",
    themeSystem: "跟随系统",
    themeLight: "浅色",
    themeDark: "深色",
  },

  shortcuts: {
    title: "键盘快捷键",
    dialogLabel: "键盘快捷键",
    close: "关闭",
    actions: {
      " ": "开始或暂停计时",
      "1": "切换到番茄钟",
      "2": "切换到短休息",
      "3": "切换到长休息",
      s: "打开或关闭设置",
      r: "打开或关闭报告",
    },
    spaceKey: "空格",
    showShortcuts: "显示快捷键",
  },

  backup: {
    title: "数据",
    export: "导出备份",
    import: "导入备份",
    fileLabel: "备份文件",
    note: "你的数据只保存在这个浏览器里。导出的文件是唯一的副本。",
    replaceWarning: "这会替换此设备上的数据。",
    summary: (tasks, pomodoros, date) => {
      const parts = `${tasks} 个任务，${pomodoros} 个番茄钟`;
      return date ? `${date} 的备份：${parts}` : `备份：${parts}`;
    },
    replace: "替换",
    cancel: "取消",
    errors: {
      tooLarge: "这个文件太大，不是 Pomodorian 备份。未做任何更改。",
      notJson: "无法读取这个文件。请选择 Pomodorian 备份（.json）。未做任何更改。",
      notBackup: "这个文件不是 Pomodorian 备份。未做任何更改。",
      unsupported: "这个备份来自更新版本的 Pomodorian。请刷新页面后重试。未做任何更改。",
      invalid: "这个备份已损坏或不完整。未做任何更改。",
      readFailed: "无法读取文件。未做任何更改。",
      writeFailed: "无法在此浏览器中保存数据。未做任何更改。",
    },
  },

  report: {
    title: "统计",
    dialogLabel: "报告",
    close: "关闭",
    periods: { day: "日", week: "周", month: "月" },
    previousPeriod: "上一周期",
    nextPeriod: "下一周期",
    now: "现在",
    statFocus: "专注",
    statPomodoros: "番茄钟",
    statTasks: "任务",
    statStreak: "连续",
    statAllTime: "累计",
    noSessions: "此期间没有专注记录。",
    noTasks: "此期间没有记录任务。",
    last20Weeks: "最近 20 周",
    export: "导出",
    heatmapTitle: "专注记录",
    less: "少",
    more: "多",
    cellTitle: (date, minutes) => `${date}：专注 ${minutes}`,
    barTitle: (date, minutes) => `${date}：${minutes}`,
  },
};
