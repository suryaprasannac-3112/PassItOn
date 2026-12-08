import React from 'react';
import Button from './common/Button';
import {
  HelpCircle,
  CheckCircle2,
  X,
  Layers,
  BookOpen,
  GraduationCap,
  Sparkles,
  ArrowRight,
  Clock,
  ShieldCheck
} from 'lucide-react';

export default function TopicQAPreviewModal({
  isOpen,
  onClose,
  topic,
  loading = false,
  onStartQuiz,
  onStartFlashcards,
}) {
  if (!isOpen || !topic) return null;

  const questions = topic.questions || [];
  const courseCode = topic.courseCode || 'CORE';

  return (
    <div
      className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4 overflow-y-auto"
      role="dialog"
      aria-modal="true"
      aria-labelledby="preview-modal-title"
    >
      <div className="bg-white rounded-xl shadow-2xl max-w-3xl w-full border border-slate-200 overflow-hidden my-8 flex flex-col max-h-[90vh]">
        {/* Modal Header */}
        <div className="p-6 bg-gradient-to-r from-slate-900 via-blue-950 to-indigo-950 text-white relative flex-shrink-0">
          <button
            type="button"
            onClick={onClose}
            className="absolute top-5 right-5 text-slate-400 hover:text-white p-1 rounded-md focus-visible:ring-2 focus-visible:ring-white transition-colors"
            aria-label="Close preview dialog"
          >
            <X className="w-5 h-5" />
          </button>

          <div className="space-y-2 pr-8">
            <div className="flex items-center gap-2 flex-wrap text-xs">
              <span className="font-mono font-bold bg-blue-500/20 text-blue-200 px-2.5 py-0.5 rounded border border-blue-400/30">
                {courseCode}
              </span>
              <span className="bg-white/10 text-slate-200 px-2.5 py-0.5 rounded border border-white/20">
                {topic.department || 'Academic Department'}
              </span>
              <span className="bg-emerald-500/20 text-emerald-300 px-2.5 py-0.5 rounded border border-emerald-400/30 flex items-center gap-1">
                <ShieldCheck className="w-3.5 h-3.5" />
                Verified Syllabus Bank
              </span>
            </div>

            <h2 id="preview-modal-title" className="text-xl sm:text-2xl font-bold tracking-tight text-white">
              {topic.title}
            </h2>

            {topic.description && (
              <p className="text-xs sm:text-sm text-slate-300 leading-relaxed max-w-2xl">
                {topic.description}
              </p>
            )}

            <div className="pt-2 flex items-center gap-4 text-xs text-blue-200">
              <span className="flex items-center gap-1">
                <HelpCircle className="w-4 h-4 text-indigo-400" />
                {questions.length} Questions &amp; Detailed Solutions
              </span>
              <span>•</span>
              <span className="flex items-center gap-1">
                <Clock className="w-4 h-4 text-indigo-400" />
                ~{topic.estimatedMinutes || 10} min practice
              </span>
              {topic.createdByName && (
                <>
                  <span>•</span>
                  <span className="text-slate-300">Curated by {topic.createdByName}</span>
                </>
              )}
            </div>
          </div>
        </div>

        {/* Modal Body: Scrollable Question & Solution Bank */}
        <div className="p-6 overflow-y-auto space-y-6 flex-1 bg-slate-50">
          {loading ? (
            <div className="space-y-4 py-8 text-center">
              <div className="w-10 h-10 border-3 border-blue-600 border-t-transparent rounded-full animate-spin mx-auto" />
              <p className="text-xs text-slate-500">Loading syllabus questions &amp; verified keys...</p>
            </div>
          ) : questions.length === 0 ? (
            <div className="p-8 text-center space-y-2 bg-white rounded-lg border border-slate-200">
              <HelpCircle className="w-8 h-8 text-slate-400 mx-auto" />
              <p className="text-sm font-semibold text-slate-800">No questions found for this topic.</p>
              <p className="text-xs text-slate-500">Faculty will add verified questions soon.</p>
            </div>
          ) : (
            <div className="space-y-5">
              <div className="flex items-center justify-between">
                <h3 className="text-xs font-bold text-slate-700 uppercase tracking-wider">
                  Verified Question &amp; Solution Bank ({questions.length})
                </h3>
                <span className="text-xs text-slate-500">
                  Correct answers and academic explanations highlighted below
                </span>
              </div>

              {questions.map((q, idx) => {
                const qText = q.question || q.questionText || '';
                const opts = Array.isArray(q.options) && q.options.length > 0
                  ? q.options
                  : [q.optionA, q.optionB, q.optionC, q.optionD].filter(Boolean);
                const correctIdx = typeof q.correctIndex === 'number' ? q.correctIndex : 0;
                const optionLetters = ['A', 'B', 'C', 'D'];

                return (
                  <div
                    key={q.id || idx}
                    className="bg-white rounded-lg border border-slate-200 p-5 shadow-xs space-y-4 hover:border-blue-200 transition-colors"
                  >
                    <div className="flex items-start justify-between gap-3">
                      <div className="flex items-start gap-2.5">
                        <span className="flex-shrink-0 w-6 h-6 rounded-full bg-blue-100 text-blue-800 font-bold text-xs flex items-center justify-center">
                          {idx + 1}
                        </span>
                        <h4 className="text-sm font-semibold text-slate-900 leading-snug pt-0.5">
                          {qText}
                        </h4>
                      </div>
                    </div>

                    {/* Options list */}
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 pt-1">
                      {opts.map((opt, optIdx) => {
                        const isCorrect = optIdx === correctIdx;
                        return (
                          <div
                            key={optIdx}
                            className={`p-2.5 rounded-md text-xs border flex items-center justify-between gap-2 transition-colors ${
                              isCorrect
                                ? 'bg-emerald-50/90 border-emerald-300 text-emerald-950 font-medium ring-1 ring-emerald-500/20'
                                : 'bg-slate-50/70 border-slate-200 text-slate-700'
                            }`}
                          >
                            <div className="flex items-center gap-2 min-w-0">
                              <span
                                className={`w-5 h-5 rounded-full text-[11px] font-bold flex items-center justify-center flex-shrink-0 ${
                                  isCorrect
                                    ? 'bg-emerald-600 text-white'
                                    : 'bg-slate-200 text-slate-600'
                                }`}
                              >
                                {optionLetters[optIdx] || optIdx + 1}
                              </span>
                              <span className="truncate">{opt}</span>
                            </div>
                            {isCorrect && (
                              <span className="flex-shrink-0 inline-flex items-center gap-1 text-[11px] font-bold text-emerald-700 bg-white px-2 py-0.5 rounded border border-emerald-200 shadow-2xs">
                                <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
                                Correct Key
                              </span>
                            )}
                          </div>
                        );
                      })}
                    </div>

                    {/* Faculty Explanation */}
                    {q.explanation && (
                      <div className="p-3 bg-blue-50/60 rounded-md border border-blue-100 text-xs text-blue-950 leading-relaxed">
                        <strong className="text-blue-900 block mb-0.5 font-semibold">
                          Faculty Academic Explanation:
                        </strong>
                        <p className="text-slate-700">{q.explanation}</p>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* Modal Footer Actions */}
        <div className="p-4 bg-white border-t border-slate-200 flex flex-col sm:flex-row items-center justify-between gap-3 flex-shrink-0">
          <div className="text-xs text-slate-500">
            Ready to test your knowledge or practice with flashcards?
          </div>
          <div className="flex items-center gap-2 w-full sm:w-auto">
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => {
                onClose();
                if (onStartFlashcards) onStartFlashcards(topic.id);
              }}
              className="flex-1 sm:flex-initial text-xs"
            >
              <Layers className="w-3.5 h-3.5 mr-1.5 text-blue-600" />
              Practice Flashcards
            </Button>

            <Button
              type="button"
              variant="primary"
              size="sm"
              onClick={() => {
                onClose();
                if (onStartQuiz) onStartQuiz(topic.id);
              }}
              className="flex-1 sm:flex-initial bg-blue-700 hover:bg-blue-800 text-xs font-semibold shadow-xs"
            >
              <HelpCircle className="w-3.5 h-3.5 mr-1.5" />
              Take Practice Quiz
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}
