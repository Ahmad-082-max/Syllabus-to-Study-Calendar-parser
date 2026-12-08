import React, { useState } from 'react';
import { NavSection } from '../types';
import { useSyllabi } from '../context/SyllabiContext';

interface SidebarProps {
  activeView: NavSection;
  onSelectView: (view: NavSection) => void;
  mobileOpen: boolean;
  onCloseMobile: () => void;
}

const NAV_ITEMS: Array<{ id: NavSection; label: string; icon: string }> = [
  { id: 'dashboard', label: 'Dashboard', icon: 'dashboard' },
  { id: 'calendar', label: 'Study calendar', icon: 'calendar_month' },
  { id: 'syllabi', label: 'Syllabi', icon: 'upload_file' },
  { id: 'courses', label: 'Courses', icon: 'menu_book' },
  { id: 'progress', label: 'Progress', icon: 'insights' },
  { id: 'assistant', label: 'AI assistant', icon: 'smart_toy' },
];

const SEMESTERS = [
  { label: 'Fall 2026', note: '4 active courses' },
  { label: 'Spring 2027', note: 'Planning draft' },
  { label: 'Summer 2026', note: 'Completed term' },
];

export const Sidebar: React.FC<SidebarProps> = ({
  activeView,
  onSelectView,
  mobileOpen,
  onCloseMobile,
}) => {
  const { state, setSemester } = useSyllabi();
  const [semesterMenuOpen, setSemesterMenuOpen] = useState(false);

  const pendingReviewCount = state.syllabi.filter((s) => s.status === 'needs_review').length;

  const handleNavClick = (view: NavSection) => {
    onSelectView(view);
    onCloseMobile();
  };

  return (
    <>
      {mobileOpen && (
        <div
          className="fixed inset-0 bg-inverse-surface/40 z-30 lg:hidden"
          onClick={onCloseMobile}
          aria-hidden="true"
        />
      )}

      <aside
        aria-label="Primary navigation"
        className={`fixed inset-y-0 left-0 z-40 w-64 bg-surface-container-lowest border-r border-outline-variant min-h-screen flex flex-col justify-between transform transition-transform duration-200 ease-out lg:translate-x-0 lg:static shrink-0 ${
          mobileOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        <div className="p-gutter-lg flex flex-col gap-gutter-lg">
          {/* Brand Mark */}
          <div className="flex items-center justify-between gap-gutter-sm">
            <button
              type="button"
              onClick={() => handleNavClick('dashboard')}
              className="flex items-center gap-gutter-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary rounded text-left"
            >
              <span className="inline-flex items-center justify-center w-9 h-9 bg-primary text-on-primary rounded">
                <span className="material-symbols-outlined text-title-lg" aria-hidden="true">
                  auto_stories
                </span>
              </span>
              <span className="font-title text-title-lg text-on-surface whitespace-nowrap">
                Syllabi
              </span>
            </button>

            <button
              type="button"
              onClick={onCloseMobile}
              className="lg:hidden inline-flex items-center justify-center w-8 h-8 rounded text-on-surface-variant hover:bg-surface-container-low"
              aria-label="Close navigation"
            >
              <span className="material-symbols-outlined text-title-lg" aria-hidden="true">
                close
              </span>
            </button>
          </div>

          {/* Active Semester Selector */}
          <div className="relative">
            <button
              type="button"
              onClick={() => setSemesterMenuOpen((prev) => !prev)}
              aria-expanded={semesterMenuOpen}
              className="w-full px-gutter-md py-gutter-sm bg-surface-container-low rounded border border-outline-variant flex items-center justify-between gap-gutter-sm hover:border-outline transition-colors text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
            >
              <div className="flex flex-col min-w-0">
                <span className="font-label text-label-md text-on-surface truncate">
                  {state.semester}
                </span>
                <span className="font-body text-body-sm text-on-surface-variant tabular-nums">
                  {state.courses.length} active courses
                </span>
              </div>
              <span
                className="material-symbols-outlined text-on-surface-variant text-title-lg shrink-0"
                aria-hidden="true"
              >
                unfold_more
              </span>
            </button>

            {semesterMenuOpen && (
              <div
                role="menu"
                className="absolute left-0 right-0 mt-gutter-xs bg-surface-container-lowest border border-outline-variant rounded shadow-md z-50 py-gutter-xs"
              >
                {SEMESTERS.map((sem) => (
                  <button
                    key={sem.label}
                    type="button"
                    role="menuitem"
                    onClick={() => {
                      setSemester(sem.label);
                      setSemesterMenuOpen(false);
                    }}
                    className={`w-full px-gutter-md py-gutter-sm flex items-center justify-between text-left hover:bg-surface-container-low transition-colors ${
                      state.semester === sem.label
                        ? 'bg-primary-container/60 text-on-primary-container'
                        : 'text-on-surface'
                    }`}
                  >
                    <span className="font-label text-label-md">{sem.label}</span>
                    <span className="font-body text-body-sm text-on-surface-variant">
                      {sem.label === 'Fall 2026' ? `${state.courses.length} courses` : sem.note}
                    </span>
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Primary Navigation */}
          <nav className="flex flex-col gap-gutter-xs" aria-label="Main menu">
            {NAV_ITEMS.map((item) => {
              const isActive = activeView === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => handleNavClick(item.id)}
                  aria-current={isActive ? 'page' : undefined}
                  className={`w-full flex items-center justify-between gap-gutter-sm px-gutter-md py-gutter-sm rounded font-label transition-colors duration-150 ease-out text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary ${
                    isActive
                      ? 'bg-primary-container text-on-primary-container'
                      : 'text-on-surface-variant hover:bg-surface-container-low hover:text-on-surface'
                  }`}
                >
                  <span className="flex items-center gap-gutter-sm min-w-0">
                    <span
                      className={`material-symbols-outlined text-title-lg ${isActive ? 'filled' : ''}`}
                      aria-hidden="true"
                    >
                      {item.icon}
                    </span>
                    <span className="text-label-lg whitespace-nowrap truncate">{item.label}</span>
                  </span>

                  {item.id === 'syllabi' && pendingReviewCount > 0 && (
                    <span
                      role="status"
                      className="inline-flex items-center justify-center min-w-5 h-5 px-gutter-xs bg-primary text-on-primary rounded-full font-label tabular-nums shrink-0"
                    >
                      <span className="text-label-sm">{pendingReviewCount}</span>
                    </span>
                  )}
                </button>
              );
            })}
          </nav>
        </div>

        {/* Bottom Preferences & Student Profile */}
        <div className="p-gutter-lg border-t border-outline-variant flex flex-col gap-gutter-md">
          <button
            type="button"
            onClick={() => handleNavClick('preferences')}
            aria-current={activeView === 'preferences' ? 'page' : undefined}
            className={`w-full flex items-center gap-gutter-sm px-gutter-md py-gutter-sm rounded font-label transition-colors duration-150 ease-out text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary ${
              activeView === 'preferences'
                ? 'bg-primary-container text-on-primary-container'
                : 'text-on-surface-variant hover:bg-surface-container-low hover:text-on-surface'
            }`}
          >
            <span
              className={`material-symbols-outlined text-title-lg ${
                activeView === 'preferences' ? 'filled' : ''
              }`}
              aria-hidden="true"
            >
              tune
            </span>
            <span className="text-label-lg whitespace-nowrap">Study preferences</span>
          </button>

          <div className="flex items-center gap-gutter-sm px-gutter-sm">
            <div className="w-9 h-9 rounded-full bg-primary-container text-on-primary-container flex items-center justify-center font-title text-title-md shrink-0">
              AT
            </div>
            <div className="flex flex-col min-w-0">
              <span className="font-title text-title-md text-on-surface truncate">Amina Tariq</span>
              <span className="font-body text-body-sm text-on-surface-variant truncate">
                B.S. Computer Science
              </span>
            </div>
          </div>
        </div>
      </aside>
    </>
  );
};
