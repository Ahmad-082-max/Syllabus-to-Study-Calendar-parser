import React, { useEffect, useRef, useState } from 'react';
import { NavSection } from '../types';
import { useSyllabi } from '../context/SyllabiContext';

interface TopHeaderProps {
  activeView: NavSection;
  onOpenMobileMenu: () => void;
  onOpenUploadModal: () => void;
  onNavigate: (view: NavSection) => void;
}

const VIEW_HEADERS: Record<NavSection, { title: string; subtitle: string }> = {
  dashboard: {
    title: 'Welcome back, Ahmad',
    subtitle: 'Tuesday, Dec 1 · Week 12 of 16',
  },
  calendar: {
    title: 'Study calendar',
    subtitle: 'Week of Nov 30 – Dec 6 · AI-scheduled sessions and deadlines',
  },
  syllabi: {
    title: 'Syllabi & parser',
    subtitle: 'Upload course syllabi and review extracted dates before syncing',
  },
  courses: {
    title: 'Courses',
    subtitle: 'Manage active subjects, module checklists, and exam milestones',
  },
  progress: {
    title: 'Progress & analytics',
    subtitle: 'Weekly study distribution and completion velocity across courses',
  },
  assistant: {
    title: 'AI study assistant',
    subtitle: 'Ask questions or build revision plans grounded in your live schedule',
  },
  preferences: {
    title: 'Study preferences',
    subtitle: 'Configure availability, workload limits, and scheduling rules',
  },
};

export const TopHeader: React.FC<TopHeaderProps> = ({
  activeView,
  onOpenMobileMenu,
  onOpenUploadModal,
  onNavigate,
}) => {
  const { state, markAllNotificationsRead } = useSyllabi();
  const [notifOpen, setNotifOpen] = useState(false);
  const popoverRef = useRef<HTMLDivElement | null>(null);

  const unreadCount = state.notifications.filter((n) => n.unread).length;
  const headerInfo = VIEW_HEADERS[activeView];

  useEffect(() => {
    function handleOutsideClick(e: MouseEvent) {
      if (popoverRef.current && !popoverRef.current.contains(e.target as Node)) {
        setNotifOpen(false);
      }
    }
    if (notifOpen) {
      document.addEventListener('mousedown', handleOutsideClick);
    }
    return () => document.removeEventListener('mousedown', handleOutsideClick);
  }, [notifOpen]);

  return (
    <header className="sticky top-0 z-20 bg-surface-container-lowest border-b border-outline-variant px-gutter-md md:px-gutter-xl py-gutter-md">
      <div className="max-w-7xl mx-auto flex flex-wrap items-center justify-between gap-gutter-md">
        <div className="flex items-center gap-gutter-md min-w-0">
          <button
            type="button"
            onClick={onOpenMobileMenu}
            className="lg:hidden inline-flex items-center justify-center w-9 h-9 bg-surface-container-lowest text-on-surface-variant border border-outline-variant rounded hover:bg-surface-container-low shrink-0"
            aria-label="Open navigation"
          >
            <span className="material-symbols-outlined text-title-lg" aria-hidden="true">
              menu
            </span>
          </button>
          <div className="min-w-0">
            <h1 className="font-headline text-headline-lg text-on-surface truncate">
              {headerInfo.title}
            </h1>
            <p className="font-body text-body-sm text-on-surface-variant tabular-nums truncate">
              {headerInfo.subtitle}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-gutter-sm shrink-0">
          {/* Notification Bell */}
          <div className="relative" ref={popoverRef}>
            <button
              type="button"
              onClick={() => setNotifOpen((prev) => !prev)}
              aria-label={`Notifications (${unreadCount} unread)`}
              aria-expanded={notifOpen}
              className="relative inline-flex items-center justify-center w-9 h-9 bg-surface-container-lowest text-on-surface-variant border border-outline-variant rounded hover:bg-surface-container-low hover:text-on-surface focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary transition-colors duration-150 ease-out"
            >
              <span className="material-symbols-outlined text-title-lg" aria-hidden="true">
                notifications
              </span>
              {unreadCount > 0 && (
                <span
                  aria-hidden="true"
                  className="absolute top-1.5 right-1.5 inline-block w-2 h-2 bg-primary rounded-full"
                />
              )}
            </button>

            {notifOpen && (
              <div className="absolute right-0 mt-gutter-sm w-80 sm:w-96 bg-surface-container-lowest border border-outline-variant rounded-md shadow-lg z-50 overflow-hidden">
                <div className="px-gutter-md py-gutter-sm border-b border-outline-variant flex items-center justify-between gap-gutter-sm">
                  <span className="font-title text-title-md text-on-surface">
                    Notifications ({unreadCount} unread)
                  </span>
                  {unreadCount > 0 && (
                    <button
                      type="button"
                      onClick={markAllNotificationsRead}
                      className="font-label text-label-md text-primary hover:underline whitespace-nowrap"
                    >
                      Mark all read
                    </button>
                  )}
                </div>
                <div className="divide-y divide-outline-variant max-h-80 overflow-y-auto">
                  {state.notifications.map((notif) => (
                    <button
                      key={notif.id}
                      type="button"
                      onClick={() => {
                        if (notif.targetView) {
                          onNavigate(notif.targetView);
                        }
                        setNotifOpen(false);
                      }}
                      className={`w-full text-left px-gutter-md py-gutter-sm hover:bg-surface-container-low transition-colors flex flex-col gap-gutter-xs ${
                        notif.unread ? 'bg-primary-container/30' : ''
                      }`}
                    >
                      <div className="flex items-center justify-between gap-gutter-sm">
                        <span className="font-title text-title-md text-on-surface">
                          {notif.title}
                        </span>
                        <span className="font-body text-body-sm text-on-surface-variant shrink-0">
                          {notif.timeAgo}
                        </span>
                      </div>
                      <p className="font-body text-body-sm text-on-surface-variant">
                        {notif.description}
                      </p>
                    </button>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* Primary CTA: Upload Syllabus */}
          <button
            type="button"
            onClick={onOpenUploadModal}
            className="inline-flex items-center justify-center gap-gutter-sm px-gutter-md py-gutter-sm bg-primary text-on-primary rounded font-label hover:opacity-95 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2 transition-colors duration-150 ease-out shrink-0 whitespace-nowrap"
          >
            <span className="material-symbols-outlined text-title-lg" aria-hidden="true">
              upload_file
            </span>
            <span className="text-label-lg">Upload syllabus</span>
          </button>
        </div>
      </div>
    </header>
  );
};
