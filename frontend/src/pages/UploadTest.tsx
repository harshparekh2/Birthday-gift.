import React, { useState } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { Link, useNavigate } from 'react-router-dom';
import api from '../services/api';

const UploadTest: React.FC = () => {
  const { logout } = useAuth();
  const navigate = useNavigate();

  const [name, setName] = useState('');
  const [questionPaperFile, setQuestionPaperFile] = useState<File | null>(null);
  const [answerKeyFile, setAnswerKeyFile] = useState<File | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      const formData = new FormData();
      formData.append('name', name);
      if (questionPaperFile) {
        formData.append('question_paper', questionPaperFile);
      }
      if (answerKeyFile) {
        formData.append('answer_key', answerKeyFile);
      }

      await api.post('/api/papers/', formData, {
        headers: {
          'Content-Type': 'multipart/form-data',
        },
      });

      navigate('/');
    } catch (err: any) {
      setError(err.response?.data?.detail || 'Failed to upload test paper');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-pink-50 via-purple-50 to-blue-50 p-6">
      <div className="max-w-3xl mx-auto">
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
            <div className="text-6xl mb-4">📚</div>
            <h1 className="text-3xl font-bold bg-gradient-to-r from-pink-500 to-purple-600 bg-clip-text text-transparent">
              Upload Test Paper
            </h1>
            <p className="text-gray-600 mt-2">Upload your question paper and answer key</p>
          </div>

          {error && (
            <div className="bg-red-50 text-red-600 p-4 rounded-2xl mb-6 text-center">
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-6">
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-2">Test Name</label>
              <input
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="w-full px-5 py-4 border-2 border-gray-200 rounded-2xl focus:outline-none focus:border-pink-400 focus:ring-4 focus:ring-pink-100 transition-all text-lg"
                placeholder="Enter test name"
                required
              />
            </div>

            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-2">Question Paper (PDF)</label>
              <div className="border-2 border-dashed border-gray-300 rounded-2xl p-8 text-center hover:border-pink-400 transition-colors">
                <input
                  type="file"
                  accept=".pdf"
                  onChange={(e) => setQuestionPaperFile(e.target.files?.[0] || null)}
                  className="hidden"
                  id="question-paper"
                  required
                />
                <label htmlFor="question-paper" className="cursor-pointer">
                  {questionPaperFile ? (
                    <div>
                      <div className="text-4xl mb-2">📄</div>
                      <p className="font-semibold text-pink-600">{questionPaperFile.name}</p>
                    </div>
                  ) : (
                    <div>
                      <div className="text-4xl mb-2">📤</div>
                      <p className="font-semibold text-gray-700">Click to upload Question Paper PDF</p>
                      <p className="text-sm text-gray-500">or drag and drop</p>
                    </div>
                  )}
                </label>
              </div>
            </div>

            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-2">Answer Key (PDF, Optional)</label>
              <div className="border-2 border-dashed border-gray-300 rounded-2xl p-8 text-center hover:border-pink-400 transition-colors">
                <input
                  type="file"
                  accept=".pdf"
                  onChange={(e) => setAnswerKeyFile(e.target.files?.[0] || null)}
                  className="hidden"
                  id="answer-key"
                />
                <label htmlFor="answer-key" className="cursor-pointer">
                  {answerKeyFile ? (
                    <div>
                      <div className="text-4xl mb-2">📄</div>
                      <p className="font-semibold text-pink-600">{answerKeyFile.name}</p>
                    </div>
                  ) : (
                    <div>
                      <div className="text-4xl mb-2">📤</div>
                      <p className="font-semibold text-gray-700">Click to upload Answer Key PDF</p>
                      <p className="text-sm text-gray-500">or drag and drop (optional)</p>
                    </div>
                  )}
                </label>
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full bg-gradient-to-r from-pink-500 to-purple-600 text-white py-4 rounded-2xl font-bold text-lg hover:shadow-lg transform hover:-translate-y-1 transition-all disabled:opacity-50 disabled:hover:transform-none"
            >
              {loading ? 'Uploading...' : 'Upload Test Paper ✨'}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
};

export default UploadTest;
