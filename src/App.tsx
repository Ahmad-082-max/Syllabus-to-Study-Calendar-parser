import React, { useEffect, useState } from 'react';
import { NavSection } from './types';
import { SyllabiProvider } from './context/SyllabiContext';
import { Sidebar } from './components/Sidebar';
import { TopHeader } from './components/TopHeader';
import { DashboardView } from './views/DashboardView';
import { StudyPreferencesView } from './views/StudyPreferencesView';
import { StudyCalendarView } from './views/StudyCalendarView';
import { SyllabiView } from './views/SyllabiView';
import { CoursesView } from './views/CoursesView';
import { ProgressView } from './views/ProgressView';
import { AssistantView } from './views/AssistantView';
import { ReviewSyllabusModal, UploadSyllabusModal } from './components/SyllabusModals';

function getInitialViewFromHash(): NavSection {
  const hash = window.location.hash.replace('#', '');
  const valid: NavSection[] = [
    'dashboard',
    'calendar',
    'syllabi',
    'courses',
    'progress',
    'assistant',
    'preferences',
  ];
  return valid.includes(hash as NavSection) ? (hash as NavSection) : 'dashboard';
}

const SyllabiAppShell: React.FC = () => {
  const [activeView, setActiveView] = useState<NavSection>(getInitialViewFromHash);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [uploadOpen, setUploadOpen] = useState(false);
  const [uploadInitialFile, setUploadInitialFile] = useState<File | null>(null);
  const [reviewSyllabusId, setReviewSyllabusId] = useState<string | null>(null);

  useEffect(() => {
    const onHashChange = () => {
      setActiveView(getInitialViewFromHash());
    };
    window.addEventListener('hashchange', onHashChange);
    return () => window.removeEventListener('hashchange', onHashChange);
  }, []);

  const handleSelectView = (view: NavSection) => {
    setActiveView(view);
    window.history.replaceState(null, '', `#${view}`);
  };

  const handleOpenUploadModal = (file?: File) => {
    setUploadInitialFile(file || null);
    setUploadOpen(true);
  };

  return (
    <div className="min-h-screen flex flex-col lg:flex-row bg-background text-on-background">
      <Sidebar
        activeView={activeView}
        onSelectView={handleSelectView}
        mobileOpen={mobileMenuOpen}
        onCloseMobile={() => setMobileMenuOpen(false)}
      />

      <div className="flex-1 flex flex-col min-w-0">
        <TopHeader
          activeView={activeView}
          onOpenMobileMenu={() => setMobileMenuOpen(true)}
          onOpenUploadModal={() => handleOpenUploadModal()}
          onNavigate={handleSelectView}
        />

        <main className="flex-1 px-gutter-md md:px-gutter-xl py-gutter-lg">
          {activeView === 'dashboard' && (
            <DashboardView
              onNavigate={handleSelectView}
              onOpenUploadModal={handleOpenUploadModal}
              onOpenReviewModal={(id) => setReviewSyllabusId(id)}
            />
          )}
          {activeView === 'calendar' && <StudyCalendarView />}
          {activeView === 'syllabi' && (
            <SyllabiView
              onOpenUploadModal={handleOpenUploadModal}
              onOpenReviewModal={(id) => setReviewSyllabusId(id)}
            />
          )}
          {activeView === 'courses' && <CoursesView />}
          {activeView === 'progress' && <ProgressView />}
          {activeView === 'assistant' && <AssistantView />}
          {activeView === 'preferences' && <StudyPreferencesView />}
        </main>
      </div>

      <UploadSyllabusModal
        open={uploadOpen}
        initialFile={uploadInitialFile}
        onClose={() => {
          setUploadOpen(false);
          setUploadInitialFile(null);
        }}
        onParsed={(newId) => setReviewSyllabusId(newId)}
      />

      <ReviewSyllabusModal
        syllabusId={reviewSyllabusId}
        onClose={() => setReviewSyllabusId(null)}
      />
    </div>
  );
};

export default function App() {
  return (
    <SyllabiProvider>
      <SyllabiAppShell />
    </SyllabiProvider>
  );
}
