import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import axios from 'axios';

const API_URL = 'http://localhost:3000/api';

function Dashboard() {
  const [user, setUser] = useState(null);
  const [stats, setStats] = useState({
    totalBalances: 0,
    todayBalances: 0,
    posBalances: 0,
    deliveryBalances: 0
  });
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  useEffect(() => {
    const userData = localStorage.getItem('user');
    const token = localStorage.getItem('token');

    if (!userData || !token) {
      navigate('/login');
      return;
    }

    setUser(JSON.parse(userData));
    fetchStats(token);
  }, [navigate]);

  const fetchStats = async (token) => {
    try {
      const response = await axios.get(`${API_URL}/balances/stats`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      if (response.data.success) {
        setStats(response.data.stats);
      }
    } catch (error) {
      console.error('Error fetching stats:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleLogout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    navigate('/login');
  };

  if (!user) return <div className="min-h-screen flex items-center justify-center">جاري التحميل...</div>;

  return (
    <div className="min-h-screen bg-gray-100">
      {/* Header */}
      <header className="bg-white shadow-sm">
        <div className="max-w-7xl mx-auto px-4 py-4 flex justify-between items-center">
          <h1 className="text-2xl font-bold text-gray-800">نظام إدارة الموازنات</h1>
          <div className="flex items-center gap-4">
            <span className="text-gray-600">مرحباً، {user.name}</span>
            <button
              onClick={handleLogout}
              className="bg-red-500 text-white px-4 py-2 rounded-lg hover:bg-red-600 transition"
            >
              تسجيل الخروج
            </button>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-4 py-8">
        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
          <div className="bg-white p-6 rounded-lg shadow-md">
            <h3 className="text-gray-600 text-sm mb-2">إجمالي الموازنات</h3>
            <p className="text-3xl font-bold text-blue-600">{loading ? '-' : stats.totalBalances}</p>
          </div>
          <div className="bg-white p-6 rounded-lg shadow-md">
            <h3 className="text-gray-600 text-sm mb-2">موازنات اليوم</h3>
            <p className="text-3xl font-bold text-green-600">{loading ? '-' : stats.todayBalances}</p>
          </div>
          <div className="bg-white p-6 rounded-lg shadow-md">
            <h3 className="text-gray-600 text-sm mb-2">موازنات نقاط البيع</h3>
            <p className="text-3xl font-bold text-purple-600">{loading ? '-' : stats.posBalances}</p>
          </div>
          <div className="bg-white p-6 rounded-lg shadow-md">
            <h3 className="text-gray-600 text-sm mb-2">موازنات التوصيل</h3>
            <p className="text-3xl font-bold text-orange-600">{loading ? '-' : stats.deliveryBalances}</p>
          </div>
        </div>

        {/* Quick Actions */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
          <Link to="/pos-balance" className="bg-gradient-to-br from-blue-500 to-blue-600 text-white p-6 rounded-lg shadow-lg hover:shadow-xl transition transform hover:-translate-y-1">
            <h2 className="text-xl font-bold mb-2">📊 موازنة نقطة بيع</h2>
            <p className="text-blue-100">تسجيل موازنة جديدة لنقطة بيع</p>
          </Link>

          <Link to="/delivery-balance" className="bg-gradient-to-br from-green-500 to-green-600 text-white p-6 rounded-lg shadow-lg hover:shadow-xl transition transform hover:-translate-y-1">
            <h2 className="text-xl font-bold mb-2">🚚 موازنة سائق</h2>
            <p className="text-green-100">تسجيل موازنة جديدة لسائق توصيل</p>
          </Link>

          <Link to="/reports" className="bg-gradient-to-br from-purple-500 to-purple-600 text-white p-6 rounded-lg shadow-lg hover:shadow-xl transition transform hover:-translate-y-1">
            <h2 className="text-xl font-bold mb-2">📈 التقارير</h2>
            <p className="text-purple-100">عرض التقارير والإحصائيات</p>
          </Link>
        </div>

        {/* Management Section - Admin Only */}
        {user.role === 'admin' && (
          <div className="bg-white rounded-lg shadow-md p-6">
            <h2 className="text-xl font-bold text-gray-800 mb-4">إدارة النظام</h2>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              <Link to="/branches" className="bg-gray-50 p-4 rounded-lg hover:bg-gray-100 transition text-center">
                <span className="text-2xl">🏢</span>
                <p className="mt-2 text-gray-700">الفروع</p>
              </Link>
              <Link to="/pos-terminals" className="bg-gray-50 p-4 rounded-lg hover:bg-gray-100 transition text-center">
                <span className="text-2xl">💳</span>
                <p className="mt-2 text-gray-700">نقاط البيع</p>
              </Link>
              <Link to="/drivers" className="bg-gray-50 p-4 rounded-lg hover:bg-gray-100 transition text-center">
                <span className="text-2xl">👨‍✈️</span>
                <p className="mt-2 text-gray-700">السائقين</p>
              </Link>
              <Link to="/users" className="bg-gray-50 p-4 rounded-lg hover:bg-gray-100 transition text-center">
                <span className="text-2xl">👥</span>
                <p className="mt-2 text-gray-700">المستخدمين</p>
              </Link>
            </div>
          </div>
        )}
      </main>
    </div>
  );
}

export default Dashboard;
