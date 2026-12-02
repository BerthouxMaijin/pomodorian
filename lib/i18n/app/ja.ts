import type { AppCopy } from "./types";

export const ja: AppCopy = {
  modes: {
    pomodoro: "ポモドーロ",
    shortBreak: "短い休憩",
    longBreak: "長い休憩",
  },
  documentTitle: (time, mode) => `${time} - ${mode}`,

  timer: {
    modeGroupLabel: "タイマーのモード",
    remaining: (time) => `残り ${time}`,
    start: "開始",
    pause: "一時停止",
    resume: "再開",
    skipToBreak: "休憩へスキップ",
    skipBreak: "休憩をスキップ",
    reset: "タイマーをリセット",
    timeToFocus: "集中する時間です！",
  },

  notifications: {
    breakTime: "お疲れさまでした！休憩しましょう。",
    focusTime: "休憩は終わりです。集中しましょう！",
  },

  undo: {
    stoppedAt: "ポモドーロを中断。残り",
    undo: "元に戻す",
    undoHint: "元に戻す (Z)",
  },

  miniTimer: {
    open: "ミニタイマーを開く",
    close: "ミニタイマーを閉じる",
    hint: "ミニタイマー（常に最前面に表示）",
    windowTitle: "Pomodorian ミニタイマー",
  },

  header: {
    blog: "ブログ",
    pomodorosCompleted: "完了したポモドーロ",
    analytics: "統計",
    reportHint: "レポート (R)",
    settings: "設定",
    settingsHint: "設定 (S)",
  },

  focus: {
    focusMode: "ポモドーロ中は周りを目立たなくする",
    dailyGoal: "1日の目標（ポモドーロ数）",
    goalProgress: (done, goal) => `今日のポモドーロ：${goal}個中${done}個`,
    goalReached: (done, goal) => `今日の目標を達成：${goal}個中${done}個`,
  },

  sounds: {
    toggle: "環境音",
    names: {
      rain: "雨",
      forest: "森",
      fireplace: "暖炉",
      cafe: "カフェ",
      lofi: "Lo-fi",
    },
    volume: (name) => `${name}の音量`,
  },

  flow: {
    extend: "+5分",
    extendLabel: "あと5分集中する",
    quietBreaks: "休憩中は環境音を止める",
  },
  alarm: {
    stop: "アラームを止める",
    stopLabel: "アラームを止める（Esc）",
  },

  tasks: {
    previousDay: "前の日",
    nextDay: "次の日",
    today: "今日",
    emptyToday: "タスクはまだありません。",
    emptyPast: "この日に記録されたタスクはありません。",
    newTaskPlaceholder: "何に取り組みますか？",
    titleLabel: "タスク名",
    cancel: "キャンセル",
    add: "追加",
    addTask: "+ タスクを追加",
    planWithAI: "AIで計画する",
    linked: (title) => `${title}：タイマーと連携中。クリックで解除します。`,
    link: (title) => `${title}：このタスクをタイマーと連携`,
    markDone: "完了にする",
    markNotDone: "未完了に戻す",
    edit: "タスクを編集",
    delete: "削除",
    deleteTask: "タスクを削除",
    save: "保存",
    reorder: (title) => `${title}を並べ替え。上下の矢印キーで移動できます。`,
    aiBadge: "AI",
    untracked: "タスクなしの集中時間",
    deletedTask: "（削除したタスク）",
    estimateLabel: "ポモドーロ",
    estimateDecrease: "ポモドーロを1つ減らす",
    estimateIncrease: "ポモドーロを1つ増やす",
  },

  units: {
    minutes: (n) => `${n}分`,
    hours: (n) => `${n}h`,
    days: (n) => `${n}日`,
  },

  settings: {
    title: "設定",
    close: "閉じる",
    timerSection: "タイマー（分）",
    longBreakInterval: "長い休憩までのポモドーロ数",
    automation: "自動化",
    autoStartBreaks: "休憩を自動で開始",
    autoStartPomodoros: "ポモドーロを自動で開始",
    sound: "サウンド",
    alarmSound: "アラーム音",
    alarmSounds: {
      gentle: "ソフト",
      classic: "デジタル",
      bell: "ベル",
    },
    volume: "音量",
    display: "表示",
    language: "言語",
    languageAuto: "自動",
    showTimeInTitle: "タブに残り時間を表示",
    notifications: "デスクトップ通知",
    theme: "テーマ",
    themeSystem: "システム",
    themeLight: "ライト",
    themeDark: "ダーク",
  },

  shortcuts: {
    title: "キーボードショートカット",
    dialogLabel: "キーボードショートカット",
    close: "閉じる",
    actions: {
      " ": "タイマーを開始・一時停止",
      "1": "ポモドーロに切り替え",
      "2": "短い休憩に切り替え",
      "3": "長い休憩に切り替え",
      s: "設定を開く・閉じる",
      r: "レポートを開く・閉じる",
    },
    spaceKey: "スペース",
    showShortcuts: "ショートカットを表示",
  },

  backup: {
    title: "データ",
    export: "バックアップを書き出す",
    import: "バックアップを読み込む",
    fileLabel: "バックアップファイル",
    note: "データはこのブラウザ内にだけ保存されます。書き出したファイルが唯一のコピーです。",
    replaceWarning: "このデバイスのデータが置き換えられます。",
    summary: (tasks, pomodoros, date) => {
      const parts = `タスク${tasks}件、ポモドーロ${pomodoros}回`;
      return date ? `${date}のバックアップ：${parts}` : `バックアップ：${parts}`;
    },
    replace: "置き換える",
    cancel: "キャンセル",
    errors: {
      tooLarge: "このファイルはPomodorianのバックアップとしては大きすぎます。何も変更されていません。",
      notJson: "このファイルを読み取れません。Pomodorianのバックアップ（.json）を選んでください。何も変更されていません。",
      notBackup: "このファイルはPomodorianのバックアップではありません。何も変更されていません。",
      unsupported: "このバックアップは新しいバージョンのPomodorianで作成されています。ページを再読み込みしてから、もう一度お試しください。何も変更されていません。",
      invalid: "このバックアップは破損しているか、不完全です。何も変更されていません。",
      readFailed: "ファイルを読み取れませんでした。何も変更されていません。",
      writeFailed: "このブラウザにデータを保存できませんでした。何も変更されていません。",
    },
  },

  report: {
    title: "統計",
    dialogLabel: "レポート",
    close: "閉じる",
    periods: { day: "日", week: "週", month: "月" },
    previousPeriod: "前の期間",
    nextPeriod: "次の期間",
    now: "現在",
    statFocus: "集中",
    statPomodoros: "ポモ",
    statTasks: "タスク",
    statStreak: "連続",
    statAllTime: "累計",
    noSessions: "この期間の集中セッションはありません。",
    noTasks: "この期間に記録されたタスクはありません。",
    last20Weeks: "過去20週間",
    export: "エクスポート",
    heatmapTitle: "集中の履歴",
    less: "少",
    more: "多",
    cellTitle: (date, minutes) => `${date}：${minutes}集中`,
    barTitle: (date, minutes) => `${date}：${minutes}`,
  },
};
