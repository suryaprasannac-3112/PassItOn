import React, { useState, useEffect } from 'react';
import { useSearchParams, Link, useNavigate } from 'react-router-dom';
import { api } from '../api/client';
import { useAuth } from '../context/AuthContext';
import Button from '../components/common/Button';
import Input from '../components/common/Input';
import Textarea from '../components/common/Textarea';
import RequestQuizTopicModal from '../components/RequestQuizTopicModal';
import TopicQAPreviewModal from '../components/TopicQAPreviewModal';
import {
  Sparkles,
  Layers,
  HelpCircle,
  CheckCircle2,
  XCircle,
  RotateCcw,
  ArrowRight,
  ArrowLeft,
  BookOpen,
  Shield,
  Key,
  GraduationCap,
  Search,
  Clock,
  Plus,
  Send,
  CheckCircle,
  FileQuestion,
  Eye,
  Shuffle,
  Award,
  Check,
  BookCheck,
  ListFilter
} from 'lucide-react';

export default function AIStudyTools() {
  const { user } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    if (user?.role === 'ROLE_ADMIN') {
      navigate('/dashboard', { replace: true });
    }
  }, [user, navigate]);

  const [searchParams] = useSearchParams();
  const resourceId = searchParams.get('resourceId');
  const topicIdParam = searchParams.get('topicId');
  const modeParam = searchParams.get('mode');

  const [activeView, setActiveView] = useState('topics'); // 'topics' | 'generator'
  const [availableTopics, setAvailableTopics] = useState([]);
  const [topicsLoading, setTopicsLoading] = useState(false);
  const [selectedTopicId, setSelectedTopicId] = useState(null);
  const [topicSearch, setTopicSearch] = useState('');
  const [topicDeptFilter, setTopicDeptFilter] = useState('ALL');
  const [requestModalOpen, setRequestModalOpen] = useState(false);

  // Quick Q&A Preview Modal State
  const [previewTopic, setPreviewTopic] = useState(null);
  const [previewModalOpen, setPreviewModalOpen] = useState(false);
  const [previewLoading, setPreviewLoading] = useState(false);

  // Generator State
  const [topicContent, setTopicContent] = useState('');
  const [courseCode, setCourseCode] = useState('');
  const [geminiApiKey, setGeminiApiKey] = useState(() => localStorage.getItem('passiton_gemini_key') || '');
  const [showKeyInput, setShowKeyInput] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  // Active Study Set State
  const [studySet, setStudySet] = useState(null);
  const [activeMode, setActiveMode] = useState('quiz'); // 'quiz' | 'flashcards' | 'qa_bank'

  // Quiz state
  const [quizMode, setQuizMode] = useState('study'); // 'study' (instant feedback) | 'exam' (graded on submit)
  const [selectedAnswers, setSelectedAnswers] = useState({});
  const [quizSubmitted, setQuizSubmitted] = useState(false);
  const [showExplanations, setShowExplanations] = useState(false);
  const [quizFilter, setQuizFilter] = useState('all'); // 'all' | 'missed' | 'correct'

  // Flashcards state
  const [cardIndex, setCardIndex] = useState(0);
  const [isFlipped, setIsFlipped] = useState(false);
  const [masteredCards, setMasteredCards] = useState({});
  const [studySheetView, setStudySheetView] = useState(false);

  // Helper to normalize question and answer data across both backend responses and Gemini API
  const normalizeTopicData = (rawTopic, defaultCourse = '') => {
    const effectiveCourse = rawTopic.courseCode || defaultCourse || 'GENERAL';
    const rawQuestions = rawTopic.questions || [];

    const questions = rawQuestions.map((q, idx) => {
      // Robust question text extraction
      const questionText = q.question || q.questionText || `Question ${idx + 1}`;

      // Robust option array extraction
      let options = [];
      if (Array.isArray(q.options) && q.options.length > 0) {
        options = q.options.map((opt) => String(opt || '').trim());
      } else {
        const optionCandidates = [q.optionA, q.optionB, q.optionC, q.optionD].filter(
          (opt) => opt !== undefined && opt !== null && String(opt).trim() !== ''
        );
        options = optionCandidates.length >= 2 ? optionCandidates : ['Option A', 'Option B', 'Option C', 'Option D'];
      }

      const correctIndex = typeof q.correctIndex === 'number' && q.correctIndex >= 0 && q.correctIndex < options.length
        ? q.correctIndex
        : 0;

      const explanation = q.explanation || 'Verified academic syllabus concept.';

      return {
        id: q.id ? String(q.id) : `q-${idx + 1}`,
        question: questionText,
        options,
        correctIndex,
        explanation,
        keyConcept: q.keyConcept || `${effectiveCourse} Concept ${idx + 1}`,
      };
    });

    const flashcards = (rawTopic.flashcards && rawTopic.flashcards.length > 0)
      ? rawTopic.flashcards.map((fc, idx) => ({
          id: fc.id ? String(fc.id) : `fc-${idx + 1}`,
          keyConcept: fc.keyConcept || `${effectiveCourse} Concept ${idx + 1}`,
          frontPrompt: fc.frontPrompt || fc.question || fc.questionText || `Concept ${idx + 1}`,
          backAnswer: fc.backAnswer || '',
          explanation: fc.explanation || '',
        }))
      : questions.map((q, idx) => {
          const correctOption = q.options[q.correctIndex] || q.options[0] || 'See explanation';
          return {
            id: `fc-${idx + 1}`,
            keyConcept: q.keyConcept || `${effectiveCourse} Concept ${idx + 1}`,
            frontPrompt: q.question,
            backAnswer: `${correctOption}. ${q.explanation}`.trim(),
            correctOption,
            explanation: q.explanation,
          };
        });

    return {
      id: rawTopic.id,
      topic: rawTopic.title || rawTopic.topic || 'Academic Topic Practice',
      title: rawTopic.title || rawTopic.topic || 'Academic Topic Practice',
      courseCode: effectiveCourse,
      department: rawTopic.department || 'Academic Department',
      description: rawTopic.description || '',
      difficulty: rawTopic.difficulty || 'Intermediate',
      estimatedMinutes: rawTopic.estimatedMinutes || 10,
      questions,
      flashcards,
    };
  };

  const fetchTopics = async () => {
    try {
      setTopicsLoading(true);
      const data = await api.getAvailableQuizTopics();
      setAvailableTopics(data || []);
      return data || [];
    } catch (err) {
      console.error('Failed to load quiz topics:', err);
      return [];
    } finally {
      setTopicsLoading(false);
    }
  };

  useEffect(() => {
    async function init() {
      const topics = await fetchTopics();
      // Auto-load topic if topicId is specified in URL query
      if (topicIdParam) {
        const found = topics.find((t) => String(t.id) === String(topicIdParam));
        if (found) {
          handleStartSystemTopicQuiz(found.id, modeParam || 'quiz');
        }
      }
    }
    init();
  }, [topicIdParam, modeParam]);

  useEffect(() => {
    if (resourceId) {
      setActiveView('generator');
      async function loadResourceExcerpt() {
        try {
          const res = await api.getResourceById(resourceId);
          setCourseCode(res.courseCode || '');
          setTopicContent(`${res.title}: ${res.description || ''}`);
        } catch (err) {
          console.error('Failed to prefill resource details:', err);
        }
      }
      loadResourceExcerpt();
    }
  }, [resourceId]);

  const handleStartSystemTopicQuiz = async (topicId, targetMode = 'quiz') => {
    try {
      setLoading(true);
      setError(null);
      const fullTopic = await api.getQuizTopicDetail(topicId);
      const normalized = normalizeTopicData(fullTopic);

      setSelectedTopicId(topicId);
      setStudySet(normalized);
      setActiveMode(targetMode);
      setSelectedAnswers({});
      setQuizSubmitted(false);
      setShowExplanations(false);
      setCardIndex(0);
      setIsFlipped(false);
      setMasteredCards({});
      setQuizFilter('all');

      setTimeout(() => {
        document.getElementById('quiz-view-container')?.scrollIntoView({ behavior: 'smooth' });
      }, 120);
    } catch (err) {
      setError(err.message || 'Failed to load topic questions.');
    } finally {
      setLoading(false);
    }
  };

  const handleOpenPreviewModal = async (topicId) => {
    try {
      setPreviewLoading(true);
      setPreviewModalOpen(true);
      const fullTopic = await api.getQuizTopicDetail(topicId);
      const normalized = normalizeTopicData(fullTopic);
      setPreviewTopic(normalized);
    } catch (err) {
      console.error('Failed to preview topic details:', err);
      alert('Could not load topic preview: ' + (err.message || 'Server error'));
      setPreviewModalOpen(false);
    } finally {
      setPreviewLoading(false);
    }
  };

  const handleGenerate = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError(null);
    try {
      if (geminiApiKey) {
        localStorage.setItem('passiton_gemini_key', geminiApiKey.trim());
      }
      const data = await api.generateStudySet({
        resourceItemId: resourceId ? parseInt(resourceId, 10) : null,
        topicContent,
        courseCode,
        apiKey: geminiApiKey ? geminiApiKey.trim() : null,
      });

      const normalized = normalizeTopicData(data, courseCode);
      setStudySet(normalized);
      setSelectedTopicId(null);
      setCardIndex(0);
      setIsFlipped(false);
      setSelectedAnswers({});
      setQuizSubmitted(false);
      setShowExplanations(false);
      setMasteredCards({});
      setActiveMode('quiz');

      setTimeout(() => {
        document.getElementById('quiz-view-container')?.scrollIntoView({ behavior: 'smooth' });
      }, 120);
    } catch (err) {
      setError(err.message || 'Failed to generate study set.');
    } finally {
      setLoading(false);
    }
  };

  const handleOptionSelect = (qId, optionIdx) => {
    if (quizMode === 'exam' && quizSubmitted) return;
    setSelectedAnswers((prev) => ({
      ...prev,
      [qId]: optionIdx,
    }));
  };

  const calculateScore = () => {
    if (!studySet?.questions) return 0;
    let score = 0;
    studySet.questions.forEach((q) => {
      if (selectedAnswers[q.id] === q.correctIndex) {
        score += 1;
      }
    });
    return score;
  };

  const toggleMastered = (cardId) => {
    setMasteredCards((prev) => ({
      ...prev,
      [cardId]: !prev[cardId],
    }));
  };

  const handleShuffleCards = () => {
    if (!studySet?.flashcards) return;
    const shuffled = [...studySet.flashcards].sort(() => Math.random() - 0.5);
    setStudySet((prev) => ({
      ...prev,
      flashcards: shuffled,
    }));
    setCardIndex(0);
    setIsFlipped(false);
  };

  const filteredTopics = availableTopics.filter((t) => {
    const matchesDept = topicDeptFilter === 'ALL' || t.department === topicDeptFilter;
    const matchesQuery =
      !topicSearch ||
      t.title?.toLowerCase().includes(topicSearch.toLowerCase()) ||
      t.courseCode?.toLowerCase().includes(topicSearch.toLowerCase()) ||
      t.description?.toLowerCase().includes(topicSearch.toLowerCase());
    return matchesDept && matchesQuery;
  });

  const optionLetters = ['A', 'B', 'C', 'D'];

  if (user?.role === 'ROLE_FACULTY') {
    return (
      <main id="main-content" className="flex-1 py-14 bg-slate-50 flex items-center justify-center">
        <div className="max-w-xl mx-auto px-4 text-center space-y-4">
          <div className="w-14 h-14 bg-amber-100 text-amber-800 rounded-2xl flex items-center justify-center mx-auto shadow-xs border border-amber-200">
            <GraduationCap className="w-8 h-8" aria-hidden="true" />
          </div>
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-amber-100 text-amber-900 text-xs font-semibold">
            <Shield className="w-3.5 h-3.5" />
            <span>Faculty Portal Available</span>
          </div>
          <h1 className="text-2xl font-bold text-slate-900 tracking-tight">
            Faculty Quiz &amp; Question Management Portal
          </h1>
          <p className="text-sm text-slate-600 leading-relaxed">
            As an accredited faculty member ({user?.name || 'Instructor'}), you can view student topic requests and add question sets directly into the system from your <strong>Faculty Dashboard</strong>.
          </p>
          <div className="pt-4 flex flex-col sm:flex-row items-center justify-center gap-3">
            <Link to="/dashboard" className="w-full sm:w-auto">
              <Button variant="primary" size="md" className="w-full sm:w-auto">
                <GraduationCap className="w-4 h-4 mr-2" />
                Go to Faculty Dashboard
              </Button>
            </Link>
          </div>
        </div>
      </main>
    );
  }

  return (
    <main id="main-content" className="flex-1 py-10 bg-slate-50">
      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
        {/* Header */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-md bg-gradient-to-r from-blue-50 to-indigo-50 border border-blue-200 text-xs font-semibold text-blue-900 mb-2 shadow-xs">
              <HelpCircle className="w-4 h-4 text-indigo-600" aria-hidden="true" />
              <span>Academic Practice Quizzes &amp; Flashcards</span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-bold text-slate-900 tracking-tight">
              Course Question Banks &amp; Quiz Engine
            </h1>
            <p className="text-xs sm:text-sm text-slate-600 mt-1 max-w-2xl">
              Inspect syllabus question banks, practice interactive diagnostic quizzes with verified answers, study flashcards, or generate custom revision sets with AI.
            </p>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <Button
              type="button"
              variant="primary"
              size="sm"
              onClick={() => setRequestModalOpen(true)}
              className="bg-blue-700 hover:bg-blue-800 text-xs font-semibold shadow-xs"
            >
              <Send className="w-3.5 h-3.5 mr-1.5" />
              Request Topic from Faculty
            </Button>
          </div>
        </div>

        {/* View Switcher: System Topics vs Custom Generator */}
        <div className="flex items-center gap-3 border-b border-slate-200">
          <button
            type="button"
            onClick={() => setActiveView('topics')}
            className={`pb-3 px-3 text-xs sm:text-sm font-semibold border-b-2 transition-colors flex items-center gap-2 ${
              activeView === 'topics'
                ? 'border-blue-700 text-blue-700'
                : 'border-transparent text-slate-500 hover:text-slate-800'
            }`}
          >
            <BookOpen className="w-4 h-4" />
            Available Topics in System ({availableTopics.length})
          </button>
          <button
            type="button"
            onClick={() => setActiveView('generator')}
            className={`pb-3 px-3 text-xs sm:text-sm font-semibold border-b-2 transition-colors flex items-center gap-2 ${
              activeView === 'generator'
                ? 'border-blue-700 text-blue-700'
                : 'border-transparent text-slate-500 hover:text-slate-800'
            }`}
          >
            <Sparkles className="w-4 h-4 text-indigo-600" />
            Custom AI Topic Generator
          </button>
        </div>

        {/* VIEW 1: Available System Topics */}
        {activeView === 'topics' && (
          <div className="space-y-6">
            {/* Filter and Search Bar */}
            <div className="bg-white p-4 rounded-lg border border-slate-200 shadow-sm flex flex-col sm:flex-row gap-3 items-stretch sm:items-center justify-between">
              <div className="relative flex-1">
                <Search className="w-4 h-4 absolute left-3 top-3 text-slate-400" />
                <input
                  type="text"
                  value={topicSearch}
                  onChange={(e) => setTopicSearch(e.target.value)}
                  placeholder="Search topics by subject, course code (e.g. CS101, EE201, AIML301)..."
                  className="w-full pl-9 pr-4 py-2 text-xs border border-slate-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-600 text-slate-800"
                />
              </div>

              <div className="flex items-center gap-2">
                <span className="text-xs text-slate-500 shrink-0 font-medium">Department:</span>
                <select
                  value={topicDeptFilter}
                  onChange={(e) => setTopicDeptFilter(e.target.value)}
                  className="text-xs border border-slate-300 rounded-md p-2 bg-white text-slate-800 focus:outline-none focus:ring-2 focus:ring-blue-600"
                >
                  <option value="ALL">All Departments</option>
                  <option value="Computer Science">Computer Science</option>
                  <option value="Computer Science & Engineering">Computer Science &amp; Engineering</option>
                  <option value="Electronics & Communication">Electronics &amp; Communication</option>
                  <option value="Electrical Engineering">Electrical Engineering</option>
                  <option value="Mechanical Engineering">Mechanical Engineering</option>
                </select>
              </div>
            </div>

            {/* Topics Grid */}
            {topicsLoading ? (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 animate-pulse">
                {[1, 2, 3, 4, 5, 6].map((i) => (
                  <div key={i} className="h-52 bg-slate-200 rounded-lg"></div>
                ))}
              </div>
            ) : filteredTopics.length === 0 ? (
              <div className="bg-white p-8 rounded-lg border border-slate-200 text-center space-y-3">
                <FileQuestion className="w-10 h-10 text-slate-400 mx-auto" />
                <h3 className="text-sm font-bold text-slate-900">No matching topics found</h3>
                <p className="text-xs text-slate-500 max-w-md mx-auto">
                  Can&apos;t find questions on this topic? Send a request directly to the department faculty to add questions for your subject!
                </p>
                <Button
                  variant="primary"
                  size="sm"
                  onClick={() => setRequestModalOpen(true)}
                  className="bg-blue-700 hover:bg-blue-800 text-xs"
                >
                  <Send className="w-3.5 h-3.5 mr-1" />
                  Request Topic from Faculty
                </Button>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {filteredTopics.map((topic) => {
                  const isCurrent = studySet && selectedTopicId === topic.id;
                  const count = topic.questionCount || topic.questions?.length || 4;

                  return (
                    <div
                      key={topic.id}
                      className={`bg-white rounded-lg border p-5 shadow-sm flex flex-col justify-between gap-4 transition-all hover:shadow-md ${
                        isCurrent
                          ? 'border-blue-600 ring-2 ring-blue-500/20 bg-blue-50/20'
                          : 'border-slate-200 hover:border-blue-300'
                      }`}
                    >
                      <div className="space-y-3">
                        <div className="flex items-center justify-between gap-2 flex-wrap">
                          <span className="font-mono text-xs font-bold text-blue-800 bg-blue-50 px-2.5 py-0.5 rounded border border-blue-200">
                            {topic.courseCode}
                          </span>
                          <div className="flex items-center gap-1.5 text-[11px]">
                            <span className="px-2 py-0.5 rounded bg-slate-100 text-slate-700 font-semibold border border-slate-200">
                              {topic.difficulty || 'Intermediate'}
                            </span>
                            <span className="inline-flex items-center gap-1 text-slate-500">
                              <Clock className="w-3 h-3 text-slate-400" />
                              {topic.estimatedMinutes || 15}m
                            </span>
                          </div>
                        </div>

                        <div>
                          <h3 className="text-sm font-bold text-slate-900 leading-snug">
                            {topic.title}
                          </h3>
                          <p className="text-[11px] text-slate-500 mt-0.5">
                            {topic.department}
                          </p>
                        </div>

                        {topic.description && (
                          <p className="text-xs text-slate-600 line-clamp-2 leading-relaxed">
                            {topic.description}
                          </p>
                        )}

                        <div className="flex items-center justify-between text-xs pt-1 border-t border-slate-100">
                          <span className="font-semibold text-emerald-700 flex items-center gap-1">
                            <CheckCircle2 className="w-3.5 h-3.5" />
                            {count} Verified Questions
                          </span>
                          <span className="text-[11px] text-slate-400">
                            By {topic.createdByName || 'Faculty'}
                          </span>
                        </div>
                      </div>

                      {/* Action buttons: Quiz, Flashcards, and Quick Preview Q&A */}
                      <div className="space-y-2 pt-1 border-t border-slate-100">
                        <Button
                          type="button"
                          variant="primary"
                          size="sm"
                          loading={loading && selectedTopicId === topic.id && activeMode === 'quiz'}
                          onClick={() => handleStartSystemTopicQuiz(topic.id, 'quiz')}
                          className={`w-full text-xs font-semibold ${
                            isCurrent && activeMode === 'quiz'
                              ? 'bg-blue-800 hover:bg-blue-900'
                              : 'bg-blue-700 hover:bg-blue-800'
                          }`}
                        >
                          <HelpCircle className="w-3.5 h-3.5 mr-1.5" />
                          {isCurrent && activeMode === 'quiz' ? 'Practicing Quiz' : 'Take Practice Quiz'}
                        </Button>

                        <div className="grid grid-cols-2 gap-2">
                          <Button
                            type="button"
                            variant="outline"
                            size="sm"
                            loading={loading && selectedTopicId === topic.id && activeMode === 'flashcards'}
                            onClick={() => handleStartSystemTopicQuiz(topic.id, 'flashcards')}
                            className="text-xs text-slate-700 hover:text-blue-700"
                          >
                            <Layers className="w-3.5 h-3.5 mr-1 text-indigo-600" />
                            Flashcards
                          </Button>

                          <Button
                            type="button"
                            variant="outline"
                            size="sm"
                            onClick={() => handleOpenPreviewModal(topic.id)}
                            className="text-xs text-slate-700 hover:text-blue-700"
                            title="Preview all questions and verified solutions in this topic"
                          >
                            <Eye className="w-3.5 h-3.5 mr-1 text-slate-500" />
                            Preview Q&amp;A
                          </Button>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}

            {/* Request Callout Banner */}
            <div className="bg-gradient-to-r from-blue-900 via-indigo-900 to-slate-900 text-white rounded-xl p-6 shadow-sm flex flex-col md:flex-row items-start md:items-center justify-between gap-5">
              <div className="space-y-1">
                <span className="text-[11px] font-bold text-blue-300 uppercase tracking-wider">
                  Faculty Topic Request Pipeline
                </span>
                <h3 className="text-base font-bold text-white">
                  Need practice questions for another syllabus subject or exam module?
                </h3>
                <p className="text-xs text-blue-200 max-w-xl">
                  Send a topic request directly to accredited faculty. Department professors will see your request with your registered student roll number and add verified questions to the system.
                </p>
              </div>
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() => setRequestModalOpen(true)}
                className="bg-white hover:bg-blue-50 text-blue-900 border-white shrink-0 font-bold text-xs"
              >
                <Send className="w-3.5 h-3.5 mr-1.5 text-blue-700" />
                Request Questions from Faculty
              </Button>
            </div>
          </div>
        )}

        {/* VIEW 2: Custom Gemini Generator Form */}
        {activeView === 'generator' && (
          <div className="bg-white rounded-lg border border-slate-200 p-6 shadow-sm">
            <form onSubmit={handleGenerate} className="space-y-4">
              {error && (
                <div className="p-3 bg-red-50 border border-red-200 rounded-md text-xs font-medium text-red-700" role="alert">
                  {error}
                </div>
              )}

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div>
                  <Input
                    label="Course Code (Optional)"
                    value={courseCode}
                    onChange={(e) => setCourseCode(e.target.value.toUpperCase())}
                    placeholder="e.g. CS101, EE201"
                    helperText="Contextualizes topic scope."
                  />
                </div>
                <div className="sm:col-span-2">
                  <Textarea
                    label="Study Topic / Notes Excerpt"
                    value={topicContent}
                    onChange={(e) => setTopicContent(e.target.value)}
                    placeholder="e.g. Quicksort complexity, Kirchhoff's laws, or paste brief lecture notes..."
                    rows={2}
                    required
                  />
                </div>
              </div>

              {/* Optional Gemini API Key configuration */}
              <div className="pt-2 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setShowKeyInput(!showKeyInput)}
                  className="inline-flex items-center gap-1.5 text-xs text-slate-500 hover:text-slate-800 font-medium"
                >
                  <Key className="w-3.5 h-3.5 text-amber-500" />
                  {showKeyInput ? 'Hide Gemini API Key Settings' : 'Custom Gemini API Key (Optional)'}
                </button>

                {showKeyInput && (
                  <div className="mt-2 p-3 bg-slate-50 border border-slate-200 rounded-md space-y-2">
                    <Input
                      label="Google Gemini API Key"
                      type="password"
                      value={geminiApiKey}
                      onChange={(e) => setGeminiApiKey(e.target.value)}
                      placeholder="AIzaSy..."
                      helperText="Optional: If left blank, uses system backend configured Gemini key or curated engine."
                    />
                  </div>
                )}
              </div>

              <div className="flex justify-end pt-2 border-t border-slate-100">
                <Button type="submit" variant="primary" size="md" loading={loading}>
                  <Sparkles className="w-4 h-4 mr-2" aria-hidden="true" />
                  {loading ? 'Generating with Gemini...' : 'Generate with Gemini AI'}
                </Button>
              </div>
            </form>
          </div>
        )}

        {/* Results Section (Anchor for smooth scroll) */}
        <div id="quiz-view-container"></div>
        {studySet && (
          <div className="space-y-6 pt-4 border-t-2 border-slate-200">
            {/* Active Topic Banner */}
            <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-sm flex flex-col md:flex-row md:items-center justify-between gap-4">
              <div className="space-y-1">
                <div className="flex items-center gap-2">
                  <span className="font-mono text-xs font-bold text-blue-800 bg-blue-50 px-2 py-0.5 rounded border border-blue-200">
                    {studySet.courseCode || 'CORE'}
                  </span>
                  <span className="text-xs text-slate-500 font-medium">
                    {studySet.department || 'Academic Department'}
                  </span>
                </div>
                <h2 className="text-lg font-bold text-slate-900">
                  {studySet.topic}
                </h2>
              </div>

              {/* Mode Switcher Tabs */}
              <div className="flex items-center gap-1 bg-slate-100 p-1 rounded-lg border border-slate-200 flex-wrap">
                <button
                  type="button"
                  onClick={() => setActiveMode('quiz')}
                  className={`px-3 py-1.5 rounded-md text-xs font-semibold transition-all flex items-center gap-1.5 ${
                    activeMode === 'quiz'
                      ? 'bg-blue-700 text-white shadow-xs'
                      : 'text-slate-600 hover:text-slate-900 hover:bg-white/60'
                  }`}
                >
                  <HelpCircle className="w-3.5 h-3.5" />
                  Practice Quiz ({studySet.questions?.length || 0})
                </button>

                <button
                  type="button"
                  onClick={() => setActiveMode('flashcards')}
                  className={`px-3 py-1.5 rounded-md text-xs font-semibold transition-all flex items-center gap-1.5 ${
                    activeMode === 'flashcards'
                      ? 'bg-blue-700 text-white shadow-xs'
                      : 'text-slate-600 hover:text-slate-900 hover:bg-white/60'
                  }`}
                >
                  <Layers className="w-3.5 h-3.5" />
                  Flashcards ({studySet.flashcards?.length || 0})
                </button>

                <button
                  type="button"
                  onClick={() => setActiveMode('qa_bank')}
                  className={`px-3 py-1.5 rounded-md text-xs font-semibold transition-all flex items-center gap-1.5 ${
                    activeMode === 'qa_bank'
                      ? 'bg-blue-700 text-white shadow-xs'
                      : 'text-slate-600 hover:text-slate-900 hover:bg-white/60'
                  }`}
                >
                  <BookCheck className="w-3.5 h-3.5" />
                  Complete Q&amp;A Bank ({studySet.questions?.length || 0})
                </button>
              </div>
            </div>

            {/* ======================================================== */}
            {/* MODE 1: PRACTICE QUIZ                                    */}
            {/* ======================================================== */}
            {activeMode === 'quiz' && studySet.questions && studySet.questions.length > 0 && (
              <div className="space-y-6">
                {/* Quiz Sub-header Bar: Mode Switch & Progress */}
                <div className="bg-white p-4 rounded-lg border border-slate-200 shadow-xs flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
                  <div className="flex items-center gap-2">
                    <span className="text-xs font-semibold text-slate-700">Quiz Format:</span>
                    <div className="inline-flex rounded-md border border-slate-200 p-0.5 bg-slate-50">
                      <button
                        type="button"
                        onClick={() => {
                          setQuizMode('study');
                          setQuizSubmitted(false);
                        }}
                        className={`px-2.5 py-1 text-xs rounded font-medium transition-colors ${
                          quizMode === 'study'
                            ? 'bg-white shadow-xs text-blue-700 font-bold'
                            : 'text-slate-600 hover:text-slate-900'
                        }`}
                      >
                        Study Mode (Instant Key)
                      </button>
                      <button
                        type="button"
                        onClick={() => setQuizMode('exam')}
                        className={`px-2.5 py-1 text-xs rounded font-medium transition-colors ${
                          quizMode === 'exam'
                            ? 'bg-white shadow-xs text-blue-700 font-bold'
                            : 'text-slate-600 hover:text-slate-900'
                        }`}
                      >
                        Exam Mode (Grade on Submit)
                      </button>
                    </div>
                  </div>

                  {/* Question Navigator Pills */}
                  <div className="flex items-center gap-1.5 flex-wrap">
                    <span className="text-[11px] text-slate-400 font-medium mr-1">Questions:</span>
                    {studySet.questions.map((q, idx) => {
                      const isAnswered = selectedAnswers[q.id] !== undefined;
                      const isCorrect = isAnswered && selectedAnswers[q.id] === q.correctIndex;
                      const showResult = (quizMode === 'study' && isAnswered) || (quizMode === 'exam' && quizSubmitted);

                      let pillStyle = 'border-slate-300 text-slate-600 hover:border-slate-400';
                      if (isAnswered && !showResult) {
                        pillStyle = 'bg-blue-100 border-blue-400 text-blue-800 font-bold';
                      } else if (showResult) {
                        pillStyle = isCorrect
                          ? 'bg-emerald-100 border-emerald-400 text-emerald-800 font-bold'
                          : 'bg-red-100 border-red-400 text-red-800 font-bold';
                      }

                      return (
                        <button
                          key={q.id}
                          type="button"
                          onClick={() => {
                            document.getElementById(`question-card-${q.id}`)?.scrollIntoView({ behavior: 'smooth' });
                          }}
                          className={`w-6 h-6 rounded text-xs border flex items-center justify-center transition-all ${pillStyle}`}
                          title={`Jump to Question ${idx + 1}`}
                        >
                          {idx + 1}
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Question Filter if Submitted in Exam Mode */}
                {quizMode === 'exam' && quizSubmitted && (
                  <div className="flex items-center gap-2 justify-end text-xs">
                    <span className="text-slate-500 font-medium">Filter Results:</span>
                    <button
                      type="button"
                      onClick={() => setQuizFilter('all')}
                      className={`px-2.5 py-1 rounded text-xs font-semibold ${
                        quizFilter === 'all' ? 'bg-slate-800 text-white' : 'bg-slate-100 text-slate-700'
                      }`}
                    >
                      All ({studySet.questions.length})
                    </button>
                    <button
                      type="button"
                      onClick={() => setQuizFilter('missed')}
                      className={`px-2.5 py-1 rounded text-xs font-semibold ${
                        quizFilter === 'missed' ? 'bg-red-600 text-white' : 'bg-slate-100 text-slate-700'
                      }`}
                    >
                      Missed ({studySet.questions.filter((q) => selectedAnswers[q.id] !== q.correctIndex).length})
                    </button>
                    <button
                      type="button"
                      onClick={() => setQuizFilter('correct')}
                      className={`px-2.5 py-1 rounded text-xs font-semibold ${
                        quizFilter === 'correct' ? 'bg-emerald-600 text-white' : 'bg-slate-100 text-slate-700'
                      }`}
                    >
                      Correct ({studySet.questions.filter((q) => selectedAnswers[q.id] === q.correctIndex).length})
                    </button>
                  </div>
                )}

                {/* Questions List */}
                <div className="space-y-5">
                  {studySet.questions.map((q, qIdx) => {
                    const isAnswered = selectedAnswers[q.id] !== undefined;
                    const selected = selectedAnswers[q.id];
                    const isExamGraded = quizMode === 'exam' && quizSubmitted;
                    const isStudyAnswered = quizMode === 'study' && isAnswered;
                    const showFeedback = isExamGraded || isStudyAnswered;
                    const isCorrect = showFeedback && selected === q.correctIndex;
                    const isIncorrect = showFeedback && selected !== q.correctIndex;

                    // Filter out based on exam results filter
                    if (quizMode === 'exam' && quizSubmitted) {
                      if (quizFilter === 'missed' && isCorrect) return null;
                      if (quizFilter === 'correct' && isIncorrect) return null;
                    }

                    return (
                      <div
                        id={`question-card-${q.id}`}
                        key={q.id}
                        className={`bg-white rounded-lg border p-6 shadow-sm space-y-4 transition-all ${
                          showFeedback
                            ? isCorrect
                              ? 'border-emerald-300 ring-1 ring-emerald-500/20'
                              : 'border-red-300 ring-1 ring-red-500/20'
                            : 'border-slate-200'
                        }`}
                      >
                        <div className="flex items-start justify-between gap-3">
                          <div className="flex items-start gap-2.5">
                            <span className="flex-shrink-0 w-6 h-6 rounded-full bg-blue-100 text-blue-800 font-bold text-xs flex items-center justify-center">
                              {qIdx + 1}
                            </span>
                            <h3 className="text-sm font-semibold text-slate-900 leading-snug pt-0.5">
                              {q.question}
                            </h3>
                          </div>

                          {showFeedback && (
                            <span className="flex-shrink-0">
                              {isCorrect ? (
                                <span className="inline-flex items-center gap-1 text-xs font-bold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded border border-emerald-300">
                                  <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
                                  Correct
                                </span>
                              ) : (
                                <span className="inline-flex items-center gap-1 text-xs font-bold text-red-700 bg-red-50 px-2 py-0.5 rounded border border-red-300">
                                  <XCircle className="w-3.5 h-3.5 text-red-600" />
                                  Incorrect
                                </span>
                              )}
                            </span>
                          )}
                        </div>

                        {/* Options */}
                        <div className="space-y-2 pt-1">
                          {q.options.map((opt, optIdx) => {
                            let optStyle = 'border-slate-200 hover:bg-slate-50 text-slate-800';
                            let letterStyle = 'bg-slate-100 text-slate-600 border-slate-300';

                            if (!showFeedback && selected === optIdx) {
                              optStyle = 'border-blue-600 bg-blue-50 text-blue-900 font-semibold ring-1 ring-blue-500';
                              letterStyle = 'bg-blue-600 text-white border-blue-600';
                            }

                            if (showFeedback) {
                              if (optIdx === q.correctIndex) {
                                optStyle = 'border-emerald-500 bg-emerald-50/90 text-emerald-950 font-semibold ring-1 ring-emerald-500/30';
                                letterStyle = 'bg-emerald-600 text-white border-emerald-600';
                              } else if (selected === optIdx && optIdx !== q.correctIndex) {
                                optStyle = 'border-red-400 bg-red-50 text-red-950 line-through';
                                letterStyle = 'bg-red-600 text-white border-red-600';
                              } else {
                                optStyle = 'border-slate-200 opacity-60 text-slate-500';
                              }
                            }

                            return (
                              <button
                                key={optIdx}
                                type="button"
                                onClick={() => handleOptionSelect(q.id, optIdx)}
                                disabled={quizMode === 'exam' && quizSubmitted}
                                className={`w-full text-left p-3 rounded-md border text-xs transition-colors flex items-center justify-between gap-3 ${optStyle}`}
                              >
                                <div className="flex items-center gap-2.5 min-w-0">
                                  <span
                                    className={`w-5 h-5 rounded-full text-[11px] font-bold flex items-center justify-center flex-shrink-0 border ${letterStyle}`}
                                  >
                                    {optionLetters[optIdx] || optIdx + 1}
                                  </span>
                                  <span>{opt}</span>
                                </div>

                                {showFeedback && optIdx === q.correctIndex && (
                                  <span className="flex-shrink-0 inline-flex items-center gap-1 text-[11px] font-bold text-emerald-700 bg-white px-2 py-0.5 rounded border border-emerald-300">
                                    <Check className="w-3.5 h-3.5" />
                                    Correct Answer
                                  </span>
                                )}
                              </button>
                            );
                          })}
                        </div>

                        {/* Explanation Box (Visible if answered in Study Mode or after Exam submission) */}
                        {showFeedback && (
                          <div className="p-3.5 bg-blue-50/70 rounded-md border border-blue-200/70 text-xs text-blue-950 leading-relaxed space-y-1">
                            <strong className="text-blue-900 block font-semibold">
                              Faculty Academic Explanation &amp; Reasoning:
                            </strong>
                            <p className="text-slate-700">{q.explanation}</p>
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>

                {/* Quiz Bottom Bar */}
                <div className="p-5 bg-white rounded-lg border border-slate-200 shadow-sm flex flex-col sm:flex-row items-center justify-between gap-4">
                  <div>
                    {quizMode === 'exam' && quizSubmitted ? (
                      <div className="space-y-0.5">
                        <div className="text-sm font-bold text-slate-900 flex items-center gap-2">
                          <Award className="w-4 h-4 text-blue-600" />
                          Final Score: {calculateScore()} / {studySet.questions.length} (
                          {Math.round((calculateScore() / studySet.questions.length) * 100)}%)
                        </div>
                        <p className="text-xs text-slate-500">
                          {calculateScore() === studySet.questions.length
                            ? 'Excellent! 100% mastery of this academic syllabus topic.'
                            : 'Review the detailed explanations above for missed concepts.'}
                        </p>
                      </div>
                    ) : (
                      <div className="text-xs text-slate-600">
                        <strong>{Object.keys(selectedAnswers).length}</strong> of{' '}
                        <strong>{studySet.questions.length}</strong> questions answered
                      </div>
                    )}
                  </div>

                  <div className="flex items-center gap-2 w-full sm:w-auto">
                    {quizMode === 'exam' && !quizSubmitted && (
                      <Button
                        variant="primary"
                        size="sm"
                        disabled={Object.keys(selectedAnswers).length === 0}
                        onClick={() => setQuizSubmitted(true)}
                        className="w-full sm:w-auto bg-blue-700 hover:bg-blue-800 text-xs font-semibold"
                      >
                        Submit Answers for Grading
                      </Button>
                    )}

                    {(quizSubmitted || Object.keys(selectedAnswers).length > 0) && (
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => {
                          setSelectedAnswers({});
                          setQuizSubmitted(false);
                          setQuizFilter('all');
                        }}
                        className="w-full sm:w-auto text-xs"
                      >
                        <RotateCcw className="w-3.5 h-3.5 mr-1.5" aria-hidden="true" />
                        Reset / Retake Quiz
                      </Button>
                    )}
                  </div>
                </div>
              </div>
            )}

            {/* ======================================================== */}
            {/* MODE 2: INTERACTIVE FLASHCARDS                           */}
            {/* ======================================================== */}
            {activeMode === 'flashcards' && studySet.flashcards && studySet.flashcards.length > 0 && (
              <div className="space-y-6">
                {/* Flashcard Header Controls */}
                <div className="flex items-center justify-between flex-wrap gap-3 bg-white p-4 rounded-lg border border-slate-200 shadow-xs">
                  <div className="flex items-center gap-2">
                    <span className="text-xs font-semibold text-slate-700">Display View:</span>
                    <button
                      type="button"
                      onClick={() => setStudySheetView(false)}
                      className={`px-2.5 py-1 text-xs rounded font-medium transition-colors ${
                        !studySheetView
                          ? 'bg-blue-700 text-white font-bold'
                          : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                      }`}
                    >
                      Single Card Mode
                    </button>
                    <button
                      type="button"
                      onClick={() => setStudySheetView(true)}
                      className={`px-2.5 py-1 text-xs rounded font-medium transition-colors ${
                        studySheetView
                          ? 'bg-blue-700 text-white font-bold'
                          : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                      }`}
                    >
                      All Cards Study Sheet
                    </button>
                  </div>

                  <div className="flex items-center gap-3">
                    <span className="text-xs text-slate-500 font-medium">
                      Mastered: <strong className="text-emerald-700">{Object.values(masteredCards).filter(Boolean).length}</strong> / {studySet.flashcards.length}
                    </span>
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      onClick={handleShuffleCards}
                      className="text-xs"
                    >
                      <Shuffle className="w-3.5 h-3.5 mr-1" />
                      Shuffle
                    </Button>
                  </div>
                </div>

                {/* View A: Single Interactive 3D Flip Card */}
                {!studySheetView ? (
                  <div className="space-y-4">
                    <div
                      tabIndex={0}
                      role="button"
                      aria-label="Click or press Space to flip flashcard"
                      onKeyDown={(e) => {
                        if (e.key === ' ' || e.key === 'Enter') {
                          e.preventDefault();
                          setIsFlipped(!isFlipped);
                        }
                      }}
                      onClick={() => setIsFlipped(!isFlipped)}
                      className="w-full min-h-[260px] p-8 bg-white rounded-xl border-2 border-slate-200 hover:border-blue-300 shadow-sm cursor-pointer flex flex-col justify-between transition-all focus-visible:ring-2 focus-visible:ring-blue-600 select-none group"
                    >
                      <div className="flex items-center justify-between text-xs text-slate-400">
                        <span className="font-semibold uppercase tracking-wider text-blue-700 bg-blue-50 px-2.5 py-1 rounded border border-blue-200">
                          {studySet.flashcards[cardIndex].keyConcept || 'Core Concept'}
                        </span>
                        <div className="flex items-center gap-2">
                          {masteredCards[studySet.flashcards[cardIndex].id] && (
                            <span className="inline-flex items-center gap-1 text-[11px] font-bold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded border border-emerald-300">
                              <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
                              Mastered
                            </span>
                          )}
                          <span>
                            Card {cardIndex + 1} of {studySet.flashcards.length}
                          </span>
                        </div>
                      </div>

                      <div className="py-6 text-center">
                        {!isFlipped ? (
                          <div className="space-y-3">
                            <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400 block">
                              Question / Prompt:
                            </span>
                            <p className="text-base sm:text-xl font-semibold text-slate-900 leading-relaxed max-w-2xl mx-auto">
                              {studySet.flashcards[cardIndex].frontPrompt}
                            </p>
                          </div>
                        ) : (
                          <div className="space-y-3 text-left max-w-2xl mx-auto">
                            <span className="inline-flex items-center gap-1 text-xs text-emerald-700 font-bold uppercase tracking-wider bg-emerald-50 px-2 py-0.5 rounded border border-emerald-200">
                              <CheckCircle2 className="w-3.5 h-3.5" />
                              Verified Solution &amp; Definition:
                            </span>
                            <p className="text-sm sm:text-base text-slate-800 leading-relaxed font-medium">
                              {studySet.flashcards[cardIndex].backAnswer}
                            </p>
                          </div>
                        )}
                      </div>

                      <div className="flex items-center justify-between text-[11px] text-slate-400 border-t border-slate-100 pt-3">
                        <span>(Click or press Space to flip)</span>
                        <span className="text-blue-600 font-semibold group-hover:underline">
                          {!isFlipped ? 'Reveal Answer & Explanation →' : '← Show Question Prompt'}
                        </span>
                      </div>
                    </div>

                    {/* Flashcard Navigation & Mastery Toggle */}
                    <div className="flex items-center justify-between gap-3 flex-wrap">
                      <Button
                        variant="outline"
                        size="sm"
                        disabled={cardIndex === 0}
                        onClick={() => {
                          setIsFlipped(false);
                          setCardIndex((prev) => Math.max(0, prev - 1));
                        }}
                      >
                        <ArrowLeft className="w-4 h-4 mr-1.5" aria-hidden="true" />
                        Previous Card
                      </Button>

                      <Button
                        type="button"
                        variant={masteredCards[studySet.flashcards[cardIndex].id] ? 'primary' : 'outline'}
                        size="sm"
                        onClick={() => toggleMastered(studySet.flashcards[cardIndex].id)}
                        className={`text-xs ${
                          masteredCards[studySet.flashcards[cardIndex].id]
                            ? 'bg-emerald-700 hover:bg-emerald-800 border-emerald-700'
                            : ''
                        }`}
                      >
                        <CheckCircle2 className="w-4 h-4 mr-1.5" />
                        {masteredCards[studySet.flashcards[cardIndex].id]
                          ? 'Mastered ✓'
                          : 'Mark as Mastered'}
                      </Button>

                      <Button
                        variant="outline"
                        size="sm"
                        disabled={cardIndex === studySet.flashcards.length - 1}
                        onClick={() => {
                          setIsFlipped(false);
                          setCardIndex((prev) => Math.min(studySet.flashcards.length - 1, prev + 1));
                        }}
                      >
                        Next Card
                        <ArrowRight className="w-4 h-4 ml-1.5" aria-hidden="true" />
                      </Button>
                    </div>
                  </div>
                ) : (
                  /* View B: All Cards Study Sheet */
                  <div className="space-y-4">
                    {studySet.flashcards.map((fc, idx) => {
                      const isMastered = masteredCards[fc.id];
                      return (
                        <div
                          key={fc.id || idx}
                          className="bg-white rounded-lg border border-slate-200 p-5 shadow-xs space-y-3 hover:border-blue-300 transition-colors"
                        >
                          <div className="flex items-center justify-between">
                            <span className="font-mono text-xs font-bold text-blue-700 bg-blue-50 px-2 py-0.5 rounded border border-blue-200">
                              {fc.keyConcept || `Concept ${idx + 1}`}
                            </span>
                            <button
                              type="button"
                              onClick={() => toggleMastered(fc.id)}
                              className={`text-xs px-2 py-0.5 rounded font-medium border flex items-center gap-1 ${
                                isMastered
                                  ? 'bg-emerald-50 text-emerald-800 border-emerald-300'
                                  : 'bg-slate-50 text-slate-600 border-slate-200 hover:bg-slate-100'
                              }`}
                            >
                              <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
                              {isMastered ? 'Mastered' : 'Mark Mastered'}
                            </button>
                          </div>

                          <div className="space-y-1">
                            <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
                              Prompt:
                            </span>
                            <h4 className="text-sm font-semibold text-slate-900">
                              {fc.frontPrompt}
                            </h4>
                          </div>

                          <div className="p-3 bg-emerald-50/70 rounded-md border border-emerald-200/70 text-xs text-slate-800 space-y-1">
                            <span className="text-emerald-800 font-bold block">
                              Verified Answer &amp; Explanation:
                            </span>
                            <p className="leading-relaxed">{fc.backAnswer}</p>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            )}

            {/* ======================================================== */}
            {/* MODE 3: COMPLETE Q&A BANK & SOLUTIONS                     */}
            {/* ======================================================== */}
            {activeMode === 'qa_bank' && studySet.questions && (
              <div className="space-y-4 bg-white p-6 rounded-lg border border-slate-200 shadow-sm">
                <div className="flex items-center justify-between pb-3 border-b border-slate-200">
                  <div>
                    <h3 className="text-base font-bold text-slate-900">
                      Complete Question Bank &amp; Solution Key
                    </h3>
                    <p className="text-xs text-slate-500">
                      All {studySet.questions.length} syllabus questions with verified correct answers and academic explanations.
                    </p>
                  </div>

                  <Button
                    type="button"
                    variant="primary"
                    size="sm"
                    onClick={() => setActiveMode('quiz')}
                    className="text-xs bg-blue-700 hover:bg-blue-800"
                  >
                    <HelpCircle className="w-3.5 h-3.5 mr-1" />
                    Test on Practice Quiz
                  </Button>
                </div>

                <div className="space-y-6 pt-2">
                  {studySet.questions.map((q, idx) => (
                    <div
                      key={q.id || idx}
                      className="p-5 rounded-lg border border-slate-200 bg-slate-50/50 space-y-3"
                    >
                      <div className="flex items-start gap-2.5">
                        <span className="flex-shrink-0 w-6 h-6 rounded-full bg-blue-700 text-white font-bold text-xs flex items-center justify-center">
                          {idx + 1}
                        </span>
                        <h4 className="text-sm font-bold text-slate-900 pt-0.5">
                          {q.question}
                        </h4>
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 pt-1">
                        {q.options.map((opt, optIdx) => {
                          const isCorrect = optIdx === q.correctIndex;
                          return (
                            <div
                              key={optIdx}
                              className={`p-2.5 rounded-md text-xs border flex items-center justify-between gap-2 ${
                                isCorrect
                                  ? 'bg-emerald-50 border-emerald-400 text-emerald-950 font-bold ring-1 ring-emerald-500/20'
                                  : 'bg-white border-slate-200 text-slate-600'
                              }`}
                            >
                              <div className="flex items-center gap-2">
                                <span
                                  className={`w-5 h-5 rounded-full text-[11px] font-bold flex items-center justify-center ${
                                    isCorrect
                                      ? 'bg-emerald-600 text-white'
                                      : 'bg-slate-200 text-slate-600'
                                  }`}
                                >
                                  {optionLetters[optIdx] || optIdx + 1}
                                </span>
                                <span>{opt}</span>
                              </div>
                              {isCorrect && (
                                <span className="inline-flex items-center gap-1 text-[11px] font-bold text-emerald-700 bg-white px-2 py-0.5 rounded border border-emerald-300 shadow-2xs">
                                  <Check className="w-3.5 h-3.5 text-emerald-600" />
                                  Correct Key
                                </span>
                              )}
                            </div>
                          );
                        })}
                      </div>

                      {q.explanation && (
                        <div className="p-3 bg-blue-50/80 rounded-md border border-blue-200 text-xs text-blue-950 leading-relaxed">
                          <strong className="text-blue-900 block font-semibold mb-0.5">
                            Faculty Academic Explanation:
                          </strong>
                          <p className="text-slate-700">{q.explanation}</p>
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}

        {/* Request Quiz Topic Modal */}
        <RequestQuizTopicModal
          isOpen={requestModalOpen}
          onClose={() => setRequestModalOpen(false)}
          user={user}
          onSuccess={() => {
            fetchTopics();
          }}
        />

        {/* Quick Q&A Preview Modal */}
        <TopicQAPreviewModal
          isOpen={previewModalOpen}
          onClose={() => setPreviewModalOpen(false)}
          topic={previewTopic}
          loading={previewLoading}
          onStartQuiz={(topicId) => handleStartSystemTopicQuiz(topicId, 'quiz')}
          onStartFlashcards={(topicId) => handleStartSystemTopicQuiz(topicId, 'flashcards')}
        />
      </div>
    </main>
  );
}
