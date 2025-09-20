import React, { useState, useContext } from 'react';
import { Navigate } from 'react-router-dom';
import { AuthContext } from '../App';
import { Eye, EyeOff, User, Lock, BookOpen } from 'lucide-react';

const LoginPage = () => {
  const { user, login } = useContext(AuthContext);
  const [formData, setFormData] = useState({
    username: '',
    password: ''
  });
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  // Demo accounts info
  const demoAccounts = [
    { role: 'Admin', username: 'admin', password: 'admin123' },
    { role: 'Dekan', username: 'dekan', password: 'dekan123' },
    { role: 'Kaprodi TI', username: 'kaprodi_ti', password: 'kaprodi123' },
    { role: 'Dosen', username: '19850101', password: 'dosen123' },
    { role: 'Mahasiswa', username: '2020001', password: 'mhs123' }
  ];

  if (user) {
    return <Navigate to={`/${user.role.toLowerCase()}`} replace />;
  }

  const handleInputChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
    setError('');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    const result = await login(formData.username, formData.password);
    
    if (!result.success) {
      setError(result.message);
    }
    
    setLoading(false);
  };

  const handleDemoLogin = async (username, password) => {
    setFormData({ username, password });
    setLoading(true);
    setError('');

    const result = await login(username, password);
    
    if (!result.success) {
      setError(result.message);
    }
    
    setLoading(false);
  };

  return (
    <div className="login-container">
      <div className="login-card animate-slide-in">
        <div className="login-header">
          <div className="flex items-center justify-center mb-4">
            <div className="bg-emerald-100 p-3 rounded-full">
              <BookOpen className="w-8 h-8 text-emerald-600" />
            </div>
          </div>
          <h1 className="login-title">E-Monitoring</h1>
          <h2 className="text-lg font-semibold text-emerald-700 mb-2">
            Jurnal Bimbingan Skripsi
          </h2>
          <p className="login-subtitle">IAIN Pontianak</p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-6">
          <div className="form-group">
            <label className="form-label flex items-center gap-2">
              <User size={16} />
              Username (NIM/NIP)
            </label>
            <input
              type="text"
              name="username"
              value={formData.username}
              onChange={handleInputChange}
              className="form-input"
              placeholder="Masukkan username Anda"
              required
            />
          </div>

          <div className="form-group">
            <label className="form-label flex items-center gap-2">
              <Lock size={16} />
              Password
            </label>
            <div className="relative">
              <input
                type={showPassword ? 'text' : 'password'}
                name="password"
                value={formData.password}
                onChange={handleInputChange}
                className="form-input pr-12"
                placeholder="Masukkan password Anda"
                required
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-500 hover:text-gray-700"
              >
                {showPassword ? <EyeOff size={20} /> : <Eye size={20} />}
              </button>
            </div>
          </div>

          {error && (
            <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg text-sm">
              {error}
            </div>
          )}

          <button
            type="submit"
            disabled={loading}
            className="w-full btn btn-primary justify-center"
          >
            {loading ? (
              <div className="flex items-center gap-2">
                <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white"></div>
                Masuk...
              </div>
            ) : (
              'Masuk'
            )}
          </button>
        </form>

        <div className="mt-8 pt-8 border-t border-gray-200">
          <h3 className="text-sm font-semibold text-gray-700 mb-4 text-center">
            Demo Akun untuk Testing
          </h3>
          <div className="grid grid-cols-1 gap-2">
            {demoAccounts.map((account, index) => (
              <button
                key={index}
                onClick={() => handleDemoLogin(account.username, account.password)}
                disabled={loading}
                className="text-left p-3 bg-gray-50 rounded-lg hover:bg-gray-100 transition-colors disabled:opacity-50"
              >
                <div className="flex justify-between items-center">
                  <div>
                    <div className="font-medium text-sm text-gray-900">
                      {account.role}
                    </div>
                    <div className="text-xs text-gray-500">
                      {account.username} / {account.password}
                    </div>
                  </div>
                  <div className="text-xs text-emerald-600 font-medium">
                    Login
                  </div>
                </div>
              </button>
            ))}
          </div>
        </div>

        <div className="mt-6 text-center">
          <a 
            href="#" 
            className="text-sm text-emerald-600 hover:text-emerald-700 transition-colors"
          >
            Lupa Password?
          </a>
        </div>
      </div>
    </div>
  );
};

export default LoginPage;