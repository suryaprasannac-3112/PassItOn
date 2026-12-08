import React, { useState } from 'react';
import { api } from '../api/client';
import Button from './common/Button';
import Input from './common/Input';
import Textarea from './common/Textarea';
import { HelpCircle, Plus, Trash2, CheckCircle, X, Sparkles } from 'lucide-react';

export default function FulfillQuizTopicModal({ isOpen, onClose, request, user, onSuccess }) {
  const [topicTitle, setTopicTitle] = useState(request?.topicTitle || '');
  const [courseCode, setCourseCode] = useState(request?.courseCode || '');
  const [department, setDepartment] = useState(request?.department || user?.department || 'Computer Science & Engineering');
  const [difficulty, setDifficulty] = useState('Intermediate');
  const [estimatedMinutes, setEstimatedMinutes] = useState(15);
  const [facultyNotes, setFacultyNotes] = useState('Added verified syllabus questions as requested.');

  const [questions, setQuestions] = useState([
    {
      questionText: '',
      optionA: '',
      optionB: '',
      optionC: '',
      optionD: '',
      correctIndex: 0,
      explanation: '',
    },
    {
      questionText: '',
      optionA: '',
      optionB: '',
      optionC: '',
      optionD: '',
      correctIndex: 0,
      explanation: '',
    },
  ]);

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [success, setSuccess] = useState(false);

  // Synchronize when request changes
  React.useEffect(() => {
    if (request) {
      setTopicTitle(request.topicTitle || '');
      setCourseCode(request.courseCode || '');
      setDepartment(request.department || user?.department || 'Computer Science & Engineering');
      setFacultyNotes(`Added practice questions requested by ${request.requesterName} (${request.requesterRollNumber || 'Student'}).`);
    }
  }, [request, user]);

  if (!isOpen || !request) return null;

  const handleQuestionChange = (index, field, value) => {
    setQuestions((prev) => {
      const updated = [...prev];
      updated[index] = { ...updated[index], [field]: value };
      return updated;
    });
  };

  const handleAddQuestion = () => {
    setQuestions((prev) => [
      ...prev,
      {
        questionText: '',
        optionA: '',
        optionB: '',
        optionC: '',
        optionD: '',
        correctIndex: 0,
        explanation: '',
      },
    ]);
  };

  const handleRemoveQuestion = (index) => {
    if (questions.length <= 1) {
      alert('A topic must have at least one question.');
      return;
    }
    setQuestions((prev) => prev.filter((_, i) => i !== index));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!topicTitle.trim()) {
      setError('Please provide a topic title.');
      return;
    }

    // Validate questions
    for (let i = 0; i < questions.length; i++) {
      const q = questions[i];
      if (!q.questionText.trim()) {
        setError(`Please enter question text for Question #${i + 1}.`);
        return;
      }
      if (!q.optionA.trim() || !q.optionB.trim() || !q.optionC.trim() || !q.optionD.trim()) {
        setError(`Please provide all 4 options (A, B, C, D) for Question #${i + 1}.`);
        return;
      }
    }

    setLoading(true);
    setError(null);
    try {
      const payload = {
        topicTitle: topicTitle.trim(),
        courseCode: courseCode.trim().toUpperCase(),
        department: department.trim(),
        difficulty,
        estimatedMinutes: parseInt(estimatedMinutes, 10) || 15,
        facultyNotes: facultyNotes.trim(),
        questions: questions.map((q) => ({
          questionText: q.questionText.trim(),
          optionA: q.optionA.trim(),
          optionB: q.optionB.trim(),
          optionC: q.optionC.trim(),
          optionD: q.optionD.trim(),
          correctIndex: parseInt(q.correctIndex, 10),
          explanation: q.explanation.trim() || 'Verified by department faculty member.',
        })),
      };

      await api.fulfillQuizTopicRequest(request.id, payload);
      setSuccess(true);
      setTimeout(() => {
        setSuccess(false);
        onClose();
        if (onSuccess) onSuccess();
      }, 1800);
    } catch (err) {
      setError(err.message || 'Failed to fulfill topic request.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4 overflow-y-auto"
      role="dialog"
      aria-modal="true"
    >
      <div className="bg-white rounded-xl max-w-3xl w-full p-6 sm:p-8 shadow-2xl border border-slate-200 relative my-8 max-h-[90vh] overflow-y-auto">
        <button
          type="button"
          onClick={onClose}
          disabled={loading}
          className="absolute top-5 right-5 text-slate-400 hover:text-slate-600 rounded-full p-1"
          aria-label="Close"
        >
          <X className="w-5 h-5" />
        </button>

        {success ? (
          <div className="text-center py-12 space-y-3">
            <div className="w-14 h-14 bg-emerald-100 text-emerald-600 rounded-full flex items-center justify-center mx-auto">
              <CheckCircle className="w-8 h-8" />
            </div>
            <h3 className="text-xl font-bold text-slate-900">Topic &amp; Questions Added to System!</h3>
            <p className="text-xs text-slate-600 max-w-md mx-auto">
              The topic &ldquo;{topicTitle}&rdquo; with {questions.length} verified questions has been published into the quiz system. Student {request.requesterName} has been notified.
            </p>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-6">
            <div className="border-b border-slate-100 pb-4">
              <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded text-xs font-semibold bg-blue-50 text-blue-700 border border-blue-200 mb-2">
                <HelpCircle className="w-3.5 h-3.5" />
                <span>Faculty Topic Creation Engine</span>
              </div>
              <h2 className="text-lg font-bold text-slate-900">
                Add Questions to System: {request.topicTitle}
              </h2>
              <div className="mt-2 p-3 bg-amber-50/70 rounded-lg border border-amber-200 text-xs text-amber-900 space-y-1">
                <p>
                  <strong>Student:</strong> {request.requesterName} (Roll No:{' '}
                  <span className="font-mono font-bold text-amber-950">{request.requesterRollNumber || 'N/A'}</span>)
                </p>
                <p>
                  <strong>Student&apos;s Specific Request:</strong> &ldquo;{request.studentQuestions}&rdquo;
                </p>
              </div>
            </div>

            {error && (
              <div className="p-3 bg-red-50 border border-red-200 text-red-700 text-xs rounded-md">
                {error}
              </div>
            )}

            {/* Topic Details */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div className="sm:col-span-2">
                <Input
                  label="Topic Title *"
                  value={topicTitle}
                  onChange={(e) => setTopicTitle(e.target.value)}
                  required
                />
              </div>
              <div>
                <Input
                  label="Course Code *"
                  value={courseCode}
                  onChange={(e) => setCourseCode(e.target.value.toUpperCase())}
                  required
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Difficulty</label>
                <select
                  value={difficulty}
                  onChange={(e) => setDifficulty(e.target.value)}
                  className="w-full text-xs rounded-md border border-slate-300 p-2 text-slate-800 focus:outline-none focus:ring-2 focus:ring-blue-600"
                >
                  <option value="Beginner">Beginner</option>
                  <option value="Intermediate">Intermediate</option>
                  <option value="Advanced">Advanced</option>
                </select>
              </div>
              <div>
                <Input
                  label="Est. Minutes"
                  type="number"
                  min="5"
                  max="60"
                  value={estimatedMinutes}
                  onChange={(e) => setEstimatedMinutes(e.target.value)}
                />
              </div>
              <div>
                <Input
                  label="Faculty Note to Student"
                  value={facultyNotes}
                  onChange={(e) => setFacultyNotes(e.target.value)}
                />
              </div>
            </div>

            {/* Questions List */}
            <div className="space-y-4">
              <div className="flex items-center justify-between border-b border-slate-200 pb-2">
                <h3 className="text-sm font-bold text-slate-900 flex items-center gap-2">
                  <Sparkles className="w-4 h-4 text-indigo-600" />
                  Multiple Choice Questions ({questions.length})
                </h3>
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={handleAddQuestion}
                  className="text-xs"
                >
                  <Plus className="w-3.5 h-3.5 mr-1" />
                  Add Another Question
                </Button>
              </div>

              {questions.map((q, idx) => (
                <div
                  key={idx}
                  className="p-4 rounded-lg border border-slate-200 bg-slate-50/50 space-y-3 relative"
                >
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold text-blue-900 bg-blue-100 px-2 py-0.5 rounded">
                      Question #{idx + 1}
                    </span>
                    {questions.length > 1 && (
                      <button
                        type="button"
                        onClick={() => handleRemoveQuestion(idx)}
                        className="text-slate-400 hover:text-red-600 p-1 rounded"
                        title="Delete question"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    )}
                  </div>

                  <div>
                    <Textarea
                      label="Question Text *"
                      value={q.questionText}
                      onChange={(e) => handleQuestionChange(idx, 'questionText', e.target.value)}
                      placeholder="e.g. In an AVL tree, what is the maximum allowed balance factor difference for any node?"
                      rows={2}
                      required
                    />
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs">
                    <div>
                      <Input
                        label="Option A *"
                        value={q.optionA}
                        onChange={(e) => handleQuestionChange(idx, 'optionA', e.target.value)}
                        placeholder="Option A"
                        required
                      />
                    </div>
                    <div>
                      <Input
                        label="Option B *"
                        value={q.optionB}
                        onChange={(e) => handleQuestionChange(idx, 'optionB', e.target.value)}
                        placeholder="Option B"
                        required
                      />
                    </div>
                    <div>
                      <Input
                        label="Option C *"
                        value={q.optionC}
                        onChange={(e) => handleQuestionChange(idx, 'optionC', e.target.value)}
                        placeholder="Option C"
                        required
                      />
                    </div>
                    <div>
                      <Input
                        label="Option D *"
                        value={q.optionD}
                        onChange={(e) => handleQuestionChange(idx, 'optionD', e.target.value)}
                        placeholder="Option D"
                        required
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 items-center">
                    <div>
                      <label className="block text-xs font-semibold text-slate-700 mb-1">
                        Correct Answer *
                      </label>
                      <select
                        value={q.correctIndex}
                        onChange={(e) => handleQuestionChange(idx, 'correctIndex', e.target.value)}
                        className="w-full text-xs rounded-md border border-slate-300 p-2 font-semibold text-emerald-800 bg-white"
                      >
                        <option value={0}>Option A (Correct)</option>
                        <option value={1}>Option B (Correct)</option>
                        <option value={2}>Option C (Correct)</option>
                        <option value={3}>Option D (Correct)</option>
                      </select>
                    </div>
                    <div className="sm:col-span-2">
                      <Input
                        label="Academic Explanation *"
                        value={q.explanation}
                        onChange={(e) => handleQuestionChange(idx, 'explanation', e.target.value)}
                        placeholder="Why is this answer correct according to syllabus standard?"
                      />
                    </div>
                  </div>
                </div>
              ))}
            </div>

            <div className="flex items-center justify-end gap-2 pt-4 border-t border-slate-200">
              <Button type="button" variant="outline" size="sm" onClick={onClose} disabled={loading}>
                Cancel
              </Button>
              <Button type="submit" variant="primary" size="sm" loading={loading} className="bg-emerald-700 hover:bg-emerald-800">
                <CheckCircle className="w-3.5 h-3.5 mr-1.5" />
                Publish Questions to System
              </Button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
}
