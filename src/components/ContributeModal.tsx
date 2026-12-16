import React, { useState, useRef, useMemo, useEffect } from 'react';
import { createPortal } from 'react-dom';
import {
  X,
  UploadCloud,
  Link as LinkIcon,
  CheckCircle2,
  AlertCircle,
  Sparkles,
  Send,
  Loader2,
  FileCheck,
} from 'lucide-react';
import { useData } from '../context/DataContext';
import { ResourceType } from '../types';
import { cn } from '@/lib/utils';

interface ContributeModalProps {
  isOpen: boolean;
  onClose: () => void;
  preselectedCourseId?: string;
}

export const ContributeModal: React.FC<ContributeModalProps> = ({
  isOpen,
  onClose,
  preselectedCourseId
}) => {
  const { courses, departments, submitContribution } = useData();

  const [submissionType, setSubmissionType] = useState<'link' | 'file'>('link');

  const activeDepartments = useMemo(() => {
    const list = departments.filter(d =>
      courses.some(c => c.department.toLowerCase() === d.code.toLowerCase())
    );
    return list.length > 0 ? list : departments;
  }, [departments, courses]);

  const [contributorName, setContributorName] = useState('');
  const [department, setDepartment] = useState(() => {
    if (preselectedCourseId) {
      const found = courses.find(c => c.id === preselectedCourseId);
      if (found) return found.department;
    }
    return activeDepartments[0]?.code || 'CSE';
  });
  const [batch, setBatch] = useState('');
  const [socialType, setSocialType] = useState<'facebook' | 'linkedin' | 'github' | 'email'>('facebook');
  const [profileUrl, setProfileUrl] = useState('');

  const availableCourses = useMemo(() => {
    return courses.filter(c => c.department.toLowerCase() === department.toLowerCase());
  }, [courses, department]);

  const [selectedCourseId, setSelectedCourseId] = useState<string>(preselectedCourseId || (availableCourses[0]?.id || (courses[0]?.id || '')));
  const [customCourseCode, setCustomCourseCode] = useState('');
  const [customCourseTitle, setCustomCourseTitle] = useState('');

  useEffect(() => {
    if (preselectedCourseId) {
      const found = courses.find(c => c.id === preselectedCourseId);
      if (found) {
        setDepartment(found.department);
        setSelectedCourseId(found.id);
        return;
      }
    }

    if (activeDepartments.length > 0 && !activeDepartments.some(d => d.code.toLowerCase() === department.toLowerCase())) {
      setDepartment(activeDepartments[0].code);
    }
  }, [preselectedCourseId, courses, activeDepartments]);

  useEffect(() => {
    if (selectedCourseId !== 'other' && !availableCourses.some(c => c.id === selectedCourseId)) {
      if (availableCourses.length > 0) {
        setSelectedCourseId(availableCourses[0].id);
      } else {
        setSelectedCourseId('other');
      }
    }
  }, [availableCourses, selectedCourseId]);

  // Close on Escape
  useEffect(() => {
    if (!isOpen) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [isOpen, onClose]);

  const [resourceType, setResourceType] = useState<ResourceType>('handnote');
  const [trimesterCode, setTrimesterCode] = useState('Fall 2024');
  const [notes, setNotes] = useState('');

  const [driveLink, setDriveLink] = useState('');

  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [dragActive, setDragActive] = useState(false);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isSuccess, setIsSuccess] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  if (!isOpen) return null;

  const handleDrag = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === 'dragenter' || e.type === 'dragover') {
      setDragActive(true);
    } else if (e.type === 'dragleave') {
      setDragActive(false);
    }
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      handleFileSelected(e.dataTransfer.files[0]);
    }
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      handleFileSelected(e.target.files[0]);
    }
  };

  const handleFileSelected = (file: File) => {
    const maxSize = 50 * 1024 * 1024;
    if (file.size > maxSize) {
      setErrorMessage('Max direct upload size is 50 MB. For larger files, use the Drive Link option.');
      return;
    }
    setErrorMessage(null);
    setSelectedFile(file);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage(null);

    if (!contributorName.trim()) {
      setErrorMessage('Please enter your name.');
      return;
    }

    let finalCode = '';
    let finalTitle = '';
    let finalCourseId = selectedCourseId;

    if (selectedCourseId === 'other') {
      if (!customCourseCode.trim() || !customCourseTitle.trim()) {
        setErrorMessage('Please enter both Course Code and Title.');
        return;
      }
      finalCode = customCourseCode.trim().toUpperCase();
      finalTitle = customCourseTitle.trim();
      finalCourseId = undefined as any;
    } else {
      const found = courses.find(c => c.id === selectedCourseId);
      if (found) {
        finalCode = found.code;
        finalTitle = found.title;
      } else {
        setErrorMessage('Please select a course.');
        return;
      }
    }

    if (submissionType === 'link') {
      if (!driveLink.trim()) {
        setErrorMessage('Please paste a Google Drive or public link.');
        return;
      }
    } else {
      if (!selectedFile) {
        setErrorMessage('Please select a file to upload.');
        return;
      }
    }

    setIsSubmitting(true);

    try {
      const derivedTerm = resourceType === 'question_mid' ? 'Mid'
        : resourceType === 'question_final' ? 'Final'
        : resourceType === 'ct' ? 'CT'
        : undefined;

      const res = await submitContribution(
        {
          contributorName: contributorName.trim(),
          department,
          batch: batch.trim() || 'UIUian',
          profileUrl: profileUrl.trim() || undefined,
          socialType,
          courseId: finalCourseId,
          courseCode: finalCode,
          courseTitle: finalTitle,
          resourceType,
          trimesterCode: trimesterCode.trim() || undefined,
          term: derivedTerm,
          submissionType,
          fileUrl: submissionType === 'link' ? driveLink.trim() : undefined,
          notes: notes.trim() || undefined
        },
        submissionType === 'file' && selectedFile ? selectedFile : undefined
      );

      if (res.success) {
        setIsSuccess(true);
        setTimeout(() => {
          setIsSuccess(false);
          onClose();
        }, 2600);
      } else {
        setErrorMessage(res.error || 'Submission failed. Please try again.');
      }
    } catch (err: any) {
      setErrorMessage(err?.message || 'An error occurred during submission.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const inputClass =
    'glass-input w-full rounded-lg px-3 py-2 text-xs text-foreground placeholder:text-muted-foreground/75 transition-colors focus:border-primary/60 focus:outline-none focus:ring-2 focus:ring-primary/20';

  const labelClass = 'mb-1 block text-[11px] font-semibold text-muted-foreground';

  return createPortal(
    <div
      className="overlay-scrim fixed inset-0 z-[100] flex items-center justify-center overflow-y-auto p-4 sm:p-6"
      onClick={onClose}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="glass-panel-strong relative my-auto w-full max-w-3xl rounded-2xl p-5 sm:p-6"
      >
        <button
          type="button"
          onClick={onClose}
          className="modal-close-btn absolute right-4 top-4 h-8 w-8"
          aria-label="Close modal"
        >
          <X className="h-4 w-4" />
        </button>

        {isSuccess ? (
          <div className="space-y-3 py-10 text-center">
            <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-xl bg-success/15 text-success">
              <CheckCircle2 className="h-7 w-7" />
            </div>
            <h3 className="font-display text-xl font-bold text-card-foreground">
              Contribution Submitted
            </h3>
            <p className="mx-auto max-w-sm text-sm text-muted-foreground">
              Thanks, <span className="font-semibold text-primary">{contributorName}</span>. Your note will go live after quick verification.
            </p>
          </div>
        ) : (
          <div>
            {/* Compact Header + Inline Mode Toggle */}
            <div className="mb-5 flex flex-col gap-3 border-b border-border/40 pb-4 pr-10 sm:flex-row sm:items-center sm:justify-between">
              <div className="flex items-center gap-2.5">
                <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-primary/14 text-primary">
                  <Sparkles className="h-4 w-4" />
                </div>
                <div>
                  <h3 className="font-display text-base font-bold text-card-foreground sm:text-lg">
                    Contribute Notes
                  </h3>
                  <p className="text-xs text-muted-foreground">
                    Share handnotes, exam solves, or CTs
                  </p>
                </div>
              </div>

              <div className="glass-pill inline-grid grid-cols-2 gap-1 self-start rounded-lg p-1 sm:self-auto">
                <button
                  type="button"
                  onClick={() => {
                    setSubmissionType('link');
                    setErrorMessage(null);
                  }}
                  className={cn(
                    'flex cursor-pointer items-center justify-center gap-1.5 rounded-md px-3 py-1.5 text-xs font-semibold transition-colors',
                    submissionType === 'link'
                      ? 'btn-radial-secondary text-secondary-foreground'
                      : 'text-muted-foreground hover:text-foreground'
                  )}
                >
                  <LinkIcon className="h-3.5 w-3.5" />
                  <span>Drive Link</span>
                </button>

                <button
                  type="button"
                  onClick={() => {
                    setSubmissionType('file');
                    setErrorMessage(null);
                  }}
                  className={cn(
                    'flex cursor-pointer items-center justify-center gap-1.5 rounded-md px-3 py-1.5 text-xs font-semibold transition-colors',
                    submissionType === 'file'
                      ? 'btn-radial-secondary text-secondary-foreground'
                      : 'text-muted-foreground hover:text-foreground'
                  )}
                >
                  <UploadCloud className="h-3.5 w-3.5" />
                  <span>Upload PDF</span>
                </button>
              </div>
            </div>

            {errorMessage && (
              <div className="mb-4 flex items-center gap-2 rounded-lg border border-error/30 bg-error/12 px-3 py-2 text-xs font-medium text-error">
                <AlertCircle className="h-4 w-4 shrink-0" />
                <span>{errorMessage}</span>
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-5">
              {/* Wide 2-Column Minimal Layout */}
              <div className="grid grid-cols-1 gap-5 md:grid-cols-2 md:gap-6">
                {/* Left Column: Material Details */}
                <div className="space-y-3.5">
                  <div className="font-mono text-[10px] font-bold uppercase tracking-wider text-muted-foreground">
                    Material
                  </div>

                  <div>
                    <label className={labelClass}>Course *</label>
                    <select
                      value={selectedCourseId}
                      onChange={(e) => setSelectedCourseId(e.target.value)}
                      className={inputClass}
                    >
                      {availableCourses.map((c) => (
                        <option key={c.id} value={c.id}>
                          {c.code} — {c.title}
                        </option>
                      ))}
                      <option value="other">+ Other course</option>
                    </select>
                  </div>

                  {selectedCourseId === 'other' && (
                    <div className="grid grid-cols-2 gap-2.5">
                      <div>
                        <label className={labelClass}>Code *</label>
                        <input
                          type="text"
                          placeholder="CSE 1115"
                          value={customCourseCode}
                          onChange={(e) => setCustomCourseCode(e.target.value)}
                          className={inputClass}
                        />
                      </div>
                      <div>
                        <label className={labelClass}>Title *</label>
                        <input
                          type="text"
                          placeholder="OOP"
                          value={customCourseTitle}
                          onChange={(e) => setCustomCourseTitle(e.target.value)}
                          className={inputClass}
                        />
                      </div>
                    </div>
                  )}

                  <div className="grid grid-cols-2 gap-2.5">
                    <div>
                      <label className={labelClass}>Type *</label>
                      <select
                        value={resourceType}
                        onChange={(e) => setResourceType(e.target.value as ResourceType)}
                        className={inputClass}
                      >
                        <option value="handnote">Handnotes</option>
                        <option value="question_mid">Mid Ques / Solve</option>
                        <option value="question_final">Final Ques / Solve</option>
                        <option value="ct">CT Ques / Solve</option>
                        <option value="assignment">Assignment</option>
                        <option value="lab_report">Lab Report</option>
                        <option value="cheatsheet">Cheat Sheet</option>
                      </select>
                    </div>

                    <div>
                      <label className={labelClass}>Trimester</label>
                      <input
                        type="text"
                        placeholder="Fall 2024"
                        value={trimesterCode}
                        onChange={(e) => setTrimesterCode(e.target.value)}
                        className={inputClass}
                      />
                    </div>
                  </div>

                  {submissionType === 'link' ? (
                    <div>
                      <label className={labelClass}>Drive / Public Link *</label>
                      <div className="relative">
                        <LinkIcon className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-muted-foreground" />
                        <input
                          type="url"
                          required
                          placeholder="https://drive.google.com/file/d/..."
                          value={driveLink}
                          onChange={(e) => setDriveLink(e.target.value)}
                          className="glass-input w-full rounded-lg py-2 pl-8 pr-3 text-xs text-foreground placeholder:text-muted-foreground/75 transition-colors focus:border-primary/60 focus:outline-none focus:ring-2 focus:ring-primary/20"
                        />
                      </div>
                      <p className="mt-1 text-[11px] text-muted-foreground">
                        Set access to &quot;Anyone with the link can view&quot;.
                      </p>
                    </div>
                  ) : (
                    <div>
                      <label className={labelClass}>File (PDF / Doc / Image) *</label>
                      <input
                        ref={fileInputRef}
                        type="file"
                        accept=".pdf,.doc,.docx,.png,.jpg,.jpeg"
                        className="hidden"
                        onChange={handleFileChange}
                      />
                      {selectedFile ? (
                        <div className="glass-pill flex items-center justify-between rounded-lg p-2.5">
                          <div className="flex items-center gap-2.5 truncate">
                            <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-primary/14 text-primary">
                              <FileCheck className="h-4 w-4" />
                            </div>
                            <div className="truncate">
                              <div className="truncate text-xs font-semibold text-foreground">
                                {selectedFile.name}
                              </div>
                              <div className="font-mono text-[10px] text-muted-foreground">
                                {(selectedFile.size / (1024 * 1024)).toFixed(2)} MB
                              </div>
                            </div>
                          </div>
                          <button
                            type="button"
                            onClick={() => setSelectedFile(null)}
                            className="modal-close-btn h-7 w-7 shrink-0"
                            aria-label="Remove selected file"
                          >
                            <X className="h-3.5 w-3.5" />
                          </button>
                        </div>
                      ) : (
                        <div
                          onDragEnter={handleDrag}
                          onDragLeave={handleDrag}
                          onDragOver={handleDrag}
                          onDrop={handleDrop}
                          onClick={() => fileInputRef.current?.click()}
                          className={cn(
                            'cursor-pointer rounded-xl border border-dashed px-4 py-4 text-center transition-colors',
                            dragActive
                              ? 'border-primary bg-primary/10'
                              : 'border-border/80 bg-background/40 hover:border-primary/60'
                          )}
                        >
                          <UploadCloud className="mx-auto mb-1.5 h-6 w-6 text-primary" />
                          <p className="text-xs font-semibold text-foreground">
                            Click or drop file here
                          </p>
                          <p className="mt-0.5 text-[10px] text-muted-foreground">
                            Max 50 MB
                          </p>
                        </div>
                      )}
                    </div>
                  )}
                </div>

                {/* Right Column: Contributor Credit */}
                <div className="space-y-3.5 md:border-l md:border-border/40 md:pl-6">
                  <div className="font-mono text-[10px] font-bold uppercase tracking-wider text-muted-foreground">
                    Your Credit
                  </div>

                  <div>
                    <label className={labelClass}>Full Name *</label>
                    <input
                      type="text"
                      required
                      placeholder="Your name"
                      value={contributorName}
                      onChange={(e) => setContributorName(e.target.value)}
                      className={inputClass}
                    />
                  </div>

                  <div className="grid grid-cols-3 gap-2.5">
                    <div className="col-span-2">
                      <label className={labelClass}>Department *</label>
                      <select
                        value={department}
                        onChange={(e) => setDepartment(e.target.value)}
                        className={inputClass}
                      >
                        {activeDepartments.map((d) => (
                          <option key={d.code} value={d.code}>
                            {d.shortName} ({d.code})
                          </option>
                        ))}
                      </select>
                    </div>

                    <div>
                      <label className={labelClass}>Batch</label>
                      <input
                        type="text"
                        placeholder="231"
                        value={batch}
                        onChange={(e) => setBatch(e.target.value)}
                        className={inputClass}
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-3 gap-2.5">
                    <div>
                      <label className={labelClass}>Social</label>
                      <select
                        value={socialType}
                        onChange={(e) => setSocialType(e.target.value as any)}
                        className={inputClass}
                      >
                        <option value="facebook">Facebook</option>
                        <option value="linkedin">LinkedIn</option>
                        <option value="github">GitHub</option>
                        <option value="email">Email</option>
                      </select>
                    </div>

                    <div className="col-span-2">
                      <label className={labelClass}>Profile URL (optional)</label>
                      <input
                        type="text"
                        placeholder="https://..."
                        value={profileUrl}
                        onChange={(e) => setProfileUrl(e.target.value)}
                        className={inputClass}
                      />
                    </div>
                  </div>

                  <div>
                    <label className={labelClass}>Notes (optional)</label>
                    <input
                      type="text"
                      placeholder="Instructor, topic, or Q1–Q4 solve..."
                      value={notes}
                      onChange={(e) => setNotes(e.target.value)}
                      className={inputClass}
                    />
                  </div>
                </div>
              </div>

              {/* Footer Actions */}
              <div className="flex items-center justify-end gap-2.5 border-t border-border/40 pt-4">
                <button
                  type="button"
                  onClick={onClose}
                  disabled={isSubmitting}
                  className="glass-pill cursor-pointer rounded-lg px-4 py-2 text-xs font-semibold text-foreground transition-colors hover:border-primary/40 disabled:opacity-50"
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="btn-radial-primary inline-flex cursor-pointer items-center gap-2 rounded-lg px-5 py-2 text-xs font-semibold disabled:opacity-50"
                >
                  {isSubmitting ? (
                    <>
                      <Loader2 className="h-3.5 w-3.5 animate-spin" />
                      <span>Submitting...</span>
                    </>
                  ) : (
                    <>
                      <Send className="h-3.5 w-3.5" />
                      <span>Submit</span>
                    </>
                  )}
                </button>
              </div>
            </form>
          </div>
        )}
      </div>
    </div>,
    document.body
  );
};
