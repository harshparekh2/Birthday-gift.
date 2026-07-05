import React, { useState, useEffect } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { useParams, Link } from 'react-router-dom';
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

interface Answer {
  question: Question;
  selected_option: string | null;
  is_correct: boolean | null;
}

interface TestAttempt {
  id: number;
  uploaded_paper: {
    name: string;
  };
  total_questions: number;
  correct_answers: number;
  wrong_answers: number;
  skipped_questions: number;
  score: number;
  percentage: number;
}

const TestResults: React.FC = () => {
  const { user, logout } = useAuth();
  const { attemptId } = useParams<{ attemptId: string }>();
  const [attempt, setAttempt] = useState<TestAttempt | null>(null);
  const [answers, setAnswers] = useState<Answer[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (attemptId) {
      fetchResults();
    }
  }, [attemptId]);

  const fetchResults = async () => {
    try {
      const attemptRes = await api.get(`/api/test-attempts/${attemptId}/`);
      setAttempt(attemptRes.data);

      const answersRes = await api.get(`/api/test-attempts/${attemptId}/`);
      setAnswers(answersRes.data.answers);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-pink-50 via-purple-50 to-blue-50 flex items-center justify-center">
        <div className="animate-spin rounded-full h-16 w-16 border-4 border-pink-200 border-t-pink-500"></div>
      </div>
    );
  }

  if (!attempt) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-pink-50 via-purple-50 to-blue-50 flex items-center justify-center p-6">
        <div className="bg-white rounded-3xl shadow-2xl p-8 text-center max-w-md">
          <div className="text-6xl mb-4">😔</div>
          <h1 className="text-2xl font-bold text-gray-800 mb-4">Test not found!</h1>
          <Link to="/" className="px-8 py-3 bg-gradient-to-r from-pink-500 to-purple-600 text-white rounded-2xl font-bold">
            Back to Dashboard
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-pink-50 via-purple-50 to-blue-50 p-6">
      <div className="max-w-4xl mx-auto">
        <div className="flex justify-between items-center mb-8">
          <Link to="/test-history" className="text-pink-600 font-bold text-lg hover:text-purple-600 transition-colors">
            ← Back to History
          </Link>
          <button
            onClick={logout}
            className="px-6 py-2 bg-gradient-to-r from-red-400 to-pink-500 text-white rounded-xl font-bold hover:shadow-lg transition-all"
          >
            Logout 👋
          </button>
        </div>

        <div className="bg-white rounded-3xl shadow-2xl p-8 mb-8">
          <div className="text-center mb-8">
            <h1 className="text-4xl font-bold bg-gradient-to-r from-pink-500 to-purple-600 bg-clip-text text-transparent mb-4">
              {attempt.uploaded_paper.name}
            </h1>
            <p className="text-gray-600">Test Results</p>
          </div>

          <div className="text-center mb-8">
            <div className="text-6xl font-bold text-purple-600 mb-2">{attempt.percentage.toFixed(1)}%</div>
            <div className="text-2xl text-gray-800 mb-6">Score: {attempt.score} / {attempt.total_questions}</div>
          </div>

          <div className="grid grid-cols-3 gap-6 mb-8">
            <div className="text-center p-6 bg-green-100 rounded-2xl border-2 border-green-200">
              <div className="text-4xl font-bold text-green-700">{attempt.correct_answers}</div>
              <div className="text-lg font-semibold text-gray-700">Correct</div>
            </div>
            <div className="text-center p-6 bg-red-100 rounded-2xl border-2 border-red-200">
              <div className="text-4xl font-bold text-red-700">{attempt.wrong_answers}</div>
              <div className="text-lg font-semibold text-gray-700">Wrong</div>
            </div>
            <div className="text-center p-6 bg-gray-100 rounded-2xl border-2 border-gray-200">
              <div className="text-4xl font-bold text-gray-700">{attempt.skipped_questions}</div>
              <div className="text-lg font-semibold text-gray-700">Skipped</div>
            </div>
          </div>
        </div>

        <div className="bg-white rounded-3xl shadow-2xl p-8">
          <h2 className="text-2xl font-bold bg-gradient-to-r from-pink-500 to-purple-600 bg-clip-text text-transparent mb-6">
            Detailed Analysis
          </h2>
          <div className="space-y-6">
            {answers.length > 0 ? (
              answers.map((answer) => (
                <div
                  key={answer.question.id}
                  className={`p-6 rounded-2xl border-2 ${
                    answer.is_correct
                      ? 'bg-green-50 border-green-200'
                      : answer.selected_option
                      ? 'bg-red-50 border-red-200'
                      : 'bg-gray-50 border-gray-200'
                  }`}
                >
                  <h3 className="text-xl font-bold text-gray-800 mb-4">
                    Q{answer.question.question_number}. {answer.question.question_text}
                  </h3>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
                    {[
                      { key: 'A', value: answer.question.option_a },
                      { key: 'B', value: answer.question.option_b },
                      { key: 'C', value: answer.question.option_c },
                      { key: 'D', value: answer.question.option_d }
                    ].map((option) => (
                      <div
                        key={option.key}
                        className={`p-4 rounded-xl border-2 flex items-center gap-4 ${
                          option.key === answer.question.correct_answer
                            ? 'bg-green-100 border-green-400'
                            : answer.selected_option === option.key && option.key !== answer.question.correct_answer
                            ? 'bg-red-100 border-red-400'
                            : 'bg-white border-gray-200'
                        }`}
                      >
                        <div
                          className={`w-8 h-8 rounded-full flex items-center justify-center font-bold ${
                            option.key === answer.question.correct_answer
                              ? 'bg-green-500 text-white'
                              : answer.selected_option === option.key
                              ? 'bg-red-500 text-white'
                              : 'bg-gray-200 text-gray-700'
                          }`}
                        >
                          {option.key}
                        </div>
                        <span className="text-gray-800 font-medium">{option.value}</span>
                      </div>
                    ))}
                  </div>
                  <div className="flex items-center gap-4">
                    {answer.is_correct && (
                      <div className="flex items-center gap-2 text-green-700 font-bold">
                        <span className="text-2xl">✅</span> Correct!
                      </div>
                    )}
                    {!answer.is_correct && answer.selected_option && (
                      <div className="flex items-center gap-2 text-red-700 font-bold">
                        <span className="text-2xl">❌</span> Wrong! Correct answer is {answer.question.correct_answer}
                      </div>
                    )}
                    {!answer.selected_option && (
                      <div className="flex items-center gap-2 text-gray-600 font-bold">
                        <span className="text-2xl">⏭️</span> Skipped!
                      </div>
                    )}
                  </div>
                </div>
              ))
            ) : (
              <p className="text-center text-gray-500 py-8">No answers found for this test!</p>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default TestResults;
