import React, { useState, useEffect } from 'react';
import { useAuth } from '../contexts/AuthContext';
import api from '../services/api';

interface User {
  id: number;
  username: string;
  email: string;
  first_name: string;
  last_name: string;
  role: 'student' | 'admin';
  is_active: boolean;
}

interface UploadedPaper {
  id: number;
  name: string;
  uploaded_at: string;
  parsing_status: string;
}

interface TestAttempt {
  id: number;
  user: User;
  uploaded_paper: UploadedPaper;
  score: number;
  percentage: number;
}

interface SystemLog {
  id: number;
  log_type: string;
  message: string;
  created_at: string;
}

interface DashboardData {
  total_users: number;
  total_papers: number;
  total_questions: number;
  total_tests: number;
  recent_activity: SystemLog[];
}

const AdminDashboard: React.FC = () => {
  const { logout } = useAuth();
  const [activeTab, setActiveTab] = useState('dashboard');
  const [dashboardData, setDashboardData] = useState<DashboardData | null>(null);
  const [users, setUsers] = useState<User[]>([]);
  const [papers, setPapers] = useState<UploadedPaper[]>([]);
  const [testAttempts, setTestAttempts] = useState<TestAttempt[]>([]);
  const [logs, setLogs] = useState<SystemLog[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (activeTab === 'dashboard') {
      loadDashboard();
    } else if (activeTab === 'users') {
      loadUsers();
    } else if (activeTab === 'papers') {
      loadPapers();
    } else if (activeTab === 'tests') {
      loadTests();
    } else if (activeTab === 'logs') {
      loadLogs();
    }
  }, [activeTab]);

  const loadDashboard = async () => {
    setLoading(true);
    try {
      const res = await api.get('/api/admin-dashboard/');
      setDashboardData(res.data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const loadUsers = async () => {
    setLoading(true);
    try {
      const res = await api.get('/api/users/');
      setUsers(res.data.results || res.data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const loadPapers = async () => {
    setLoading(true);
    try {
      const res = await api.get('/api/papers/');
      setPapers(res.data.results || res.data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const loadTests = async () => {
    setLoading(true);
    try {
      const res = await api.get('/api/test-attempts/');
      setTestAttempts(res.data.results || res.data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const loadLogs = async () => {
    setLoading(true);
    try {
      const res = await api.get('/api/logs/');
      setLogs(res.data.results || res.data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const toggleUserActive = async (userId: number) => {
    try {
      await api.post(`/api/users/${userId}/toggle_active/`);
      loadUsers();
    } catch (err) {
      console.error(err);
    }
  };

  const deletePaper = async (paperId: number) => {
    if (confirm('Are you sure you want to delete this paper?')) {
      try {
        await api.delete(`/api/papers/${paperId}/`);
        loadPapers();
      } catch (err) {
        console.error(err);
      }
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-pink-50 via-purple-50 to-blue-50">
      {/* Header */}
      <div className="bg-white shadow-xl">
        <div className="max-w-7xl mx-auto px-6 py-6 flex flex-col md:flex-row justify-between items-center gap-4">
          <div className="flex items-center gap-4">
            <div className="text-4xl animate-pulse">💝</div>
            <div>
              <h1 className="text-3xl font-bold bg-gradient-to-r from-pink-500 via-purple-500 to-blue-500 bg-clip-text text-transparent">
                HPverse Admin
              </h1>
              <p className="text-gray-500 text-sm">Made with love for Sakshi 💕</p>
            </div>
          </div>
          <button
            onClick={logout}
            className="px-8 py-3 bg-gradient-to-r from-red-400 to-pink-500 text-white rounded-2xl font-bold hover:shadow-lg transition-all"
          >
            Logout 👋
          </button>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-6 py-8">
        {/* Tab Navigation */}
        <div className="flex gap-4 mb-8 overflow-x-auto pb-2">
          {[
            { id: 'dashboard', label: 'Dashboard', icon: '📊' },
            { id: 'users', label: 'Users', icon: '👥' },
            { id: 'papers', label: 'Question Papers', icon: '📚' },
            { id: 'tests', label: 'Test Attempts', icon: '✅' },
            { id: 'logs', label: 'System Logs', icon: '📋' },
            { id: 'settings', label: 'Settings', icon: '⚙️' },
          ].map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`px-6 py-4 rounded-2xl font-bold whitespace-nowrap transition-all ${
                activeTab === tab.id
                  ? 'bg-gradient-to-r from-pink-500 to-purple-600 text-white shadow-xl'
                  : 'bg-white text-gray-700 hover:bg-gray-100 border-2 border-transparent hover:border-pink-200'
              }`}
            >
              <span className="text-xl mr-2">{tab.icon}</span>
              {tab.label}
            </button>
          ))}
        </div>

        <div className="bg-white rounded-3xl shadow-2xl p-8">
          {/* Loading State */}
          {loading && (
            <div className="flex justify-center py-16">
              <div className="animate-spin rounded-full h-16 w-16 border-4 border-pink-200 border-t-pink-500"></div>
            </div>
          )}

          {/* Dashboard Tab */}
          {!loading && activeTab === 'dashboard' && dashboardData && (
            <div>
              <h2 className="text-3xl font-bold mb-8 text-gray-800 flex items-center gap-3">
                <span>📊</span> Dashboard Overview
              </h2>
              
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-12">
                <div className="bg-gradient-to-br from-pink-100 to-pink-200 p-8 rounded-3xl border-2 border-pink-300">
                  <div className="text-4xl font-bold text-pink-600 mb-2">{dashboardData.total_users}</div>
                  <div className="text-gray-700 font-semibold text-lg">Total Users</div>
                </div>
                <div className="bg-gradient-to-br from-purple-100 to-purple-200 p-8 rounded-3xl border-2 border-purple-300">
                  <div className="text-4xl font-bold text-purple-600 mb-2">{dashboardData.total_papers}</div>
                  <div className="text-gray-700 font-semibold text-lg">Uploaded Papers</div>
                </div>
                <div className="bg-gradient-to-br from-blue-100 to-blue-200 p-8 rounded-3xl border-2 border-blue-300">
                  <div className="text-4xl font-bold text-blue-600 mb-2">{dashboardData.total_questions}</div>
                  <div className="text-gray-700 font-semibold text-lg">Total Questions</div>
                </div>
                <div className="bg-gradient-to-br from-green-100 to-green-200 p-8 rounded-3xl border-2 border-green-300">
                  <div className="text-4xl font-bold text-green-600 mb-2">{dashboardData.total_tests}</div>
                  <div className="text-gray-700 font-semibold text-lg">Test Attempts</div>
                </div>
              </div>

              <h3 className="text-2xl font-bold mb-6 text-gray-800 flex items-center gap-3">
                <span>📋</span> Recent Activity
              </h3>
              <div className="space-y-4">
                {dashboardData.recent_activity.map((log) => (
                  <div
                    key={log.id}
                    className="p-6 bg-gradient-to-r from-gray-50 to-pink-50 rounded-2xl border-2 border-gray-100 hover:border-pink-200 transition-all"
                  >
                    <div className="flex justify-between items-center mb-2">
                      <span className="px-4 py-2 rounded-full text-sm font-bold bg-pink-100 text-pink-700">
                        {log.log_type.toUpperCase()}
                      </span>
                      <span className="text-sm text-gray-500">
                        {new Date(log.created_at).toLocaleString()}
                      </span>
                    </div>
                    <p className="text-gray-700 text-lg">{log.message}</p>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Users Tab */}
          {!loading && activeTab === 'users' && (
            <div>
              <h2 className="text-3xl font-bold mb-8 text-gray-800 flex items-center gap-3">
                <span>👥</span> User Management
              </h2>
              <div className="overflow-x-auto rounded-2xl border border-gray-200">
                <table className="w-full">
                  <thead>
                    <tr className="bg-gradient-to-r from-pink-50 to-purple-50">
                      <th className="text-left py-4 px-6 font-bold text-gray-700">Name</th>
                      <th className="text-left py-4 px-6 font-bold text-gray-700">Username</th>
                      <th className="text-left py-4 px-6 font-bold text-gray-700">Email</th>
                      <th className="text-left py-4 px-6 font-bold text-gray-700">Role</th>
                      <th className="text-left py-4 px-6 font-bold text-gray-700">Status</th>
                      <th className="text-left py-4 px-6 font-bold text-gray-700">Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {users.map((user) => (
                      <tr key={user.id} className="border-b border-gray-100 hover:bg-pink-50 transition-colors">
                        <td className="py-4 px-6 font-medium text-gray-800">{user.first_name} {user.last_name}</td>
                        <td className="py-4 px-6 text-gray-600">{user.username}</td>
                        <td className="py-4 px-6 text-gray-600">{user.email}</td>
                        <td className="py-4 px-6">
                          <span className={`px-4 py-2 rounded-full text-sm font-bold ${
                            user.role === 'admin' ? 'bg-purple-100 text-purple-700' : 'bg-pink-100 text-pink-700'
                          }`}>
                            {user.role.toUpperCase()}
                          </span>
                        </td>
                        <td className="py-4 px-6">
                          <span className={`px-4 py-2 rounded-full text-sm font-bold ${
                            user.is_active ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'
                          }`}>
                            {user.is_active ? 'Active' : 'Inactive'}
                          </span>
                        </td>
                        <td className="py-4 px-6">
                          <button
                            onClick={() => toggleUserActive(user.id)}
                            className="px-6 py-2 bg-gradient-to-r from-yellow-400 to-orange-500 text-white rounded-xl font-semibold hover:shadow-lg transition-all text-sm"
                          >
                            {user.is_active ? 'Deactivate' : 'Activate'}
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* Papers Tab */}
          {!loading && activeTab === 'papers' && (
            <div>
              <h2 className="text-3xl font-bold mb-8 text-gray-800 flex items-center gap-3">
                <span>📚</span> Question Papers
              </h2>
              <div className="overflow-x-auto rounded-2xl border border-gray-200">
                <table className="w-full">
                  <thead>
                    <tr className="bg-gradient-to-r from-pink-50 to-purple-50">
                      <th className="text-left py-4 px-6 font-bold text-gray-700">Name</th>
                      <th className="text-left py-4 px-6 font-bold text-gray-700">Upload Date</th>
                      <th className="text-left py-4 px-6 font-bold text-gray-700">Status</th>
                      <th className="text-left py-4 px-6 font-bold text-gray-700">Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {papers.map((paper) => (
                      <tr key={paper.id} className="border-b border-gray-100 hover:bg-pink-50 transition-colors">
                        <td className="py-4 px-6 font-medium text-gray-800">{paper.name}</td>
                        <td className="py-4 px-6 text-gray-600">{new Date(paper.uploaded_at).toLocaleDateString()}</td>
                        <td className="py-4 px-6">
                          <span className={`px-4 py-2 rounded-full text-sm font-bold ${
                            paper.parsing_status === 'completed' ? 'bg-green-100 text-green-700' :
                            paper.parsing_status === 'pending' ? 'bg-yellow-100 text-yellow-700' :
                            'bg-red-100 text-red-700'
                          }`}>
                            {paper.parsing_status.toUpperCase()}
                          </span>
                        </td>
                        <td className="py-4 px-6">
                          <button
                            onClick={() => deletePaper(paper.id)}
                            className="px-6 py-2 bg-gradient-to-r from-red-400 to-pink-500 text-white rounded-xl font-semibold hover:shadow-lg transition-all text-sm"
                          >
                            Delete
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* Tests Tab */}
          {!loading && activeTab === 'tests' && (
            <div>
              <h2 className="text-3xl font-bold mb-8 text-gray-800 flex items-center gap-3">
                <span>✅</span> Test Attempts
              </h2>
              <div className="overflow-x-auto rounded-2xl border border-gray-200">
                <table className="w-full">
                  <thead>
                    <tr className="bg-gradient-to-r from-pink-50 to-purple-50">
                      <th className="text-left py-4 px-6 font-bold text-gray-700">User</th>
                      <th className="text-left py-4 px-6 font-bold text-gray-700">Paper</th>
                      <th className="text-left py-4 px-6 font-bold text-gray-700">Score</th>
                      <th className="text-left py-4 px-6 font-bold text-gray-700">Percentage</th>
                    </tr>
                  </thead>
                  <tbody>
                    {testAttempts.map((attempt) => (
                      <tr key={attempt.id} className="border-b border-gray-100 hover:bg-pink-50 transition-colors">
                        <td className="py-4 px-6 font-medium text-gray-800">{attempt.user.first_name} {attempt.user.last_name}</td>
                        <td className="py-4 px-6 text-gray-600">{attempt.uploaded_paper.name}</td>
                        <td className="py-4 px-6 text-gray-800">{attempt.score}</td>
                        <td className="py-4 px-6">
                          <span className={`font-bold text-lg ${
                            attempt.percentage >= 75 ? 'text-green-600' :
                            attempt.percentage >= 50 ? 'text-yellow-600' : 'text-red-600'
                          }`}>
                            {attempt.percentage.toFixed(1)}%
                          </span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* Logs Tab */}
          {!loading && activeTab === 'logs' && (
            <div>
              <h2 className="text-3xl font-bold mb-8 text-gray-800 flex items-center gap-3">
                <span>📋</span> System Logs
              </h2>
              <div className="space-y-4">
                {logs.map((log) => (
                  <div
                    key={log.id}
                    className="p-6 bg-gradient-to-r from-gray-50 to-purple-50 rounded-2xl border-2 border-gray-100 hover:border-purple-200 transition-all"
                  >
                    <div className="flex justify-between items-center mb-3">
                      <span className={`px-4 py-2 rounded-full text-sm font-bold ${
                        log.log_type === 'error' ? 'bg-red-100 text-red-700' :
                        log.log_type === 'login' ? 'bg-blue-100 text-blue-700' :
                        log.log_type === 'upload' ? 'bg-green-100 text-green-700' :
                        'bg-yellow-100 text-yellow-700'
                      }`}>
                        {log.log_type.toUpperCase()}
                      </span>
                      <span className="text-sm text-gray-500">
                        {new Date(log.created_at).toLocaleString()}
                      </span>
                    </div>
                    <p className="text-gray-700 text-lg">{log.message}</p>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Settings Tab */}
          {activeTab === 'settings' && (
            <div>
              <h2 className="text-3xl font-bold mb-8 text-gray-800 flex items-center gap-3">
                <span>⚙️</span> Settings
              </h2>
              <div className="bg-gradient-to-r from-pink-50 to-purple-50 p-8 rounded-2xl border-2 border-pink-100">
                <p className="text-gray-700 text-lg">Settings page coming soon! ✨</p>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default AdminDashboard;
