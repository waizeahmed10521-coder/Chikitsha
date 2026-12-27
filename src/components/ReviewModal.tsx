import { FormEvent, useEffect, useState } from 'react';
import { X } from 'lucide-react';
import { PatientReview, TargetType, VisitType } from '../types';
import { DOCTORS } from '../data/doctors';
import { MEDICAL_INSTITUTIONS } from '../data/institutions';
import { StarRating } from './StarRating';
import { ReviewFormPayload } from '../hooks/useFirestoreData';

interface ReviewModalProps {
  open: boolean;
  onClose: () => void;
  onSubmit: (payload: ReviewFormPayload, editingId?: string) => Promise<void>;
  initialTarget?: {
    targetType: TargetType;
    targetId: string;
    targetName: string;
  };
  editingReview?: PatientReview | null;
}

const VISIT_TYPES: VisitType[] = [
  'OPD',
  'Chamber',
  'Emergency',
  'Inpatient',
  'Diagnostic',
  'Academic',
];

function currentYearMonth(): string {
  const d = new Date();
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  return `${y}-${m}`;
}

export function ReviewModal({
  open,
  onClose,
  onSubmit,
  initialTarget,
  editingReview,
}: ReviewModalProps) {
  const [targetType, setTargetType] = useState<TargetType>(
    editingReview?.targetType || initialTarget?.targetType || 'hospital',
  );
  const [targetId, setTargetId] = useState(
    editingReview?.targetId || initialTarget?.targetId || 'evercare-dhaka',
  );
  const [rating, setRating] = useState(editingReview?.rating || 5);
  const [waitTimeRating, setWaitTimeRating] = useState(editingReview?.waitTimeRating || 4);
  const [communicationRating, setCommunicationRating] = useState(
    editingReview?.communicationRating || 5,
  );
  const [title, setTitle] = useState(editingReview?.title || '');
  const [comment, setComment] = useState(editingReview?.comment || '');
  const [visitDate, setVisitDate] = useState(editingReview?.visitDate || currentYearMonth());
  const [department, setDepartment] = useState(editingReview?.department || '');
  const [visitType, setVisitType] = useState<VisitType>(editingReview?.visitType || 'OPD');
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (!open) return;
    if (editingReview) {
      setTargetType(editingReview.targetType);
      setTargetId(editingReview.targetId);
      setRating(editingReview.rating);
      setWaitTimeRating(editingReview.waitTimeRating);
      setCommunicationRating(editingReview.communicationRating);
      setTitle(editingReview.title);
      setComment(editingReview.comment);
      setVisitDate(editingReview.visitDate);
      setDepartment(editingReview.department);
      setVisitType(editingReview.visitType);
    } else if (initialTarget) {
      setTargetType(initialTarget.targetType);
      setTargetId(initialTarget.targetId);
      setRating(5);
      setWaitTimeRating(4);
      setCommunicationRating(5);
      setTitle('');
      setComment('');
      setVisitDate(currentYearMonth());
      setDepartment('');
      setVisitType(initialTarget.targetType === 'college' ? 'Academic' : initialTarget.targetType === 'doctor' ? 'Chamber' : 'OPD');
    } else {
      setTargetType('hospital');
      setTargetId('evercare-dhaka');
      setRating(5);
      setWaitTimeRating(4);
      setCommunicationRating(5);
      setTitle('');
      setComment('');
      setVisitDate(currentYearMonth());
      setDepartment('');
      setVisitType('OPD');
    }
    setError(null);
  }, [open, editingReview, initialTarget]);

  if (!open) return null;

  const targetOptions =
    targetType === 'doctor'
      ? DOCTORS.map((d) => ({ id: d.id, name: d.name }))
      : MEDICAL_INSTITUTIONS.filter((i) => i.category === targetType).map((i) => ({
          id: i.id,
          name: i.name,
        }));

  const selectedName =
    editingReview?.targetName ||
    targetOptions.find((t) => t.id === targetId)?.name ||
    initialTarget?.targetName ||
    '';

  const handleTypeSwitch = (nextType: TargetType) => {
    setTargetType(nextType);
    const list =
      nextType === 'doctor'
        ? DOCTORS.map((d) => d.id)
        : MEDICAL_INSTITUTIONS.filter((i) => i.category === nextType).map((i) => i.id);
    if (list.length > 0) setTargetId(list[0]);
    setVisitType(nextType === 'college' ? 'Academic' : nextType === 'doctor' ? 'Chamber' : 'OPD');
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);

    const trimmedTitle = title.trim();
    const trimmedComment = comment.trim();
    const trimmedDept = department.trim();
    const dateOk = /^[0-9]{4}-(0[1-9]|1[0-2])$/.test(visitDate.trim());

    if (trimmedTitle.length < 3 || trimmedTitle.length > 120) {
      setError('Review headline must be between 3 and 120 characters.');
      return;
    }
    if (trimmedComment.length < 10 || trimmedComment.length > 1500) {
      setError('Please share at least 10 characters (up to 1,500) about your experience.');
      return;
    }
    if (trimmedDept.length < 2 || trimmedDept.length > 80) {
      setError('Please specify the department or specialty visited (2–80 characters).');
      return;
    }
    if (!dateOk) {
      setError('Visit month must be formatted as YYYY-MM.');
      return;
    }
    if (!selectedName) {
      setError('Please select a doctor, hospital, or medical college.');
      return;
    }

    setSubmitting(true);
    try {
      await onSubmit(
        {
          targetType,
          targetId,
          targetName: selectedName,
          rating,
          waitTimeRating,
          communicationRating,
          title: trimmedTitle,
          comment: trimmedComment,
          visitDate: visitDate.trim(),
          department: trimmedDept,
          visitType,
        },
        editingReview?.id,
      );
      onClose();
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message.startsWith('{')
            ? 'Permission denied or invalid input. Please ensure you are signed in with a verified Google account.'
            : err.message
          : 'Could not save your review. Please try again.',
      );
    } finally {
      setSubmitting(false);
    }
  };

  const lockTarget = Boolean(editingReview || initialTarget);

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#1A1918]/50 backdrop-blur-[2px] p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="review-modal-title"
      onClick={onClose}
    >
      <div
        className="w-full max-w-xl max-h-[90vh] overflow-y-auto bg-[#FAF8F4] border border-[#E4DDD0] p-6 sm:p-8"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-4 pb-4 border-b border-[#E4DDD0]">
          <div>
            <p className="text-xs font-mono text-[#92400E] mb-1">
              {editingReview ? 'Edit Submission' : 'Public Patient Ledger'}
            </p>
            <h2 id="review-modal-title" className="text-2xl font-serif text-[#1A1918]">
              {editingReview ? 'Update Your Review' : 'Write a Patient Review'}
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close review dialog"
            className="p-2 text-[#5E5A52] hover:text-[#1A1918] transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="mt-6 space-y-5">
          {!lockTarget ? (
            <div className="space-y-4">
              <div>
                <label className="block text-xs font-medium text-[#5E5A52] mb-2">
                  Category
                </label>
                <div className="flex items-center gap-1 p-1 bg-[#F1EDE5] border border-[#E4DDD0]">
                  {(['hospital', 'college', 'doctor'] as TargetType[]).map((t) => (
                    <button
                      key={t}
                      type="button"
                      onClick={() => handleTypeSwitch(t)}
                      className={`flex-1 py-2 text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                        targetType === t
                          ? 'bg-white text-[#1A1918] border border-[#E4DDD0]'
                          : 'text-[#5E5A52] hover:text-[#1A1918]'
                      }`}
                    >
                      {t === 'hospital' ? 'Hospital' : t === 'college' ? 'Medical College' : 'Doctor'}
                    </button>
                  ))}
                </div>
              </div>
              <div>
                <label htmlFor="review-target-select" className="block text-xs font-medium text-[#5E5A52] mb-1.5">
                  Select {targetType === 'doctor' ? 'Physician' : targetType === 'college' ? 'Medical College' : 'Hospital'}
                </label>
                <select
                  id="review-target-select"
                  value={targetId}
                  onChange={(e) => setTargetId(e.target.value)}
                  className="w-full bg-white border border-[#E4DDD0] px-3 py-2.5 text-sm text-[#1A1918] focus:outline-none focus:border-[#14532D]"
                >
                  {targetOptions.map((opt) => (
                    <option key={opt.id} value={opt.id}>
                      {opt.name}
                    </option>
                  ))}
                </select>
              </div>
            </div>
          ) : (
            <div className="bg-[#F1EDE5] border border-[#E4DDD0] px-4 py-3">
              <p className="text-xs text-[#5E5A52]">
                Reviewing {targetType === 'college' ? 'Medical College' : targetType === 'doctor' ? 'Doctor' : 'Hospital'}
              </p>
              <p className="font-serif text-lg text-[#1A1918] mt-0.5">{selectedName}</p>
            </div>
          )}

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-1">
            <div>
              <span className="block text-xs font-medium text-[#5E5A52] mb-1.5">Overall Rating</span>
              <StarRating value={rating} size="md" interactive onChange={setRating} />
            </div>
            <div>
              <span className="block text-xs font-medium text-[#5E5A52] mb-1.5">Wait Time / Queue</span>
              <StarRating value={waitTimeRating} size="md" interactive onChange={setWaitTimeRating} />
            </div>
            <div>
              <span className="block text-xs font-medium text-[#5E5A52] mb-1.5">Communication</span>
              <StarRating value={communicationRating} size="md" interactive onChange={setCommunicationRating} />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div className="sm:col-span-1">
              <label htmlFor="review-visit-type" className="block text-xs font-medium text-[#5E5A52] mb-1.5">
                Visit Type
              </label>
              <select
                id="review-visit-type"
                value={visitType}
                onChange={(e) => setVisitType(e.target.value as VisitType)}
                className="w-full bg-white border border-[#E4DDD0] px-3 py-2 text-sm text-[#1A1918] focus:outline-none focus:border-[#14532D]"
              >
                {VISIT_TYPES.map((vt) => (
                  <option key={vt} value={vt}>
                    {vt}
                  </option>
                ))}
              </select>
            </div>
            <div className="sm:col-span-1">
              <label htmlFor="review-visit-date" className="block text-xs font-medium text-[#5E5A52] mb-1.5">
                Month Visited
              </label>
              <input
                id="review-visit-date"
                type="month"
                value={visitDate}
                onChange={(e) => setVisitDate(e.target.value)}
                required
                className="w-full bg-white border border-[#E4DDD0] px-3 py-2 text-sm font-mono text-[#1A1918] focus:outline-none focus:border-[#14532D]"
              />
            </div>
            <div className="sm:col-span-1">
              <label htmlFor="review-department" className="block text-xs font-medium text-[#5E5A52] mb-1.5">
                Department
              </label>
              <input
                id="review-department"
                type="text"
                maxLength={80}
                placeholder="e.g. Cardiology"
                value={department}
                onChange={(e) => setDepartment(e.target.value)}
                required
                className="w-full bg-white border border-[#E4DDD0] px-3 py-2 text-sm text-[#1A1918] placeholder:text-[#5E5A52]/60 focus:outline-none focus:border-[#14532D]"
              />
            </div>
          </div>

          <div>
            <label htmlFor="review-title" className="block text-xs font-medium text-[#5E5A52] mb-1.5">
              Headline Summary
            </label>
            <input
              id="review-title"
              type="text"
              maxLength={120}
              placeholder="Summarize your care or academic experience"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              required
              className="w-full bg-white border border-[#E4DDD0] px-3 py-2.5 text-sm text-[#1A1918] placeholder:text-[#5E5A52]/60 focus:outline-none focus:border-[#14532D]"
            />
          </div>

          <div>
            <div className="flex items-center justify-between mb-1.5">
              <label htmlFor="review-comment" className="text-xs font-medium text-[#5E5A52]">
                Detailed Experience
              </label>
              <span className="text-[11px] font-mono text-[#5E5A52] tabular-nums">
                {comment.length}/1500
              </span>
            </div>
            <textarea
              id="review-comment"
              rows={4}
              maxLength={1500}
              placeholder="Describe diagnosis clarity, waiting room management, hygiene, cost transparency, or academic mentorship..."
              value={comment}
              onChange={(e) => setComment(e.target.value)}
              required
              className="w-full bg-white border border-[#E4DDD0] px-3 py-2.5 text-sm text-[#1A1918] placeholder:text-[#5E5A52]/60 leading-relaxed focus:outline-none focus:border-[#14532D]"
            />
          </div>

          <p className="text-xs text-[#5E5A52]">
            Published publicly under your display name only. No email or private contact info is ever exposed.
          </p>

          {error && (
            <div className="bg-[#9A3412]/10 border border-[#9A3412]/30 px-4 py-2.5 text-xs text-[#9A3412]" role="alert">
              {error}
            </div>
          )}

          <div className="flex items-center justify-end gap-3 pt-2 border-t border-[#E4DDD0]">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2.5 text-xs font-medium text-[#5E5A52] hover:text-[#1A1918] cursor-pointer whitespace-nowrap shrink-0"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={submitting}
              className="px-5 py-2.5 bg-[#14532D] hover:bg-[#0F3F22] text-white text-xs font-medium transition-colors disabled:opacity-60 cursor-pointer whitespace-nowrap shrink-0"
            >
              {submitting ? 'Saving...' : editingReview ? 'Save Changes' : 'Publish Review'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
