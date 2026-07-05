import React, { useState, useEffect } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { useParams, Link, useNavigate } from 'react-router-dom';
import api from '../services/api';

interface Question {
  id: number;
  question_number: number;
  question_text: string;
  option_a: string;
  option_b: string;
  option_c: string;
  option_d: string;
  correct_answer: string;
}

interface TestAttempt {
  id: number;
}

const TakeTest: React.FC = () => {
  const { user, logout } = useAuth();
  const { paperId } = useParams<{ paperId: string }>();
  const navigate = useNavigate();

  const [questions, setQuestions] = useState<Question[]>([]);
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
  const [answers, setAnswers] = useState<Record<number, string>>({});
  const [loading, setLoading] = useState(true);
  const [testAttemptId, setTestAttemptId] = useState<number | null>(null);

  useEffect(() => {
    if (paperId) {
      fetchQuestionsAndStartTest();
    }
  }, [paperId]);

  const fetchQuestionsAndStartTest = async () => {
    try {
      const paperRes = await api.get(`/api/papers/${paperId}/`);
      setQuestions(paperRes.data.questions);

      const attemptRes = await api.post('/api/test-attempts/', {
        uploaded_paper: paperId,
        total_questions: paperRes.data.questions.length,
      });
      setTestAttemptId(attemptRes.data.id);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleAnswerSelect = (option: string) => {
    const question = questions[currentQuestionIndex];
    setAnswers((prev) => ({ ...prev, [question.id]: option }));
    saveAnswer(question.id, option);
  };

  const saveAnswer = async (questionId: number, selectedOption: string) => {
    if (!testAttemptId) return;
    try {
      await api.post('/api/answers/', {
        test_attempt: testAttemptId,
        question: questionId,
        selected_option: selectedOption,
      });
    } catch (err) {
      console.error(err);
    }
  };

  const goToPrevious = () => {
    if (currentQuestionIndex > 0) {
      setCurrentQuestionIndex(currentQuestionIndex - 1);
    }
  };

  const goToNext = () => {
    if (currentQuestionIndex < questions.length - 1) {
      setCurrentQuestionIndex(currentQuestionIndex + 1);
    }
  };

  const submitTest = async () => {
    if (!testAttemptId) return;

    try {
      let correctCount = 0;
      let wrongCount = 0;
      let skippedCount = 0;

      for (const question of questions) {
        const selected = answers[question.id];
        if (!selected) {
          skippedCount++;
        } else if (selected === question.correct_answer) {
          correctCount++;
        } else {
          wrongCount++;
        }
      }

      const totalQuestions = questions.length;
      const score = correctCount;
      const percentage = (correctCount / totalQuestions) * 100;

      await api.patch(`/api/test-attempts/${testAttemptId}/`, {
        completed_at: new Date().toISOString(),
        correct_answers: correctCount,
        wrong_answers: wrongCount,
        skipped_questions: skippedCount,
        score,
        percentage,
      });

      navigate(`/test-results/${testAttemptId}`);
    } catch (err) {
      console.error(err);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-pink-50 via-purple-50 to-blue-50 flex items-center justify-center">
        <div className="animate-spin rounded-full h-16 w-16 border-4 border-pink-200 border-t-pink-500"></div>
      </div>
    );
  }

  if (questions.length === 0) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-pink-50 via-purple-50 to-blue-50 flex items-center justify-center p-6">
        <div className="bg-white rounded-3xl shadow-2xl p-8 text-center max-w-md">
          <div className="text-6xl mb-4">😔</div>
          <h1 className="text-2xl font-bold text-gray-800 mb-4">No questions found!</h1>
          <Link to="/" className="px-8 py-3 bg-gradient-to-r from-pink-500 to-purple-600 text-white rounded-2xl font-bold">
            Back to Dashboard
          </Link>
        </div>
      </div>
    );
  }

  const currentQuestion = questions[currentQuestionIndex];
  const currentAnswer = answers[currentQuestion.id];

  return (
    <div className="min-h-screen bg-gradient-to-br from-pink-50 via-purple-50 to-blue-50 p-6">
      <div className="max-w-4xl mx-auto">
        <div className="flex justify-between items-center mb-8">
          <Link to="/" className="text-pink-600 font-bold text-lg hover:text-purple-600 transition-colors">
            ← Back to Dashboard
          </Link>
          <button
            onClick={logout}
            className="px-6 py-2 bg-gradient-to-r from-red-400 to-pink-500 text-white rounded-xl font-bold hover:shadow-lg transition-all"
          >
            Logout 👋
          </button>
        </div>

        <div className="bg-white rounded-3xl shadow-2xl p-8 mb-6">
          <div className="flex justify-between items-center mb-6">
            <div>
              <h1 className="text-3xl font-bold bg-gradient-to-r from-pink-500 to-purple-600 bg-clip-text text-transparent">
                Question {currentQuestionIndex + 1} of {questions.length}
              </h1>
            </div>
            <div className="text-right">
              <div className="text-sm text-gray-600">Progress</div>
              <div className="text-2xl font-bold text-purple-600">
                {Math.round(((currentQuestionIndex + 1) / questions.length) * 100)}%
              </div>
            </div>
          </div>

          <div className="w-full bg-gray-200 rounded-full h-3 mb-8">
            <div
              className="bg-gradient-to-r from-pink-500 to-purple-600 h-3 rounded-full transition-all"
              style={{ width: `${((currentQuestionIndex + 1) / questions.length) * 100}%` }}
            />
          </div>

          <div className="mb-8">
            <h2 className="text-2xl font-bold text-gray-800 mb-6">{currentQuestion.question_text}</h2>
            <div className="space-y-4">
              {[
                { key: 'A', value: currentQuestion.option_a },
                { key: 'B', value: currentQuestion.option_b },
                { key: 'C', value: currentQuestion.option_c },
                { key: 'D', value: currentQuestion.option_d }
              ].map((option) => (
                <button
                  key={option.key}
                  onClick={() => handleAnswerSelect(option.key)}
                  className={`w-full text-left p-6 rounded-2xl border-2 transition-all ${
                    currentAnswer === option.key
                      ? 'bg-gradient-to-r from-pink-100 to-purple-100 border-pink-400'
                      : 'bg-white border-gray-200 hover:border-pink-300 hover:bg-gray-50'
                  }`}
                >
                  <div className="flex items-center gap-4">
                    <div
                      className={`w-10 h-10 rounded-full flex items-center justify-center font-bold text-lg ${
                        currentAnswer === option.key
                          ? 'bg-gradient-to-r from-pink-500 to-purple-600 text-white'
                          : 'bg-gray-100 text-gray-700'
                      }`}
                    >
                      {option.key}
                    </div>
                    <span className="text-lg font-medium text-gray-800">{option.value}</span>
                  </div>
                </button>
              ))}
            </div>
          </div>

          <div className="flex justify-between gap-4">
            <button
              onClick={goToPrevious}
              disabled={currentQuestionIndex === 0}
              className="flex-1 px-6 py-4 bg-gray-100 text-gray-700 rounded-2xl font-bold text-lg hover:bg-gray-200 transition-all disabled:opacity-50 disabled:cursor-not-allowed"
            >
              ← Previous
            </button>
            {currentQuestionIndex === questions.length - 1 ? (
              <button
                onClick={submitTest}
                className="flex-1 px-6 py-4 bg-gradient-to-r from-green-500 to-emerald-600 text-white rounded-2xl font-bold text-lg hover:shadow-lg transform hover:-translate-y-1 transition-all"
              >
                Submit Test 📝
              </button>
            ) : (
              <button
                onClick={goToNext}
                className="flex-1 px-6 py-4 bg-gradient-to-r from-pink-500 to-purple-600 text-white rounded-2xl font-bold text-lg hover:shadow-lg transform hover:-translate-y-1 transition-all"
              >
                Next →
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default TakeTest;
