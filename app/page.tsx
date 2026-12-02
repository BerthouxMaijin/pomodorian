"use client";

import { useState, useCallback, useEffect, useMemo, useRef } from "react";
import { motion, AnimatePresence, MotionConfig } from "framer-motion";
import { track } from "@/lib/track";
import { notify } from "@/lib/notify";
import { useTimer, type TimerCapture } from "@/hooks/useTimer";
import { useSettings } from "@/hooks/useSettings";
import { useSound } from "@/hooks/useSound";
import { useAnalytics } from "@/hooks/useAnalytics";
import { useWakeLock } from "@/hooks/useWakeLock";
import { useFocusMode } from "@/hooks/useFocusMode";
import { Timer } from "@/components/timer/Timer";
import { ModeSelector } from "@/components/timer/ModeSelector";
import { TimerControls } from "@/components/timer/TimerControls";
import { UndoBanner } from "@/components/timer/UndoBanner";
import { MiniTimer } from "@/components/timer/MiniTimer";
import { Background } from "@/components/layout/Background";
import { Header } from "@/components/layout/Header";
import { TaskList } from "@/components/tasks/TaskList";
import { SoundMixer } from "@/components/sounds/SoundMixer";
import { SettingsModal } from "@/components/settings/SettingsModal";
import { ShortcutsModal } from "@/components/settings/ShortcutsModal";
import { AIPlannerModal } from "@/components/ai-planner/AIPlannerModal";
import { AnalyticsPanel } from "@/components/analytics/AnalyticsPanel";
import { InfoSection } from "@/components/layout/InfoSection";
import { Footer } from "@/components/layout/Footer";
import { FeedbackPrompt } from "@/components/feedback/FeedbackPrompt";
import { NeverDumbModal } from "@/components/neverdumb/NeverDumbModal";
import { formatTime } from "@/lib/utils";
import { STORAGE_KEYS, type TimerMode, type AITaskSuggestion } from "@/lib/types";
import { useTasks } from "@/hooks/useTasks";
import { HomeSchemas } from "@/components/seo/HomeSchemas";
import { useAppCopy, useAppCopyReady } from "@/hooks/useAppCopy";
import { loadAppCopy } from "@/lib/i18n/app";
import { useUiLocale } from "@/hooks/useUiLocale";
import { HTML_LANG } from "@/lib/i18n/locales";
import { NEVER_DUMB_COPY } from "@/components/neverdumb/neverDumbCopy";

// "+5 min": when a pomodoro ends mid-thought, five more minutes of focus are
// offered for about a minute. They extend the pomodoro just recorded.
const FLOW_EXTENSION_SECONDS = 5 * 60;
const FLOW_OFFER_MS = 60 * 1000;

export default function Home() {
  const { settings, updateSettings, hydrated: settingsHydrated } = useSettings();
  const timer = useTimer(settings, { persistKey: STORAGE_KEYS.CURRENT_STATE });
  const tasks = useTasks();
  const sound = useSound();
  const analytics = useAnalytics();
  const locale = useUiLocale();
  const copy = useAppCopy();
  const neverDumbCopy = NEVER_DUMB_COPY[locale];
  // False while hydrating the English prerender, true once the visitor's copy
  // is loaded (at once for English, which ships with the page).
  const copyReady = useAppCopyReady();
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [aiPlannerOpen, setAIPlannerOpen] = useState(false);
  const [analyticsOpen, setAnalyticsOpen] = useState(false);
  const [shortcutsOpen, setShortcutsOpen] = useState(false);
  const [neverDumbOpen, setNeverDumbOpen] = useState(false);
  const [neverDumbEligible, setNeverDumbEligible] = useState(false);
  const neverDumbOpenedRef = useRef(false);
  const sessionReturnTrackedRef = useRef(false);
  // A pomodoro wiped by a stray key or click, offered back for a few seconds.
  const [undoOffer, setUndoOffer] = useState<{
    id: number;
    captured: TimerCapture;
    stoppedAt: number;
  } | null>(null);
  // "+5 min" on offer: the session it would extend and the task it belongs to.
  const [flowOffer, setFlowOffer] = useState<{
    id: number;
    sessionId: string;
    taskId: string | null;
  } | null>(null);

  // A phone that locks its screen mid-pomodoro suspends the page: the alarm
  // would only ring once it is unlocked again.
  useWakeLock(timer.status === "running");

  // Focus mode: during a running pomodoro, everything but the timer fades back
  // after a few idle seconds. An attribute on <html>, no React state.
  useFocusMode(
    settings.focusMode && timer.mode === "pomodoro" && timer.status === "running",
    "[data-focus-anchor]"
  );

  // Hand-off from a timer tool page (/?focus=50): the person clicked "run full
  // Pomodoro cycles at 50 minutes", so that becomes their pomodoro length. The
  // functional update is queued after useLocalStorage's hydration read, so it
  // lands on top of the stored settings instead of being overwritten by them.
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const focus = Number(params.get("focus"));
    if (!Number.isInteger(focus) || focus < 1 || focus > 180) return;
    updateSettings({ pomodoroDuration: focus * 60 });
    track("focus_preset_applied", { minutes: focus });
    params.delete("focus");
    const query = params.toString();
    window.history.replaceState(null, "", `${window.location.pathname}${query ? `?${query}` : ""}`);
  }, [updateSettings]);

  // <html lang> follows the app's language while it is mounted. The rest of
  // the site (blog, SEO and timer pages) declares its own language.
  useEffect(() => {
    document.documentElement.lang = HTML_LANG[locale];
  }, [locale]);
  useEffect(() => () => {
    document.documentElement.lang = "en";
  }, []);

  // No flash of English: the inline locale-init script in the root layout
  // hides the translatable text (data-i18n) of a non-English visit. It is
  // shown again once the visitor's copy is loaded and committed, or in English
  // if that copy cannot be fetched.
  useEffect(() => {
    const root = document.documentElement;
    if (copyReady) {
      root.removeAttribute("data-i18n-pending");
      return;
    }
    let cancelled = false;
    loadAppCopy(locale).catch(() => {
      if (!cancelled) root.removeAttribute("data-i18n-pending");
    });
    return () => {
      cancelled = true;
    };
  }, [copyReady, locale]);

  // Apply theme to HTML element. The inline script in the root layout already
  // set it before first paint: wait for the stored settings, or this effect
  // would force the dark default back for a frame. "system" follows the
  // device's color scheme, live.
  useEffect(() => {
    if (!settingsHydrated) return;
    const root = document.documentElement;
    if (settings.theme === "dark" || settings.theme === "light") {
      root.setAttribute("data-theme", settings.theme);
      return;
    }
    const query = window.matchMedia("(prefers-color-scheme: light)");
    const apply = () => root.setAttribute("data-theme", query.matches ? "light" : "dark");
    apply();
    query.addEventListener("change", apply);
    return () => query.removeEventListener("change", apply);
  }, [settings.theme, settingsHydrated]);

  // Auto-advance to break/pomodoro on complete
  const handleComplete = useCallback(() => {
    setNeverDumbOpen(false);
    sound.playAlarm(settings.alarmSound, settings.alarmVolume);
    // The end of a "+5 min": its minutes go to the pomodoro it extends, which
    // was already recorded and counted.
    const extensionOf = timer.mode === "pomodoro" ? timer.extensionOf : null;
    if (extensionOf) {
      analytics.extendSession(extensionOf, FLOW_EXTENSION_SECONDS / 60);
      track("flow_extension_completed");
    }

    const durationMinutes = Math.round(
      (timer.mode === "pomodoro"
        ? settings.pomodoroDuration
        : timer.mode === "shortBreak"
          ? settings.shortBreakDuration
          : settings.longBreakDuration) / 60
    );
    const activeTask = tasks.activeTaskId
      ? tasks.tasks.find((t) => t.id === tasks.activeTaskId)
      : null;
    const sessionId = extensionOf ?? analytics.recordSession(
      timer.mode,
      durationMinutes,
      tasks.activeTaskId,
      activeTask?.title ?? null
    );

    if (timer.mode === "pomodoro" && !extensionOf) {
      track("pomodoro_completed");
      if (tasks.activeTaskId) {
        tasks.incrementPomodoro(tasks.activeTaskId);
      }
    }

    const completedPomodoros =
      timer.mode === "pomodoro" && !extensionOf
        ? timer.pomodorosCompleted + 1
        : timer.pomodorosCompleted;
    const nextMode: TimerMode =
      timer.mode === "pomodoro"
        ? completedPomodoros % settings.longBreakInterval === 0
          ? "longBreak"
          : "shortBreak"
        : "pomodoro";

    const eligibleLongBreak =
      timer.mode === "pomodoro" && nextMode === "longBreak";
    setNeverDumbEligible(eligibleLongBreak);
    neverDumbOpenedRef.current = false;

    timer.setMode(nextMode);
    if (timer.mode === "pomodoro") {
      setFlowOffer({ id: Date.now(), sessionId, taskId: tasks.activeTaskId });
    }

    if (
      (nextMode !== "pomodoro" && settings.autoStartBreaks) ||
      (nextMode === "pomodoro" && settings.autoStartPomodoros)
    ) {
      // Auto-started pomodoros need the same task link as a manual start —
      // the task just completed above may have been checked off in between.
      if (nextMode === "pomodoro") tasks.ensureActiveTask();
      setTimeout(() => timer.start(), 100);
    }

    if (settings.notificationsEnabled) {
      void notify(
        "Pomodorian",
        timer.mode === "pomodoro"
          ? copy.notifications.breakTime
          : copy.notifications.focusTime
      );
    }
  }, [timer, tasks, settings, sound, analytics, copy]);

  // Single entry point for starting the timer: a pomodoro always gets linked to
  // a task, so the session and its pomodoro count land somewhere.
  const { ensureActiveTask } = tasks;
  const {
    mode: timerMode,
    start: timerStart,
    pause: timerPause,
    resume: timerResume,
    reset: timerReset,
    setMode: timerSetMode,
    capture: timerCapture,
    revert: timerRevert,
    status: timerStatus,
    extend: timerExtend,
  } = timer;
  const { playClick, pauseAllAmbients, resumeAllAmbients } = sound;
  const { notificationsEnabled } = settings;

  const startTimer = useCallback(() => {
    setFlowOffer(null);
    if (timerMode === "pomodoro") ensureActiveTask();
    playClick();
    timerStart();
    track("timer_started", { mode: timerMode });

    // Ask for notifications here, when the reason is obvious ("tell me when
    // this ends"), instead of on the first click anywhere on the page.
    if (
      notificationsEnabled &&
      "Notification" in window &&
      Notification.permission === "default"
    ) {
      try {
        void Notification.requestPermission();
      } catch {
        // Older Safari only has the callback form: skipping the prompt is fine.
      }
    }
  }, [timerMode, timerStart, playClick, ensureActiveTask, notificationsEnabled]);

  const pauseTimer = useCallback(() => {
    timerPause();
    pauseAllAmbients();
  }, [timerPause, pauseAllAmbients]);

  const resumeTimer = useCallback(() => {
    setFlowOffer(null);
    playClick();
    timerResume();
    resumeAllAmbients();
    track("timer_started", { mode: timerMode });
  }, [playClick, timerResume, resumeAllAmbients, timerMode]);

  // Called just before a manual action ends the current block: a pomodoro with
  // at least a minute of focus behind it can be brought back with Undo.
  const offerUndo = useCallback(() => {
    const captured = timerCapture();
    if (captured.mode !== "pomodoro") return;
    // An abandoned "+5 min" is bonus time on a pomodoro already recorded:
    // nothing is lost, so nothing to undo.
    if (captured.extensionOf) return;
    if (captured.status !== "running" && captured.status !== "paused") return;
    const remaining =
      captured.status === "running" && captured.endTime
        ? Math.max(0, Math.round((captured.endTime - Date.now()) / 1000))
        : captured.timeRemaining;
    if (captured.totalTime - remaining < 60) return;
    setUndoOffer({ id: Date.now(), captured, stoppedAt: remaining });
  }, [timerCapture]);

  const undoInterrupt = useCallback(() => {
    if (!undoOffer) return;
    timerRevert(undoOffer.captured);
    setUndoOffer(null);
    track("timer_interrupt_undone", { status: undoOffer.captured.status });
  }, [undoOffer, timerRevert]);

  const dismissUndo = useCallback(() => setUndoOffer(null), []);

  // Starting a new timer (by hand, auto-start or the AI planner) closes the
  // offer. Every interruption leaves the timer idle, so any run is a new one.
  useEffect(() => {
    if (timerStatus === "running") setUndoOffer(null);
  }, [timerStatus]);

  // The "+5 min" offer lasts about a minute.
  useEffect(() => {
    if (!flowOffer) return;
    const timeout = window.setTimeout(() => setFlowOffer(null), FLOW_OFFER_MS);
    return () => window.clearTimeout(timeout);
  }, [flowOffer]);

  // Five more minutes on the same task, replacing the break (even one that
  // auto-started). playClick stops the alarm and its repeats.
  const takeFlowExtension = useCallback(() => {
    if (!flowOffer) return;
    setFlowOffer(null);
    setNeverDumbOpen(false);
    setNeverDumbEligible(false);
    neverDumbOpenedRef.current = false;
    const task = tasks.tasks.find((t) => t.id === flowOffer.taskId);
    if (task && !task.completed) tasks.setActiveTask(task.id);
    playClick();
    timerExtend(FLOW_EXTENSION_SECONDS, flowOffer.sessionId);
    track("flow_extension_started");
  }, [flowOffer, tasks, playClick, timerExtend]);

  // Quiet breaks: ambients rest from the moment a break begins until the next
  // pomodoro actually runs (an idle pomodoro after a break stays quiet).
  const breakQuietRef = useRef(false);
  const { setAmbientsQuiet } = sound;
  const { pauseAmbientsOnBreak } = settings;
  useEffect(() => {
    if (timerMode !== "pomodoro") breakQuietRef.current = true;
    else if (timerStatus === "running") breakQuietRef.current = false;
    setAmbientsQuiet(pauseAmbientsOnBreak && breakQuietRef.current);
  }, [timerMode, timerStatus, pauseAmbientsOnBreak, setAmbientsQuiet]);

  const setModeManually = useCallback(
    (mode: TimerMode) => {
      setFlowOffer(null);
      offerUndo();
      setNeverDumbOpen(false);
      setNeverDumbEligible(false);
      neverDumbOpenedRef.current = false;
      timerSetMode(mode);
    },
    [timerSetMode, offerUndo]
  );

  // Skip moves on: out of a pomodoro into a short break, out of a break back
  // to focus. Nothing is recorded, since the block was not finished.
  const skipTimer = useCallback(() => {
    track("timer_skipped", { mode: timerMode });
    setModeManually(timerMode === "pomodoro" ? "shortBreak" : "pomodoro");
  }, [timerMode, setModeManually]);

  const resetTimer = useCallback(() => {
    setFlowOffer(null);
    offerUndo();
    setNeverDumbOpen(false);
    setNeverDumbEligible(false);
    timerReset();
  }, [timerReset, offerUndo]);

  const openSettings = useCallback(() => setSettingsOpen(true), []);
  const openAnalytics = useCallback(() => setAnalyticsOpen(true), []);
  const openAIPlanner = useCallback(() => {
    track("ai_planner_opened");
    setAIPlannerOpen(true);
  }, []);

  const handleImportAndStart = useCallback(
    (suggestions: AITaskSuggestion[]) => {
      const ids = tasks.importAITasks(suggestions);
      if (ids.length === 0) return;
      tasks.setActiveTask(ids[0]);
      // A pomodoro is already running: import and activate without touching the timer.
      if (timer.status === "running" && timer.mode === "pomodoro") return;
      setModeManually("pomodoro");
      sound.playClick();
      setTimeout(() => timer.start(), 100);
      track("timer_started", { mode: "pomodoro" });
    },
    [tasks, timer, sound, setModeManually]
  );

  const activeTask =
    tasks.tasks.find((t) => t.id === tasks.activeTaskId) ?? null;

  // Tasks behind the latest focus blocks, so the Never Dumb debrief can start
  // from what was actually worked on.
  const recentFocusTasks = useMemo(() => {
    const titles: string[] = [];
    let newest: number | null = null;
    for (let i = analytics.sessions.length - 1; i >= 0 && titles.length < 4; i -= 1) {
      const s = analytics.sessions[i];
      if (s.mode !== "pomodoro" || !s.completed || !s.taskTitle) continue;
      const ended = new Date(s.endedAt).getTime();
      newest ??= ended;
      if (newest - ended > 6 * 60 * 60 * 1000) break;
      if (!titles.includes(s.taskTitle)) titles.push(s.taskTitle);
    }
    return titles;
  }, [analytics.sessions]);

  const openNeverDumb = useCallback((source: "auto" | "manual") => {
    setSettingsOpen(false);
    setAIPlannerOpen(false);
    setAnalyticsOpen(false);
    setShortcutsOpen(false);
    neverDumbOpenedRef.current = true;
    setNeverDumbOpen(true);
    track("neverdumb_opened", { source });
  }, []);

  useEffect(() => {
    if (
      neverDumbEligible &&
      settings.neverDumbAutoOpen &&
      timer.mode === "longBreak" &&
      timer.status === "running" &&
      !neverDumbOpenedRef.current
    ) {
      const timeout = window.setTimeout(() => openNeverDumb("auto"), 0);
      return () => window.clearTimeout(timeout);
    }
  }, [
    neverDumbEligible,
    openNeverDumb,
    settings.neverDumbAutoOpen,
    timer.mode,
    timer.status,
  ]);

  const { registerOnComplete } = timer;
  useEffect(() => {
    registerOnComplete(handleComplete);
  }, [handleComplete, registerOnComplete]);

  // Retention signal: fires once per page load, only once sessions are read from
  // localStorage (before hydration the list is always empty and the data is wrong)
  useEffect(() => {
    if (!analytics.hydrated || sessionReturnTrackedRef.current) return;
    sessionReturnTrackedRef.current = true;

    const totalSessions = analytics.sessions.length;
    const daysSinceFirst =
      totalSessions === 0
        ? 0
        : Math.max(
            0,
            Math.floor(
              (Date.now() -
                new Date(
                  analytics.sessions.reduce(
                    (min, s) => (s.date < min ? s.date : min),
                    analytics.sessions[0].date
                  )
                ).getTime()) /
                86400000
            )
          );
    const streak = analytics.streak;
    const streakBucket =
      streak === 0 ? "0" : streak <= 2 ? "1-2" : streak <= 6 ? "3-6" : "7+";

    track("session_return", { daysSinceFirst, streakBucket, totalSessions });
  }, [analytics.hydrated, analytics.sessions, analytics.streak]);

  useEffect(() => {
    if (settings.showTimeInTitle && timer.status !== "idle") {
      document.title = copy.documentTitle(
        formatTime(timer.timeRemaining),
        copy.modes[timer.mode]
      );
    } else {
      document.title = "Pomodorian";
    }
  }, [timer.timeRemaining, timer.mode, timer.status, settings.showTimeInTitle, copy]);

  useEffect(() => {
    function handleKeyDown(e: KeyboardEvent) {
      if (neverDumbOpen || aiPlannerOpen) return;
      // Cmd+R, Ctrl+S, Ctrl+1 and friends belong to the browser: without this
      // a page reload also toggled the report, and a tab switch reset the timer.
      if (e.metaKey || e.ctrlKey || e.altKey) return;
      if (
        e.target instanceof HTMLInputElement ||
        e.target instanceof HTMLTextAreaElement ||
        e.target instanceof HTMLSelectElement
      ) {
        return;
      }

      switch (e.key) {
        case " ":
          e.preventDefault();
          if (timer.status === "idle") startTimer();
          else if (timer.status === "running") pauseTimer();
          else if (timer.status === "paused") resumeTimer();
          break;
        case "1":
          setModeManually("pomodoro");
          break;
        case "2":
          setModeManually("shortBreak");
          break;
        case "3":
          setModeManually("longBreak");
          break;
        case "s":
        case "S":
          setSettingsOpen((v) => !v);
          break;
        case "r":
        case "R":
          setAnalyticsOpen((v) => !v);
          break;
        case "?":
          setShortcutsOpen((v) => !v);
          break;
        case "z":
        case "Z":
          if (undoOffer) {
            e.preventDefault();
            undoInterrupt();
          }
          break;
      }
    }

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [
    timer.status,
    neverDumbOpen,
    aiPlannerOpen,
    setModeManually,
    startTimer,
    pauseTimer,
    resumeTimer,
    undoOffer,
    undoInterrupt,
  ]);

  return (
    <MotionConfig reducedMotion="user">
      <HomeSchemas />
      <Background mode={timer.mode} />
      <Header
        pomodorosCompleted={analytics.todayPomodoros}
        dailyGoal={
          analytics.hydrated && settingsHydrated
            ? Math.min(24, Math.max(1, Math.round(settings.dailyGoal) || 8))
            : null
        }
        onOpenSettings={openSettings}
        onOpenAnalytics={openAnalytics}
      />

      <main className="flex-1 flex flex-col items-center gap-6 sm:gap-8 px-4 pt-4 sm:pt-8 pb-16 max-w-lg mx-auto w-full">
        <ModeSelector mode={timer.mode} onChange={setModeManually} />

        <motion.div
          key={timer.mode}
          data-focus-anchor
          initial={{ scale: 0.95, opacity: 0.5 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ duration: 0.3, ease: "easeOut" }}
        >
          <Timer
            timeRemaining={timer.timeRemaining}
            progress={timer.progress}
            mode={timer.mode}
            remainingLabel={copy.timer.remaining}
          />
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
        >
          <TimerControls
            status={timer.status}
            mode={timer.mode}
            onStart={startTimer}
            onPause={pauseTimer}
            onResume={resumeTimer}
            onSkip={skipTimer}
            onReset={resetTimer}
          />
        </motion.div>

        <AnimatePresence initial={false}>
          {sound.alarmRinging && (
            <motion.div
              key="alarm-stop"
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: "auto" }}
              exit={{ opacity: 0, height: 0 }}
              transition={{ duration: 0.2, ease: "easeOut" }}
              className="-my-3 overflow-hidden p-1"
            >
              <button
                type="button"
                data-testid="alarm-stop"
                onClick={sound.stopAlarm}
                aria-label={copy.alarm.stopLabel}
                title={copy.alarm.stopLabel}
                className="inline-flex min-h-10 items-center gap-2 rounded-full border border-accent/40 bg-accent/10 px-4 text-sm font-semibold text-foreground transition-colors hover:bg-accent/20 focus:outline-none focus-visible:ring-2 focus-visible:ring-accent"
              >
                <svg
                  aria-hidden="true"
                  viewBox="0 0 24 24"
                  className="h-4 w-4"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  <path d="M6 8a6 6 0 0 1 12 0c0 7 3 9 3 9H3s3-2 3-9" />
                  <path d="M10.3 21a1.94 1.94 0 0 0 3.4 0" />
                  <path d="M3 3l18 18" />
                </svg>
                {copy.alarm.stop}
              </button>
            </motion.div>
          )}
          {flowOffer && timer.mode !== "pomodoro" && (
            <motion.div
              key="flow-extend"
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: "auto" }}
              exit={{ opacity: 0, height: 0 }}
              transition={{ duration: 0.2, ease: "easeOut" }}
              className="-my-3 overflow-hidden"
            >
              <button
                type="button"
                data-testid="flow-extend"
                onClick={takeFlowExtension}
                aria-label={copy.flow.extendLabel}
                title={copy.flow.extendLabel}
                className="min-h-10 rounded-full px-4 text-sm font-medium text-muted transition-colors hover:text-foreground hover:bg-surface-hover focus:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-foreground/30"
              >
                {copy.flow.extend}
              </button>
            </motion.div>
          )}
        </AnimatePresence>

        {timer.mode === "longBreak" && timer.status === "running" && !neverDumbOpen && (
          <button
            type="button"
            data-testid="run-neverdumb"
            onClick={() => openNeverDumb("manual")}
            className="-mt-4 rounded-full border border-accent/40 bg-accent/10 px-5 py-2.5 text-xs font-bold uppercase tracking-[0.12em] text-foreground transition-colors hover:bg-accent/20 focus:outline-none focus:ring-2 focus:ring-accent"
          >
            {neverDumbCopy.home.run}
          </button>
        )}

        {timer.mode === "pomodoro" && (
          <div className="flex items-center gap-1.5 max-w-full px-4 text-sm text-muted">
            <span className="tabular-nums flex-shrink-0">
              #{timer.pomodorosCompleted + (timer.extensionOf ? 0 : 1)}
            </span>
            <span aria-hidden="true" className="flex-shrink-0">
              &middot;
            </span>
            {activeTask ? (
              <span
                className="truncate font-medium text-foreground"
                title={activeTask.title}
              >
                {activeTask.title}
              </span>
            ) : (
              <span data-i18n>{copy.timer.timeToFocus}</span>
            )}
          </div>
        )}

        <SoundMixer
          ambients={sound.ambients}
          onToggle={sound.toggleAmbient}
          onVolumeChange={sound.setAmbientVolume}
        />

        <motion.div
          className="w-full mt-4"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
        >
          <div data-focus-fade>
          <TaskList
            tasks={tasks.tasks}
            sessions={analytics.sessions}
            activeTaskId={tasks.activeTaskId}
            onAdd={tasks.addTask}
            onToggle={tasks.toggleComplete}
            onDelete={tasks.deleteTask}
            onEdit={tasks.editTask}
            onSetActive={tasks.setActiveTask}
            onIncrementPomodoro={tasks.incrementPomodoro}
            onReorder={tasks.reorderTasks}
            onOpenAIPlanner={openAIPlanner}
          />
          </div>
        </motion.div>
      </main>

      <MiniTimer
        timeRemaining={timer.timeRemaining}
        progress={timer.progress}
        mode={timer.mode}
        status={timer.status}
        taskTitle={timer.mode === "pomodoro" ? activeTask?.title ?? null : null}
        onStart={startTimer}
        onPause={pauseTimer}
        onResume={resumeTimer}
        alarmRinging={sound.alarmRinging}
        onStopAlarm={sound.stopAlarm}
      />

      <InfoSection />
      <Footer />

      {!neverDumbOpen && <FeedbackPrompt />}

      <AnimatePresence>
        {undoOffer && (
          <UndoBanner
            key={undoOffer.id}
            stoppedAt={undoOffer.stoppedAt}
            onUndo={undoInterrupt}
            onDismiss={dismissUndo}
          />
        )}
      </AnimatePresence>

      <AnimatePresence>
        {neverDumbOpen && (
          <NeverDumbModal
            timeRemaining={timer.timeRemaining}
            totalTime={timer.totalTime}
            recentTasks={recentFocusTasks}
            onAddTask={tasks.addTask}
            onClose={() => setNeverDumbOpen(false)}
            onPauseAmbients={sound.pauseAllAmbients}
            onResumeAmbients={sound.resumeAllAmbients}
          />
        )}

        {settingsOpen && (
          <SettingsModal
            settings={settings}
            onUpdate={updateSettings}
            onPreviewAlarm={sound.previewAlarm}
            onClose={() => setSettingsOpen(false)}
          />
        )}

        {aiPlannerOpen && (
          <AIPlannerModal
            settings={settings}
            onImportTasks={tasks.importAITasks}
            onImportAndStart={handleImportAndStart}
            onClose={() => setAIPlannerOpen(false)}
          />
        )}

        {analyticsOpen && (
          <AnalyticsPanel
            sessions={analytics.sessions}
            streak={analytics.streak}
            totalHours={analytics.totalHours}
            onClose={() => setAnalyticsOpen(false)}
          />
        )}

        {shortcutsOpen && (
          <ShortcutsModal onClose={() => setShortcutsOpen(false)} />
        )}
      </AnimatePresence>
    </MotionConfig>
  );
}
