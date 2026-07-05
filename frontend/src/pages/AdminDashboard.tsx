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
    <div className="min-h-screen bg-gradient-to-br from-pink-50 to-purple-50">
      <div className="bg-white shadow-lg">
        <div className="max-w-7xl mx-auto px-6 py-4 flex justify-between items-center">
          <h1 className="text-2xl font-bold bg-gradient-to-r from-pink-500 to-purple-600 bg-clip-text text-transparent">
            Admin Panel
          </h1>
          <button
            onClick={logout}
            className="px-6 py-2 bg-red-500 text-white rounded-lg hover:bg-red-600 transition-colors"
          >
            Logout
          </button>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-6 py-8">
        <div className="flex gap-4 mb-8 overflow-x-auto">
          {[
            { id: 'dashboard', label: 'Dashboard', icon: '📊' },
            { id: 'users', label: 'Users', icon: '👥' },
            { id: 'papers', label: 'Question Papers', icon: '📄' },
            { id: 'tests', label: 'Test Attempts', icon: '✅' },
            { id: 'logs', label: 'System Logs', icon: '📋' },
            { id: 'settings', label: 'Settings', icon: '⚙️' },
          ].map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`px-6 py-3 rounded-xl font-semibold whitespace-nowrap transition-all ${
                activeTab === tab.id
                  ? 'bg-gradient-to-r from-pink-500 to-purple-600 text-white shadow-lg'
                  : 'bg-white text-gray-700 hover:bg-gray-100'
              }`}
            >
              {tab.icon} {tab.label}
            </button>
          ))}
        </div>

        <div className="bg-white rounded-2xl shadow-lg p-8">
          {loading && (
            <div className="flex justify-center py-12">
              <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-pink-500"></div>
            </div>
          )}

          {!loading && activeTab === 'dashboard' && dashboardData && (
            <div>
              <h2 className="text-2xl font-bold mb-8 text-gray-800">Dashboard Overview</h2>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
                <div className="bg-gradient-to-br from-pink-100 to-pink-200 p-6 rounded-2xl">
                  <div className="text-3xl font-bold text-pink-600">{dashboardData.total_users}</div>
                  <div className="text-gray-700">Total Users</div>
                </div>
                <div className="bg-gradient-to-br from-purple-100 to-purple-200 p-6 rounded-2xl">
                  <div className="text-3xl font-bold text-purple-600">{dashboardData.total_papers}</div>
                  <div className="text-gray-700">Uploaded Papers</div>
                </div>
                <div className="bg-gradient-to-br from-blue-100 to-blue-200 p-6 rounded-2xl">
                  <div className="text-3xl font-bold text-blue-600">{dashboardData.total_questions}</div>
                  <div className="text-gray-700">Total Questions</div>
                </div>
                <div className="bg-gradient-to-br from-green-100 to-green-200 p-6 rounded-2xl">
                  <div className="text-3xl font-bold text-green-600">{dashboardData.total_tests}</div>
                  <div className="text-gray-700">Test Attempts</div>
                </div>
              </div>

              <h3 className="text-xl font-bold mb-4 text-gray-800">Recent Activity</h3>
              <div className="space-y-3">
                {dashboardData.recent_activity.map((log) => (
                  <div key={log.id} className="p-4 bg-gray-50 rounded-xl">
                    <div className="flex justify-between">
                      <span className="font-semibold text-gray-800">{log.log_type.toUpperCase()}</span>
                      <span className="text-sm text-gray-500">{new Date(log.created_at).toLocaleString()}</span>
                    </div>
                    <p className="text-gray-600 mt-1">{log.message}</p>
                  </div>
                ))}
              </div>
            </div>
          )}

          {!loading && activeTab === 'users' && (
            <div>
              <h2 className="text-2xl font-bold mb-6 text-gray-800">User Management</h2>
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead>
                    <tr className="border-b border-gray-200">
                      <th className="text-left py-3 px-4 font-semibold text-gray-700">Name</th>
                      <th className="text-left py-3 px-4 font-semibold text-gray-700">Username</th>
                      <th className="text-left py-3 px-4 font-semibold text-gray-700">Email</th>
                      <th className="text-left py-3 px-4 font-semibold text-gray-700">Role</th>
                      <th className="text-left py-3 px-4 font-semibold text-gray-700">Status</th>
                      <th className="text-left py-3 px-4 font-semibold text-gray-700">Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {users.map((user) => (
                      <tr key={user.id} className="border-b border-gray-100 hover:bg-gray-50">
                        <td className="py-3 px-4">{user.first_name} {user.last_name}</td>
                        <td className="py-3 px-4">{user.username}</td>
                        <td className="py-3 px-4">{user.email}</td>
                        <td className="py-3 px-4">
                          <span className={`px-3 py-1 rounded-full text-xs font-semibold ${
                            user.role === 'admin' ? 'bg-purple-100 text-purple-700' : 'bg-pink-100 text-pink-700'
                          }`}>
                            {user.role.toUpperCase()}
                          </span>
                        </td>
                        <td className="py-3 px-4">
                          <span className={`px-3 py-1 rounded-full text-xs font-semibold ${
                            user.is_active ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'
                          }`}>
                            {user.is_active ? 'Active' : 'Inactive'}
                          </span>
                        </td>
                        <td className="py-3 px-4">
                          <button
                            onClick={() => toggleUserActive(user.id)}
                            className="px-4 py-2 bg-yellow-500 text-white rounded-lg hover:bg-yellow-600 transition-colors text-sm"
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

          {!loading && activeTab === 'papers' && (
            <div>
              <h2 className="text-2xl font-bold mb-6 text-gray-800">Question Papers</h2>
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead>
                    <tr className="border-b border-gray-200">
                      <th className="text-left py-3 px-4 font-semibold text-gray-700">Name</th>
                      <th className="text-left py-3 px-4 font-semibold text-gray-700">Upload Date</th>
                      <th className="text-left py-3 px-4 font-semibold text-gray-700">Status</th>
                      <th className="text-left py-3 px-4 font-semibold text-gray-700">Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {papers.map((paper) => (
                      <tr key={paper.id} className="border-b border-gray-100 hover:bg-gray-50">
                        <td className="py-3 px-4">{paper.name}</td>
                        <td className="py-3 px-4">{new Date(paper.uploaded_at).toLocaleDateString()}</td>
                        <td className="py-3 px-4">
                          <span className={`px-3 py-1 rounded-full text-xs font-semibold ${
                            paper.parsing_status === 'completed' ? 'bg-green-100 text-green-700' :
                            paper.parsing_status === 'pending' ? 'bg-yellow-100 text-yellow-700' :
                            'bg-red-100 text-red-700'
                          }`}>
                            {paper.parsing_status.toUpperCase()}
                          </span>
                        </td>
                        <td className="py-3 px-4">
                          <button
                            onClick={() => deletePaper(paper.id)}
                            className="px-4 py-2 bg-red-500 text-white rounded-lg hover:bg-red-600 transition-colors text-sm"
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

          {!loading && activeTab === 'tests' && (
            <div>
              <h2 className="text-2xl font-bold mb-6 text-gray-800">Test Attempts</h2>
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead>
                    <tr className="border-b border-gray-200">
                      <th className="text-left py-3 px-4 font-semibold text-gray-700">User</th>
                      <th className="text-left py-3 px-4 font-semibold text-gray-700">Paper</th>
                      <th className="text-left py-3 px-4 font-semibold text-gray-700">Score</th>
                      <th className="text-left py-3 px-4 font-semibold text-gray-700">Percentage</th>
                    </tr>
                  </thead>
                  <tbody>
                    {testAttempts.map((attempt) => (
                      <tr key={attempt.id} className="border-b border-gray-100 hover:bg-gray-50">
                        <td className="py-3 px-4">{attempt.user.first_name} {attempt.user.last_name}</td>
                        <td className="py-3 px-4">{attempt.uploaded_paper.name}</td>
                        <td className="py-3 px-4">{attempt.score}</td>
                        <td className="py-3 px-4">
                          <span className={`font-semibold ${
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

          {!loading && activeTab === 'logs' && (
            <div>
              <h2 className="text-2xl font-bold mb-6 text-gray-800">System Logs</h2>
              <div className="space-y-3">
                {logs.map((log) => (
                  <div key={log.id} className="p-4 bg-gray-50 rounded-xl">
                    <div className="flex justify-between">
                      <span className={`px-3 py-1 rounded-full text-xs font-semibold ${
                        log.log_type === 'error' ? 'bg-red-100 text-red-700' :
                        log.log_type === 'login' ? 'bg-blue-100 text-blue-700' :
                        log.log_type === 'upload' ? 'bg-green-100 text-green-700' :
                        'bg-yellow-100 text-yellow-700'
                      }`}>
                        {log.log_type.toUpperCase()}
                      </span>
                      <span className="text-sm text-gray-500">{new Date(log.created_at).toLocaleString()}</span>
                    </div>
                    <p className="text-gray-600 mt-2">{log.message}</p>
                  </div>
                ))}
              </div>
            </div>
          )}

          {activeTab === 'settings' && (
            <div>
              <h2 className="text-2xl font-bold mb-6 text-gray-800">Settings</h2>
              <p className="text-gray-600">Settings page coming soon...</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default AdminDashboard;
