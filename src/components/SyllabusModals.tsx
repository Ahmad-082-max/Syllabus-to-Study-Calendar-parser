import React, { useEffect, useRef, useState } from 'react';
import { DayShort, ExtractedSyllabusItem, SyllabusDocument } from '../types';
import { useSyllabi } from '../context/SyllabiContext';

interface UploadModalProps {
  open: boolean;
  initialFile?: File | null;
  onClose: () => void;
  onParsed: (syllabusId: string) => void;
}

const SAMPLE_SYLLABUS_TEXT = `CS-410: Distributed Systems (Spring 2027 Preview)
Instructor: Dr. Tariq Mahmood
Important Dates:
- Lab 1 Raft Consensus Implementation: Due Dec 10, 11:59 PM (90 min prep)
- Quiz 2 Vector Clocks & Lamport Timestamps: Dec 12, 10:00 AM (45 min review)
- Midterm Exam Distributed Transactions: Dec 15, 2:00 PM (120 min review)`;

function readFileAsBase64(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      const result = typeof reader.result === 'string' ? reader.result : '';
      const base64 = result.includes(',') ? result.split(',')[1] : result;
      resolve(base64);
    };
    reader.onerror = () => reject(new Error('Could not read file.'));
    reader.readAsDataURL(file);
  });
}

export const UploadSyllabusModal: React.FC<UploadModalProps> = ({
  open,
  initialFile,
  onClose,
  onParsed,
}) => {
  const { addParsedSyllabus } = useSyllabi();
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [pastedText, setPastedText] = useState('');
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  useEffect(() => {
    if (initialFile) {
      setSelectedFile(initialFile);
    }
  }, [initialFile]);

  if (!open) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);

    if (!selectedFile && !pastedText.trim()) {
      setErrorMsg('Select a syllabus file or paste syllabus text to extract dates.');
      return;
    }

    setLoading(true);
    try {
      let base64Data: string | undefined;
      let mimeType: string | undefined;
      let textContent = pastedText.trim() || undefined;

      if (selectedFile) {
        const isText =
          selectedFile.type.startsWith('text/') ||
          selectedFile.name.endsWith('.txt') ||
          selectedFile.name.endsWith('.md');

        if (isText) {
          const text = await selectedFile.text();
          textContent = [text, textContent].filter(Boolean).join('\n\n');
        } else {
          base64Data = await readFileAsBase64(selectedFile);
          mimeType = selectedFile.type || 'application/pdf';
        }
      }

      const res = await fetch('/api/ai/parse-syllabus', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          fileName: selectedFile?.name || 'Pasted Syllabus.txt',
          textContent,
          base64Data,
          mimeType,
        }),
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || 'Failed to parse syllabus.');
      }

      const validTypes = ['Exam', 'Assignment', 'Quiz', 'Lab', 'Reading'] as const;
      const validDays: DayShort[] = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
      const items: ExtractedSyllabusItem[] = (data.extractedItems || []).map(
        (
          item: {
            title?: string;
            type?: string;
            dueDateLabel?: string;
            dayShort?: string;
            timeLabel?: string;
            subtitle?: string;
            estimatedMinutes?: number;
          },
          idx: number
        ) => ({
          id: `ext-${Date.now()}-${idx}`,
          title: item.title || 'Course Milestone',
          type: validTypes.includes(item.type as (typeof validTypes)[number])
            ? (item.type as ExtractedSyllabusItem['type'])
            : 'Assignment',
          dueDateLabel: item.dueDateLabel || 'Dec 12',
          dayShort: validDays.includes(item.dayShort as DayShort)
            ? (item.dayShort as DayShort)
            : 'Thu',
          timeLabel: item.timeLabel || '11:59 PM',
          subtitle: item.subtitle || `${data.courseCode || 'COURSE'} · Extracted`,
          estimatedMinutes: item.estimatedMinutes || 60,
          selected: true,
        })
      );

      const newDoc: SyllabusDocument = {
        id: `syl-${Date.now()}`,
        fileName: selectedFile?.name || `${data.courseCode || 'Course'} Syllabus.txt`,
        courseCode: data.courseCode || 'CS-301',
        courseTitle: data.courseTitle || 'Uploaded Course',
        uploadedAt: 'Just now',
        status: 'needs_review',
        extractedItems: items,
      };

      addParsedSyllabus(newDoc);
      setSelectedFile(null);
      setPastedText('');
      onClose();
      onParsed(newDoc.id);
    } catch (err: unknown) {
      setErrorMsg(
        err instanceof Error ? err.message : 'Unable to parse syllabus right now.'
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 bg-inverse-surface/50 flex items-center justify-center p-gutter-md"
      role="dialog"
      aria-modal="true"
      aria-labelledby="upload-modal-title"
    >
      <div className="w-full max-w-xl bg-surface-container-lowest border border-outline-variant rounded-md shadow-xl overflow-hidden">
        <header className="px-gutter-lg py-gutter-md border-b border-outline-variant flex items-center justify-between gap-gutter-sm">
          <div>
            <h2 id="upload-modal-title" className="font-title text-title-lg text-on-surface">
              Upload &amp; parse syllabus
            </h2>
            <p className="font-body text-body-sm text-on-surface-variant">
              Extract exam dates, labs, and study sessions with AI
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close modal"
            className="w-8 h-8 rounded inline-flex items-center justify-center text-on-surface-variant hover:bg-surface-container-low"
          >
            <span className="material-symbols-outlined text-title-lg" aria-hidden="true">
              close
            </span>
          </button>
        </header>

        <form onSubmit={handleSubmit} className="p-gutter-lg flex flex-col gap-gutter-md">
          {/* File Drop Input */}
          <div
            onClick={() => fileInputRef.current?.click()}
            role="button"
            tabIndex={0}
            onKeyDown={(e) => {
              if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault();
                fileInputRef.current?.click();
              }
            }}
            className="p-gutter-md border border-dashed border-outline rounded bg-surface-container-low hover:border-primary cursor-pointer flex flex-col items-center text-center gap-gutter-xs transition-colors"
          >
            <input
              ref={fileInputRef}
              type="file"
              accept=".pdf,.txt,.md,.png,.jpg,.jpeg,.webp"
              className="hidden"
              onChange={(e) => {
                setErrorMsg(null);
                setSelectedFile(e.target.files?.[0] || null);
              }}
            />
            <span className="material-symbols-outlined text-primary text-headline-md" aria-hidden="true">
              cloud_upload
            </span>
            <span className="font-title text-title-md text-on-surface">
              {selectedFile ? selectedFile.name : 'Choose PDF, image, or text syllabus'}
            </span>
            <span className="font-body text-body-sm text-on-surface-variant">
              {selectedFile
                ? `${Math.max(1, Math.round(selectedFile.size / 1024))} KB selected · Click to replace`
                : 'Supports PDF, PNG, JPG, TXT, and Markdown'}
            </span>
          </div>

          <div className="flex flex-col gap-gutter-xs">
            <div className="flex items-center justify-between">
              <label htmlFor="syllabus-text-input" className="font-label text-label-md text-on-surface">
                Or paste syllabus text / schedule excerpt
              </label>
              <button
                type="button"
                onClick={() => setPastedText(SAMPLE_SYLLABUS_TEXT)}
                className="font-label text-label-md text-primary hover:underline"
              >
                Use sample syllabus
              </button>
            </div>
            <textarea
              id="syllabus-text-input"
              rows={5}
              value={pastedText}
              onChange={(e) => {
                setErrorMsg(null);
                setPastedText(e.target.value);
              }}
              placeholder="Paste course schedule, exam dates, or assignment deadlines here..."
              className="w-full rounded border border-outline-variant bg-surface-container-lowest p-gutter-sm font-body text-body-sm text-on-surface focus:border-primary focus:ring-1 focus:ring-primary focus:outline-none"
            />
          </div>

          {errorMsg && (
            <div className="p-gutter-sm bg-error-container text-on-error-container rounded font-body text-body-sm">
              {errorMsg}
            </div>
          )}

          <footer className="pt-gutter-sm border-t border-outline-variant flex items-center justify-end gap-gutter-sm">
            <button
              type="button"
              onClick={onClose}
              className="px-gutter-md py-gutter-sm bg-surface-container-lowest text-on-surface border border-outline-variant rounded font-label text-label-lg hover:bg-surface-container-low"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={loading}
              className="inline-flex items-center gap-gutter-xs px-gutter-md py-gutter-sm bg-primary text-on-primary rounded font-label text-label-lg hover:opacity-95 disabled:opacity-60"
            >
              <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                auto_awesome
              </span>
              <span>{loading ? 'Extracting dates...' : 'Extract dates'}</span>
            </button>
          </footer>
        </form>
      </div>
    </div>
  );
};

interface ReviewModalProps {
  syllabusId: string | null;
  onClose: () => void;
}

export const ReviewSyllabusModal: React.FC<ReviewModalProps> = ({ syllabusId, onClose }) => {
  const { state, toggleExtractedItem, approveSyllabusItems } = useSyllabi();

  if (!syllabusId) return null;
  const doc = state.syllabi.find((s) => s.id === syllabusId);
  if (!doc) return null;

  const selectedCount = doc.extractedItems.filter((i) => i.selected).length;

  return (
    <div
      className="fixed inset-0 z-50 bg-inverse-surface/50 flex items-center justify-center p-gutter-md"
      role="dialog"
      aria-modal="true"
      aria-labelledby="review-modal-title"
    >
      <div className="w-full max-w-2xl bg-surface-container-lowest border border-outline-variant rounded-md shadow-xl overflow-hidden">
        <header className="px-gutter-lg py-gutter-md border-b border-outline-variant flex items-center justify-between gap-gutter-sm">
          <div className="min-w-0">
            <h2 id="review-modal-title" className="font-title text-title-lg text-on-surface truncate">
              Review extracted dates · {doc.fileName}
            </h2>
            <p className="font-body text-body-sm text-on-surface-variant">
              {doc.courseCode} · {doc.courseTitle} — Select items to add to deadlines and weekly calendar
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close review modal"
            className="w-8 h-8 rounded inline-flex items-center justify-center text-on-surface-variant hover:bg-surface-container-low shrink-0"
          >
            <span className="material-symbols-outlined text-title-lg" aria-hidden="true">
              close
            </span>
          </button>
        </header>

        <div className="p-gutter-lg flex flex-col gap-gutter-md max-h-[60vh] overflow-y-auto">
          {doc.extractedItems.length === 0 ? (
            <p className="font-body text-body-md text-on-surface-variant">
              No pending items extracted for this syllabus.
            </p>
          ) : (
            <div className="flex flex-col divide-y divide-outline-variant">
              {doc.extractedItems.map((item) => (
                <label
                  key={item.id}
                  className="py-gutter-sm flex items-start justify-between gap-gutter-md cursor-pointer"
                >
                  <div className="flex items-start gap-gutter-sm min-w-0">
                    <input
                      type="checkbox"
                      checked={item.selected}
                      onChange={() => toggleExtractedItem(doc.id, item.id)}
                      className="mt-1 w-4 h-4 rounded-sm border-outline text-primary focus:ring-primary accent-primary shrink-0"
                    />
                    <div className="min-w-0">
                      <span className="block font-title text-title-md text-on-surface">
                        {item.title}
                      </span>
                      <span className="block font-body text-body-sm text-on-surface-variant">
                        {item.subtitle} · {item.type} · {item.estimatedMinutes}m prep
                      </span>
                    </div>
                  </div>
                  <span className="font-mono text-mono-sm text-primary tabular-nums shrink-0">
                    {item.dueDateLabel}
                    {item.timeLabel ? ` · ${item.timeLabel}` : ''}
                  </span>
                </label>
              ))}
            </div>
          )}
        </div>

        <footer className="px-gutter-lg py-gutter-md border-t border-outline-variant flex items-center justify-between gap-gutter-sm bg-surface-container-low">
          <span className="font-body text-body-sm text-on-surface-variant tabular-nums">
            {selectedCount} of {doc.extractedItems.length} selected
          </span>
          <div className="flex items-center gap-gutter-sm">
            <button
              type="button"
              onClick={onClose}
              className="px-gutter-md py-gutter-sm bg-surface-container-lowest text-on-surface border border-outline-variant rounded font-label text-label-lg hover:bg-surface-container"
            >
              Cancel
            </button>
            <button
              type="button"
              disabled={selectedCount === 0}
              onClick={() => {
                approveSyllabusItems(doc.id);
                onClose();
              }}
              className="px-gutter-md py-gutter-sm bg-primary text-on-primary rounded font-label text-label-lg hover:opacity-95 disabled:opacity-50"
            >
              Approve &amp; sync to schedule
            </button>
          </div>
        </footer>
      </div>
    </div>
  );
};
