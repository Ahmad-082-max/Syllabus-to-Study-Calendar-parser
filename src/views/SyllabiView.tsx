import React from 'react';
import { useSyllabi } from '../context/SyllabiContext';
import { getCourseBadgeClasses, getCourseColorKey } from '../utils/courseColors';

interface SyllabiViewProps {
  onOpenUploadModal: (file?: File) => void;
  onOpenReviewModal: (syllabusId: string) => void;
}

export const SyllabiView: React.FC<SyllabiViewProps> = ({
  onOpenUploadModal,
  onOpenReviewModal,
}) => {
  const { state } = useSyllabi();

  const pending = state.syllabi.filter((s) => s.status === 'needs_review');
  const synced = state.syllabi.filter((s) => s.status === 'synced');

  return (
    <div className="max-w-7xl mx-auto flex flex-col gap-gutter-lg">
      {/* Pending Review Banner */}
      {pending.length > 0 && (
        <section className="bg-surface-container-lowest border border-primary/40 rounded-md p-gutter-lg flex flex-col gap-gutter-md shadow-sm">
          <header className="flex flex-wrap items-center justify-between gap-gutter-sm">
            <div>
              <h2 className="font-title text-title-lg text-on-surface">
                Pending AI extraction review ({pending.length})
              </h2>
              <p className="font-body text-body-sm text-on-surface-variant">
                Confirm extracted exam dates and assignments before adding them to your schedule
              </p>
            </div>
          </header>

          <div className="flex flex-col gap-gutter-sm">
            {pending.map((doc) => (
              <div
                key={doc.id}
                className="p-gutter-md bg-primary-container/50 border border-outline-variant rounded flex flex-wrap items-center justify-between gap-gutter-md"
              >
                <div className="flex items-center gap-gutter-md min-w-0">
                  <span className="material-symbols-outlined text-primary text-headline-md" aria-hidden="true">
                    description
                  </span>
                  <div className="min-w-0">
                    <span className="block font-title text-title-md text-on-surface truncate">
                      {doc.fileName}
                    </span>
                    <span className="block font-body text-body-sm text-on-surface-variant">
                      {doc.courseCode} · {doc.courseTitle} · {doc.extractedItems.length} dates extracted · {doc.uploadedAt}
                    </span>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => onOpenReviewModal(doc.id)}
                  className="px-gutter-md py-gutter-sm bg-primary text-on-primary rounded font-label text-label-md hover:opacity-95 shrink-0"
                >
                  Review items
                </button>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* Upload Dropzone Card */}
      <section className="bg-surface-container-lowest border border-outline-variant rounded-md p-gutter-lg flex flex-col gap-gutter-md shadow-sm">
        <header className="flex flex-wrap items-center justify-between gap-gutter-sm">
          <div>
            <h2 className="font-title text-title-lg text-on-surface">Course syllabus archive</h2>
            <p className="font-body text-body-sm text-on-surface-variant">
              Upload new syllabi or addendums to automatically extract deadlines
            </p>
          </div>
          <button
            type="button"
            onClick={() => onOpenUploadModal()}
            className="inline-flex items-center gap-gutter-xs px-gutter-md py-gutter-sm bg-primary text-on-primary rounded font-label text-label-md hover:opacity-95"
          >
            <span className="material-symbols-outlined text-title-md" aria-hidden="true">
              upload_file
            </span>
            <span>Parse new syllabus</span>
          </button>
        </header>

        <div className="divide-y divide-outline-variant">
          {synced.map((doc) => {
            const badgeClasses = getCourseBadgeClasses(getCourseColorKey(doc.courseCode));
            return (
              <div
                key={doc.id}
                className="py-gutter-md flex flex-wrap items-center justify-between gap-gutter-md"
              >
                <div className="flex items-center gap-gutter-md min-w-0">
                  <span
                    className="material-symbols-outlined text-on-surface-variant text-headline-md"
                    aria-hidden="true"
                  >
                    picture_as_pdf
                  </span>
                  <div className="min-w-0">
                    <span className="block font-title text-title-md text-on-surface truncate">
                      {doc.fileName}
                    </span>
                    <span className="block font-body text-body-sm text-on-surface-variant">
                      {doc.courseTitle} · Uploaded {doc.uploadedAt}
                    </span>
                  </div>
                </div>
                <div className="flex items-center gap-gutter-sm shrink-0">
                  <span className={`px-gutter-sm py-gutter-xs rounded-full font-label text-label-sm ${badgeClasses}`}>
                    {doc.courseCode}
                  </span>
                  <span className="px-gutter-sm py-gutter-xs rounded-full bg-success-container text-on-success-container font-label text-label-sm">
                    Synced
                  </span>
                </div>
              </div>
            );
          })}
        </div>
      </section>
    </div>
  );
};
