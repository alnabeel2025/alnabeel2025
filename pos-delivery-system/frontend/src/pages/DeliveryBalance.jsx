import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';

const API_URL = 'http://localhost:3000/api';

function DeliveryBalance() {
  const [user, setUser] = useState(null);
  const [branches, setBranches] = useState([]);
  const [drivers, setDrivers] = useState([]);
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const [formData, setFormData] = useState({
    branch_id: '',
    driver_id: '',
    balance_number: '',
    sequence_number: '',
    balance_date: new Date().toISOString().split('T')[0],
    cash_amount: '',
    notes: ''
  });

  const [message, setMessage] = useState({ type: '', text: '' });

  useEffect(() => {
    const userData = localStorage.getItem('user');
    const token = localStorage.getItem('token');

    if (!userData || !token) {
      navigate('/login');
      return;
    }

    const parsedUser = JSON.parse(userData);
    setUser(parsedUser);

    fetchBranches(token);
    if (parsedUser.branch_id) {
      fetchDrivers(token, parsedUser.branch_id);
    }
  }, [navigate]);

  const fetchBranches = async (token) => {
    try {
      const response = await axios.get(`${API_URL}/branches`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      if (response.data.success) {
        setBranches(response.data.branches);
      }
    } catch (error) {
      console.error('Error fetching branches:', error);
    }
  };

  const fetchDrivers = async (token, branchId) => {
    try {
      const response = await axios.get(`${API_URL}/drivers?branch_id=${branchId}`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      if (response.data.success) {
        setDrivers(response.data.drivers);
      }
    } catch (error) {
      console.error('Error fetching drivers:', error);
    }
  };

  const handleBranchChange = (e) => {
    const branchId = e.target.value;
    setFormData({ ...formData, branch_id: branchId, driver_id: '' });
    if (branchId && user) {
      fetchDrivers(localStorage.getItem('token'), branchId);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setMessage({ type: '', text: '' });

    const token = localStorage.getItem('token');

    try {
      const response = await axios.post(`${API_URL}/balances`, {
        ...formData,
        type: 'DELIVERY',
        mada_amount: 0,
        visa_amount: 0,
        master_amount: 0,
        gcc_network_amount: 0,
        cash_amount: parseFloat(formData.cash_amount) || 0
      }, {
        headers: { Authorization: `Bearer ${token}` }
      });

      if (response.data.success) {
        setMessage({ type: 'success', text: 'تم تسجيل موازنة السائق بنجاح!' });
        setFormData({
          branch_id: user?.branch_id || '',
          driver_id: '',
          balance_number: '',
          sequence_number: '',
          balance_date: new Date().toISOString().split('T')[0],
          cash_amount: '',
          notes: ''
        });
      }
    } catch (error) {
      setMessage({ 
        type: 'error', 
        text: error.response?.data?.message || 'حدث خطأ في تسجيل الموازنة' 
      });
    } finally {
      setLoading(false);
    }
  };

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  return (
    <div className="min-h-screen bg-gray-100">
      <header className="bg-white shadow-sm">
        <div className="max-w-7xl mx-auto px-4 py-4 flex justify-between items-center">
          <h1 className="text-2xl font-bold text-gray-800">موازنة سائق توصيل</h1>
          <button onClick={() => navigate('/dashboard')} className="text-blue-600 hover:text-blue-800">
            ← العودة للرئيسية
          </button>
        </div>
      </header>

      <main className="max-w-4xl mx-auto px-4 py-8">
        <div className="bg-white rounded-lg shadow-md p-6">
          <h2 className="text-xl font-bold text-gray-800 mb-6">تسجيل موازنة سائق جديدة</h2>

          {message.text && (
            <div className={`p-4 rounded-lg mb-6 ${message.type === 'success' ? 'bg-green-50 text-green-700' : 'bg-red-50 text-red-700'}`}>
              {message.text}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">الفرع</label>
                <select
                  name="branch_id"
                  value={formData.branch_id}
                  onChange={handleBranchChange}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500"
                  required
                >
                  <option value="">اختر الفرع</option>
                  {branches.map(branch => (
                    <option key={branch.id} value={branch.id}>{branch.branch_name}</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">السائق</label>
                <select
                  name="driver_id"
                  value={formData.driver_id}
                  onChange={handleChange}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500"
                  required
                >
                  <option value="">اختر السائق</option>
                  {drivers.map(driver => (
                    <option key={driver.id} value={driver.id}>{driver.name}</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">رقم الموازنة</label>
                <input
                  type="text"
                  name="balance_number"
                  value={formData.balance_number}
                  onChange={handleChange}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500"
                  required
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">الرقم التسلسلي</label>
                <input
                  type="text"
                  name="sequence_number"
                  value={formData.sequence_number}
                  onChange={handleChange}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">التاريخ</label>
                <input
                  type="date"
                  name="balance_date"
                  value={formData.balance_date}
                  onChange={handleChange}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500"
                  required
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">إجمالي المبلغ النقدي</label>
                <input
                  type="number"
                  step="0.01"
                  name="cash_amount"
                  value={formData.cash_amount}
                  onChange={handleChange}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500"
                  placeholder="0.00"
                  required
                />
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">ملاحظات</label>
              <textarea
                name="notes"
                value={formData.notes}
                onChange={handleChange}
                rows="3"
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500"
              />
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full bg-green-600 text-white py-3 rounded-lg hover:bg-green-700 transition disabled:bg-gray-400 font-medium"
            >
              {loading ? 'جاري التسجيل...' : 'تسجيل الموازنة'}
            </button>
          </form>
        </div>
      </main>
    </div>
  );
}

export default DeliveryBalance;
