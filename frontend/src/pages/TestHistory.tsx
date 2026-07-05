import React, { useState, useEffect } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { Link } from 'react-router-dom';
import api from '../services/api';

interface TestAttempt {
  id: number;
  uploaded_paper: {
    id: number;
    name: string;
  };
  started_at: string;
  completed_at: string | null;
  total_questions: number;
  correct_answers: number;
  wrong_answers: number;
  skipped_questions: number;
  score: number;
  percentage: number;
}

const TestHistory: React.FC = () => {
  const { logout } = useAuth();
  const [testAttempts, setTestAttempts] = useState<TestAttempt[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchHistory = async () => {
      try {
        const res = await api.get('/api/test-attempts/');
        setTestAttempts(res.data.results || res.data);
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };

    fetchHistory();
  }, []);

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

        <div className="bg-white rounded-3xl shadow-2xl p-8">
          <div className="text-center mb-8">
            <div className="text-6xl mb-4">📋</div>
            <h1 className="text-3xl font-bold bg-gradient-to-r from-pink-500 to-purple-600 bg-clip-text text-transparent">
              Test History
            </h1>
            <p className="text-gray-600 mt-2">Your previous test attempts</p>
          </div>

          {loading ? (
            <div className="flex justify-center py-12">
              <div className="animate-spin rounded-full h-12 w-12 border-4 border-pink-200 border-t-pink-500"></div>
            </div>
          ) : testAttempts.length === 0 ? (
            <div className="text-center py-12">
              <div className="text-6xl mb-4">📝</div>
              <p className="text-gray-600 text-lg">No test attempts yet</p>
              <Link
                to="/upload-test"
                className="inline-block mt-6 px-8 py-4 bg-gradient-to-r from-pink-500 to-purple-600 text-white rounded-2xl font-bold text-lg hover:shadow-lg transform hover:-translate-y-1 transition-all"
              >
                Upload Your First Test ✨
              </Link>
            </div>
          ) : (
            <div className="space-y-6">
              {testAttempts.map((attempt) => (
                <div
                  key={attempt.id}
                  className="bg-gradient-to-r from-pink-50 to-purple-50 rounded-2xl p-6 border-2 border-pink-100 hover:border-pink-200 transition-all"
                >
                  <div className="flex justify-between items-start mb-4">
                    <div>
                      <h3 className="text-xl font-bold text-gray-800">{attempt.uploaded_paper.name}</h3>
                      <p className="text-gray-500 text-sm">
                        {new Date(attempt.started_at).toLocaleString()}
                      </p>
                    </div>
                    <div className="text-right">
                      <div className="text-2xl font-bold text-purple-600">
                        {attempt.percentage.toFixed(1)}%
                      </div>
                      <div className="text-sm text-gray-600">Score: {attempt.score}</div>
                    </div>
                  </div>

                  <div className="grid grid-cols-3 gap-4">
                    <div className="text-center p-4 bg-green-100 rounded-xl">
                      <div className="text-2xl font-bold text-green-700">{attempt.correct_answers}</div>
                      <div className="text-sm text-gray-600">Correct</div>
                    </div>
                    <div className="text-center p-4 bg-red-100 rounded-xl">
                      <div className="text-2xl font-bold text-red-700">{attempt.wrong_answers}</div>
                      <div className="text-sm text-gray-600">Wrong</div>
                    </div>
                    <div className="text-center p-4 bg-gray-100 rounded-xl">
                      <div className="text-2xl font-bold text-gray-700">{attempt.skipped_questions}</div>
                      <div className="text-sm text-gray-600">Skipped</div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default TestHistory;
