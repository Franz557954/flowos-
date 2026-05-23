import { useState, useEffect, useRef, useCallback } from "react";

// ─── DESIGN TOKENS ────────────────────────────────────────────────────────────
const COLORS = {
  dark: {
    bg: "#0a0a0f",
    surface: "#111118",
    surfaceHover: "#18181f",
    border: "#1e1e2a",
    borderLight: "#2a2a38",
    accent: "#6c63ff",
    accentSoft: "#6c63ff22",
    accentHover: "#7d75ff",
    text: "#f0f0f8",
    textMuted: "#8888aa",
    textFaint: "#44445a",
    green: "#22c55e",
    greenSoft: "#22c55e22",
    amber: "#f59e0b",
    amberSoft: "#f59e0b22",
    red: "#ef4444",
    redSoft: "#ef444422",
    blue: "#3b82f6",
    blueSoft: "#3b82f622",
    purple: "#a855f7",
    purpleSoft: "#a855f722",
    cyan: "#06b6d4",
    cyanSoft: "#06b6d422",
  },
  light: {
    bg: "#f5f5fa",
    surface: "#ffffff",
    surfaceHover: "#f0f0f8",
    border: "#e0e0ee",
    borderLight: "#ebebf5",
    accent: "#6c63ff",
    accentSoft: "#6c63ff18",
    accentHover: "#5a52ee",
    text: "#111118",
    textMuted: "#666688",
    textFaint: "#aaaacc",
    green: "#16a34a",
    greenSoft: "#16a34a18",
    amber: "#d97706",
    amberSoft: "#d9770618",
    red: "#dc2626",
    redSoft: "#dc262618",
    blue: "#2563eb",
    blueSoft: "#2563eb18",
    purple: "#9333ea",
    purpleSoft: "#9333ea18",
    cyan: "#0891b2",
    cyanSoft: "#0891b218",
  },
};

// ─── MOCK DATA ─────────────────────────────────────────────────────────────────
const INITIAL_TASKS = [
  { id: 1, title: "Quarterly review vorbereiten", priority: "high", status: "in_progress", due: "2026-05-25", category: "Arbeit", subtasks: [{ id: 11, title: "KPIs sammeln", done: true }, { id: 12, title: "Präsentation erstellen", done: false }], tags: ["Q2", "Meeting"] },
  { id: 2, title: "Fitness: 5km laufen", priority: "medium", status: "open", due: "2026-05-23", category: "Gesundheit", subtasks: [], tags: ["Sport"] },
  { id: 3, title: "React 19 Features lernen", priority: "high", status: "open", due: "2026-05-28", category: "Lernen", subtasks: [], tags: ["Dev", "Frontend"] },
  { id: 4, title: "Wocheneinkauf", priority: "low", status: "done", due: "2026-05-22", category: "Privat", subtasks: [], tags: [] },
  { id: 5, title: "Blog-Artikel schreiben", priority: "medium", status: "open", due: "2026-05-30", category: "Kreativ", subtasks: [{ id: 51, title: "Outline erstellen", done: true }, { id: 52, title: "Erstentwurf", done: false }, { id: 53, title: "Review", done: false }], tags: ["Blog", "Schreiben"] },
  { id: 6, title: "Team-Standup vorbereiten", priority: "high", status: "done", due: "2026-05-23", category: "Arbeit", subtasks: [], tags: ["Meeting"] },
  { id: 7, title: "Portfolio updaten", priority: "medium", status: "postponed", due: "2026-06-01", category: "Kreativ", subtasks: [], tags: ["Portfolio"] },
];

const INITIAL_GOALS = [
  { id: 1, title: "Senior Developer werden", progress: 68, deadline: "2026-12-31", category: "Karriere", color: "#6c63ff" },
  { id: 2, title: "Marathon laufen", progress: 42, deadline: "2026-10-15", category: "Gesundheit", color: "#22c55e" },
  { id: 3, title: "5 Bücher lesen", progress: 60, deadline: "2026-12-31", category: "Bildung", color: "#f59e0b" },
];

const HABITS = [
  { id: 1, title: "Meditation", streak: 12, target: 7, thisWeek: [true, true, false, true, true, true, false] },
  { id: 2, title: "Sport", streak: 5, target: 5, thisWeek: [true, false, true, false, true, false, false] },
  { id: 3, title: "Lesen (30 min)", streak: 21, target: 7, thisWeek: [true, true, true, true, true, false, false] },
  { id: 4, title: "Wasser (2L)", streak: 8, target: 7, thisWeek: [true, true, true, false, true, true, false] },
];

const WEEK_STATS = [
  { day: "Mo", focus: 4.5, tasks: 6 },
  { day: "Di", focus: 3.2, tasks: 4 },
  { day: "Mi", focus: 6.1, tasks: 8 },
  { day: "Do", focus: 2.8, tasks: 3 },
  { day: "Fr", focus: 5.4, tasks: 7 },
  { day: "Sa", focus: 1.5, tasks: 2 },
  { day: "So", focus: 0.8, tasks: 1 },
];

// ─── ICON COMPONENTS ──────────────────────────────────────────────────────────
const Icon = ({ d, size = 18, stroke = 1.5, fill = "none", color = "currentColor" }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill={fill} stroke={color} strokeWidth={stroke} strokeLinecap="round" strokeLinejoin="round">
    {Array.isArray(d) ? d.map((path, i) => <path key={i} d={path} />) : <path d={d} />}
  </svg>
);

const ICONS = {
  dashboard: "M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6",
  tasks: "M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2m-6 9l2 2 4-4",
  calendar: "M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z",
  focus: "M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z",
  goals: "M13 10V3L4 14h7v7l9-11h-7z",
  analytics: "M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z",
  settings: "M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z M15 12a3 3 0 11-6 0 3 3 0 016 0z",
  sun: "M12 3v1m0 16v1m9-9h-1M4 12H3m15.364-6.364l-.707.707M6.343 6.343l-.707-.707m12.728 12.728l-.707-.707M6.343 17.657l-.707.707M16 12a4 4 0 11-8 0 4 4 0 018 0z",
  moon: "M20.354 15.354A9 9 0 018.646 3.646 9.003 9.003 0 0012 21a9.003 9.003 0 008.354-5.646z",
  plus: "M12 4v16m8-8H4",
  check: "M5 13l4 4L19 7",
  x: "M6 18L18 6M6 6l12 12",
  search: "M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z",
  bell: "M15 17h5l-1.405-1.405A2.032 2.032 0 0118 14.158V11a6.002 6.002 0 00-4-5.659V5a2 2 0 10-4 0v.341C7.67 6.165 6 8.388 6 11v3.159c0 .538-.214 1.055-.595 1.436L4 17h5m6 0v1a3 3 0 11-6 0v-1m6 0H9",
  ai: "M9.75 17L9 20l-1 1h8l-1-1-.75-3M3 13h18M5 17H3a2 2 0 01-2-2V5a2 2 0 012-2h14a2 2 0 012 2v4M16 17v4m0 0h-3m3 0h3",
  flame: "M17.657 18.657A8 8 0 016.343 7.343S7 9 9 10c0-2 .5-5 2.986-7C14 5 16.09 5.777 17.656 7.343A7.975 7.975 0 0120 13a7.975 7.975 0 01-2.343 5.657z",
  play: "M14.752 11.168l-3.197-2.132A1 1 0 0010 9.87v4.263a1 1 0 001.555.832l3.197-2.132a1 1 0 000-1.664z M21 12a9 9 0 11-18 0 9 9 0 0118 0z",
  pause: "M10 9v6m4-6v6m7-3a9 9 0 11-18 0 9 9 0 0118 0z",
  refresh: "M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15",
  coffee: "M18 8h1a4 4 0 010 8h-1 M2 8h16v9a4 4 0 01-4 4H6a4 4 0 01-4-4V8z M6 1v3M10 1v3M14 1v3",
  zap: "M13 10V3L4 14h7v7l9-11h-7z",
  trend: "M13 7h8m0 0v8m0-8l-8 8-4-4-6 6",
  user: "M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z",
  edit: "M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z",
  trash: "M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16",
  filter: "M3 4a1 1 0 011-1h16a1 1 0 011 1v2.586a1 1 0 01-.293.707l-6.414 6.414a1 1 0 00-.293.707V17l-4 4v-6.586a1 1 0 00-.293-.707L3.293 7.293A1 1 0 013 6.586V4z",
  chevronRight: "M9 5l7 7-7 7",
  chevronDown: "M19 9l-7 7-7-7",
  sparkles: "M5 3v4M3 5h4M6 17v4m-2-2h4m5-16l2.286 6.857L21 12l-5.714 2.143L13 21l-2.286-6.857L5 12l5.714-2.143L13 3z",
};

// ─── UTILITIES ────────────────────────────────────────────────────────────────
const clsx = (...classes) => classes.filter(Boolean).join(" ");

const formatTime = (seconds) => {
  const m = Math.floor(seconds / 60).toString().padStart(2, "0");
  const s = (seconds % 60).toString().padStart(2, "0");
  return `${m}:${s}`;
};

const getPriorityConfig = (priority, theme) => ({
  high: { label: "Hoch", color: theme.red, bg: theme.redSoft },
  medium: { label: "Mittel", color: theme.amber, bg: theme.amberSoft },
  low: { label: "Niedrig", color: theme.green, bg: theme.greenSoft },
}[priority] || { label: priority, color: theme.textMuted, bg: theme.surface });

const getStatusConfig = (status, theme) => ({
  open: { label: "Offen", color: theme.blue, bg: theme.blueSoft },
  in_progress: { label: "In Bearbeitung", color: theme.accent, bg: theme.accentSoft },
  done: { label: "Erledigt", color: theme.green, bg: theme.greenSoft },
  postponed: { label: "Verschoben", color: theme.textMuted, bg: theme.surface },
}[status] || { label: status, color: theme.textMuted, bg: theme.surface });

// ─── AI INTEGRATION ───────────────────────────────────────────────────────────
const callAI = async (prompt) => {
  const response = await fetch("https://api.anthropic.com/v1/messages", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      model: "claude-sonnet-4-20250514",
      max_tokens: 1000,
      messages: [{ role: "user", content: prompt }],
    }),
  });
  const data = await response.json();
  return data.content?.map(b => b.text || "").join("") || "";
};

// ─── MAIN APP ─────────────────────────────────────────────────────────────────
export default function FlowOS() {
  const [darkMode, setDarkMode] = useState(true);
  const [activeView, setActiveView] = useState("dashboard");
  const [tasks, setTasks] = useState(INITIAL_TASKS);
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [searchOpen, setSearchOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [notification, setNotification] = useState(null);

  const theme = darkMode ? COLORS.dark : COLORS.light;

  const showNotification = useCallback((message, type = "success") => {
    setNotification({ message, type });
    setTimeout(() => setNotification(null), 3000);
  }, []);

  // Keyboard shortcuts
  useEffect(() => {
    const handler = (e) => {
      if ((e.metaKey || e.ctrlKey) && e.key === "k") {
        e.preventDefault();
        setSearchOpen(v => !v);
      }
      if (e.key === "Escape") setSearchOpen(false);
    };
    window.addEventListener("keydown", handler);
    return () => window.removeEventListener("keydown", handler);
  }, []);

  const s = {
    app: {
      display: "flex",
      height: "100vh",
      background: theme.bg,
      color: theme.text,
      fontFamily: "'DM Sans', 'Segoe UI', system-ui, sans-serif",
      overflow: "hidden",
      position: "relative",
    },
  };

  return (
    <div style={s.app}>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=DM+Sans:wght@300;400;500;600;700&family=JetBrains+Mono:wght@400;500&display=swap');
        * { box-sizing: border-box; margin: 0; padding: 0; }
        ::-webkit-scrollbar { width: 4px; }
        ::-webkit-scrollbar-track { background: transparent; }
        ::-webkit-scrollbar-thumb { background: ${theme.borderLight}; border-radius: 2px; }
        @keyframes slideIn { from { transform: translateX(-8px); opacity: 0; } to { transform: translateX(0); opacity: 1; } }
        @keyframes fadeIn { from { opacity: 0; transform: translateY(6px); } to { opacity: 1; transform: translateY(0); } }
        @keyframes pulse { 0%, 100% { opacity: 1; } 50% { opacity: 0.5; } }
        @keyframes spin { from { transform: rotate(0deg); } to { transform: rotate(360deg); } }
        @keyframes notif { from { transform: translateX(100px); opacity: 0; } to { transform: translateX(0); opacity: 1; } }
        .nav-item:hover { background: ${theme.surfaceHover} !important; }
        .btn-primary:hover { background: ${theme.accentHover} !important; transform: translateY(-1px); }
        .btn-secondary:hover { background: ${theme.surfaceHover} !important; }
        .task-card:hover { border-color: ${theme.borderLight} !important; background: ${theme.surfaceHover} !important; }
        .icon-btn:hover { background: ${theme.surfaceHover} !important; }
      `}</style>

      <Sidebar theme={theme} active={activeView} setActive={setActiveView} open={sidebarOpen} setOpen={setSidebarOpen} darkMode={darkMode} setDarkMode={setDarkMode} />

      <div style={{ flex: 1, display: "flex", flexDirection: "column", overflow: "hidden" }}>
        <Header theme={theme} view={activeView} setSearchOpen={setSearchOpen} showNotification={showNotification} />
        <main style={{ flex: 1, overflow: "auto", padding: "24px", animation: "fadeIn .3s ease" }}>
          {activeView === "dashboard" && <DashboardView theme={theme} tasks={tasks} setActive={setActiveView} />}
          {activeView === "tasks" && <TasksView theme={theme} tasks={tasks} setTasks={setTasks} showNotification={showNotification} />}
          {activeView === "focus" && <FocusView theme={theme} showNotification={showNotification} />}
          {activeView === "goals" && <GoalsView theme={theme} />}
          {activeView === "analytics" && <AnalyticsView theme={theme} tasks={tasks} />}
          {activeView === "calendar" && <CalendarView theme={theme} tasks={tasks} />}
          {activeView === "ai" && <AIView theme={theme} tasks={tasks} showNotification={showNotification} />}
        </main>
      </div>

      {searchOpen && <SearchModal theme={theme} query={searchQuery} setQuery={setSearchQuery} tasks={tasks} onClose={() => setSearchOpen(false)} setActive={setActiveView} />}
      {notification && <Notification theme={theme} message={notification.message} type={notification.type} />}
    </div>
  );
}

// ─── SIDEBAR ──────────────────────────────────────────────────────────────────
function Sidebar({ theme, active, setActive, open, setOpen, darkMode, setDarkMode }) {
  const navItems = [
    { id: "dashboard", label: "Dashboard", icon: ICONS.dashboard },
    { id: "tasks", label: "Aufgaben", icon: ICONS.tasks },
    { id: "calendar", label: "Kalender", icon: ICONS.calendar },
    { id: "focus", label: "Fokus", icon: ICONS.focus },
    { id: "goals", label: "Ziele & Habits", icon: ICONS.goals },
    { id: "analytics", label: "Analytics", icon: ICONS.analytics },
    { id: "ai", label: "KI-Assistent", icon: ICONS.ai },
  ];

  const s = {
    sidebar: {
      width: open ? "240px" : "64px",
      background: theme.surface,
      borderRight: `1px solid ${theme.border}`,
      display: "flex",
      flexDirection: "column",
      padding: "16px 0",
      transition: "width .25s cubic-bezier(.4,0,.2,1)",
      overflow: "hidden",
      flexShrink: 0,
      zIndex: 10,
    },
    logo: {
      display: "flex",
      alignItems: "center",
      gap: "10px",
      padding: "0 16px 20px",
      borderBottom: `1px solid ${theme.border}`,
      marginBottom: "12px",
      overflow: "hidden",
      whiteSpace: "nowrap",
    },
    logoIcon: {
      width: 32,
      height: 32,
      background: `linear-gradient(135deg, ${theme.accent}, ${theme.purple})`,
      borderRadius: "8px",
      display: "flex",
      alignItems: "center",
      justifyContent: "center",
      flexShrink: 0,
    },
    nav: { flex: 1, display: "flex", flexDirection: "column", gap: "2px", padding: "0 8px" },
    item: (isActive) => ({
      display: "flex",
      alignItems: "center",
      gap: "12px",
      padding: "10px 12px",
      borderRadius: "10px",
      cursor: "pointer",
      transition: "all .15s",
      background: isActive ? theme.accentSoft : "transparent",
      color: isActive ? theme.accent : theme.textMuted,
      border: "none",
      width: "100%",
      textAlign: "left",
      whiteSpace: "nowrap",
      overflow: "hidden",
      position: "relative",
    }),
    activeBar: {
      position: "absolute",
      left: 0,
      top: "50%",
      transform: "translateY(-50%)",
      width: "3px",
      height: "18px",
      background: theme.accent,
      borderRadius: "0 2px 2px 0",
    },
    bottom: { padding: "8px", borderTop: `1px solid ${theme.border}`, marginTop: "8px" },
  };

  return (
    <div style={s.sidebar}>
      <div style={s.logo}>
        <div style={s.logoIcon}>
          <Icon d={ICONS.zap} size={16} color="#fff" fill="#fff" />
        </div>
        {open && (
          <div>
            <div style={{ fontWeight: 700, fontSize: "15px", letterSpacing: "-0.3px" }}>FlowOS</div>
            <div style={{ fontSize: "11px", color: theme.textMuted }}>Productivity Suite</div>
          </div>
        )}
      </div>

      <nav style={s.nav}>
        {navItems.map(item => (
          <button key={item.id} className="nav-item" style={s.item(active === item.id)} onClick={() => setActive(item.id)}>
            {active === item.id && <div style={s.activeBar} />}
            <Icon d={item.icon} size={18} color={active === item.id ? theme.accent : theme.textMuted} />
            {open && <span style={{ fontSize: "14px", fontWeight: active === item.id ? 600 : 400 }}>{item.label}</span>}
          </button>
        ))}
      </nav>

      <div style={s.bottom}>
        <button className="nav-item" style={s.item(false)} onClick={() => setDarkMode(v => !v)}>
          <Icon d={darkMode ? ICONS.sun : ICONS.moon} size={18} color={theme.textMuted} />
          {open && <span style={{ fontSize: "14px" }}>{darkMode ? "Hell" : "Dunkel"}</span>}
        </button>
        <button className="nav-item" style={s.item(false)} onClick={() => setOpen(v => !v)}>
          <Icon d={open ? "M11 19l-7-7 7-7m8 14l-7-7 7-7" : "M13 5l7 7-7 7M5 5l7 7-7 7"} size={18} color={theme.textMuted} />
          {open && <span style={{ fontSize: "14px" }}>Minimieren</span>}
        </button>
      </div>
    </div>
  );
}

// ─── HEADER ───────────────────────────────────────────────────────────────────
function Header({ theme, view, setSearchOpen }) {
  const labels = { dashboard: "Dashboard", tasks: "Aufgaben", calendar: "Kalender", focus: "Fokus & Pomodoro", goals: "Ziele & Habits", analytics: "Analytics", ai: "KI-Assistent" };
  const now = new Date();
  const dateStr = now.toLocaleDateString("de-DE", { weekday: "long", year: "numeric", month: "long", day: "numeric" });

  return (
    <header style={{ padding: "16px 24px", borderBottom: `1px solid ${theme.border}`, display: "flex", alignItems: "center", justifyContent: "space-between", background: theme.surface, flexShrink: 0 }}>
      <div>
        <h1 style={{ fontSize: "20px", fontWeight: 700, letterSpacing: "-0.4px" }}>{labels[view] || view}</h1>
        <p style={{ fontSize: "12px", color: theme.textMuted, marginTop: "2px" }}>{dateStr}</p>
      </div>
      <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
        <button className="icon-btn" onClick={() => setSearchOpen(true)} style={{ display: "flex", alignItems: "center", gap: "8px", padding: "8px 14px", background: theme.bg, border: `1px solid ${theme.border}`, borderRadius: "10px", cursor: "pointer", color: theme.textMuted, fontSize: "13px" }}>
          <Icon d={ICONS.search} size={15} color={theme.textMuted} />
          <span>Suchen...</span>
          <span style={{ fontSize: "11px", background: theme.border, padding: "2px 6px", borderRadius: "4px" }}>⌘K</span>
        </button>
        <button className="icon-btn" style={{ padding: "8px", background: "transparent", border: "none", borderRadius: "8px", cursor: "pointer", color: theme.textMuted }}>
          <Icon d={ICONS.bell} size={18} color={theme.textMuted} />
        </button>
        <div style={{ width: 34, height: 34, borderRadius: "50%", background: `linear-gradient(135deg, ${theme.accent}, ${theme.purple})`, display: "flex", alignItems: "center", justifyContent: "center", cursor: "pointer", fontSize: "14px", fontWeight: 700, color: "#fff" }}>A</div>
      </div>
    </header>
  );
}

// ─── DASHBOARD VIEW ───────────────────────────────────────────────────────────
function DashboardView({ theme, tasks, setActive }) {
  const done = tasks.filter(t => t.status === "done").length;
  const inProg = tasks.filter(t => t.status === "in_progress").length;
  const open = tasks.filter(t => t.status === "open").length;
  const todayTasks = tasks.filter(t => t.due === "2026-05-23");

  const stats = [
    { label: "Erledigt heute", value: done, icon: ICONS.check, color: theme.green, bg: theme.greenSoft, delta: "+2" },
    { label: "In Bearbeitung", value: inProg, icon: ICONS.zap, color: theme.accent, bg: theme.accentSoft, delta: "" },
    { label: "Offen", value: open, icon: ICONS.tasks, color: theme.amber, bg: theme.amberSoft, delta: "-1" },
    { label: "Fokuszeit heute", value: "4.5h", icon: ICONS.focus, color: theme.blue, bg: theme.blueSoft, delta: "+0.5h" },
  ];

  const maxFocus = Math.max(...WEEK_STATS.map(d => d.focus));

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: "24px", maxWidth: "1200px", animation: "fadeIn .3s ease" }}>
      {/* Welcome */}
      <div style={{ background: `linear-gradient(135deg, ${theme.accent}22, ${theme.purple}11)`, border: `1px solid ${theme.accent}33`, borderRadius: "16px", padding: "24px", display: "flex", justifyContent: "space-between", alignItems: "center" }}>
        <div>
          <div style={{ fontSize: "22px", fontWeight: 700, letterSpacing: "-0.4px" }}>Guten Morgen, Alex! 👋</div>
          <div style={{ color: theme.textMuted, marginTop: "4px", fontSize: "14px" }}>Du hast heute noch {open + inProg} Aufgaben offen. Fokuszeit: <strong style={{ color: theme.text }}>4.5h</strong> bereits geschafft.</div>
        </div>
        <div style={{ textAlign: "right" }}>
          <div style={{ fontSize: "42px", fontWeight: 800, letterSpacing: "-2px", color: theme.accent }}>{Math.round((done / tasks.length) * 100)}%</div>
          <div style={{ fontSize: "12px", color: theme.textMuted }}>Tagesfortschritt</div>
        </div>
      </div>

      {/* Stats Grid */}
      <div style={{ display: "grid", gridTemplateColumns: "repeat(4, 1fr)", gap: "16px" }}>
        {stats.map(stat => (
          <StatCard key={stat.label} theme={theme} {...stat} />
        ))}
      </div>

      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "24px" }}>
        {/* Focus Chart */}
        <div style={{ background: theme.surface, border: `1px solid ${theme.border}`, borderRadius: "16px", padding: "20px" }}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "20px" }}>
            <div style={{ fontWeight: 600, fontSize: "15px" }}>Fokuszeit — diese Woche</div>
            <span style={{ fontSize: "12px", color: theme.accent, background: theme.accentSoft, padding: "3px 10px", borderRadius: "20px" }}>↑ 12% vs. letzte Woche</span>
          </div>
          <div style={{ display: "flex", alignItems: "flex-end", gap: "8px", height: "120px" }}>
            {WEEK_STATS.map(d => (
              <div key={d.day} style={{ flex: 1, display: "flex", flexDirection: "column", alignItems: "center", gap: "6px" }}>
                <div style={{ flex: 1, width: "100%", display: "flex", alignItems: "flex-end" }}>
                  <div style={{ width: "100%", height: `${(d.focus / maxFocus) * 100}%`, background: d.day === "Sa" || d.day === "So" ? theme.border : `linear-gradient(to top, ${theme.accent}, ${theme.purple})`, borderRadius: "4px 4px 0 0", minHeight: "4px", transition: "all .3s" }} />
                </div>
                <div style={{ fontSize: "11px", color: theme.textMuted }}>{d.day}</div>
                <div style={{ fontSize: "10px", color: theme.textFaint }}>{d.focus}h</div>
              </div>
            ))}
          </div>
        </div>

        {/* Today Tasks */}
        <div style={{ background: theme.surface, border: `1px solid ${theme.border}`, borderRadius: "16px", padding: "20px" }}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "16px" }}>
            <div style={{ fontWeight: 600, fontSize: "15px" }}>Heute fällig</div>
            <button onClick={() => setActive("tasks")} style={{ fontSize: "12px", color: theme.accent, background: "none", border: "none", cursor: "pointer" }}>Alle →</button>
          </div>
          <div style={{ display: "flex", flexDirection: "column", gap: "10px" }}>
            {todayTasks.slice(0, 4).map(task => {
              const pri = getPriorityConfig(task.priority, theme);
              const sta = getStatusConfig(task.status, theme);
              return (
                <div key={task.id} className="task-card" style={{ display: "flex", alignItems: "center", gap: "12px", padding: "10px", borderRadius: "10px", border: `1px solid ${theme.border}`, transition: "all .15s", cursor: "pointer" }}>
                  <div style={{ width: 8, height: 8, borderRadius: "50%", background: pri.color, flexShrink: 0 }} />
                  <div style={{ flex: 1, fontSize: "13px", fontWeight: 500, color: task.status === "done" ? theme.textMuted : theme.text, textDecoration: task.status === "done" ? "line-through" : "none" }}>{task.title}</div>
                  <span style={{ fontSize: "11px", color: sta.color, background: sta.bg, padding: "2px 8px", borderRadius: "20px" }}>{sta.label}</span>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* Goals Progress */}
      <div style={{ background: theme.surface, border: `1px solid ${theme.border}`, borderRadius: "16px", padding: "20px" }}>
        <div style={{ fontWeight: 600, fontSize: "15px", marginBottom: "16px" }}>Zielfortschritt</div>
        <div style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: "16px" }}>
          {INITIAL_GOALS.map(g => (
            <div key={g.id} style={{ padding: "16px", background: theme.bg, borderRadius: "12px" }}>
              <div style={{ display: "flex", justifyContent: "space-between", marginBottom: "8px" }}>
                <div style={{ fontSize: "13px", fontWeight: 600 }}>{g.title}</div>
                <div style={{ fontSize: "14px", fontWeight: 700, color: g.color }}>{g.progress}%</div>
              </div>
              <div style={{ height: "6px", background: theme.border, borderRadius: "3px", overflow: "hidden" }}>
                <div style={{ height: "100%", width: `${g.progress}%`, background: g.color, borderRadius: "3px", transition: "width 1s ease" }} />
              </div>
              <div style={{ fontSize: "11px", color: theme.textMuted, marginTop: "6px" }}>{g.category} · bis {g.deadline}</div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

function StatCard({ theme, label, value, icon, color, bg, delta }) {
  return (
    <div style={{ background: theme.surface, border: `1px solid ${theme.border}`, borderRadius: "16px", padding: "20px", display: "flex", flexDirection: "column", gap: "12px" }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start" }}>
        <div style={{ width: 40, height: 40, borderRadius: "10px", background: bg, display: "flex", alignItems: "center", justifyContent: "center" }}>
          <Icon d={icon} size={18} color={color} />
        </div>
        {delta && <span style={{ fontSize: "11px", color: delta.startsWith("+") ? theme.green : theme.red }}>{delta}</span>}
      </div>
      <div>
        <div style={{ fontSize: "28px", fontWeight: 800, letterSpacing: "-1px" }}>{value}</div>
        <div style={{ fontSize: "13px", color: theme.textMuted, marginTop: "2px" }}>{label}</div>
      </div>
    </div>
  );
}

// ─── TASKS VIEW ────────────────────────────────────────────────────────────────
function TasksView({ theme, tasks, setTasks, showNotification }) {
  const [filter, setFilter] = useState("all");
  const [showForm, setShowForm] = useState(false);
  const [editTask, setEditTask] = useState(null);
  const [newTask, setNewTask] = useState({ title: "", priority: "medium", status: "open", due: "", category: "Arbeit", tags: "" });

  const filters = [
    { id: "all", label: "Alle" },
    { id: "open", label: "Offen" },
    { id: "in_progress", label: "In Bearbeitung" },
    { id: "done", label: "Erledigt" },
    { id: "postponed", label: "Verschoben" },
  ];

  const filtered = filter === "all" ? tasks : tasks.filter(t => t.status === filter);

  const handleAdd = () => {
    if (!newTask.title.trim()) return;
    const task = { ...newTask, id: Date.now(), subtasks: [], tags: newTask.tags.split(",").map(t => t.trim()).filter(Boolean) };
    setTasks(prev => [task, ...prev]);
    setNewTask({ title: "", priority: "medium", status: "open", due: "", category: "Arbeit", tags: "" });
    setShowForm(false);
    showNotification("Aufgabe erstellt!");
  };

  const handleDelete = (id) => {
    setTasks(prev => prev.filter(t => t.id !== id));
    showNotification("Aufgabe gelöscht", "info");
  };

  const handleStatusChange = (id, status) => {
    setTasks(prev => prev.map(t => t.id === id ? { ...t, status } : t));
  };

  return (
    <div style={{ maxWidth: "900px", animation: "fadeIn .3s ease" }}>
      {/* Top Bar */}
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "20px" }}>
        <div style={{ display: "flex", gap: "4px" }}>
          {filters.map(f => (
            <button key={f.id} onClick={() => setFilter(f.id)} style={{ padding: "6px 14px", borderRadius: "8px", border: "none", cursor: "pointer", fontSize: "13px", fontWeight: filter === f.id ? 600 : 400, background: filter === f.id ? theme.accentSoft : "transparent", color: filter === f.id ? theme.accent : theme.textMuted, transition: "all .15s" }}>
              {f.label}
              <span style={{ marginLeft: "6px", fontSize: "11px", opacity: 0.7 }}>
                {f.id === "all" ? tasks.length : tasks.filter(t => t.status === f.id).length}
              </span>
            </button>
          ))}
        </div>
        <button className="btn-primary" onClick={() => setShowForm(v => !v)} style={{ display: "flex", alignItems: "center", gap: "6px", padding: "8px 16px", background: theme.accent, color: "#fff", border: "none", borderRadius: "10px", cursor: "pointer", fontSize: "13px", fontWeight: 600, transition: "all .15s" }}>
          <Icon d={ICONS.plus} size={16} color="#fff" />
          Neue Aufgabe
        </button>
      </div>

      {/* Add Form */}
      {showForm && (
        <div style={{ background: theme.surface, border: `1px solid ${theme.accent}44`, borderRadius: "14px", padding: "20px", marginBottom: "20px", animation: "fadeIn .2s ease" }}>
          <div style={{ fontWeight: 600, marginBottom: "14px" }}>Neue Aufgabe erstellen</div>
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "12px" }}>
            <input value={newTask.title} onChange={e => setNewTask(p => ({ ...p, title: e.target.value }))} placeholder="Titel der Aufgabe..." style={{ gridColumn: "1 / -1", padding: "10px 14px", background: theme.bg, border: `1px solid ${theme.border}`, borderRadius: "8px", color: theme.text, fontSize: "14px", outline: "none" }} />
            <select value={newTask.priority} onChange={e => setNewTask(p => ({ ...p, priority: e.target.value }))} style={{ padding: "10px 14px", background: theme.bg, border: `1px solid ${theme.border}`, borderRadius: "8px", color: theme.text, fontSize: "14px" }}>
              <option value="low">Niedrig</option>
              <option value="medium">Mittel</option>
              <option value="high">Hoch</option>
            </select>
            <select value={newTask.status} onChange={e => setNewTask(p => ({ ...p, status: e.target.value }))} style={{ padding: "10px 14px", background: theme.bg, border: `1px solid ${theme.border}`, borderRadius: "8px", color: theme.text, fontSize: "14px" }}>
              <option value="open">Offen</option>
              <option value="in_progress">In Bearbeitung</option>
            </select>
            <input type="date" value={newTask.due} onChange={e => setNewTask(p => ({ ...p, due: e.target.value }))} style={{ padding: "10px 14px", background: theme.bg, border: `1px solid ${theme.border}`, borderRadius: "8px", color: theme.text, fontSize: "14px" }} />
            <input value={newTask.category} onChange={e => setNewTask(p => ({ ...p, category: e.target.value }))} placeholder="Kategorie" style={{ padding: "10px 14px", background: theme.bg, border: `1px solid ${theme.border}`, borderRadius: "8px", color: theme.text, fontSize: "14px" }} />
            <input value={newTask.tags} onChange={e => setNewTask(p => ({ ...p, tags: e.target.value }))} placeholder="Tags (kommagetrennt)" style={{ padding: "10px 14px", background: theme.bg, border: `1px solid ${theme.border}`, borderRadius: "8px", color: theme.text, fontSize: "14px" }} />
          </div>
          <div style={{ display: "flex", gap: "8px", marginTop: "14px" }}>
            <button className="btn-primary" onClick={handleAdd} style={{ padding: "8px 18px", background: theme.accent, color: "#fff", border: "none", borderRadius: "8px", cursor: "pointer", fontWeight: 600, fontSize: "13px", transition: "all .15s" }}>Erstellen</button>
            <button onClick={() => setShowForm(false)} style={{ padding: "8px 18px", background: "transparent", color: theme.textMuted, border: `1px solid ${theme.border}`, borderRadius: "8px", cursor: "pointer", fontSize: "13px" }}>Abbrechen</button>
          </div>
        </div>
      )}

      {/* Task List */}
      <div style={{ display: "flex", flexDirection: "column", gap: "10px" }}>
        {filtered.map(task => (
          <TaskCard key={task.id} task={task} theme={theme} onDelete={handleDelete} onStatusChange={handleStatusChange} />
        ))}
        {filtered.length === 0 && (
          <div style={{ textAlign: "center", padding: "60px 0", color: theme.textMuted }}>
            <Icon d={ICONS.tasks} size={48} color={theme.textFaint} />
            <div style={{ marginTop: "12px" }}>Keine Aufgaben in dieser Ansicht</div>
          </div>
        )}
      </div>
    </div>
  );
}

function TaskCard({ task, theme, onDelete, onStatusChange }) {
  const [expanded, setExpanded] = useState(false);
  const pri = getPriorityConfig(task.priority, theme);
  const sta = getStatusConfig(task.status, theme);

  return (
    <div className="task-card" style={{ background: theme.surface, border: `1px solid ${theme.border}`, borderRadius: "14px", overflow: "hidden", transition: "all .15s" }}>
      <div style={{ display: "flex", alignItems: "center", gap: "14px", padding: "14px 16px", cursor: "pointer" }} onClick={() => setExpanded(v => !v)}>
        <div style={{ width: 10, height: 10, borderRadius: "50%", background: pri.color, flexShrink: 0 }} />
        <div style={{ flex: 1 }}>
          <div style={{ fontSize: "14px", fontWeight: 500, color: task.status === "done" ? theme.textMuted : theme.text, textDecoration: task.status === "done" ? "line-through" : "none" }}>{task.title}</div>
          <div style={{ display: "flex", gap: "6px", marginTop: "5px", flexWrap: "wrap" }}>
            <span style={{ fontSize: "11px", color: theme.textMuted }}>{task.category}</span>
            {task.due && <span style={{ fontSize: "11px", color: theme.textFaint }}>· {task.due}</span>}
            {task.tags.map(tag => (
              <span key={tag} style={{ fontSize: "10px", color: theme.textMuted, background: theme.bg, padding: "1px 6px", borderRadius: "4px" }}>#{tag}</span>
            ))}
          </div>
        </div>
        <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
          <span style={{ fontSize: "11px", color: pri.color, background: pri.bg, padding: "3px 8px", borderRadius: "6px" }}>{pri.label}</span>
          <span style={{ fontSize: "11px", color: sta.color, background: sta.bg, padding: "3px 8px", borderRadius: "6px" }}>{sta.label}</span>
          <button onClick={(e) => { e.stopPropagation(); onDelete(task.id); }} className="icon-btn" style={{ padding: "4px", background: "transparent", border: "none", cursor: "pointer", borderRadius: "6px", color: theme.textFaint }}>
            <Icon d={ICONS.trash} size={14} color={theme.textFaint} />
          </button>
          <Icon d={expanded ? ICONS.chevronDown : ICONS.chevronRight} size={16} color={theme.textMuted} />
        </div>
      </div>

      {expanded && (
        <div style={{ padding: "0 16px 14px", borderTop: `1px solid ${theme.border}`, marginTop: "4px" }}>
          {task.subtasks.length > 0 && (
            <div style={{ marginTop: "12px" }}>
              <div style={{ fontSize: "12px", color: theme.textMuted, marginBottom: "8px" }}>UNTERAUFGABEN</div>
              {task.subtasks.map(sub => (
                <div key={sub.id} style={{ display: "flex", alignItems: "center", gap: "8px", padding: "6px 0" }}>
                  <div style={{ width: 16, height: 16, borderRadius: "4px", border: `2px solid ${sub.done ? theme.green : theme.border}`, background: sub.done ? theme.green : "transparent", display: "flex", alignItems: "center", justifyContent: "center" }}>
                    {sub.done && <Icon d={ICONS.check} size={10} color="#fff" />}
                  </div>
                  <span style={{ fontSize: "13px", color: sub.done ? theme.textMuted : theme.text, textDecoration: sub.done ? "line-through" : "none" }}>{sub.title}</span>
                </div>
              ))}
            </div>
          )}
          <div style={{ marginTop: "12px", display: "flex", gap: "6px", flexWrap: "wrap" }}>
            {["open", "in_progress", "done", "postponed"].map(s => (
              <button key={s} onClick={() => onStatusChange(task.id, s)} style={{ padding: "4px 10px", background: task.status === s ? theme.accentSoft : theme.bg, color: task.status === s ? theme.accent : theme.textMuted, border: `1px solid ${task.status === s ? theme.accent + "44" : theme.border}`, borderRadius: "6px", cursor: "pointer", fontSize: "12px" }}>
                {getStatusConfig(s, theme).label}
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

// ─── FOCUS VIEW ────────────────────────────────────────────────────────────────
function FocusView({ theme, showNotification }) {
  const MODES = { work: 25 * 60, shortBreak: 5 * 60, longBreak: 15 * 60 };
  const [mode, setMode] = useState("work");
  const [timeLeft, setTimeLeft] = useState(MODES.work);
  const [running, setRunning] = useState(false);
  const [sessions, setSessions] = useState(0);
  const [history, setHistory] = useState([
    { label: "Präsentation vorbereiten", duration: 25, time: "09:00" },
    { label: "Code Review", duration: 25, time: "09:30" },
    { label: "Kurze Pause", duration: 5, time: "10:00" },
  ]);
  const intervalRef = useRef(null);

  useEffect(() => {
    if (running) {
      intervalRef.current = setInterval(() => {
        setTimeLeft(t => {
          if (t <= 1) {
            setRunning(false);
            if (mode === "work") {
              setSessions(s => s + 1);
              setHistory(h => [{ label: "Fokus-Session", duration: 25, time: new Date().toLocaleTimeString("de-DE", { hour: "2-digit", minute: "2-digit" }) }, ...h]);
              showNotification("🎉 Fokus-Session abgeschlossen!");
            }
            return 0;
          }
          return t - 1;
        });
      }, 1000);
    }
    return () => clearInterval(intervalRef.current);
  }, [running, mode]);

  const handleMode = (m) => { setMode(m); setTimeLeft(MODES[m]); setRunning(false); };
  const progress = ((MODES[mode] - timeLeft) / MODES[mode]) * 100;
  const circumference = 2 * Math.PI * 90;

  return (
    <div style={{ maxWidth: "800px", animation: "fadeIn .3s ease" }}>
      <div style={{ display: "grid", gridTemplateColumns: "1fr 340px", gap: "24px" }}>
        {/* Timer */}
        <div style={{ background: theme.surface, border: `1px solid ${theme.border}`, borderRadius: "20px", padding: "40px", display: "flex", flexDirection: "column", alignItems: "center", gap: "24px" }}>
          {/* Mode Tabs */}
          <div style={{ display: "flex", gap: "4px", background: theme.bg, padding: "4px", borderRadius: "12px" }}>
            {[["work", "Fokus"], ["shortBreak", "Kurze Pause"], ["longBreak", "Lange Pause"]].map(([m, label]) => (
              <button key={m} onClick={() => handleMode(m)} style={{ padding: "8px 16px", borderRadius: "8px", border: "none", cursor: "pointer", fontSize: "13px", fontWeight: 500, background: mode === m ? theme.surface : "transparent", color: mode === m ? theme.text : theme.textMuted, boxShadow: mode === m ? `0 1px 3px ${theme.border}` : "none", transition: "all .2s" }}>
                {label}
              </button>
            ))}
          </div>

          {/* SVG Timer */}
          <div style={{ position: "relative", width: 220, height: 220 }}>
            <svg width="220" height="220" viewBox="0 0 220 220" style={{ transform: "rotate(-90deg)" }}>
              <circle cx="110" cy="110" r="90" fill="none" stroke={theme.border} strokeWidth="8" />
              <circle cx="110" cy="110" r="90" fill="none" stroke={mode === "work" ? theme.accent : theme.green} strokeWidth="8" strokeDasharray={circumference} strokeDashoffset={circumference - (progress / 100) * circumference} strokeLinecap="round" style={{ transition: "stroke-dashoffset .5s ease" }} />
            </svg>
            <div style={{ position: "absolute", inset: 0, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center" }}>
              <div style={{ fontFamily: "'JetBrains Mono', monospace", fontSize: "48px", fontWeight: 700, letterSpacing: "-2px" }}>{formatTime(timeLeft)}</div>
              <div style={{ fontSize: "13px", color: theme.textMuted, marginTop: "4px" }}>
                {mode === "work" ? "Fokus-Zeit" : "Pause"}
              </div>
            </div>
          </div>

          {/* Controls */}
          <div style={{ display: "flex", gap: "12px", alignItems: "center" }}>
            <button onClick={() => { handleMode(mode); }} className="icon-btn" style={{ width: 44, height: 44, borderRadius: "50%", background: theme.bg, border: `1px solid ${theme.border}`, display: "flex", alignItems: "center", justifyContent: "center", cursor: "pointer", color: theme.textMuted }}>
              <Icon d={ICONS.refresh} size={18} color={theme.textMuted} />
            </button>
            <button onClick={() => setRunning(v => !v)} style={{ width: 64, height: 64, borderRadius: "50%", background: mode === "work" ? theme.accent : theme.green, border: "none", display: "flex", alignItems: "center", justifyContent: "center", cursor: "pointer", transition: "transform .15s, opacity .15s", boxShadow: `0 0 24px ${mode === "work" ? theme.accent : theme.green}55` }}>
              <Icon d={running ? ICONS.pause : ICONS.play} size={24} color="#fff" />
            </button>
            <button className="icon-btn" style={{ width: 44, height: 44, borderRadius: "50%", background: theme.bg, border: `1px solid ${theme.border}`, display: "flex", alignItems: "center", justifyContent: "center", cursor: "pointer" }}>
              <Icon d={ICONS.coffee} size={18} color={theme.textMuted} />
            </button>
          </div>

          <div style={{ fontSize: "13px", color: theme.textMuted }}>Session {sessions + 1} · {sessions} abgeschlossen heute</div>
        </div>

        {/* History & Stats */}
        <div style={{ display: "flex", flexDirection: "column", gap: "16px" }}>
          <div style={{ background: theme.surface, border: `1px solid ${theme.border}`, borderRadius: "16px", padding: "20px" }}>
            <div style={{ fontWeight: 600, marginBottom: "14px" }}>Heute</div>
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "12px" }}>
              {[["🍅", sessions, "Sessions"], ["⏱", `${sessions * 25}m`, "Fokuszeit"], ["🔥", "12", "Streak-Tage"], ["✅", "6", "Erledigt"]].map(([emoji, val, label]) => (
                <div key={label} style={{ background: theme.bg, borderRadius: "10px", padding: "12px", textAlign: "center" }}>
                  <div style={{ fontSize: "20px" }}>{emoji}</div>
                  <div style={{ fontWeight: 700, fontSize: "20px", marginTop: "4px" }}>{val}</div>
                  <div style={{ fontSize: "11px", color: theme.textMuted }}>{label}</div>
                </div>
              ))}
            </div>
          </div>

          <div style={{ background: theme.surface, border: `1px solid ${theme.border}`, borderRadius: "16px", padding: "20px", flex: 1 }}>
            <div style={{ fontWeight: 600, marginBottom: "14px" }}>Session-Verlauf</div>
            <div style={{ display: "flex", flexDirection: "column", gap: "8px" }}>
              {history.map((h, i) => (
                <div key={i} style={{ display: "flex", alignItems: "center", gap: "10px", padding: "8px", background: theme.bg, borderRadius: "8px" }}>
                  <div style={{ width: 6, height: 6, borderRadius: "50%", background: h.duration === 5 ? theme.green : theme.accent, flexShrink: 0 }} />
                  <div style={{ flex: 1, fontSize: "12px" }}>{h.label}</div>
                  <div style={{ fontSize: "11px", color: theme.textMuted }}>{h.time}</div>
                  <div style={{ fontSize: "11px", color: theme.textMuted }}>{h.duration}m</div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

// ─── GOALS VIEW ────────────────────────────────────────────────────────────────
function GoalsView({ theme }) {
  const days = ["Mo", "Di", "Mi", "Do", "Fr", "Sa", "So"];

  return (
    <div style={{ maxWidth: "900px", animation: "fadeIn .3s ease" }}>
      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "24px" }}>
        {/* Goals */}
        <div>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "16px" }}>
            <div style={{ fontWeight: 700, fontSize: "16px" }}>Langfristige Ziele</div>
            <button style={{ display: "flex", alignItems: "center", gap: "4px", padding: "6px 12px", background: theme.accentSoft, color: theme.accent, border: "none", borderRadius: "8px", cursor: "pointer", fontSize: "12px", fontWeight: 600 }}>
              <Icon d={ICONS.plus} size={14} color={theme.accent} /> Neues Ziel
            </button>
          </div>
          <div style={{ display: "flex", flexDirection: "column", gap: "14px" }}>
            {INITIAL_GOALS.map(g => (
              <div key={g.id} style={{ background: theme.surface, border: `1px solid ${theme.border}`, borderRadius: "14px", padding: "18px" }}>
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: "10px" }}>
                  <div>
                    <div style={{ fontWeight: 600, fontSize: "14px" }}>{g.title}</div>
                    <div style={{ fontSize: "12px", color: theme.textMuted, marginTop: "2px" }}>{g.category} · bis {g.deadline}</div>
                  </div>
                  <div style={{ fontSize: "22px", fontWeight: 800, color: g.color }}>{g.progress}%</div>
                </div>
                <div style={{ height: "8px", background: theme.bg, borderRadius: "4px", overflow: "hidden" }}>
                  <div style={{ height: "100%", width: `${g.progress}%`, background: `linear-gradient(to right, ${g.color}88, ${g.color})`, borderRadius: "4px", transition: "width 1s ease" }} />
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Habits */}
        <div>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "16px" }}>
            <div style={{ fontWeight: 700, fontSize: "16px" }}>Gewohnheiten</div>
            <button style={{ display: "flex", alignItems: "center", gap: "4px", padding: "6px 12px", background: theme.greenSoft, color: theme.green, border: "none", borderRadius: "8px", cursor: "pointer", fontSize: "12px", fontWeight: 600 }}>
              <Icon d={ICONS.plus} size={14} color={theme.green} /> Neu
            </button>
          </div>
          <div style={{ background: theme.surface, border: `1px solid ${theme.border}`, borderRadius: "14px", overflow: "hidden" }}>
            {/* Day headers */}
            <div style={{ display: "grid", gridTemplateColumns: "1fr repeat(7, 32px)", gap: "4px", padding: "12px 16px 8px", borderBottom: `1px solid ${theme.border}` }}>
              <div style={{ fontSize: "11px", color: theme.textMuted }}>GEWOHNHEIT</div>
              {days.map(d => <div key={d} style={{ fontSize: "11px", color: theme.textMuted, textAlign: "center" }}>{d}</div>)}
            </div>
            {HABITS.map((h, idx) => (
              <div key={h.id} style={{ display: "grid", gridTemplateColumns: "1fr repeat(7, 32px)", gap: "4px", padding: "10px 16px", borderBottom: idx < HABITS.length - 1 ? `1px solid ${theme.border}` : "none", alignItems: "center" }}>
                <div>
                  <div style={{ fontSize: "13px", fontWeight: 500 }}>{h.title}</div>
                  <div style={{ fontSize: "11px", color: theme.amber, marginTop: "2px" }}>🔥 {h.streak} Tage</div>
                </div>
                {h.thisWeek.map((done, i) => (
                  <div key={i} style={{ width: 28, height: 28, borderRadius: "6px", background: done ? theme.green : theme.bg, border: `2px solid ${done ? theme.green : theme.border}`, display: "flex", alignItems: "center", justifyContent: "center", cursor: "pointer", transition: "all .15s" }}>
                    {done && <Icon d={ICONS.check} size={12} color="#fff" />}
                  </div>
                ))}
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

// ─── ANALYTICS VIEW ────────────────────────────────────────────────────────────
function AnalyticsView({ theme, tasks }) {
  const done = tasks.filter(t => t.status === "done").length;
  const rate = Math.round((done / tasks.length) * 100);
  const byCategory = tasks.reduce((acc, t) => { acc[t.category] = (acc[t.category] || 0) + 1; return acc; }, {});
  const maxFocus = Math.max(...WEEK_STATS.map(d => d.focus));

  return (
    <div style={{ maxWidth: "1100px", animation: "fadeIn .3s ease" }}>
      <div style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: "16px", marginBottom: "24px" }}>
        {[["Erledigungsrate", `${rate}%`, "Diese Woche", theme.green], ["Gesamte Fokuszeit", "24.3h", "Diese Woche", theme.accent], ["Ø Session", "28m", "Pro Einheit", theme.amber]].map(([label, val, sub, color]) => (
          <div key={label} style={{ background: theme.surface, border: `1px solid ${theme.border}`, borderRadius: "16px", padding: "24px" }}>
            <div style={{ fontSize: "13px", color: theme.textMuted, marginBottom: "8px" }}>{label}</div>
            <div style={{ fontSize: "36px", fontWeight: 800, color, letterSpacing: "-1.5px" }}>{val}</div>
            <div style={{ fontSize: "12px", color: theme.textFaint, marginTop: "4px" }}>{sub}</div>
          </div>
        ))}
      </div>

      <div style={{ display: "grid", gridTemplateColumns: "2fr 1fr", gap: "24px" }}>
        {/* Weekly Focus Chart */}
        <div style={{ background: theme.surface, border: `1px solid ${theme.border}`, borderRadius: "16px", padding: "24px" }}>
          <div style={{ fontWeight: 600, marginBottom: "20px" }}>Fokuszeit & Aufgaben — Wochenverlauf</div>
          <div style={{ display: "flex", alignItems: "flex-end", gap: "10px", height: "160px" }}>
            {WEEK_STATS.map(d => (
              <div key={d.day} style={{ flex: 1, display: "flex", flexDirection: "column", alignItems: "center", gap: "6px" }}>
                <div style={{ flex: 1, width: "100%", display: "flex", alignItems: "flex-end", gap: "3px" }}>
                  <div style={{ flex: 1, height: `${(d.focus / maxFocus) * 100}%`, background: `linear-gradient(to top, ${theme.accent}, ${theme.purple}88)`, borderRadius: "4px 4px 0 0", minHeight: "4px" }} />
                  <div style={{ flex: 1, height: `${(d.tasks / 10) * 100}%`, background: `linear-gradient(to top, ${theme.green}, ${theme.cyan}88)`, borderRadius: "4px 4px 0 0", minHeight: "4px" }} />
                </div>
                <div style={{ fontSize: "11px", color: theme.textMuted }}>{d.day}</div>
              </div>
            ))}
          </div>
          <div style={{ display: "flex", gap: "16px", marginTop: "12px" }}>
            {[["Fokuszeit", theme.accent], ["Aufgaben", theme.green]].map(([l, c]) => (
              <div key={l} style={{ display: "flex", alignItems: "center", gap: "6px", fontSize: "12px", color: theme.textMuted }}>
                <div style={{ width: 10, height: 10, borderRadius: "2px", background: c }} /> {l}
              </div>
            ))}
          </div>
        </div>

        {/* Category Breakdown */}
        <div style={{ background: theme.surface, border: `1px solid ${theme.border}`, borderRadius: "16px", padding: "24px" }}>
          <div style={{ fontWeight: 600, marginBottom: "16px" }}>Nach Kategorie</div>
          <div style={{ display: "flex", flexDirection: "column", gap: "10px" }}>
            {Object.entries(byCategory).map(([cat, count]) => {
              const colors = [theme.accent, theme.green, theme.amber, theme.red, theme.blue, theme.purple];
              const color = colors[Object.keys(byCategory).indexOf(cat) % colors.length];
              const pct = Math.round((count / tasks.length) * 100);
              return (
                <div key={cat}>
                  <div style={{ display: "flex", justifyContent: "space-between", marginBottom: "4px" }}>
                    <span style={{ fontSize: "13px" }}>{cat}</span>
                    <span style={{ fontSize: "13px", color: theme.textMuted }}>{count} ({pct}%)</span>
                  </div>
                  <div style={{ height: "6px", background: theme.bg, borderRadius: "3px", overflow: "hidden" }}>
                    <div style={{ height: "100%", width: `${pct}%`, background: color, borderRadius: "3px" }} />
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}

// ─── CALENDAR VIEW ─────────────────────────────────────────────────────────────
function CalendarView({ theme, tasks }) {
  const [currentDate, setCurrentDate] = useState(new Date(2026, 4, 1)); // May 2026
  const today = new Date(2026, 4, 23);

  const year = currentDate.getFullYear();
  const month = currentDate.getMonth();
  const firstDay = new Date(year, month, 1).getDay();
  const daysInMonth = new Date(year, month + 1, 0).getDate();
  const offset = (firstDay + 6) % 7;

  const tasksByDay = tasks.reduce((acc, task) => {
    if (task.due) {
      const d = parseInt(task.due.split("-")[2]);
      const m = parseInt(task.due.split("-")[1]) - 1;
      if (m === month) {
        if (!acc[d]) acc[d] = [];
        acc[d].push(task);
      }
    }
    return acc;
  }, {});

  const months = ["Januar", "Februar", "März", "April", "Mai", "Juni", "Juli", "August", "September", "Oktober", "November", "Dezember"];

  return (
    <div style={{ maxWidth: "900px", animation: "fadeIn .3s ease" }}>
      <div style={{ background: theme.surface, border: `1px solid ${theme.border}`, borderRadius: "20px", overflow: "hidden" }}>
        {/* Header */}
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", padding: "20px 24px", borderBottom: `1px solid ${theme.border}` }}>
          <div style={{ fontWeight: 700, fontSize: "18px" }}>{months[month]} {year}</div>
          <div style={{ display: "flex", gap: "8px" }}>
            <button onClick={() => setCurrentDate(new Date(year, month - 1, 1))} style={{ padding: "6px 14px", background: theme.bg, border: `1px solid ${theme.border}`, borderRadius: "8px", cursor: "pointer", color: theme.text }}>‹</button>
            <button onClick={() => setCurrentDate(new Date(2026, 4, 1))} style={{ padding: "6px 14px", background: theme.accentSoft, border: "none", borderRadius: "8px", cursor: "pointer", color: theme.accent, fontSize: "13px", fontWeight: 600 }}>Heute</button>
            <button onClick={() => setCurrentDate(new Date(year, month + 1, 1))} style={{ padding: "6px 14px", background: theme.bg, border: `1px solid ${theme.border}`, borderRadius: "8px", cursor: "pointer", color: theme.text }}>›</button>
          </div>
        </div>

        {/* Day Labels */}
        <div style={{ display: "grid", gridTemplateColumns: "repeat(7, 1fr)", borderBottom: `1px solid ${theme.border}` }}>
          {["Mo", "Di", "Mi", "Do", "Fr", "Sa", "So"].map(d => (
            <div key={d} style={{ padding: "10px", textAlign: "center", fontSize: "12px", color: theme.textMuted, fontWeight: 600 }}>{d}</div>
          ))}
        </div>

        {/* Days */}
        <div style={{ display: "grid", gridTemplateColumns: "repeat(7, 1fr)" }}>
          {Array.from({ length: offset }).map((_, i) => <div key={`e${i}`} style={{ padding: "10px", minHeight: "80px", borderRight: `1px solid ${theme.border}`, borderBottom: `1px solid ${theme.border}` }} />)}
          {Array.from({ length: daysInMonth }).map((_, i) => {
            const day = i + 1;
            const isToday = day === today.getDate() && month === today.getMonth() && year === today.getFullYear();
            const dayTasks = tasksByDay[day] || [];
            return (
              <div key={day} style={{ padding: "8px", minHeight: "80px", borderRight: `1px solid ${theme.border}`, borderBottom: `1px solid ${theme.border}`, background: isToday ? theme.accentSoft : "transparent", transition: "background .15s", cursor: "pointer" }}>
                <div style={{ display: "flex", justifyContent: "flex-end" }}>
                  <div style={{ width: 26, height: 26, borderRadius: "50%", background: isToday ? theme.accent : "transparent", display: "flex", alignItems: "center", justifyContent: "center", fontSize: "13px", fontWeight: isToday ? 700 : 400, color: isToday ? "#fff" : theme.text }}>
                    {day}
                  </div>
                </div>
                <div style={{ marginTop: "4px", display: "flex", flexDirection: "column", gap: "2px" }}>
                  {dayTasks.slice(0, 2).map(t => {
                    const pri = getPriorityConfig(t.priority, theme);
                    return (
                      <div key={t.id} style={{ fontSize: "10px", padding: "2px 5px", borderRadius: "3px", background: pri.bg, color: pri.color, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
                        {t.title}
                      </div>
                    );
                  })}
                  {dayTasks.length > 2 && <div style={{ fontSize: "10px", color: theme.textMuted }}>+{dayTasks.length - 2} mehr</div>}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}

// ─── AI VIEW ───────────────────────────────────────────────────────────────────
function AIView({ theme, tasks, showNotification }) {
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState(null);
  const [activeFeature, setActiveFeature] = useState(null);

  const features = [
    { id: "prioritize", label: "Aufgaben priorisieren", desc: "KI analysiert und priorisiert deine Aufgaben", icon: ICONS.sparkles, color: theme.accent },
    { id: "plan", label: "Tagesplanung erstellen", desc: "Optimaler Tagesplan basierend auf deinen Aufgaben", icon: ICONS.calendar, color: theme.green },
    { id: "focus", label: "Fokuszeiten vorschlagen", desc: "Beste Zeiten für deine Fokus-Sessions", icon: ICONS.focus, color: theme.amber },
    { id: "analyze", label: "Produktivität analysieren", desc: "Muster in deiner Arbeit erkennen", icon: ICONS.trend, color: theme.blue },
  ];

  const handleFeature = async (feature) => {
    setActiveFeature(feature.id);
    setLoading(true);
    setResult(null);

    const taskList = tasks.map(t => `- ${t.title} (${t.priority}, ${t.status}, fällig: ${t.due || "offen"})`).join("\n");

    const prompts = {
      prioritize: `Du bist ein Produktivitätscoach. Analysiere diese Aufgaben und gib eine klare Priorisierungsempfehlung auf Deutsch:\n\n${taskList}\n\nGib 3-5 konkrete Handlungsempfehlungen in kurzen Bullet-Points.`,
      plan: `Erstelle einen optimierten Tagesplan für heute (23. Mai 2026) basierend auf diesen Aufgaben:\n\n${taskList}\n\nStrukturiere den Tag mit Zeitblöcken (z.B. 09:00-11:00). Berücksichtige Pausen und Pomodoro-Technik. Antworte auf Deutsch.`,
      focus: `Analysiere diese Aufgaben und schlage optimale Fokuszeiten vor:\n\n${taskList}\n\nGib 3-4 konkrete Zeitblock-Empfehlungen mit Begründung. Antworte auf Deutsch in kurzen Bulletpoints.`,
      analyze: `Analysiere das Produktivitätsmuster basierend auf diesen Aufgaben:\n\n${taskList}\n\nIdentifiziere Stärken, Schwächen und gib 3 Verbesserungsvorschläge. Antworte auf Deutsch.`,
    };

    try {
      const text = await callAI(prompts[feature.id]);
      setResult(text);
    } catch {
      setResult("KI-Analyse nicht verfügbar. Bitte stelle sicher, dass die API-Verbindung funktioniert.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{ maxWidth: "900px", animation: "fadeIn .3s ease" }}>
      <div style={{ background: `linear-gradient(135deg, ${theme.accent}18, ${theme.purple}11)`, border: `1px solid ${theme.accent}33`, borderRadius: "16px", padding: "24px", marginBottom: "24px" }}>
        <div style={{ display: "flex", alignItems: "center", gap: "12px", marginBottom: "8px" }}>
          <div style={{ width: 40, height: 40, borderRadius: "10px", background: `linear-gradient(135deg, ${theme.accent}, ${theme.purple})`, display: "flex", alignItems: "center", justifyContent: "center" }}>
            <Icon d={ICONS.sparkles} size={20} color="#fff" />
          </div>
          <div>
            <div style={{ fontWeight: 700, fontSize: "16px" }}>FlowOS KI-Assistent</div>
            <div style={{ fontSize: "13px", color: theme.textMuted }}>Powered by Claude — Analysiert deine Produktivitätsmuster</div>
          </div>
        </div>
      </div>

      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "14px", marginBottom: "24px" }}>
        {features.map(f => (
          <button key={f.id} onClick={() => handleFeature(f)} style={{ background: theme.surface, border: `1px solid ${activeFeature === f.id ? f.color + "66" : theme.border}`, borderRadius: "14px", padding: "20px", cursor: "pointer", textAlign: "left", transition: "all .2s", color: theme.text }}>
            <div style={{ display: "flex", alignItems: "center", gap: "10px", marginBottom: "8px" }}>
              <div style={{ width: 36, height: 36, borderRadius: "8px", background: f.color + "22", display: "flex", alignItems: "center", justifyContent: "center" }}>
                <Icon d={f.icon} size={18} color={f.color} />
              </div>
              <div style={{ fontWeight: 600, fontSize: "14px" }}>{f.label}</div>
            </div>
            <div style={{ fontSize: "13px", color: theme.textMuted }}>{f.desc}</div>
          </button>
        ))}
      </div>

      {(loading || result) && (
        <div style={{ background: theme.surface, border: `1px solid ${theme.border}`, borderRadius: "16px", padding: "24px", animation: "fadeIn .3s ease" }}>
          <div style={{ fontWeight: 600, marginBottom: "14px", display: "flex", alignItems: "center", gap: "8px" }}>
            <Icon d={ICONS.sparkles} size={16} color={theme.accent} />
            KI-Analyse
          </div>
          {loading ? (
            <div style={{ display: "flex", alignItems: "center", gap: "12px", color: theme.textMuted }}>
              <div style={{ width: 20, height: 20, border: `2px solid ${theme.border}`, borderTopColor: theme.accent, borderRadius: "50%", animation: "spin 1s linear infinite" }} />
              <span style={{ fontSize: "14px" }}>KI analysiert deine Aufgaben...</span>
            </div>
          ) : (
            <div style={{ fontSize: "14px", lineHeight: "1.7", color: theme.text, whiteSpace: "pre-wrap" }}>{result}</div>
          )}
        </div>
      )}
    </div>
  );
}

// ─── SEARCH MODAL ──────────────────────────────────────────────────────────────
function SearchModal({ theme, query, setQuery, tasks, onClose, setActive }) {
  const filtered = query.length > 1 ? tasks.filter(t => t.title.toLowerCase().includes(query.toLowerCase()) || t.category.toLowerCase().includes(query.toLowerCase())) : [];

  return (
    <div style={{ position: "fixed", inset: 0, background: "rgba(0,0,0,0.7)", backdropFilter: "blur(8px)", zIndex: 100, display: "flex", alignItems: "flex-start", justifyContent: "center", paddingTop: "80px" }} onClick={onClose}>
      <div onClick={e => e.stopPropagation()} style={{ background: theme.surface, border: `1px solid ${theme.border}`, borderRadius: "16px", width: "560px", overflow: "hidden", boxShadow: `0 24px 80px rgba(0,0,0,0.5)`, animation: "fadeIn .2s ease" }}>
        <div style={{ display: "flex", alignItems: "center", gap: "12px", padding: "16px 20px", borderBottom: `1px solid ${theme.border}` }}>
          <Icon d={ICONS.search} size={18} color={theme.textMuted} />
          <input autoFocus value={query} onChange={e => setQuery(e.target.value)} placeholder="Aufgaben, Ziele, Kategorien suchen..." style={{ flex: 1, background: "transparent", border: "none", outline: "none", fontSize: "15px", color: theme.text }} />
          <span onClick={onClose} style={{ fontSize: "11px", color: theme.textMuted, background: theme.bg, padding: "3px 8px", borderRadius: "6px", cursor: "pointer" }}>ESC</span>
        </div>
        {filtered.length > 0 ? (
          <div style={{ maxHeight: "360px", overflow: "auto" }}>
            {filtered.map(t => {
              const pri = getPriorityConfig(t.priority, theme);
              return (
                <div key={t.id} onClick={() => { setActive("tasks"); onClose(); }} style={{ display: "flex", alignItems: "center", gap: "12px", padding: "12px 20px", cursor: "pointer", borderBottom: `1px solid ${theme.border}` }} className="nav-item">
                  <div style={{ width: 8, height: 8, borderRadius: "50%", background: pri.color }} />
                  <div style={{ flex: 1 }}>
                    <div style={{ fontSize: "14px" }}>{t.title}</div>
                    <div style={{ fontSize: "12px", color: theme.textMuted }}>{t.category}</div>
                  </div>
                  <span style={{ fontSize: "11px", color: pri.color }}>{pri.label}</span>
                </div>
              );
            })}
          </div>
        ) : query.length > 1 ? (
          <div style={{ padding: "32px", textAlign: "center", color: theme.textMuted, fontSize: "14px" }}>Keine Ergebnisse für "{query}"</div>
        ) : (
          <div style={{ padding: "20px" }}>
            <div style={{ fontSize: "11px", color: theme.textMuted, marginBottom: "10px" }}>SCHNELL-NAVIGATION</div>
            {[["Dashboard", "dashboard"], ["Aufgaben", "tasks"], ["Fokus", "focus"], ["Analytics", "analytics"]].map(([label, id]) => (
              <div key={id} onClick={() => { setActive(id); onClose(); }} className="nav-item" style={{ display: "flex", alignItems: "center", gap: "10px", padding: "10px 12px", borderRadius: "8px", cursor: "pointer" }}>
                <Icon d={ICONS[id] || ICONS.dashboard} size={16} color={theme.textMuted} />
                <span style={{ fontSize: "14px" }}>{label}</span>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

// ─── NOTIFICATION ──────────────────────────────────────────────────────────────
function Notification({ theme, message, type }) {
  const colors = { success: theme.green, info: theme.blue, error: theme.red };
  const color = colors[type] || colors.success;

  return (
    <div style={{ position: "fixed", bottom: "24px", right: "24px", background: theme.surface, border: `1px solid ${color}44`, borderRadius: "12px", padding: "14px 18px", display: "flex", alignItems: "center", gap: "10px", boxShadow: `0 8px 32px rgba(0,0,0,0.3)`, zIndex: 200, animation: "notif .3s ease", maxWidth: "320px" }}>
      <div style={{ width: 8, height: 8, borderRadius: "50%", background: color, flexShrink: 0 }} />
      <span style={{ fontSize: "14px" }}>{message}</span>
    </div>
  );
}
