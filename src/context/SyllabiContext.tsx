import React, { createContext, useContext, useEffect, useState } from 'react';
import {
  AppState,
  CalendarSession,
  ChatMessage,
  CoursePriority,
  DayShort,
  DeadlineItem,
  StudyPreferences,
  StudyTask,
  SyllabusDocument,
} from '../types';
import { DEFAULT_PREFERENCES, INITIAL_APP_STATE } from '../data/initialData';

const STORAGE_KEY = 'syllabi-academic-planner-v1';

interface SyllabiContextValue {
  state: AppState;
  toggleTask: (taskId: string) => void;
  addTask: (task: Omit<StudyTask, 'id' | 'completed'>) => void;
  deleteTask: (taskId: string) => void;
  rescheduleMissedSession: () => void;
  addCalendarSession: (session: Omit<CalendarSession, 'id'>) => void;
  toggleCalendarSession: (sessionId: string) => void;
  deleteCalendarSession: (sessionId: string) => void;
  updatePreferences: (prefs: StudyPreferences, coursePriorities?: Record<string, CoursePriority>) => void;
  resetPreferences: () => void;
  updateCoursePriority: (courseCode: string, priority: CoursePriority) => void;
  toggleCourseTopic: (courseId: string, topicId: string) => void;
  addCourse: (course: { code: string; name: string; instructor: string; credits: number; nextMilestone: string }) => void;
  addParsedSyllabus: (doc: SyllabusDocument) => void;
  toggleExtractedItem: (syllabusId: string, itemId: string) => void;
  approveSyllabusItems: (syllabusId: string) => void;
  markAllNotificationsRead: () => void;
  setSemester: (semester: string) => void;
  appendChatMessages: (messages: ChatMessage[]) => void;
  clearChat: () => void;
}

const SyllabiContext = createContext<SyllabiContextValue | null>(null);

function loadSavedState(): AppState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return INITIAL_APP_STATE;
    const parsed = JSON.parse(raw) as Partial<AppState>;
    const chatMessages = (parsed.chatMessages || INITIAL_APP_STATE.chatMessages).map((m) =>
      m.id === 'msg-welcome' ? { ...m, content: m.content.replace(/^Hi Amina\b/, 'Hi Ahmad') } : m
    );
    return {
      ...INITIAL_APP_STATE,
      ...parsed,
      chatMessages,
      preferences: {
        ...DEFAULT_PREFERENCES,
        ...(parsed.preferences || {}),
        notifications: {
          ...DEFAULT_PREFERENCES.notifications,
          ...(parsed.preferences?.notifications || {}),
        },
      },
    };
  } catch {
    return INITIAL_APP_STATE;
  }
}

export const SyllabiProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [state, setState] = useState<AppState>(loadSavedState);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // Ignore storage quota errors
    }
  }, [state]);

  const toggleTask = (taskId: string) => {
    setState((prev) => {
      const target = prev.tasks.find((t) => t.id === taskId);
      const nextCompleted = target ? !target.completed : false;
      const hoursDelta = target ? (nextCompleted ? target.durationMinutes / 60 : -target.durationMinutes / 60) : 0;
      return {
        ...prev,
        weeklyLoggedHours: Math.max(0, Number((prev.weeklyLoggedHours + hoursDelta).toFixed(1))),
        tasks: prev.tasks.map((t) => (t.id === taskId ? { ...t, completed: !t.completed } : t)),
      };
    });
  };

  const addTask = (task: Omit<StudyTask, 'id' | 'completed'>) => {
    setState((prev) => ({
      ...prev,
      tasks: [
        ...prev.tasks,
        {
          ...task,
          id: `task-${Date.now()}`,
          completed: false,
        },
      ],
    }));
  };

  const deleteTask = (taskId: string) => {
    setState((prev) => ({
      ...prev,
      tasks: prev.tasks.filter((t) => t.id !== taskId),
    }));
  };

  const rescheduleMissedSession = () => {
    setState((prev) => {
      if (prev.missedSuggestionDismissed) return prev;
      const newSession: CalendarSession = {
        id: `cal-resched-${Date.now()}`,
        day: 'Wed',
        courseCode: 'MATH-204',
        title: 'Eigenvalues (Rescheduled)',
        timeLabel: '3:30 PM',
        durationMinutes: 45,
      };
      return {
        ...prev,
        missedSuggestionDismissed: true,
        calendarSessions: [...prev.calendarSessions, newSession],
      };
    });
  };

  const addCalendarSession = (session: Omit<CalendarSession, 'id'>) => {
    setState((prev) => ({
      ...prev,
      calendarSessions: [...prev.calendarSessions, { ...session, id: `cal-${Date.now()}` }],
    }));
  };

  const toggleCalendarSession = (sessionId: string) => {
    setState((prev) => ({
      ...prev,
      calendarSessions: prev.calendarSessions.map((s) =>
        s.id === sessionId ? { ...s, completed: !s.completed } : s
      ),
    }));
  };

  const deleteCalendarSession = (sessionId: string) => {
    setState((prev) => ({
      ...prev,
      calendarSessions: prev.calendarSessions.filter((s) => s.id !== sessionId),
    }));
  };

  const updatePreferences = (
    prefs: StudyPreferences,
    coursePriorities?: Record<string, CoursePriority>
  ) => {
    setState((prev) => ({
      ...prev,
      preferences: prefs,
      courses: coursePriorities
        ? prev.courses.map((c) => ({
            ...c,
            priority: coursePriorities[c.code] ?? c.priority,
          }))
        : prev.courses,
    }));
  };

  const resetPreferences = () => {
    setState((prev) => ({
      ...prev,
      preferences: DEFAULT_PREFERENCES,
      courses: prev.courses.map((c) => {
        const defaultPriority: CoursePriority =
          c.code === 'CS-301' || c.code === 'PHYS-180'
            ? 'high'
            : c.code === 'MATH-204'
            ? 'medium'
            : 'low';
        return { ...c, priority: defaultPriority };
      }),
    }));
  };

  const updateCoursePriority = (courseCode: string, priority: CoursePriority) => {
    setState((prev) => ({
      ...prev,
      courses: prev.courses.map((c) => (c.code === courseCode ? { ...c, priority } : c)),
    }));
  };

  const toggleCourseTopic = (courseId: string, topicId: string) => {
    setState((prev) => ({
      ...prev,
      courses: prev.courses.map((c) => {
        if (c.id !== courseId) return c;
        const updatedTopics = c.topics.map((t) =>
          t.id === topicId ? { ...t, completed: !t.completed } : t
        );
        const done = updatedTopics.filter((t) => t.completed).length;
        const nextProgress =
          updatedTopics.length > 0 ? Math.round((done / updatedTopics.length) * 100) : c.progress;
        return { ...c, topics: updatedTopics, progress: nextProgress };
      }),
    }));
  };

  const addCourse = (course: {
    code: string;
    name: string;
    instructor: string;
    credits: number;
    nextMilestone: string;
  }) => {
    const colorPool = ['primary', 'secondary', 'tertiary', 'neutral'] as const;
    setState((prev) => {
      const nextColor = colorPool[prev.courses.length % colorPool.length];
      return {
        ...prev,
        courses: [
          ...prev.courses,
          {
            id: `course-${Date.now()}`,
            code: course.code.toUpperCase(),
            name: course.name,
            shortName: course.name,
            instructor: course.instructor || 'Faculty Instructor',
            credits: course.credits || 3,
            progress: 0,
            priority: 'medium',
            nextMilestone: course.nextMilestone || 'Syllabus imported',
            colorKey: nextColor,
            topics: [
              { id: `top-${Date.now()}-1`, title: 'Module 1 Foundations', completed: false },
              { id: `top-${Date.now()}-2`, title: 'Module 2 Core Concepts', completed: false },
              { id: `top-${Date.now()}-3`, title: 'Midterm Assessment', completed: false },
            ],
          },
        ],
      };
    });
  };

  const addParsedSyllabus = (doc: SyllabusDocument) => {
    setState((prev) => ({
      ...prev,
      syllabi: [doc, ...prev.syllabi],
      notifications: [
        {
          id: `notif-${Date.now()}`,
          title: `${doc.fileName} parsed`,
          description: `${doc.extractedItems.length} extracted dates ready for review.`,
          timeAgo: 'Just now',
          unread: true,
          targetView: 'syllabi',
        },
        ...prev.notifications,
      ],
    }));
  };

  const toggleExtractedItem = (syllabusId: string, itemId: string) => {
    setState((prev) => ({
      ...prev,
      syllabi: prev.syllabi.map((doc) =>
        doc.id === syllabusId
          ? {
              ...doc,
              extractedItems: doc.extractedItems.map((item) =>
                item.id === itemId ? { ...item, selected: !item.selected } : item
              ),
            }
          : doc
      ),
    }));
  };

  const approveSyllabusItems = (syllabusId: string) => {
    setState((prev) => {
      const targetDoc = prev.syllabi.find((d) => d.id === syllabusId);
      if (!targetDoc) return prev;

      const approved = targetDoc.extractedItems.filter((i) => i.selected);
      const newDeadlines: DeadlineItem[] = approved.map((item, idx) => ({
        id: `dl-ext-${Date.now()}-${idx}`,
        title: item.title,
        courseCode: targetDoc.courseCode,
        subtitle: item.subtitle || `${targetDoc.courseCode} · ${item.type}`,
        dateBadge: item.dueDateLabel,
        variant: item.type === 'Exam' ? 'error' : item.type === 'Lab' ? 'warning' : 'neutral',
        isExam: item.type === 'Exam',
      }));

      const validDays: DayShort[] = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
      const newSessions: CalendarSession[] = approved.map((item, idx) => ({
        id: `cal-ext-${Date.now()}-${idx}`,
        day: item.dayShort && validDays.includes(item.dayShort) ? item.dayShort : 'Thu',
        courseCode: targetDoc.courseCode,
        title: item.title,
        timeLabel: item.timeLabel || '3:00 PM',
        durationMinutes: item.estimatedMinutes || 45,
        isDue: item.type === 'Exam' || item.type === 'Lab',
      }));

      return {
        ...prev,
        syllabi: prev.syllabi.map((doc) =>
          doc.id === syllabusId ? { ...doc, status: 'synced' } : doc
        ),
        deadlines: [...prev.deadlines, ...newDeadlines],
        calendarSessions: [...prev.calendarSessions, ...newSessions],
        notifications: prev.notifications.map((n) =>
          n.title.includes(targetDoc.fileName) ? { ...n, unread: false } : n
        ),
      };
    });
  };

  const markAllNotificationsRead = () => {
    setState((prev) => ({
      ...prev,
      notifications: prev.notifications.map((n) => ({ ...n, unread: false })),
    }));
  };

  const setSemester = (semester: string) => {
    setState((prev) => ({ ...prev, semester }));
  };

  const appendChatMessages = (messages: ChatMessage[]) => {
    setState((prev) => ({
      ...prev,
      chatMessages: [...prev.chatMessages, ...messages],
    }));
  };

  const clearChat = () => {
    setState((prev) => ({
      ...prev,
      chatMessages: INITIAL_APP_STATE.chatMessages,
    }));
  };

  return (
    <SyllabiContext.Provider
      value={{
        state,
        toggleTask,
        addTask,
        deleteTask,
        rescheduleMissedSession,
        addCalendarSession,
        toggleCalendarSession,
        deleteCalendarSession,
        updatePreferences,
        resetPreferences,
        updateCoursePriority,
        toggleCourseTopic,
        addCourse,
        addParsedSyllabus,
        toggleExtractedItem,
        approveSyllabusItems,
        markAllNotificationsRead,
        setSemester,
        appendChatMessages,
        clearChat,
      }}
    >
      {children}
    </SyllabiContext.Provider>
  );
};

export function useSyllabi(): SyllabiContextValue {
  const ctx = useContext(SyllabiContext);
  if (!ctx) {
    throw new Error('useSyllabi must be used inside SyllabiProvider');
  }
  return ctx;
}
