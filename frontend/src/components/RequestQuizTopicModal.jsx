import React, { useState } from 'react';
import { api } from '../api/client';
import Button from './common/Button';
import Input from './common/Input';
import Textarea from './common/Textarea';
import { HelpCircle, CheckCircle, X, Send, GraduationCap } from 'lucide-react';

export default function RequestQuizTopicModal({ isOpen, onClose, user, onSuccess }) {
  const [topicTitle, setTopicTitle] = useState('');
  const [courseCode, setCourseCode] = useState('');
  const [department, setDepartment] = useState(user?.department || 'Computer Science & Engineering');
  const [studentQuestions, setStudentQuestions] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [success, setSuccess] = useState(false);

  if (!isOpen) return null;

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!topicTitle.trim()) {
      setError('Please provide a topic title.');
      return;
    }
    if (!studentQuestions.trim()) {
      setError('Please specify the questions or concepts you want the faculty to add.');
      return;
    }

    setLoading(true);
    setError(null);
    try {
      await api.requestQuizTopic({
        topicTitle: topicTitle.trim(),
        courseCode: courseCode.trim().toUpperCase(),
        department: department.trim(),
        studentQuestions: studentQuestions.trim(),
      });
      setSuccess(true);
      setTimeout(() => {
        setSuccess(false);
        setTopicTitle('');
        setCourseCode('');
        setStudentQuestions('');
        onClose();
        if (onSuccess) onSuccess();
      }, 2000);
    } catch (err) {
      setError(err.message || 'Failed to send topic request to faculty.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4 overflow-y-auto"
      role="dialog"
      aria-modal="true"
      aria-labelledby="request-modal-title"
    >
      <div className="bg-white rounded-xl max-w-lg w-full p-6 shadow-xl border border-slate-200 relative my-8 animate-in fade-in zoom-in duration-150">
        <button
          type="button"
          onClick={onClose}
          disabled={loading}
          className="absolute top-4 right-4 text-slate-400 hover:text-slate-600 rounded-full p-1 transition-colors"
          aria-label="Close modal"
        >
          <X className="w-5 h-5" />
        </button>

        {success ? (
          <div className="text-center py-8 space-y-3">
            <div className="w-12 h-12 bg-emerald-100 text-emerald-600 rounded-full flex items-center justify-center mx-auto">
              <CheckCircle className="w-6 h-6" />
            </div>
            <h3 className="text-lg font-bold text-slate-900">Request Sent to Faculty!</h3>
            <p className="text-xs text-slate-600 max-w-sm mx-auto">
              Your request for &ldquo;{topicTitle}&rdquo; has been submitted to {department} faculty. Department professors will review your question request and add verified questions to the system.
            </p>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="flex items-start gap-3 border-b border-slate-100 pb-4">
              <div className="p-2.5 bg-blue-50 text-blue-700 rounded-lg">
                <HelpCircle className="w-5 h-5" />
              </div>
              <div>
                <h2 id="request-modal-title" className="text-base font-bold text-slate-900">
                  Request Quiz Topic &amp; Questions from Faculty
                </h2>
                <p className="text-xs text-slate-500 mt-0.5">
                  Can&apos;t find your syllabus topic? Ask department professors to curate and add question banks into the quiz engine.
                </p>
              </div>
            </div>

            {error && (
              <div className="p-3 bg-red-50 border border-red-200 text-red-700 text-xs rounded-md">
                {error}
              </div>
            )}

            <div className="bg-slate-50 rounded-lg p-3 border border-slate-200 text-xs text-slate-600 space-y-1">
              <div className="flex justify-between">
                <span className="text-slate-500">Student Name:</span>
                <span className="font-semibold text-slate-800">{user?.name}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500">Registered Roll No:</span>
                <span className="font-mono font-semibold text-blue-700">{user?.rollNumber || 'Not Registered'}</span>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <Input
                  label="Topic Title *"
                  value={topicTitle}
                  onChange={(e) => setTopicTitle(e.target.value)}
                  placeholder="e.g. Compiler Design - LR Parsing"
                  required
                />
              </div>
              <div>
                <Input
                  label="Course Code"
                  value={courseCode}
                  onChange={(e) => setCourseCode(e.target.value)}
                  placeholder="e.g. CS402"
                />
              </div>
            </div>

            <div>
              <label htmlFor="dept-select" className="block text-xs font-semibold text-slate-700 mb-1">
                Target Department
              </label>
              <select
                id="dept-select"
                value={department}
                onChange={(e) => setDepartment(e.target.value)}
                className="w-full text-xs rounded-md border border-slate-300 p-2 text-slate-800 focus:outline-none focus:ring-2 focus:ring-blue-600"
              >
                <option value="Computer Science & Engineering">Computer Science &amp; Engineering</option>
                <option value="Electronics & Communication">Electronics &amp; Communication</option>
                <option value="Mechanical Engineering">Mechanical Engineering</option>
                <option value="Electrical Engineering">Electrical Engineering</option>
                <option value="Civil Engineering">Civil Engineering</option>
                <option value="Information Technology">Information Technology</option>
              </select>
            </div>

            <div>
              <Textarea
                label="Questions or Concepts You Need Added *"
                value={studentQuestions}
                onChange={(e) => setStudentQuestions(e.target.value)}
                placeholder="Describe the specific questions, problem sets, or difficulty level you want faculty to add. Example: 'Please add 5 practice questions on shift-reduce conflict resolution, SLR vs CLR tables, and syntax tree construction with step-by-step explanations.'"
                rows={4}
                required
              />
              <p className="text-[11px] text-slate-500 mt-1">
                Faculty will see: &ldquo;{user?.name} ({user?.rollNumber || 'Student'}) is asking for these questions to be added into the system.&rdquo;
              </p>
            </div>

            <div className="flex items-center justify-end gap-2 pt-3 border-t border-slate-100">
              <Button type="button" variant="outline" size="sm" onClick={onClose} disabled={loading}>
                Cancel
              </Button>
              <Button type="submit" variant="primary" size="sm" loading={loading} className="bg-blue-700 hover:bg-blue-800">
                <Send className="w-3.5 h-3.5 mr-1.5" />
                Submit Request to Faculty
              </Button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
}
