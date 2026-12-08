import React, { useEffect, useState } from 'react';
import { CoursePriority, DayShort, StudyCadence, StudyPreferences } from '../types';
import { useSyllabi } from '../context/SyllabiContext';
import { DEFAULT_PREFERENCES } from '../data/initialData';

const ALL_DAYS: DayShort[] = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];

const CADENCE_OPTIONS: Array<{
  id: StudyCadence;
  title: string;
  desc: string;
  breakLabel: string;
}> = [
  {
    id: 'flexible',
    title: 'Flexible blocks',
    desc: '45–60 min · 10 min break',
    breakLabel: '10 min / session',
  },
  {
    id: 'pomodoro',
    title: 'Pomodoro',
    desc: '25 min · 5 min break',
    breakLabel: '5 min / session',
  },
  {
    id: 'deep',
    title: 'Deep focus',
    desc: '90 min · 15 min break',
    breakLabel: '15 min / session',
  },
];

export const StudyPreferencesView: React.FC = () => {
  const { state, updatePreferences, resetPreferences } = useSyllabi();

  const [draft, setDraft] = useState<StudyPreferences>(state.preferences);
  const [coursePriorities, setCoursePriorities] = useState<Record<string, CoursePriority>>(() => {
    const map: Record<string, CoursePriority> = {};
    state.courses.forEach((c) => {
      map[c.code] = c.priority;
    });
    return map;
  });
  const [savedBanner, setSavedBanner] = useState(false);

  useEffect(() => {
    setDraft(state.preferences);
    const map: Record<string, CoursePriority> = {};
    state.courses.forEach((c) => {
      map[c.code] = c.priority;
    });
    setCoursePriorities(map);
  }, [state.preferences, state.courses]);

  const toggleDay = (day: DayShort) => {
    setSavedBanner(false);
    setDraft((prev) => {
      const exists = prev.preferredDays.includes(day);
      const nextDays = exists
        ? prev.preferredDays.filter((d) => d !== day)
        : ALL_DAYS.filter((d) => d === day || prev.preferredDays.includes(d));
      return { ...prev, preferredDays: nextDays };
    });
  };

  const activeDaysCount = draft.preferredDays.length;
  const totalWeeklyCap = (activeDaysCount * draft.maxDailyHours).toFixed(1);
  const selectedCadence =
    CADENCE_OPTIONS.find((c) => c.id === draft.cadence) || CADENCE_OPTIONS[0];

  const handleSave = () => {
    updatePreferences(draft, coursePriorities);
    setSavedBanner(true);
  };

  const handleReset = () => {
    resetPreferences();
    setDraft(DEFAULT_PREFERENCES);
    setSavedBanner(false);
  };

  return (
    <div className="max-w-7xl mx-auto grid grid-cols-1 lg:grid-cols-12 gap-gutter-lg items-start">
      {/* Left Column (8 cols): Availability, Session Structure, Course Priorities */}
      <div className="lg:col-span-8 flex flex-col gap-gutter-lg">
        {/* Section 1: Weekly Availability & Study Hours */}
        <section
          aria-labelledby="availability-heading"
          className="bg-surface-container-lowest border border-outline-variant rounded-md p-gutter-lg flex flex-col gap-gutter-lg shadow-sm"
        >
          <header className="flex items-start justify-between gap-gutter-sm">
            <div>
              <h2 id="availability-heading" className="font-title text-title-lg text-on-surface">
                Available study days &amp; hours
              </h2>
              <p className="font-body text-body-sm text-on-surface-variant">
                The AI scheduler only places study sessions inside your active windows.
              </p>
            </div>
            <span className="material-symbols-outlined text-primary shrink-0" aria-hidden="true">
              calendar_today
            </span>
          </header>

          {/* Preferred Study Days */}
          <div className="flex flex-col gap-gutter-sm">
            <span className="font-title text-title-md text-on-surface">Preferred study days</span>
            <div
              className="flex flex-wrap items-center gap-gutter-sm"
              role="group"
              aria-label="Preferred study days"
            >
              {ALL_DAYS.map((day) => {
                const isPressed = draft.preferredDays.includes(day);
                return (
                  <button
                    key={day}
                    type="button"
                    aria-pressed={isPressed}
                    onClick={() => toggleDay(day)}
                    className={`px-gutter-md py-gutter-sm rounded border font-label text-label-md transition-colors duration-150 ${
                      isPressed
                        ? 'border-primary bg-primary-container text-on-primary-container'
                        : 'border-outline-variant bg-surface-container-low text-on-surface-variant hover:border-outline'
                    }`}
                  >
                    {day}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Study Hours & Timezone */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-gutter-md">
            <label className="flex flex-col gap-gutter-xs">
              <span className="font-label text-label-md text-on-surface-variant">
                Preferred start time
              </span>
              <select
                value={draft.startTime}
                onChange={(e) => {
                  setSavedBanner(false);
                  setDraft((prev) => ({ ...prev, startTime: e.target.value }));
                }}
                className="w-full rounded border border-outline-variant bg-surface-container-lowest px-gutter-sm py-gutter-sm text-on-surface font-body text-body-md focus:border-primary focus:ring-1 focus:ring-primary focus:outline-none tabular-nums"
              >
                <option value="08:00">08:00 AM</option>
                <option value="09:00">09:00 AM</option>
                <option value="10:00">10:00 AM</option>
                <option value="14:00">02:00 PM</option>
              </select>
            </label>

            <label className="flex flex-col gap-gutter-xs">
              <span className="font-label text-label-md text-on-surface-variant">
                Preferred end time
              </span>
              <select
                value={draft.endTime}
                onChange={(e) => {
                  setSavedBanner(false);
                  setDraft((prev) => ({ ...prev, endTime: e.target.value }));
                }}
                className="w-full rounded border border-outline-variant bg-surface-container-lowest px-gutter-sm py-gutter-sm text-on-surface font-body text-body-md focus:border-primary focus:ring-1 focus:ring-primary focus:outline-none tabular-nums"
              >
                <option value="19:00">07:00 PM</option>
                <option value="21:00">09:00 PM</option>
                <option value="22:00">10:00 PM</option>
              </select>
            </label>

            <label className="flex flex-col gap-gutter-xs">
              <span className="font-label text-label-md text-on-surface-variant">Time zone</span>
              <select
                value={draft.timezone}
                onChange={(e) => {
                  setSavedBanner(false);
                  setDraft((prev) => ({ ...prev, timezone: e.target.value }));
                }}
                className="w-full rounded border border-outline-variant bg-surface-container-lowest px-gutter-sm py-gutter-sm text-on-surface font-body text-body-md focus:border-primary focus:ring-1 focus:ring-primary focus:outline-none"
              >
                <option value="America/Los_Angeles">Pacific Time (PT)</option>
                <option value="America/New_York">Eastern Time (ET)</option>
                <option value="Asia/Karachi">Pakistan Time (PKT)</option>
                <option value="UTC">UTC</option>
              </select>
            </label>
          </div>
        </section>

        {/* Section 2: Daily Workload & Break Duration */}
        <section
          aria-labelledby="workload-heading"
          className="bg-surface-container-lowest border border-outline-variant rounded-md p-gutter-lg flex flex-col gap-gutter-lg shadow-sm"
        >
          <header className="flex items-start justify-between gap-gutter-sm">
            <div>
              <h2 id="workload-heading" className="font-title text-title-lg text-on-surface">
                Daily workload &amp; breaks
              </h2>
              <p className="font-body text-body-sm text-on-surface-variant">
                Prevent burnout by capping daily study hours and setting session pacing.
              </p>
            </div>
            <span className="material-symbols-outlined text-secondary shrink-0" aria-hidden="true">
              timer
            </span>
          </header>

          {/* Max Daily Workload Slider */}
          <div className="flex flex-col gap-gutter-sm">
            <div className="flex items-center justify-between gap-gutter-sm">
              <label
                htmlFor="daily-workload-range"
                className="font-title text-title-md text-on-surface"
              >
                Max daily workload
              </label>
              <span className="font-mono text-mono-sm text-primary tabular-nums">
                {draft.maxDailyHours.toFixed(1)} hrs / day
              </span>
            </div>
            <input
              id="daily-workload-range"
              type="range"
              min="1"
              max="8"
              step="0.5"
              value={draft.maxDailyHours}
              onChange={(e) => {
                setSavedBanner(false);
                setDraft((prev) => ({ ...prev, maxDailyHours: parseFloat(e.target.value) }));
              }}
              className="w-full accent-primary cursor-pointer"
            />
            <div className="flex items-center justify-between text-on-surface-variant">
              <span className="font-body text-body-sm tabular-nums">1 hr (Light)</span>
              <span className="font-body text-body-sm tabular-nums">4 hrs (Balanced)</span>
              <span className="font-body text-body-sm tabular-nums">8 hrs (Intensive)</span>
            </div>
          </div>

          {/* Session & Break Cadence */}
          <fieldset className="flex flex-col gap-gutter-sm">
            <legend className="font-title text-title-md text-on-surface mb-gutter-xs">
              Session &amp; break duration
            </legend>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-gutter-md">
              {CADENCE_OPTIONS.map((opt) => {
                const isSelected = draft.cadence === opt.id;
                return (
                  <label
                    key={opt.id}
                    className={`p-gutter-md rounded border cursor-pointer flex flex-col gap-gutter-xs transition-colors ${
                      isSelected
                        ? 'border-primary bg-primary-container'
                        : 'border-outline-variant bg-surface-container-low hover:border-outline'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-gutter-sm">
                      <span
                        className={`font-title text-title-md ${
                          isSelected ? 'text-on-primary-container' : 'text-on-surface'
                        }`}
                      >
                        {opt.title}
                      </span>
                      <input
                        type="radio"
                        name="cadence"
                        value={opt.id}
                        checked={isSelected}
                        onChange={() => {
                          setSavedBanner(false);
                          setDraft((prev) => ({ ...prev, cadence: opt.id }));
                        }}
                        className="text-primary focus:ring-primary accent-primary"
                      />
                    </div>
                    <span
                      className={`font-body text-body-sm tabular-nums ${
                        isSelected ? 'text-on-primary-container' : 'text-on-surface-variant'
                      }`}
                    >
                      {opt.desc}
                    </span>
                  </label>
                );
              })}
            </div>
          </fieldset>
        </section>

        {/* Section 3: Subject Priorities & Exam Prep */}
        <section
          aria-labelledby="priorities-heading"
          className="bg-surface-container-lowest border border-outline-variant rounded-md p-gutter-lg flex flex-col gap-gutter-lg shadow-sm"
        >
          <header className="flex items-start justify-between gap-gutter-sm">
            <div>
              <h2 id="priorities-heading" className="font-title text-title-lg text-on-surface">
                Course priorities &amp; exam prep
              </h2>
              <p className="font-body text-body-sm text-on-surface-variant">
                Higher priority courses receive earlier time slots and extra exam review blocks.
              </p>
            </div>
            <span className="material-symbols-outlined text-primary shrink-0" aria-hidden="true">
              flag
            </span>
          </header>

          <div className="flex flex-col divide-y divide-outline-variant">
            {state.courses.map((course) => (
              <div
                key={course.id}
                className="py-gutter-sm flex flex-col sm:flex-row sm:items-center justify-between gap-gutter-sm"
              >
                <div className="min-w-0">
                  <span className="block font-title text-title-md text-on-surface">
                    {course.name}
                  </span>
                  <span className="block font-mono text-mono-sm text-on-surface-variant">
                    {course.code} · {course.nextMilestone}
                  </span>
                </div>
                <select
                  aria-label={`Priority for ${course.code}`}
                  value={coursePriorities[course.code] ?? course.priority}
                  onChange={(e) => {
                    setSavedBanner(false);
                    setCoursePriorities((prev) => ({
                      ...prev,
                      [course.code]: e.target.value as CoursePriority,
                    }));
                  }}
                  className="rounded border border-outline-variant bg-surface-container-lowest px-gutter-sm py-gutter-xs text-on-surface font-label text-label-md focus:border-primary focus:ring-1 focus:ring-primary focus:outline-none shrink-0"
                >
                  <option value="high">High priority</option>
                  <option value="medium">Medium priority</option>
                  <option value="low">Low priority</option>
                </select>
              </div>
            ))}
          </div>

          {/* Exam Prep & Rescheduling Rules */}
          <div className="pt-gutter-sm border-t border-outline-variant flex flex-col gap-gutter-sm">
            <label className="inline-flex items-center gap-gutter-sm cursor-pointer select-none">
              <input
                type="checkbox"
                checked={draft.startExamPrepEarly}
                onChange={(e) => {
                  setSavedBanner(false);
                  setDraft((prev) => ({ ...prev, startExamPrepEarly: e.target.checked }));
                }}
                className="w-4 h-4 rounded-sm border-outline text-primary focus:ring-primary focus:ring-offset-0 shrink-0 accent-primary"
              />
              <span className="font-body text-body-md text-on-surface">
                Start exam preparation blocks 7 days before test dates
              </span>
            </label>

            <label className="inline-flex items-center gap-gutter-sm cursor-pointer select-none">
              <input
                type="checkbox"
                checked={draft.suggestRescheduling}
                onChange={(e) => {
                  setSavedBanner(false);
                  setDraft((prev) => ({ ...prev, suggestRescheduling: e.target.checked }));
                }}
                className="w-4 h-4 rounded-sm border-outline text-primary focus:ring-primary focus:ring-offset-0 shrink-0 accent-primary"
              />
              <span className="font-body text-body-md text-on-surface">
                Suggest rescheduling for missed tasks without shifting deadlines
              </span>
            </label>
          </div>
        </section>
      </div>

      {/* Right Column (4 cols): Capacity Summary + Notification Preferences */}
      <div className="lg:col-span-4 flex flex-col gap-gutter-lg">
        {/* Schedule Capacity Summary & Save Card */}
        <section
          aria-labelledby="capacity-heading"
          className="bg-surface-container-lowest border border-outline-variant rounded-md p-gutter-lg flex flex-col gap-gutter-md shadow-sm"
        >
          <header>
            <h2 id="capacity-heading" className="font-title text-title-lg text-on-surface">
              Weekly capacity
            </h2>
            <p className="font-body text-body-sm text-on-surface-variant">
              Estimated time available for AI scheduling
            </p>
          </header>

          <div className="p-gutter-md bg-surface-container-low rounded flex flex-col gap-gutter-sm">
            <div className="flex items-center justify-between gap-gutter-sm">
              <span className="font-label text-label-md text-on-surface-variant">
                Total weekly cap
              </span>
              <span className="font-headline text-headline-md text-primary tabular-nums">
                {totalWeeklyCap} hrs
              </span>
            </div>
            <div className="flex items-center justify-between gap-gutter-sm">
              <span className="font-body text-body-sm text-on-surface-variant">
                Active study days
              </span>
              <span className="font-mono text-mono-sm text-on-surface tabular-nums">
                {activeDaysCount} days / week
              </span>
            </div>
            <div className="flex items-center justify-between gap-gutter-sm">
              <span className="font-body text-body-sm text-on-surface-variant">Break buffer</span>
              <span className="font-mono text-mono-sm text-on-surface tabular-nums">
                {selectedCadence.breakLabel}
              </span>
            </div>
          </div>

          {savedBanner && (
            <div
              role="status"
              className="p-gutter-sm bg-success-container text-on-success-container rounded flex items-center gap-gutter-sm"
            >
              <span className="material-symbols-outlined text-title-md shrink-0" aria-hidden="true">
                check_circle
              </span>
              <span className="font-body text-body-sm">
                Preferences saved and calendar updated.
              </span>
            </div>
          )}

          <footer className="flex flex-col gap-gutter-sm pt-gutter-sm border-t border-outline-variant">
            <button
              type="button"
              onClick={handleSave}
              className="w-full inline-flex items-center justify-center px-gutter-md py-gutter-sm bg-primary text-on-primary rounded font-label hover:opacity-95 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2 transition-colors duration-150 ease-out"
            >
              <span className="text-label-lg">Save preferences</span>
            </button>
            <button
              type="button"
              onClick={handleReset}
              className="w-full inline-flex items-center justify-center px-gutter-md py-gutter-sm bg-surface-container-lowest text-on-surface border border-outline-variant rounded font-label hover:bg-surface-container-low focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary transition-colors duration-150 ease-out"
            >
              <span className="text-label-lg">Reset to defaults</span>
            </button>
          </footer>
        </section>

        {/* Notification Channels */}
        <section
          aria-labelledby="notifications-heading"
          className="bg-surface-container-lowest border border-outline-variant rounded-md p-gutter-lg flex flex-col gap-gutter-md shadow-sm"
        >
          <header>
            <h2 id="notifications-heading" className="font-title text-title-lg text-on-surface">
              Reminder channels
            </h2>
            <p className="font-body text-body-sm text-on-surface-variant">
              Choose where deadline and session alerts appear
            </p>
          </header>

          <fieldset className="flex flex-col gap-gutter-sm">
            <label className="inline-flex items-center gap-gutter-sm cursor-pointer">
              <input
                type="checkbox"
                checked={draft.notifications.inApp}
                onChange={(e) => {
                  setSavedBanner(false);
                  setDraft((prev) => ({
                    ...prev,
                    notifications: { ...prev.notifications, inApp: e.target.checked },
                  }));
                }}
                className="w-4 h-4 rounded-sm border-outline text-primary focus:ring-primary focus:ring-offset-0 accent-primary"
              />
              <span className="font-body text-body-md text-on-surface">In-app notifications</span>
            </label>
            <label className="inline-flex items-center gap-gutter-sm cursor-pointer">
              <input
                type="checkbox"
                checked={draft.notifications.email}
                onChange={(e) => {
                  setSavedBanner(false);
                  setDraft((prev) => ({
                    ...prev,
                    notifications: { ...prev.notifications, email: e.target.checked },
                  }));
                }}
                className="w-4 h-4 rounded-sm border-outline text-primary focus:ring-primary focus:ring-offset-0 accent-primary"
              />
              <span className="font-body text-body-md text-on-surface">Email reminders</span>
            </label>
            <label className="inline-flex items-center gap-gutter-sm cursor-pointer">
              <input
                type="checkbox"
                checked={draft.notifications.browser}
                onChange={(e) => {
                  setSavedBanner(false);
                  setDraft((prev) => ({
                    ...prev,
                    notifications: { ...prev.notifications, browser: e.target.checked },
                  }));
                }}
                className="w-4 h-4 rounded-sm border-outline text-primary focus:ring-primary focus:ring-offset-0 accent-primary"
              />
              <span className="font-body text-body-md text-on-surface">Browser push alerts</span>
            </label>
          </fieldset>

          <label className="flex flex-col gap-gutter-xs pt-gutter-sm border-t border-outline-variant">
            <span className="font-label text-label-md text-on-surface-variant">
              Default deadline lead time
            </span>
            <select
              value={draft.leadTime}
              onChange={(e) => {
                setSavedBanner(false);
                setDraft((prev) => ({
                  ...prev,
                  leadTime: e.target.value as StudyPreferences['leadTime'],
                }));
              }}
              className="w-full rounded border border-outline-variant bg-surface-container-lowest px-gutter-sm py-gutter-sm text-on-surface font-body text-body-md focus:border-primary focus:ring-1 focus:ring-primary focus:outline-none"
            >
              <option value="24h">24 hours before deadline</option>
              <option value="48h">48 hours before deadline</option>
              <option value="1h">1 hour before session</option>
            </select>
          </label>
        </section>
      </div>
    </div>
  );
};
