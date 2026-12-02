import type { AlarmSoundKey, AmbientSoundKey, ShortcutKey } from "@/lib/constants";
import type { PeriodKind } from "@/lib/date-range";
import type { TimerMode } from "@/lib/types";

/**
 * Copy of the app core (timer, tasks, sounds, settings, report). Every locale
 * implements the whole type: a missing key is a type error.
 * Keep "Pomodoro" and "Pomodorian" untranslated, no em dashes, no ampersands.
 */
export type AppCopy = {
  modes: Record<TimerMode, string>;
  /** Document title while a timer runs: "12:34 - Short Break". */
  documentTitle: (time: string, mode: string) => string;

  timer: {
    modeGroupLabel: string;
    /** aria-label of the countdown: "25:00 remaining". */
    remaining: (time: string) => string;
    start: string;
    pause: string;
    resume: string;
    skipToBreak: string;
    skipBreak: string;
    reset: string;
    timeToFocus: string;
  };

  notifications: {
    breakTime: string;
    focusTime: string;
  };

  undo: {
    /** Followed by the time left: "Pomodoro stopped at 12:34". */
    stoppedAt: string;
    undo: string;
    undoHint: string;
  };

  /** The floating mini timer (Document Picture-in-Picture window). */
  miniTimer: {
    /** Header button, aria-label while the mini timer is closed. */
    open: string;
    /** Header button, aria-label while the mini timer is open. */
    close: string;
    /** Header button tooltip while closed: says what the window is. */
    hint: string;
    /** document.title of the mini window. */
    windowTitle: string;
  };

  header: {
    blog: string;
    pomodorosCompleted: string;
    analytics: string;
    reportHint: string;
    settings: string;
    settingsHint: string;
  };

  /** Focus mode and the daily goal chip in the header. */
  focus: {
    /** Settings toggle (Display): fades everything but the timer while a pomodoro runs. */
    focusMode: string;
    /** Settings row (Timer): number of pomodoros aimed for each day. */
    dailyGoal: string;
    /** Label of the header chip "3/8", which opens the report. */
    goalProgress: (done: number, goal: number) => string;
    /** Same, once the goal is reached. */
    goalReached: (done: number, goal: number) => string;
  };

  sounds: {
    toggle: string;
    names: Record<AmbientSoundKey, string>;
    volume: (name: string) => string;
  };

  /** "+5 min" after a pomodoro, and the quiet breaks setting. */
  flow: {
    /** Short button label offered when a pomodoro ends: "+5 min". */
    extend: string;
    /** aria-label and title of that button. */
    extendLabel: string;
    /** Settings toggle (Sound section): ambients stop during breaks. */
    quietBreaks: string;
  };

  /** Shown while a repeating alarm sounds, on the page and in the mini timer. */
  alarm: {
    /** Short button label: "Stop alarm". */
    stop: string;
    /** aria-label and title of that button, with its key (Escape). */
    stopLabel: string;
  };

  tasks: {
    previousDay: string;
    nextDay: string;
    today: string;
    emptyToday: string;
    emptyPast: string;
    newTaskPlaceholder: string;
    titleLabel: string;
    cancel: string;
    add: string;
    addTask: string;
    planWithAI: string;
    linked: (title: string) => string;
    link: (title: string) => string;
    markDone: string;
    markNotDone: string;
    edit: string;
    delete: string;
    deleteTask: string;
    save: string;
    reorder: (title: string) => string;
    aiBadge: string;
    untracked: string;
    deletedTask: string;
    estimateLabel: string;
    estimateDecrease: string;
    estimateIncrease: string;
  };

  /** Compact units after a number already formatted for the locale. */
  units: {
    minutes: (n: string) => string;
    hours: (n: string) => string;
    days: (n: string) => string;
  };

  settings: {
    title: string;
    close: string;
    timerSection: string;
    longBreakInterval: string;
    automation: string;
    autoStartBreaks: string;
    autoStartPomodoros: string;
    sound: string;
    alarmSound: string;
    alarmSounds: Record<AlarmSoundKey, string>;
    volume: string;
    display: string;
    language: string;
    languageAuto: string;
    showTimeInTitle: string;
    notifications: string;
    theme: string;
    themeSystem: string;
    themeLight: string;
    themeDark: string;
  };

  shortcuts: {
    title: string;
    dialogLabel: string;
    close: string;
    actions: Record<ShortcutKey, string>;
    spaceKey: string;
    showShortcuts: string;
  };

  backup: {
    title: string;
    export: string;
    import: string;
    /** Accessible name of the hidden file input. */
    fileLabel: string;
    /** Under the buttons: where the data lives. */
    note: string;
    replaceWarning: string;
    /** `date` is already formatted, or null when the file's date is unusable. */
    summary: (tasks: number, pomodoros: number, date: string | null) => string;
    replace: string;
    cancel: string;
    errors: {
      tooLarge: string;
      notJson: string;
      notBackup: string;
      unsupported: string;
      invalid: string;
      readFailed: string;
      writeFailed: string;
    };
  };

  report: {
    title: string;
    dialogLabel: string;
    close: string;
    periods: Record<PeriodKind, string>;
    previousPeriod: string;
    nextPeriod: string;
    now: string;
    statFocus: string;
    statPomodoros: string;
    statTasks: string;
    statStreak: string;
    statAllTime: string;
    noSessions: string;
    noTasks: string;
    last20Weeks: string;
    export: string;
    heatmapTitle: string;
    less: string;
    more: string;
    /** Heatmap cell tooltip. `minutes` is already a compact duration. */
    cellTitle: (date: string, minutes: string) => string;
    /** Bar chart column tooltip. */
    barTitle: (date: string, minutes: string) => string;
  };
};
