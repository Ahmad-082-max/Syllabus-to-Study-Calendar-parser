export type NavSection =
  | 'dashboard'
  | 'calendar'
  | 'syllabi'
  | 'courses'
  | 'progress'
  | 'assistant'
  | 'preferences';

export type DayShort = 'Mon' | 'Tue' | 'Wed' | 'Thu' | 'Fri' | 'Sat' | 'Sun';

export type CoursePriority = 'high' | 'medium' | 'low';

export type CourseColorKey = 'primary' | 'secondary' | 'tertiary' | 'neutral';

export type StudyCadence = 'flexible' | 'pomodoro' | 'deep';

export interface CourseTopic {
  id: string;
  title: string;
  completed: boolean;
}

export interface Course {
  id: string;
  code: string;
  name: string;
  shortName: string;
  instructor: string;
  credits: number;
  progress: number;
  priority: CoursePriority;
  nextMilestone: string;
  colorKey: CourseColorKey;
  topics: CourseTopic[];
}

export interface StudyTask {
  id: string;
  title: string;
  courseCode: string;
  timeLabel?: string;
  durationMinutes: number;
  completed: boolean;
}

export interface CalendarSession {
  id: string;
  day: DayShort;
  courseCode: string;
  title: string;
  timeLabel: string;
  durationMinutes: number;
  isDue?: boolean;
  completed?: boolean;
}

export interface DeadlineItem {
  id: string;
  title: string;
  courseCode: string;
  subtitle: string;
  dateBadge: string;
  variant: 'warning' | 'error' | 'neutral';
  isExam?: boolean;
  examMeta?: string;
  daysUntil?: number;
}

export interface ExtractedSyllabusItem {
  id: string;
  title: string;
  type: 'Exam' | 'Assignment' | 'Quiz' | 'Lab' | 'Reading';
  dueDateLabel: string;
  dayShort?: DayShort;
  timeLabel?: string;
  subtitle: string;
  estimatedMinutes: number;
  selected: boolean;
}

export interface SyllabusDocument {
  id: string;
  fileName: string;
  courseCode: string;
  courseTitle: string;
  uploadedAt: string;
  status: 'needs_review' | 'synced';
  extractedItems: ExtractedSyllabusItem[];
}

export interface StudyPreferences {
  preferredDays: DayShort[];
  startTime: string;
  endTime: string;
  timezone: string;
  maxDailyHours: number;
  cadence: StudyCadence;
  startExamPrepEarly: boolean;
  suggestRescheduling: boolean;
  notifications: {
    inApp: boolean;
    email: boolean;
    browser: boolean;
  };
  leadTime: '24h' | '48h' | '1h';
}

export interface NotificationItem {
  id: string;
  title: string;
  description: string;
  timeAgo: string;
  unread: boolean;
  targetView?: NavSection;
}

export interface ChatMessage {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  timestamp: string;
}

export interface AppState {
  semester: string;
  weeklyLoggedHours: number;
  weeklyTargetHours: number;
  missedSuggestionDismissed: boolean;
  courses: Course[];
  tasks: StudyTask[];
  calendarSessions: CalendarSession[];
  deadlines: DeadlineItem[];
  syllabi: SyllabusDocument[];
  preferences: StudyPreferences;
  notifications: NotificationItem[];
  chatMessages: ChatMessage[];
}
