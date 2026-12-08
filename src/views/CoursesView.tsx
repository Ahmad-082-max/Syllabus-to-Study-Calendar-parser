import React, { useState } from 'react';
import { CoursePriority } from '../types';
import { useSyllabi } from '../context/SyllabiContext';
import {
  getCourseBadgeClasses,
  getCourseBarClass,
} from '../utils/courseColors';

export const CoursesView: React.FC = () => {
  const { state, toggleCourseTopic, updateCoursePriority, addCourse } = useSyllabi();
  const [showAdd, setShowAdd] = useState(false);
  const [code, setCode] = useState('');
  const [name, setName] = useState('');
  const [instructor, setInstructor] = useState('');
  const [credits, setCredits] = useState(3);
  const [nextMilestone, setNextMilestone] = useState('');

  const handleAdd = (e: React.FormEvent) => {
    e.preventDefault();
    if (!code.trim() || !name.trim()) return;
    addCourse({
      code: code.trim(),
      name: name.trim(),
      instructor: instructor.trim(),
      credits,
      nextMilestone: nextMilestone.trim(),
    });
    setCode('');
    setName('');
    setInstructor('');
    setNextMilestone('');
    setShowAdd(false);
  };

  return (
    <div className="max-w-7xl mx-auto flex flex-col gap-gutter-lg">
      <div className="flex items-center justify-between gap-gutter-sm">
        <p className="font-body text-body-md text-on-surface-variant">
          Check off completed syllabus modules to update course progress across your dashboard.
        </p>
        <button
          type="button"
          onClick={() => setShowAdd((prev) => !prev)}
          className="inline-flex items-center gap-gutter-xs px-gutter-md py-gutter-sm bg-primary text-on-primary rounded font-label text-label-md hover:opacity-95 shrink-0 whitespace-nowrap"
        >
          <span className="material-symbols-outlined text-title-md" aria-hidden="true">
            add
          </span>
          <span>{showAdd ? 'Cancel' : 'Add course'}</span>
        </button>
      </div>

      {showAdd && (
        <form
          onSubmit={handleAdd}
          className="bg-surface-container-lowest border border-outline-variant rounded-md p-gutter-lg flex flex-col gap-gutter-md shadow-sm"
        >
          <h2 className="font-title text-title-lg text-on-surface">Add new course</h2>
          <div className="grid grid-cols-1 sm:grid-cols-12 gap-gutter-sm">
            <input
              type="text"
              required
              value={code}
              onChange={(e) => setCode(e.target.value)}
              placeholder="Code (e.g., BIO-105)"
              className="sm:col-span-2 rounded border border-outline-variant px-gutter-sm py-gutter-sm font-mono text-mono-sm"
            />
            <input
              type="text"
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Course title"
              className="sm:col-span-4 rounded border border-outline-variant px-gutter-sm py-gutter-sm font-body text-body-md"
            />
            <input
              type="text"
              value={instructor}
              onChange={(e) => setInstructor(e.target.value)}
              placeholder="Instructor"
              className="sm:col-span-3 rounded border border-outline-variant px-gutter-sm py-gutter-sm font-body text-body-md"
            />
            <input
              type="text"
              value={nextMilestone}
              onChange={(e) => setNextMilestone(e.target.value)}
              placeholder="Next milestone"
              className="sm:col-span-2 rounded border border-outline-variant px-gutter-sm py-gutter-sm font-body text-body-md"
            />
            <input
              type="number"
              min={1}
              max={6}
              value={credits}
              onChange={(e) => setCredits(Number(e.target.value))}
              aria-label="Credits"
              className="sm:col-span-1 rounded border border-outline-variant px-gutter-sm py-gutter-sm font-mono text-mono-sm"
            />
          </div>
          <div className="flex justify-end">
            <button
              type="submit"
              className="px-gutter-md py-gutter-sm bg-primary text-on-primary rounded font-label text-label-md"
            >
              Save course
            </button>
          </div>
        </form>
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 gap-gutter-lg">
        {state.courses.map((course) => {
          const badgeClasses = getCourseBadgeClasses(course.colorKey);
          const barClass = getCourseBarClass(course.colorKey);
          return (
            <section
              key={course.id}
              className="bg-surface-container-lowest border border-outline-variant rounded-md p-gutter-lg flex flex-col gap-gutter-md shadow-sm"
            >
              <header className="flex items-start justify-between gap-gutter-sm">
                <div className="min-w-0">
                  <div className="flex items-center gap-gutter-sm mb-gutter-xs">
                    <span className={`px-gutter-sm py-0.5 rounded-full font-label text-label-sm ${badgeClasses}`}>
                      {course.code}
                    </span>
                    <span className="font-body text-body-sm text-on-surface-variant tabular-nums">
                      {course.credits} credits · {course.instructor}
                    </span>
                  </div>
                  <h2 className="font-title text-title-lg text-on-surface">{course.name}</h2>
                </div>
                <select
                  aria-label={`Priority for ${course.code}`}
                  value={course.priority}
                  onChange={(e) =>
                    updateCoursePriority(course.code, e.target.value as CoursePriority)
                  }
                  className="rounded border border-outline-variant bg-surface-container-lowest px-gutter-sm py-gutter-xs font-label text-label-md text-on-surface"
                >
                  <option value="high">High priority</option>
                  <option value="medium">Medium priority</option>
                  <option value="low">Low priority</option>
                </select>
              </header>

              <div className="flex flex-col gap-gutter-xs">
                <div className="flex items-center justify-between">
                  <span className="font-label text-label-md text-on-surface-variant">
                    Module completion · {course.nextMilestone}
                  </span>
                  <span className="font-mono text-mono-sm text-on-surface tabular-nums">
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

              <div className="flex flex-col divide-y divide-outline-variant pt-gutter-xs">
                {course.topics.map((topic) => (
                  <label
                    key={topic.id}
                    className="py-gutter-xs flex items-center gap-gutter-sm cursor-pointer select-none"
                  >
                    <input
                      type="checkbox"
                      checked={topic.completed}
                      onChange={() => toggleCourseTopic(course.id, topic.id)}
                      className="w-4 h-4 rounded-sm border-outline text-primary focus:ring-primary accent-primary shrink-0"
                    />
                    <span
                      className={`font-body text-body-md ${
                        topic.completed ? 'line-through text-on-surface-variant' : 'text-on-surface'
                      }`}
                    >
                      {topic.title}
                    </span>
                  </label>
                ))}
              </div>
            </section>
          );
        })}
      </div>
    </div>
  );
};
