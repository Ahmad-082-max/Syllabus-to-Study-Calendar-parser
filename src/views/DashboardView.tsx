import React, { useState } from 'react';
import { DayShort, NavSection } from '../types';
import { useSyllabi } from '../context/SyllabiContext';
import {
  formatMinutes,
  getCourseBadgeClasses,
  getCourseBarClass,
  getCourseColorKey,
  getCourseTextClass,
} from '../utils/courseColors';

interface DashboardViewProps {
  onNavigate: (view: NavSection) => void;
  onOpenUploadModal: (initialFile?: File) => void;
  onOpenReviewModal: (syllabusId: string) => void;
}

const PREVIEW_DAYS: Array<{ day: DayShort; dateNum: string; isToday?: boolean }> = [
  { day: 'Mon', dateNum: '30' },
  { day: 'Tue', dateNum: '1', isToday: true },
  { day: 'Wed', dateNum: '2' },
  { day: 'Thu', dateNum: '3' },
  { day: 'Fri', dateNum: '4' },
];

export const DashboardView: React.FC<DashboardViewProps> = ({
  onNavigate,
  onOpenUploadModal,
  onOpenReviewModal,
}) => {
  const { state, toggleTask, addTask, rescheduleMissedSession } = useSyllabi();
  const [showAddTask, setShowAddTask] = useState(false);
  const [newTaskTitle, setNewTaskTitle] = useState('');
  const [newTaskCourse, setNewTaskCourse] = useState(state.courses[0]?.code || 'CS-301');
  const [newTaskTime, setNewTaskTime] = useState('5:30 PM');
  const [newTaskDuration, setNewTaskDuration] = useState(45);
  const [dragOver, setDragOver] = useState(false);

  const totalTasks = state.tasks.length;
  const completedTasks = state.tasks.filter((t) => t.completed).length;
  const progressPct = totalTasks > 0 ? Math.round((completedTasks / totalTasks) * 100) : 0;
  const remainingMinutes = state.tasks
    .filter((t) => !t.completed)
    .reduce((sum, t) => sum + t.durationMinutes, 0);

  const nextExam =
    state.deadlines.find((d) => d.isExam) || state.deadlines[0];

  const pendingSyllabus = state.syllabi.find((s) => s.status === 'needs_review');

  const handleAddTaskSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = newTaskTitle.trim();
    if (!trimmed) return;
    addTask({
      title: trimmed,
      courseCode: newTaskCourse,
      timeLabel: newTaskTime.trim() || undefined,
      durationMinutes: Number(newTaskDuration) || 45,
    });
    setNewTaskTitle('');
    setShowAddTask(false);
  };

  const handleDropFile = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setDragOver(false);
    const file = e.dataTransfer.files?.[0];
    if (file) {
      onOpenUploadModal(file);
    }
  };

  return (
    <div className="max-w-7xl mx-auto flex flex-col gap-gutter-lg">
      {/* Top Summary Metrics Row */}
      <section
        aria-label="Today's summary"
        className="grid grid-cols-1 md:grid-cols-3 gap-gutter-lg items-stretch"
      >
        {/* Metric 1: Today's Progress */}
        <article className="h-full bg-surface-container-lowest border border-outline-variant rounded-md p-gutter-lg flex flex-col justify-between gap-gutter-md shadow-sm">
          <header className="flex items-center justify-between gap-gutter-sm">
            <span className="font-label text-label-md text-on-surface-variant">
              Today&apos;s progress
            </span>
            <span className="material-symbols-outlined text-primary" aria-hidden="true">
              check_circle
            </span>
          </header>
          <div className="flex flex-col gap-gutter-sm">
            <div className="flex items-center justify-between gap-gutter-sm">
              <span className="font-headline text-headline-lg text-on-surface tabular-nums">
                {completedTasks} of {totalTasks} tasks
              </span>
              <span className="font-mono text-mono-sm text-primary tabular-nums">
                {progressPct}%
              </span>
            </div>
            <div className="w-full h-2 bg-surface-container-low rounded-full overflow-hidden">
              <div
                className="h-full bg-primary rounded-full transition-all duration-200"
                style={{ width: `${progressPct}%` }}
              />
            </div>
            <p className="font-body text-body-sm text-on-surface-variant tabular-nums">
              {remainingMinutes > 0
                ? `${formatMinutes(remainingMinutes)} remaining in today's plan`
                : 'All tasks for today completed'}
            </p>
          </div>
        </article>

        {/* Metric 2: Weekly Study Hours */}
        <article className="h-full bg-surface-container-lowest border border-outline-variant rounded-md p-gutter-lg flex flex-col justify-between gap-gutter-md shadow-sm">
          <header className="flex items-center justify-between gap-gutter-sm">
            <span className="font-label text-label-md text-on-surface-variant">
              Weekly study hours
            </span>
            <span className="material-symbols-outlined text-secondary" aria-hidden="true">
              schedule
            </span>
          </header>
          <div className="flex flex-col gap-gutter-sm">
            <div className="flex items-center justify-between gap-gutter-sm">
              <span className="font-headline text-headline-lg text-on-surface tabular-nums">
                {state.weeklyLoggedHours}h{' '}
                <span className="text-body-md font-body text-on-surface-variant">
                  / {state.weeklyTargetHours}h
                </span>
              </span>
              <span
                role="status"
                className="inline-flex items-center gap-gutter-xs px-gutter-sm py-gutter-xs bg-success-container text-on-success-container rounded-full font-label tabular-nums shrink-0"
              >
                <span className="text-label-sm">On track</span>
              </span>
            </div>
            <p className="font-body text-body-sm text-on-surface-variant tabular-nums">
              {Math.max(0, Number((state.weeklyTargetHours - state.weeklyLoggedHours).toFixed(1)))}h
              scheduled across Wed–Fri
            </p>
          </div>
        </article>

        {/* Metric 3: Next Exam */}
        <article className="h-full bg-surface-container-lowest border border-outline-variant rounded-md p-gutter-lg flex flex-col justify-between gap-gutter-md shadow-sm">
          <header className="flex items-center justify-between gap-gutter-sm">
            <span className="font-label text-label-md text-on-surface-variant">
              Next examination
            </span>
            <span className="material-symbols-outlined text-error" aria-hidden="true">
              event
            </span>
          </header>
          <div className="flex flex-col gap-gutter-sm">
            <div className="flex items-center justify-between gap-gutter-sm">
              <span className="font-title text-title-lg text-on-surface truncate">
                {nextExam ? nextExam.title.replace(' Exam', '') : 'Algorithms Midterm'}
              </span>
              <span
                role="status"
                className="inline-flex items-center gap-gutter-xs px-gutter-sm py-gutter-xs bg-error-container text-on-error-container rounded-full font-label tabular-nums shrink-0"
              >
                <span className="text-label-sm">
                  {nextExam?.daysUntil ? `In ${nextExam.daysUntil} days` : nextExam?.dateBadge || 'In 5 days'}
                </span>
              </span>
            </div>
            <p className="font-body text-body-sm text-on-surface-variant tabular-nums">
              {nextExam?.examMeta || 'CS-301 · Sun, Dec 6 at 9:30 AM'}
            </p>
          </div>
        </article>
      </section>

      {/* Main Two-Column Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-gutter-lg items-start">
        {/* Left Column (7 cols): Today's Tasks + Weekly Calendar Preview */}
        <div className="lg:col-span-7 flex flex-col gap-gutter-lg">
          {/* Today's Study Tasks */}
          <section
            aria-labelledby="today-tasks-heading"
            className="bg-surface-container-lowest border border-outline-variant rounded-md p-gutter-lg flex flex-col gap-gutter-md shadow-sm"
          >
            <header className="flex items-center justify-between gap-gutter-sm">
              <div className="min-w-0">
                <h2 id="today-tasks-heading" className="font-title text-title-lg text-on-surface">
                  Today&apos;s study tasks
                </h2>
                <p className="font-body text-body-sm text-on-surface-variant">
                  AI-scheduled from your syllabi
                </p>
              </div>
              <button
                type="button"
                onClick={() => setShowAddTask((prev) => !prev)}
                className="inline-flex items-center justify-center px-gutter-sm py-gutter-xs text-primary rounded font-label hover:bg-primary-container focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary transition-colors duration-150 ease-out shrink-0 whitespace-nowrap"
              >
                <span className="text-label-lg">{showAddTask ? 'Cancel' : 'Add task'}</span>
              </button>
            </header>

            {showAddTask && (
              <form
                onSubmit={handleAddTaskSubmit}
                className="p-gutter-md bg-surface-container-low border border-outline-variant rounded flex flex-col gap-gutter-sm"
              >
                <div className="grid grid-cols-1 sm:grid-cols-12 gap-gutter-sm">
                  <input
                    type="text"
                    required
                    value={newTaskTitle}
                    onChange={(e) => setNewTaskTitle(e.target.value)}
                    placeholder="Task title (e.g., Review Dijkstra shortest paths)"
                    className="sm:col-span-6 rounded border border-outline-variant bg-surface-container-lowest px-gutter-sm py-gutter-xs font-body text-body-md text-on-surface focus:border-primary focus:outline-none focus:ring-1 focus:ring-primary"
                  />
                  <select
                    value={newTaskCourse}
                    onChange={(e) => setNewTaskCourse(e.target.value)}
                    aria-label="Course"
                    className="sm:col-span-2 rounded border border-outline-variant bg-surface-container-lowest px-gutter-sm py-gutter-xs font-label text-label-md text-on-surface focus:border-primary focus:outline-none focus:ring-1 focus:ring-primary"
                  >
                    {state.courses.map((c) => (
                      <option key={c.id} value={c.code}>
                        {c.code}
                      </option>
                    ))}
                  </select>
                  <input
                    type="text"
                    value={newTaskTime}
                    onChange={(e) => setNewTaskTime(e.target.value)}
                    placeholder="Time"
                    aria-label="Scheduled time"
                    className="sm:col-span-2 rounded border border-outline-variant bg-surface-container-lowest px-gutter-sm py-gutter-xs font-mono text-mono-sm text-on-surface focus:border-primary focus:outline-none focus:ring-1 focus:ring-primary"
                  />
                  <select
                    value={newTaskDuration}
                    onChange={(e) => setNewTaskDuration(Number(e.target.value))}
                    aria-label="Duration"
                    className="sm:col-span-2 rounded border border-outline-variant bg-surface-container-lowest px-gutter-sm py-gutter-xs font-mono text-mono-sm text-on-surface focus:border-primary focus:outline-none focus:ring-1 focus:ring-primary"
                  >
                    <option value={25}>25m</option>
                    <option value={30}>30m</option>
                    <option value={45}>45m</option>
                    <option value={60}>60m</option>
                    <option value={90}>90m</option>
                  </select>
                </div>
                <div className="flex justify-end gap-gutter-sm">
                  <button
                    type="submit"
                    className="px-gutter-md py-gutter-xs bg-primary text-on-primary rounded font-label text-label-md hover:opacity-95"
                  >
                    Save task
                  </button>
                </div>
              </form>
            )}

            {/* Task List */}
            <div className="flex flex-col divide-y divide-outline-variant">
              {state.tasks.map((task) => {
                const badgeClasses = getCourseBadgeClasses(getCourseColorKey(task.courseCode));
                return (
                  <div
                    key={task.id}
                    className="py-gutter-sm flex flex-col sm:flex-row sm:items-center justify-between gap-gutter-sm"
                  >
                    <label className="inline-flex items-center gap-gutter-sm cursor-pointer select-none min-w-0">
                      <input
                        type="checkbox"
                        checked={task.completed}
                        onChange={() => toggleTask(task.id)}
                        className="w-4 h-4 rounded-sm border-outline text-primary focus:ring-primary focus:ring-offset-0 shrink-0 accent-primary"
                      />
                      <span
                        className={`font-body text-body-md min-w-0 ${
                          task.completed
                            ? 'text-on-surface-variant line-through'
                            : 'text-on-surface'
                        }`}
                      >
                        {task.title}
                      </span>
                    </label>
                    <div className="flex items-center gap-gutter-sm shrink-0 pl-gutter-lg sm:pl-0">
                      <span className="font-mono text-mono-sm text-on-surface-variant tabular-nums">
                        {task.timeLabel && !task.completed
                          ? `${task.timeLabel} · ${task.durationMinutes}m`
                          : `${task.durationMinutes}m`}
                      </span>
                      <span
                        role="status"
                        className={`inline-flex items-center px-gutter-sm py-gutter-xs rounded-full font-label ${badgeClasses}`}
                      >
                        <span className="text-label-sm">{task.courseCode}</span>
                      </span>
                    </div>
                  </div>
                );
              })}
            </div>

            {/* Missed Task Intelligent Reschedule Suggestion */}
            {!state.missedSuggestionDismissed ? (
              <div className="p-gutter-md bg-warning-container rounded flex flex-wrap items-center justify-between gap-gutter-sm">
                <div className="flex items-center gap-gutter-sm min-w-0">
                  <span
                    className="material-symbols-outlined text-on-warning-container shrink-0"
                    aria-hidden="true"
                  >
                    auto_awesome
                  </span>
                  <p className="font-body text-body-sm text-on-warning-container">
                    1 missed session from Mon (MATH-204 Eigenvalues). Suggested slot: Wed 3:30 PM.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={rescheduleMissedSession}
                  className="inline-flex items-center justify-center px-gutter-sm py-gutter-xs bg-surface-container-lowest text-on-surface border border-outline-variant rounded font-label hover:bg-surface-container-low transition-colors duration-150 ease-out shrink-0 whitespace-nowrap"
                >
                  <span className="text-label-md">Reschedule</span>
                </button>
              </div>
            ) : (
              <div className="p-gutter-md bg-success-container rounded flex items-center gap-gutter-sm">
                <span
                  className="material-symbols-outlined text-on-success-container shrink-0"
                  aria-hidden="true"
                >
                  check_circle
                </span>
                <p className="font-body text-body-sm text-on-success-container">
                  MATH-204 Eigenvalues rescheduled to Wed at 3:30 PM on your calendar.
                </p>
              </div>
            )}
          </section>

          {/* Weekly Study Calendar Preview */}
          <section
            aria-labelledby="weekly-calendar-heading"
            className="bg-surface-container-lowest border border-outline-variant rounded-md p-gutter-lg flex flex-col gap-gutter-md shadow-sm"
          >
            <header className="flex items-center justify-between gap-gutter-sm">
              <div className="min-w-0">
                <h2
                  id="weekly-calendar-heading"
                  className="font-title text-title-lg text-on-surface"
                >
                  Weekly calendar
                </h2>
                <p className="font-body text-body-sm text-on-surface-variant tabular-nums">
                  Nov 30 – Dec 4 · {state.calendarSessions.length} sessions
                </p>
              </div>
              <button
                type="button"
                onClick={() => onNavigate('calendar')}
                className="inline-flex items-center gap-gutter-xs px-gutter-sm py-gutter-xs text-primary rounded font-label hover:bg-primary-container transition-colors duration-150 ease-out shrink-0 whitespace-nowrap"
              >
                <span className="text-label-lg">Open calendar</span>
                <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                  arrow_forward
                </span>
              </button>
            </header>

            {/* 5-Day Grid */}
            <div className="grid grid-cols-2 sm:grid-cols-5 gap-gutter-sm items-stretch">
              {PREVIEW_DAYS.map((col) => {
                const daySessions = state.calendarSessions.filter((s) => s.day === col.day);
                return (
                  <div
                    key={col.day}
                    className={`p-gutter-sm rounded flex flex-col gap-gutter-xs ${
                      col.isToday
                        ? 'bg-primary-container border border-primary'
                        : 'bg-surface-container-low'
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <span
                        className={`font-label text-label-md ${
                          col.isToday ? 'text-on-primary-container' : 'text-on-surface-variant'
                        }`}
                      >
                        {col.day}
                      </span>
                      <span
                        className={`font-mono text-mono-sm tabular-nums ${
                          col.isToday ? 'text-on-primary-container' : 'text-on-surface-variant'
                        }`}
                      >
                        {col.dateNum}
                      </span>
                    </div>

                    {daySessions.map((sess) => {
                      const textClass = getCourseTextClass(getCourseColorKey(sess.courseCode));
                      if (sess.isDue) {
                        return (
                          <div
                            key={sess.id}
                            className="p-gutter-xs bg-warning-container rounded-sm"
                          >
                            <span className="block font-label text-label-sm text-on-warning-container truncate">
                              {sess.title}
                            </span>
                            <span className="block font-body text-body-sm text-on-warning-container tabular-nums">
                              {sess.timeLabel}
                            </span>
                          </div>
                        );
                      }
                      return (
                        <div
                          key={sess.id}
                          className={`p-gutter-xs bg-surface-container-lowest rounded-sm ${
                            col.isToday ? '' : 'border border-outline-variant'
                          }`}
                        >
                          <span className={`block font-label text-label-sm ${textClass}`}>
                            {sess.courseCode}
                          </span>
                          <span className="block font-body text-body-sm text-on-surface-variant tabular-nums">
                            {sess.timeLabel}
                          </span>
                        </div>
                      );
                    })}
                  </div>
                );
              })}
            </div>
          </section>
        </div>

        {/* Right Column (5 cols): Upcoming Deadlines + Subject Progress + Quick Upload */}
        <div className="lg:col-span-5 flex flex-col gap-gutter-lg">
          {/* Upcoming Exams & Assignment Deadlines */}
          <section
            aria-labelledby="deadlines-heading"
            className="bg-surface-container-lowest border border-outline-variant rounded-md p-gutter-lg flex flex-col gap-gutter-md shadow-sm"
          >
            <header className="flex items-center justify-between gap-gutter-sm">
              <h2 id="deadlines-heading" className="font-title text-title-lg text-on-surface">
                Upcoming deadlines
              </h2>
              <span className="font-label text-label-md text-on-surface-variant tabular-nums">
                Next 14 days
              </span>
            </header>

            <div className="flex flex-col gap-gutter-sm">
              {state.deadlines.slice(0, 6).map((dl) => {
                const badgeStyle =
                  dl.variant === 'warning'
                    ? 'bg-warning-container text-on-warning-container'
                    : dl.variant === 'error'
                    ? 'bg-error-container text-on-error-container'
                    : 'bg-surface-container text-on-surface';
                return (
                  <div
                    key={dl.id}
                    className="p-gutter-sm bg-surface-container-low rounded flex items-center justify-between gap-gutter-sm"
                  >
                    <div className="min-w-0">
                      <span className="block font-title text-title-md text-on-surface truncate">
                        {dl.title}
                      </span>
                      <span className="block font-body text-body-sm text-on-surface-variant tabular-nums truncate">
                        {dl.subtitle}
                      </span>
                    </div>
                    <span
                      role="status"
                      className={`inline-flex items-center px-gutter-sm py-gutter-xs rounded-full font-label tabular-nums shrink-0 ${badgeStyle}`}
                    >
                      <span className="text-label-sm">{dl.dateBadge}</span>
                    </span>
                  </div>
                );
              })}
            </div>
          </section>

          {/* Subject Progress */}
          <section
            aria-labelledby="subject-progress-heading"
            className="bg-surface-container-lowest border border-outline-variant rounded-md p-gutter-lg flex flex-col gap-gutter-md shadow-sm"
          >
            <header className="flex items-center justify-between gap-gutter-sm">
              <h2
                id="subject-progress-heading"
                className="font-title text-title-lg text-on-surface"
              >
                Course progress
              </h2>
              <button
                type="button"
                onClick={() => onNavigate('courses')}
                className="font-label text-label-md text-primary hover:underline whitespace-nowrap"
              >
                Manage courses
              </button>
            </header>

            <div className="flex flex-col gap-gutter-md">
              {state.courses.map((course) => {
                const barClass = getCourseBarClass(course.colorKey);
                return (
                  <div key={course.id} className="flex flex-col gap-gutter-xs">
                    <div className="flex items-center justify-between gap-gutter-sm">
                      <span className="font-title text-title-md text-on-surface truncate">
                        {course.code} · {course.shortName}
                      </span>
                      <span className="font-mono text-mono-sm text-on-surface-variant tabular-nums shrink-0">
                        {course.progress}%
                      </span>
                    </div>
                    <div className="w-full h-2 bg-surface-container-low rounded-full overflow-hidden">
                      <div
                        className={`h-full ${barClass} rounded-full transition-all duration-200`}
                        style={{ width: `${course.progress}%` }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          </section>

          {/* Quick Syllabus Upload & Pending AI Review */}
          <section
            aria-labelledby="quick-upload-heading"
            className="bg-surface-container-lowest border border-outline-variant rounded-md p-gutter-lg flex flex-col gap-gutter-md shadow-sm"
          >
            <header>
              <h2 id="quick-upload-heading" className="font-title text-title-lg text-on-surface">
                Syllabus parser
              </h2>
              <p className="font-body text-body-sm text-on-surface-variant">
                Upload PDF, DOCX, or scanned images
              </p>
            </header>

            <div
              role="button"
              tabIndex={0}
              onClick={() => onOpenUploadModal()}
              onKeyDown={(e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                  e.preventDefault();
                  onOpenUploadModal();
                }
              }}
              onDragOver={(e) => {
                e.preventDefault();
                setDragOver(true);
              }}
              onDragLeave={() => setDragOver(false)}
              onDrop={handleDropFile}
              className={`p-gutter-md border border-dashed rounded flex flex-col items-center text-center gap-gutter-xs cursor-pointer transition-colors ${
                dragOver
                  ? 'border-primary bg-primary-container/50'
                  : 'border-outline bg-surface-container-low hover:border-primary'
              }`}
            >
              <span
                className="material-symbols-outlined text-primary text-headline-md"
                aria-hidden="true"
              >
                cloud_upload
              </span>
              <span className="font-title text-title-md text-on-surface">
                Drop a syllabus file here
              </span>
              <span className="font-body text-body-sm text-on-surface-variant">
                or browse from your device
              </span>
            </div>

            {pendingSyllabus ? (
              <footer className="pt-gutter-sm border-t border-outline-variant flex items-center justify-between gap-gutter-sm">
                <div className="min-w-0">
                  <span className="block font-label text-label-md text-on-surface truncate">
                    {pendingSyllabus.fileName}
                  </span>
                  <span className="block font-body text-body-sm text-on-surface-variant">
                    {pendingSyllabus.extractedItems.length} extracted dates need review
                  </span>
                </div>
                <button
                  type="button"
                  onClick={() => onOpenReviewModal(pendingSyllabus.id)}
                  className="inline-flex items-center justify-center px-gutter-md py-gutter-sm bg-primary text-on-primary rounded font-label hover:opacity-95 transition-colors duration-150 ease-out shrink-0 whitespace-nowrap"
                >
                  <span className="text-label-lg">Review items</span>
                </button>
              </footer>
            ) : (
              <footer className="pt-gutter-sm border-t border-outline-variant flex items-center justify-between gap-gutter-sm">
                <div className="min-w-0">
                  <span className="block font-label text-label-md text-on-surface">
                    All syllabi synced
                  </span>
                  <span className="block font-body text-body-sm text-on-surface-variant">
                    {state.syllabi.length} course documents processed
                  </span>
                </div>
                <button
                  type="button"
                  onClick={() => onNavigate('syllabi')}
                  className="inline-flex items-center justify-center px-gutter-md py-gutter-sm bg-surface-container-lowest text-on-surface border border-outline-variant rounded font-label hover:bg-surface-container-low transition-colors duration-150 ease-out shrink-0 whitespace-nowrap"
                >
                  <span className="text-label-lg">View all</span>
                </button>
              </footer>
            )}
          </section>
        </div>
      </div>
    </div>
  );
};
