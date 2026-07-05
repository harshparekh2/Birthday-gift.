import React, { useState, useEffect } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { Link } from 'react-router-dom';
import api from '../services/api';

interface UploadedPaper {
  id: number;
  name: string;
  uploaded_at: string;
  parsing_status: string;
  questions_count?: number;
}

const StudentDashboard: React.FC = () => {
  const { user, logout } = useAuth();
  const [papers, setPapers] = useState<UploadedPaper[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchPapers();
  }, []);

  const fetchPapers = async () => {
    try {
      const res = await api.get('/api/papers/');
      const data = res.data.results || res.data;
      setPapers(data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-pink-50 via-purple-50 to-blue-50 p-6">
      <div className="max-w-5xl mx-auto">
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-8 gap-4">
          <div className="text-center md:text-left">
            <h1 className="text-4xl md:text-5xl font-bold bg-gradient-to-r from-pink-500 via-purple-500 to-blue-500 bg-clip-text text-transparent mb-2">
              Welcome to HPverse, {user?.first_name}! 💕
            </h1>
            <p className="text-gray-600 text-lg">Made with love by Harsh for Sakshi 🌷</p>
          </div>
          <button
            onClick={logout}
            className="px-8 py-3 bg-gradient-to-r from-red-400 to-pink-500 text-white rounded-2xl font-bold hover:shadow-lg transform hover:-translate-y-1 transition-all"
          >
            Logout 👋
          </button>
        </div>

        {/* Gift Banner for Sakshi */}
        <div className="bg-gradient-to-r from-pink-100 via-purple-100 to-blue-100 p-8 rounded-3xl mb-8 shadow-xl border-2 border-pink-200">
          <div className="flex flex-col items-center text-center">
            <div className="text-8xl mb-4 animate-bounce">💝</div>
            <h2 className="text-3xl font-bold text-purple-700 mb-4">
              A Special Gift for My Love Sakshi! 💕
            </h2>
            <p className="text-xl text-gray-700 leading-relaxed max-w-2xl">
              "Every moment with you feels like a beautiful dream come true. 
              This is my little way of saying how much I love you and how proud I am of you. 
              Let's ace NEET together, my love! You've got this! 🥰"
            </p>
            <p className="text-2xl mt-4 text-pink-600 font-bold">— From Harsh, your biggest supporter 🌷</p>
          </div>
        </div>

        {/* Main Features Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-10">
          <Link to="/upload-test" className="group">
            <div className="bg-white rounded-3xl shadow-xl p-8 hover:shadow-2xl transform hover:-translate-y-2 transition-all border-2 border-pink-100 hover:border-pink-300">
              <div className="text-7xl mb-4 group-hover:scale-110 transition-transform">📚</div>
              <h2 className="text-2xl font-bold text-gray-800 mb-3">Upload Test Paper</h2>
              <p className="text-gray-600 mb-6">Upload your NEET question paper PDF and start practicing!</p>
              <div className="w-full bg-gradient-to-r from-pink-500 to-purple-600 text-white py-4 rounded-2xl font-bold text-lg hover:shadow-lg text-center">
                Get Started ✨
              </div>
            </div>
          </Link>

          <Link to="/test-history" className="group">
            <div className="bg-white rounded-3xl shadow-xl p-8 hover:shadow-2xl transform hover:-translate-y-2 transition-all border-2 border-purple-100 hover:border-purple-300">
              <div className="text-7xl mb-4 group-hover:scale-110 transition-transform">📋</div>
              <h2 className="text-2xl font-bold text-gray-800 mb-3">Test History</h2>
              <p className="text-gray-600 mb-6">View your previous test attempts and results</p>
              <div className="w-full bg-gradient-to-r from-pink-500 to-purple-600 text-white py-4 rounded-2xl font-bold text-lg hover:shadow-lg text-center">
                View History ✨
              </div>
            </div>
          </Link>
        </div>

        {/* Available Test Papers */}
        <div className="bg-white rounded-3xl shadow-2xl p-8 mb-8">
          <h2 className="text-3xl font-bold bg-gradient-to-r from-pink-500 to-purple-600 bg-clip-text text-transparent mb-6 flex items-center gap-3">
            <span>📝</span> Available Test Papers
          </h2>

          {loading ? (
            <div className="flex justify-center py-12">
              <div className="animate-spin rounded-full h-12 w-12 border-4 border-pink-200 border-t-pink-500"></div>
            </div>
          ) : papers.length === 0 ? (
            <div className="text-center py-12">
              <div className="text-6xl mb-4">📄</div>
              <p className="text-gray-600 text-lg">No test papers available yet</p>
              <Link
                to="/upload-test"
                className="inline-block mt-6 px-8 py-4 bg-gradient-to-r from-pink-500 to-purple-600 text-white rounded-2xl font-bold text-lg hover:shadow-lg transform hover:-translate-y-1 transition-all"
              >
                Upload Your First Test ✨
              </Link>
            </div>
          ) : (
            <div className="space-y-4">
              {papers.map((paper) => (
                <div
                  key={paper.id}
                  className="bg-gradient-to-r from-pink-50 to-purple-50 rounded-2xl p-6 border-2 border-pink-100 hover:border-pink-200 transition-all flex justify-between items-center"
                >
                  <div>
                    <h3 className="text-xl font-bold text-gray-800">{paper.name}</h3>
                    <p className="text-gray-500 text-sm">
                      Uploaded on {new Date(paper.uploaded_at).toLocaleDateString()}
                    </p>
                  </div>
                  {paper.parsing_status === 'completed' && (
                    <Link
                      to={`/take-test/${paper.id}`}
                      className="px-8 py-3 bg-gradient-to-r from-pink-500 to-purple-600 text-white rounded-2xl font-bold text-lg hover:shadow-lg transform hover:-translate-y-1 transition-all"
                    >
                      Start Test 🚀
                    </Link>
                  )}
                  {paper.parsing_status === 'pending' && (
                    <div className="px-8 py-3 bg-yellow-100 text-yellow-700 rounded-2xl font-bold">
                      Processing...
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Admin Panel Access (only for Harsh!) */}
        {user?.role === 'admin' && (
          <div className="bg-gradient-to-r from-purple-500 to-pink-500 rounded-3xl shadow-2xl p-8 text-white">
            <div className="flex items-center gap-4 mb-4">
              <div className="text-6xl">🎩</div>
              <div>
                <h2 className="text-3xl font-bold">Admin Panel</h2>
                <p className="text-purple-100 text-lg">For Harsh's eyes only!</p>
              </div>
            </div>
            <Link
              to="/admin"
              className="inline-block bg-white text-purple-600 px-10 py-4 rounded-2xl font-bold text-xl hover:bg-purple-50 hover:shadow-lg transition-all"
            >
              Enter Admin Dashboard 🚀
            </Link>
          </div>
        )}

        {/* Cute Footer */}
        <div className="text-center mt-12 text-gray-500 text-sm">
          <p>Built with ❤️ for Sakshi by Harsh 🌷</p>
          <p className="mt-1 text-pink-500">HPverse © 2026 - Our little world together</p>
        </div>
      </div>
    </div>
  );
};

export default StudentDashboard;
