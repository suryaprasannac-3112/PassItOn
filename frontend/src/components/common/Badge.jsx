import React from 'react';

const styles = {
  // Category styles
  TEXTBOOK: 'bg-blue-50 text-blue-800 border-blue-200',
  LECTURE_NOTES: 'bg-emerald-50 text-emerald-800 border-emerald-200',
  LAB_HARDWARE: 'bg-amber-50 text-amber-900 border-amber-200',
  EXAM_PAPER: 'bg-indigo-50 text-indigo-800 border-indigo-200',
  STUDY_GUIDE: 'bg-slate-100 text-slate-800 border-slate-200',
  ONLINE_COURSE: 'bg-purple-50 text-purple-800 border-purple-200',

  // Listing types
  DIGITAL_DOWNLOAD: 'bg-cyan-50 text-cyan-800 border-cyan-200',
  PHYSICAL_BORROW: 'bg-teal-50 text-teal-800 border-teal-200',
  PHYSICAL_EXCHANGE: 'bg-violet-50 text-violet-800 border-violet-200',
  PHYSICAL_BUY: 'bg-orange-50 text-orange-900 border-orange-200',
  PAID_COURSE: 'bg-emerald-50 text-emerald-800 border-emerald-300 font-semibold',

  // Availability & State Machine Statuses
  AVAILABLE: 'bg-emerald-50 text-emerald-800 border-emerald-200',
  RESERVED: 'bg-amber-50 text-amber-900 border-amber-200',
  BORROWED: 'bg-slate-100 text-slate-700 border-slate-300',
  EXCHANGED: 'bg-zinc-100 text-zinc-700 border-zinc-300',

  REQUESTED: 'bg-yellow-50 text-yellow-800 border-yellow-200',
  PENDING: 'bg-yellow-50 text-yellow-800 border-yellow-200',
  ACCEPTED: 'bg-blue-50 text-blue-800 border-blue-200',
  READY_FOR_EXCHANGE: 'bg-amber-50 text-amber-900 border-amber-200',
  HANDOVER_PENDING: 'bg-amber-50 text-amber-900 border-amber-200',
  RETURN_INITIATED: 'bg-purple-50 text-purple-800 border-purple-200',
  RETURNED: 'bg-emerald-50 text-emerald-800 border-emerald-200',
  COMPLETED: 'bg-emerald-50 text-emerald-800 border-emerald-200',
  DECLINED: 'bg-rose-50 text-rose-800 border-rose-200',
  REJECTED: 'bg-rose-50 text-rose-800 border-rose-200',
  CANCELLED: 'bg-slate-100 text-slate-600 border-slate-300',

  // Condition
  NEW: 'bg-emerald-50 text-emerald-800 border-emerald-200',
  LIKE_NEW: 'bg-emerald-50 text-emerald-800 border-emerald-200',
  GOOD: 'bg-blue-50 text-blue-800 border-blue-200',
  FAIR: 'bg-amber-50 text-amber-900 border-amber-200',
  NOT_APPLICABLE: 'bg-slate-50 text-slate-600 border-slate-200',

  // Neutral default
  default: 'bg-slate-100 text-slate-800 border-slate-200',
};

const labels = {
  TEXTBOOK: 'Textbook',
  LECTURE_NOTES: 'Lecture Notes',
  LAB_HARDWARE: 'Lab Hardware',
  EXAM_PAPER: 'Exam Papers',
  STUDY_GUIDE: 'Study Guide',
  ONLINE_COURSE: 'Online Course',

  DIGITAL_DOWNLOAD: 'Free Download',
  PHYSICAL_BORROW: 'Borrow (P2P)',
  PHYSICAL_EXCHANGE: 'Exchange Swap',
  PHYSICAL_BUY: 'Student Sale',
  PAID_COURSE: 'Paid Course / Masterclass',

  AVAILABLE: 'Available',
  RESERVED: 'Reserved',
  BORROWED: 'Currently Borrowed',
  EXCHANGED: 'Exchanged',

  REQUESTED: 'Requested',
  PENDING: 'Pending Review',
  ACCEPTED: 'Accepted',
  READY_FOR_EXCHANGE: 'Ready for Exchange (OTP)',
  HANDOVER_PENDING: 'Handover Pending (OTP)',
  RETURN_INITIATED: 'Return Initiated',
  RETURNED: 'Returned',
  COMPLETED: 'Completed (Verified)',
  DECLINED: 'Declined',
  REJECTED: 'Rejected',
  CANCELLED: 'Cancelled',

  NEW: 'Condition: New',
  LIKE_NEW: 'Condition: Like New',
  GOOD: 'Condition: Good',
  FAIR: 'Condition: Fair',
  NOT_APPLICABLE: 'Digital Format',
};

export default function Badge({ variant, children, className = '' }) {
  const badgeStyle = styles[variant] || styles.default;
  const content = children || labels[variant] || variant;

  return (
    <span
      className={`inline-flex items-center px-2.5 py-0.5 rounded text-xs font-medium border ${badgeStyle} ${className}`}
    >
      {content}
    </span>
  );
}
