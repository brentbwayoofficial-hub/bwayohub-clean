export type Category =
  | "mathematics"
  | "robotics"
  | "web"
  | "cybersecurity"
  | "project"
  | "resources";

/** 1 = highest priority (protected), 4 = optional / postponable */
export type Priority = 1 | 2 | 3 | 4;

export interface SessionTemplate {
  id: string;
  /** ISO weekday: 1 = Monday ... 7 = Sunday */
  day: number;
  /** "HH:MM" 24h */
  start: string;
  end: string;
  title: string;
  category: Category;
  priority: Priority;
  optional: boolean;
}

export type SessionStatus =
  | "upcoming"
  | "in_progress"
  | "completed"
  | "missed"
  | "rescheduled"
  | "postponed";

export interface SessionLog {
  status?: "in_progress" | "completed" | "rescheduled" | "postponed";
  startedAt?: string;
  finishedAt?: string;
  notes?: string;
  /** where the session was moved to (date + time) */
  movedTo?: { date: string; start: string; end: string };
  planId?: string;
}

/** A one-off session placed on a specific date (manual reschedule or recovery plan). */
export interface ExtraSession {
  id: string;
  date: string;
  start: string;
  end: string;
  title: string;
  category: Category;
  priority: Priority;
  optional: boolean;
  originKey?: string;
  originLabel?: string;
  planId?: string;
}

export interface RecoveryWindow {
  id: string;
  label: string;
  /** ISO weekday 1-7 */
  day: number;
  start: string;
  end: string;
  available: boolean;
}

export interface ConflictReport {
  id: string;
  date: string;
  description: string;
  startTime?: string;
  durationHours?: number;
  affectedKeys: string[];
  createdAt: string;
  planId?: string;
}

export interface PlanMove {
  originKey: string;
  title: string;
  category: Category;
  priority: Priority;
  fromDate: string;
  fromStart: string;
  fromEnd: string;
  toDate: string;
  toStart: string;
  toEnd: string;
  reason: string;
}

export interface PlanPostponement {
  originKey: string;
  title: string;
  category: Category;
  priority: Priority;
  fromDate: string;
  fromStart: string;
  reason: string;
}

export interface RecoveryPlan {
  id: string;
  conflictId: string;
  createdAt: string;
  status: "proposed" | "applied" | "undone" | "rejected";
  moves: PlanMove[];
  postponed: PlanPostponement[];
  explanations: string[];
  recommendations: string[];
  appliedExtraIds?: string[];
  previousLogs?: Record<string, SessionLog | undefined>;
}

export interface Assessment {
  id: string;
  date: string;
  week: number;
  score: number;
  topic: string;
  notes?: string;
}

export interface PracticeQuestion {
  id: string;
  date: string;
  topic: string;
  question: string;
  answer: string;
  correct: boolean | null;
  notes?: string;
}

export interface MistakeEntry {
  id: string;
  date: string;
  topic: string;
  mistake: string;
  correctMethod: string;
  notes: string;
}

export type TopicStatus = "not_started" | "learning" | "difficult" | "confident";

export interface ProjectSubmission {
  liveUrl: string;
  repoUrl: string;
  notes: string;
  screenshots: string[];
  completed: boolean;
  completedAt?: string;
}

export interface ChallengeState {
  tasks: Record<string, boolean>;
  notes: string;
  difficulties: string;
  evidence: string[];
  completed: boolean;
  completedAt?: string;
}

export interface Resource {
  id: string;
  title: string;
  url: string;
  category: string;
  description: string;
  needsConfirmation: boolean;
  bookmarked: boolean;
  builtIn: boolean;
}

export interface WeeklyReport {
  id: string;
  week: number;
  generatedAt: string;
  goals: string;
  difficulties: string;
  content: string;
}

export type ThemeId = "nebula" | "cyber" | "aurora" | "daylight";

export interface Settings {
  programmeStart: string;
  holidayEnd: string;
  theme: ThemeId;
  sidebarCollapsed: boolean;
}

export interface AppState {
  version: number;
  settings: Settings;
  templates: SessionTemplate[];
  logs: Record<string, SessionLog>;
  extraSessions: ExtraSession[];
  recoveryWindows: RecoveryWindow[];
  conflicts: ConflictReport[];
  plans: RecoveryPlan[];
  math: {
    baseline: number;
    assessments: Assessment[];
    practice: PracticeQuestion[];
    mistakes: MistakeEntry[];
    topicStatus: Record<string, TopicStatus>;
  };
  /** checklist completion keyed by `${trackId}:${week}:${index}` */
  lessons: Record<string, boolean>;
  /** notes keyed by `${trackId}:${week}` */
  trackNotes: Record<string, string>;
  webProjects: Record<string, ProjectSubmission>;
  challenges: Record<string, ChallengeState>;
  cyber: {
    checklist: Record<string, boolean>;
    phishing: Record<string, { answer: "phishing" | "legitimate"; correct: boolean }>;
    weeklyNotes: Record<string, string>;
  };
  resources: Resource[];
  reports: WeeklyReport[];
}
