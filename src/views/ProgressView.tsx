import React from 'react';
import { useSyllabi } from '../context/SyllabiContext';
import { formatMinutes, getCourseBarClass } from '../utils/courseColors';

export const ProgressView: React.FC = () => {
  const { state } = useSyllabi();

  const avgCourseCompletion =
    state.courses.length > 0
      ? Math.round(state.courses.reduce((sum, c) => sum + c.progress, 0) / state.courses.length)
      : 0;
  const completedTasks = state.tasks.filter((t) => t.completed).length;
  const totalScheduledMinutes = state.calendarSessions.reduce(
    (sum, s) => sum + s.durationMinutes,
    0
  );

  return (
    <div className="max-w-7xl mx-auto flex flex-col gap-gutter-lg">
      {/* Top KPI Row */}
      <section className="grid grid-cols-1 md:grid-cols-3 gap-gutter-lg">
        <article className="bg-surface-container-lowest border border-outline-variant rounded-md p-gutter-lg flex flex-col gap-gutter-sm shadow-sm">
          <span className="font-label text-label-md text-on-surface-variant">
            Semester syllabus coverage
          </span>
          <span className="font-headline text-headline-lg text-primary tabular-nums">
            {avgCourseCompletion}%
          </span>
          <span className="font-body text-body-sm text-on-surface-variant">
            Averaged across {state.courses.length} active courses
          </span>
        </article>

        <article className="bg-surface-container-lowest border border-outline-variant rounded-md p-gutter-lg flex flex-col gap-gutter-sm shadow-sm">
          <span className="font-label text-label-md text-on-surface-variant">
            Weekly logged vs target
          </span>
          <span className="font-headline text-headline-lg text-on-surface tabular-nums">
            {state.weeklyLoggedHours}h / {state.weeklyTargetHours}h
          </span>
          <span className="font-body text-body-sm text-on-surface-variant tabular-nums">
            {formatMinutes(totalScheduledMinutes)} total scheduled this week
          </span>
        </article>

        <article className="bg-surface-container-lowest border border-outline-variant rounded-md p-gutter-lg flex flex-col gap-gutter-sm shadow-sm">
          <span className="font-label text-label-md text-on-surface-variant">
            Daily task execution
          </span>
          <span className="font-headline text-headline-lg text-on-surface tabular-nums">
            {completedTasks} / {state.tasks.length}
          </span>
          <span className="font-body text-body-sm text-on-surface-variant">
            Completed in today&apos;s study plan
          </span>
        </article>
      </section>

      {/* Course Breakdown & Time Allocation */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-gutter-lg">
        <section className="lg:col-span-7 bg-surface-container-lowest border border-outline-variant rounded-md p-gutter-lg flex flex-col gap-gutter-md shadow-sm">
          <header>
            <h2 className="font-title text-title-lg text-on-surface">
              Time allocation by course
            </h2>
            <p className="font-body text-body-sm text-on-surface-variant">
              Weekly scheduled study hours compared across enrolled subjects
            </p>
          </header>

          <div className="flex flex-col gap-gutter-md">
            {state.courses.map((course) => {
              const mins = state.calendarSessions
                .filter((s) => s.courseCode === course.code)
                .reduce((acc, s) => acc + s.durationMinutes, 0);
              const pctOfWeek =
                totalScheduledMinutes > 0
                  ? Math.round((mins / totalScheduledMinutes) * 100)
                  : 0;
              const barClass = getCourseBarClass(course.colorKey);
              return (
                <div key={course.id} className="flex flex-col gap-gutter-xs">
                  <div className="flex items-center justify-between gap-gutter-sm">
                    <span className="font-title text-title-md text-on-surface">
                      {course.code} · {course.name}
                    </span>
                    <span className="font-mono text-mono-sm text-on-surface-variant tabular-nums">
                      {formatMinutes(mins)} ({pctOfWeek}%)
                    </span>
                  </div>
                  <div className="w-full h-2.5 bg-surface-container-low rounded-full overflow-hidden">
                    <div
                      className={`h-full ${barClass} rounded-full`}
                      style={{ width: `${pctOfWeek}%` }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </section>

        <section className="lg:col-span-5 bg-surface-container-lowest border border-outline-variant rounded-md p-gutter-lg flex flex-col gap-gutter-md shadow-sm">
          <header>
            <h2 className="font-title text-title-lg text-on-surface">Upcoming exam readiness</h2>
            <p className="font-body text-body-sm text-on-surface-variant">
              Topic completion status ahead of scheduled assessments
            </p>
          </header>

          <div className="flex flex-col divide-y divide-outline-variant">
            {state.courses.map((course) => {
              const doneTopics = course.topics.filter((t) => t.completed).length;
              return (
                <div
                  key={course.id}
                  className="py-gutter-sm flex items-center justify-between gap-gutter-sm"
                >
                  <div className="min-w-0">
                    <span className="block font-title text-title-md text-on-surface">
                      {course.code} · {course.nextMilestone}
                    </span>
                    <span className="block font-body text-body-sm text-on-surface-variant tabular-nums">
                      {doneTopics} of {course.topics.length} modules reviewed
                    </span>
                  </div>
                  <span className="font-mono text-mono-sm text-primary tabular-nums shrink-0">
                    {course.progress}%
                  </span>
                </div>
              );
            })}
          </div>
        </section>
      </div>
    </div>
  );
};
