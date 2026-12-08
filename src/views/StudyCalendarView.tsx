import React, { useState } from 'react';
import { DayShort } from '../types';
import { useSyllabi } from '../context/SyllabiContext';
import {
  formatMinutes,
  getCourseBadgeClasses,
  getCourseColorKey,
  getCourseTextClass,
} from '../utils/courseColors';

const FULL_WEEK: Array<{ day: DayShort; dateLabel: string; isToday?: boolean }> = [
  { day: 'Mon', dateLabel: 'Nov 30' },
  { day: 'Tue', dateLabel: 'Dec 1', isToday: true },
  { day: 'Wed', dateLabel: 'Dec 2' },
  { day: 'Thu', dateLabel: 'Dec 3' },
  { day: 'Fri', dateLabel: 'Dec 4' },
  { day: 'Sat', dateLabel: 'Dec 5' },
  { day: 'Sun', dateLabel: 'Dec 6' },
];

export const StudyCalendarView: React.FC = () => {
  const { state, addCalendarSession, toggleCalendarSession, deleteCalendarSession } =
    useSyllabi();
  const [courseFilter, setCourseFilter] = useState<string>('ALL');
  const [showAddForm, setShowAddForm] = useState(false);
  const [day, setDay] = useState<DayShort>('Wed');
  const [courseCode, setCourseCode] = useState(state.courses[0]?.code || 'CS-301');
  const [title, setTitle] = useState('');
  const [timeLabel, setTimeLabel] = useState('4:00 PM');
  const [durationMinutes, setDurationMinutes] = useState(60);

  const filteredSessions =
    courseFilter === 'ALL'
      ? state.calendarSessions
      : state.calendarSessions.filter((s) => s.courseCode === courseFilter);

  const totalWeeklyMinutes = filteredSessions.reduce((acc, s) => acc + s.durationMinutes, 0);

  const handleAddSession = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;
    addCalendarSession({
      day,
      courseCode,
      title: title.trim(),
      timeLabel: timeLabel.trim() || '3:00 PM',
      durationMinutes,
    });
    setTitle('');
    setShowAddForm(false);
  };

  return (
    <div className="max-w-7xl mx-auto flex flex-col gap-gutter-lg">
      {/* Toolbar */}
      <section className="bg-surface-container-lowest border border-outline-variant rounded-md p-gutter-lg flex flex-wrap items-center justify-between gap-gutter-md shadow-sm">
        <div className="flex flex-wrap items-center gap-gutter-sm">
          <button
            type="button"
            onClick={() => setCourseFilter('ALL')}
            className={`px-gutter-md py-gutter-xs rounded font-label text-label-md transition-colors ${
              courseFilter === 'ALL'
                ? 'bg-primary text-on-primary'
                : 'bg-surface-container-low text-on-surface-variant hover:text-on-surface'
            }`}
          >
            All courses ({state.calendarSessions.length})
          </button>
          {state.courses.map((c) => (
            <button
              key={c.id}
              type="button"
              onClick={() => setCourseFilter(c.code)}
              className={`px-gutter-md py-gutter-xs rounded font-label text-label-md transition-colors ${
                courseFilter === c.code
                  ? 'bg-primary text-on-primary'
                  : 'bg-surface-container-low text-on-surface-variant hover:text-on-surface'
              }`}
            >
              {c.code}
            </button>
          ))}
        </div>

        <div className="flex items-center gap-gutter-md">
          <span className="font-mono text-mono-sm text-on-surface-variant tabular-nums">
            {formatMinutes(totalWeeklyMinutes)} scheduled
          </span>
          <button
            type="button"
            onClick={() => setShowAddForm((prev) => !prev)}
            className="inline-flex items-center gap-gutter-xs px-gutter-md py-gutter-sm bg-primary text-on-primary rounded font-label text-label-md hover:opacity-95 whitespace-nowrap"
          >
            <span className="material-symbols-outlined text-title-md" aria-hidden="true">
              add
            </span>
            <span>{showAddForm ? 'Close' : 'Schedule session'}</span>
          </button>
        </div>
      </section>

      {showAddForm && (
        <form
          onSubmit={handleAddSession}
          className="bg-surface-container-lowest border border-outline-variant rounded-md p-gutter-lg flex flex-col gap-gutter-md shadow-sm"
        >
          <h2 className="font-title text-title-lg text-on-surface">New study block</h2>
          <div className="grid grid-cols-1 sm:grid-cols-12 gap-gutter-sm">
            <input
              type="text"
              required
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="Session topic (e.g., Practice Red-Black Tree Rotations)"
              className="sm:col-span-5 rounded border border-outline-variant bg-surface-container-lowest px-gutter-sm py-gutter-sm font-body text-body-md text-on-surface focus:border-primary focus:outline-none focus:ring-1 focus:ring-primary"
            />
            <select
              value={day}
              onChange={(e) => setDay(e.target.value as DayShort)}
              aria-label="Day"
              className="sm:col-span-2 rounded border border-outline-variant bg-surface-container-lowest px-gutter-sm py-gutter-sm font-label text-label-md text-on-surface"
            >
              {FULL_WEEK.map((d) => (
                <option key={d.day} value={d.day}>
                  {d.day} ({d.dateLabel})
                </option>
              ))}
            </select>
            <select
              value={courseCode}
              onChange={(e) => setCourseCode(e.target.value)}
              aria-label="Course"
              className="sm:col-span-2 rounded border border-outline-variant bg-surface-container-lowest px-gutter-sm py-gutter-sm font-label text-label-md text-on-surface"
            >
              {state.courses.map((c) => (
                <option key={c.id} value={c.code}>
                  {c.code}
                </option>
              ))}
            </select>
            <input
              type="text"
              value={timeLabel}
              onChange={(e) => setTimeLabel(e.target.value)}
              aria-label="Time"
              className="sm:col-span-2 rounded border border-outline-variant bg-surface-container-lowest px-gutter-sm py-gutter-sm font-mono text-mono-sm text-on-surface"
            />
            <select
              value={durationMinutes}
              onChange={(e) => setDurationMinutes(Number(e.target.value))}
              aria-label="Duration"
              className="sm:col-span-1 rounded border border-outline-variant bg-surface-container-lowest px-gutter-xs py-gutter-sm font-mono text-mono-sm text-on-surface"
            >
              <option value={30}>30m</option>
              <option value={45}>45m</option>
              <option value={60}>60m</option>
              <option value={90}>90m</option>
            </select>
          </div>
          <div className="flex justify-end gap-gutter-sm">
            <button
              type="submit"
              className="px-gutter-md py-gutter-sm bg-primary text-on-primary rounded font-label text-label-md hover:opacity-95"
            >
              Add to calendar
            </button>
          </div>
        </form>
      )}

      {/* 7-Day Schedule Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-7 gap-gutter-sm items-stretch">
        {FULL_WEEK.map((col) => {
          const isPreferredDay = state.preferences.preferredDays.includes(col.day);
          const daySessions = filteredSessions.filter((s) => s.day === col.day);
          return (
            <section
              key={col.day}
              className={`rounded-md p-gutter-md border flex flex-col gap-gutter-sm ${
                col.isToday
                  ? 'bg-primary-container/60 border-primary'
                  : 'bg-surface-container-lowest border-outline-variant'
              }`}
            >
              <header className="flex items-center justify-between pb-gutter-xs border-b border-outline-variant">
                <div>
                  <span
                    className={`block font-title text-title-md ${
                      col.isToday ? 'text-on-primary-container' : 'text-on-surface'
                    }`}
                  >
                    {col.day}
                  </span>
                  <span className="block font-mono text-mono-sm text-on-surface-variant tabular-nums">
                    {col.dateLabel}
                  </span>
                </div>
                {!isPreferredDay && (
                  <span className="font-label text-label-sm text-on-surface-variant">Rest day</span>
                )}
              </header>

              <div className="flex flex-col gap-gutter-xs flex-1">
                {daySessions.length === 0 ? (
                  <p className="font-body text-body-sm text-on-surface-variant py-gutter-sm">
                    No blocks scheduled
                  </p>
                ) : (
                  daySessions.map((sess) => {
                    const colorKey = getCourseColorKey(sess.courseCode);
                    const textClass = getCourseTextClass(colorKey);
                    const badgeClasses = getCourseBadgeClasses(colorKey);
                    return (
                      <div
                        key={sess.id}
                        className={`p-gutter-sm rounded border flex flex-col gap-gutter-xs ${
                          sess.isDue
                            ? 'bg-warning-container border-warning/30'
                            : sess.completed
                            ? 'bg-surface-container-low border-outline-variant opacity-75'
                            : 'bg-surface-container-low border-outline-variant'
                        }`}
                      >
                        <div className="flex items-center justify-between gap-gutter-xs">
                          <span
                            className={`px-gutter-xs py-0.5 rounded-full font-label text-label-sm ${badgeClasses}`}
                          >
                            {sess.courseCode}
                          </span>
                          <button
                            type="button"
                            onClick={() => deleteCalendarSession(sess.id)}
                            aria-label={`Remove ${sess.title}`}
                            className="text-on-surface-variant hover:text-error"
                          >
                            <span className="material-symbols-outlined text-body-md" aria-hidden="true">
                              close
                            </span>
                          </button>
                        </div>
                        <button
                          type="button"
                          onClick={() => toggleCalendarSession(sess.id)}
                          className="text-left"
                        >
                          <span
                            className={`block font-title text-title-md ${
                              sess.completed
                                ? 'line-through text-on-surface-variant'
                                : sess.isDue
                                ? 'text-on-warning-container'
                                : 'text-on-surface'
                            }`}
                          >
                            {sess.title}
                          </span>
                        </button>
                        <div className="flex items-center justify-between">
                          <span className={`font-mono text-mono-sm tabular-nums ${textClass}`}>
                            {sess.timeLabel}
                          </span>
                          <span className="font-mono text-mono-sm text-on-surface-variant tabular-nums">
                            {sess.durationMinutes}m
                          </span>
                        </div>
                      </div>
                    );
                  })
                )}
              </div>
            </section>
          );
        })}
      </div>
    </div>
  );
};
