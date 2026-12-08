import React, { useState } from 'react';
import Modal from './common/Modal';
import Button from './common/Button';
import Input from './common/Input';
import {
  CreditCard,
  CheckCircle2,
  Lock,
  Sparkles,
  GraduationCap,
  Download,
  FileCheck,
  ShieldCheck,
  QrCode
} from 'lucide-react';

export default function CourseEnrollmentModal({
  isOpen,
  onClose,
  course,
  onEnrollmentSuccess,
}) {
  const [paymentMethod, setPaymentMethod] = useState('UPI'); // 'UPI', 'CAMPUS_CARD', 'CARD'
  const [upiId, setUpiId] = useState('');
  const [cardNumber, setCardNumber] = useState('');
  const [cardExpiry, setCardExpiry] = useState('');
  const [cardCvv, setCardCvv] = useState('');
  const [studentIdNumber, setStudentIdNumber] = useState('');

  const [processing, setProcessing] = useState(false);
  const [successData, setSuccessData] = useState(null);
  const [error, setError] = useState(null);

  if (!course) return null;

  const handleEnroll = async (e) => {
    e.preventDefault();
    setProcessing(true);
    setError(null);

    // Simulate secure campus gateway transaction
    setTimeout(() => {
      setProcessing(false);
      const enrollmentRecord = {
        courseId: course.id,
        courseTitle: course.title,
        courseCode: course.courseCode,
        department: course.department,
        price: course.price || 499.0,
        enrolledAt: new Date().toISOString(),
        enrollmentId: `ENR-${Math.floor(100000 + Math.random() * 900000)}`,
        paymentMethod,
        transactionRef: `TXN-${Date.now().toString(36).toUpperCase()}`,
      };

      // Save to localStorage
      try {
        const existing = JSON.parse(localStorage.getItem('passiton_enrolled_courses') || '[]');
        const updated = [...existing.filter((c) => c.courseId !== course.id), enrollmentRecord];
        localStorage.setItem('passiton_enrolled_courses', JSON.stringify(updated));
      } catch (err) {
        console.error('Failed to save enrollment locally:', err);
      }

      setSuccessData(enrollmentRecord);
      if (onEnrollmentSuccess) {
        onEnrollmentSuccess(enrollmentRecord);
      }
    }, 1200);
  };

  const handleClose = () => {
    setSuccessData(null);
    setError(null);
    onClose();
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={handleClose}
      title={successData ? 'Enrollment Confirmed!' : `Enroll in ${course.courseCode} Masterclass`}
      description={
        successData
          ? 'You have verified academic access to this paid course.'
          : 'Complete payment via authorized campus gateway to unlock full curriculum and materials.'
      }
      maxWidth="max-w-md"
    >
      {successData ? (
        <div className="space-y-5 text-center py-2">
          <div className="w-14 h-14 bg-emerald-100 text-emerald-600 rounded-full flex items-center justify-center mx-auto shadow-sm">
            <CheckCircle2 className="w-8 h-8" />
          </div>

          <div className="space-y-1">
            <h3 className="text-base font-bold text-slate-900">
              Welcome to the Masterclass!
            </h3>
            <p className="text-xs text-slate-600">
              Your registration for <strong>{course.title}</strong> is active.
            </p>
          </div>

          <div className="bg-slate-50 border border-slate-200 rounded-lg p-4 text-left text-xs space-y-2">
            <div className="flex justify-between">
              <span className="text-slate-500">Enrollment ID:</span>
              <span className="font-mono font-bold text-blue-700">{successData.enrollmentId}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-500">Transaction Ref:</span>
              <span className="font-mono text-slate-700">{successData.transactionRef}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-500">Amount Paid:</span>
              <span className="font-bold text-emerald-700">₹{Number(successData.price).toFixed(2)}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-500">Department:</span>
              <span className="text-slate-800">{successData.department}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-500">Access Status:</span>
              <span className="inline-flex items-center gap-1 font-semibold text-emerald-700">
                <ShieldCheck className="w-3.5 h-3.5 text-emerald-600" />
                Full Lifetime Access Unlocked
              </span>
            </div>
          </div>

          <div className="p-3 bg-blue-50 border border-blue-200 rounded-lg text-left flex items-start gap-2.5">
            <GraduationCap className="w-5 h-5 text-blue-700 shrink-0 mt-0.5" />
            <div className="text-xs text-blue-900 space-y-0.5">
              <p className="font-semibold">Course Access Active</p>
              <p className="text-blue-700">
                You can now stream video lessons, download project archives, and generate AI flashcards from this resource.
              </p>
            </div>
          </div>

          <Button variant="primary" size="md" className="w-full" onClick={handleClose}>
            Access Course Materials Now
          </Button>
        </div>
      ) : (
        <form onSubmit={handleEnroll} className="space-y-4">
          {error && (
            <div className="p-3 bg-red-50 border border-red-200 text-xs text-red-700 rounded-md">
              {error}
            </div>
          )}

          {/* Course Summary Card */}
          <div className="bg-slate-50 border border-slate-200 rounded-lg p-3.5 flex items-center justify-between">
            <div className="space-y-0.5">
              <span className="font-mono text-[10px] font-bold text-blue-700 bg-blue-100 px-1.5 py-0.5 rounded">
                {course.courseCode}
              </span>
              <h4 className="text-xs font-bold text-slate-900 line-clamp-1">{course.title}</h4>
              <p className="text-[11px] text-slate-500">{course.department}</p>
            </div>
            <div className="text-right">
              <span className="text-[10px] uppercase font-bold text-slate-400 block">Total Fee</span>
              <span className="text-base font-bold text-emerald-700 font-mono">
                ₹{course.price ? Number(course.price).toFixed(2) : '499.00'}
              </span>
            </div>
          </div>

          {/* Payment Method Selector */}
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1.5">
              Select Payment Method
            </label>
            <div className="grid grid-cols-3 gap-2">
              <button
                type="button"
                onClick={() => setPaymentMethod('UPI')}
                className={`p-2.5 rounded-lg border text-xs font-medium flex flex-col items-center gap-1 transition-all ${
                  paymentMethod === 'UPI'
                    ? 'border-blue-600 bg-blue-50/70 text-blue-900 shadow-xs'
                    : 'border-slate-200 hover:bg-slate-50 text-slate-700'
                }`}
              >
                <QrCode className="w-4 h-4 text-blue-600" />
                <span>UPI / QR</span>
              </button>

              <button
                type="button"
                onClick={() => setPaymentMethod('CAMPUS_CARD')}
                className={`p-2.5 rounded-lg border text-xs font-medium flex flex-col items-center gap-1 transition-all ${
                  paymentMethod === 'CAMPUS_CARD'
                    ? 'border-blue-600 bg-blue-50/70 text-blue-900 shadow-xs'
                    : 'border-slate-200 hover:bg-slate-50 text-slate-700'
                }`}
              >
                <GraduationCap className="w-4 h-4 text-purple-600" />
                <span>Campus ID</span>
              </button>

              <button
                type="button"
                onClick={() => setPaymentMethod('CARD')}
                className={`p-2.5 rounded-lg border text-xs font-medium flex flex-col items-center gap-1 transition-all ${
                  paymentMethod === 'CARD'
                    ? 'border-blue-600 bg-blue-50/70 text-blue-900 shadow-xs'
                    : 'border-slate-200 hover:bg-slate-50 text-slate-700'
                }`}
              >
                <CreditCard className="w-4 h-4 text-emerald-600" />
                <span>Debit / Card</span>
              </button>
            </div>
          </div>

          {/* Conditional Method Inputs */}
          {paymentMethod === 'UPI' && (
            <div className="space-y-2 bg-slate-50 p-3 rounded-lg border border-slate-200 text-xs">
              <Input
                label="Virtual Payment Address (VPA / UPI ID)"
                placeholder="yourname@okaxis or yourname@paytm"
                value={upiId}
                onChange={(e) => setUpiId(e.target.value)}
                helperText="Simulated sandbox gateway. Enter any UPI ID to confirm."
                required
              />
            </div>
          )}

          {paymentMethod === 'CAMPUS_CARD' && (
            <div className="space-y-2 bg-slate-50 p-3 rounded-lg border border-slate-200 text-xs">
              <Input
                label="Institutional Student Roll / Card Number"
                placeholder="e.g. CS2024-8842"
                value={studentIdNumber}
                onChange={(e) => setStudentIdNumber(e.target.value)}
                helperText="Tuition balance or semester debit account."
                required
              />
            </div>
          )}

          {paymentMethod === 'CARD' && (
            <div className="space-y-3 bg-slate-50 p-3 rounded-lg border border-slate-200 text-xs">
              <Input
                label="Card Number"
                placeholder="•••• •••• •••• ••••"
                value={cardNumber}
                onChange={(e) => setCardNumber(e.target.value)}
                required
              />
              <div className="grid grid-cols-2 gap-2">
                <Input
                  label="Expiry (MM/YY)"
                  placeholder="12/28"
                  value={cardExpiry}
                  onChange={(e) => setCardExpiry(e.target.value)}
                  required
                />
                <Input
                  label="CVV"
                  placeholder="•••"
                  type="password"
                  maxLength={4}
                  value={cardCvv}
                  onChange={(e) => setCardCvv(e.target.value)}
                  required
                />
              </div>
            </div>
          )}

          <div className="flex items-center gap-2 text-[11px] text-slate-500 pt-1">
            <Lock className="w-3.5 h-3.5 text-slate-400 shrink-0" />
            <span>256-bit TLS encrypted transaction via campus payment gateway.</span>
          </div>

          <div className="pt-2 flex items-center justify-end gap-2 border-t border-slate-100">
            <Button type="button" variant="outline" size="sm" onClick={handleClose}>
              Cancel
            </Button>
            <Button
              type="submit"
              variant="primary"
              size="sm"
              loading={processing}
              className="bg-emerald-700 hover:bg-emerald-800"
            >
              Pay ₹{course.price ? Number(course.price).toFixed(2) : '499.00'} &amp; Unlock
            </Button>
          </div>
        </form>
      )}
    </Modal>
  );
}
