import React, { useState, useContext } from 'react';
import { Routes, Route, useNavigate } from 'react-router-dom';
import { AuthContext } from '../App';
import { 
  Home, 
  BarChart3, 
  TrendingUp, 
  Download, 
  LogOut, 
  BookOpen,
  Filter,
  Eye
} from 'lucide-react';

const DekanDashboard = () => {
  const { user, logout } = useContext(AuthContext);
  const navigate = useNavigate();
  const [activeMenu, setActiveMenu] = useState('dashboard');

  const menuItems = [
    { id: 'dashboard', label: 'Dashboard', icon: Home, path: '/dekan' },
    { id: 'detail-kemajuan', label: 'Detail Kemajuan', icon: TrendingUp, path: '/dekan/detail-kemajuan' }
  ];

  const handleMenuClick = (menuId, path) => {
    setActiveMenu(menuId);
    navigate(path);
  };

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <div className="dashboard-layout">
      {/* Sidebar */}
      <div className="sidebar">
        <div className="p-6 border-b border-emerald-800">
          <div className="flex items-center gap-3 mb-4">
            <div className="bg-white p-2 rounded-lg">
              <BookOpen className="w-8 h-8 text-emerald-600" />
            </div>
            <div>
              <h1 className="text-white font-bold text-lg">E-Monitoring</h1>
              <p className="text-emerald-200 text-sm">Jurnal Bimbingan</p>
            </div>
          </div>
          <div className="bg-emerald-800 bg-opacity-50 rounded-lg p-3">
            <p className="text-emerald-100 text-sm font-medium">{user?.nama}</p>
            <p className="text-emerald-200 text-xs">{user?.username} - Dekan</p>
          </div>
        </div>

        <nav className="flex-1 p-4">
          <ul className="space-y-2">
            {menuItems.map((item) => (
              <li key={item.id}>
                <button
                  onClick={() => handleMenuClick(item.id, item.path)}
                  className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg transition-all ${
                    activeMenu === item.id
                      ? 'bg-white text-emerald-600 shadow-lg'
                      : 'text-emerald-100 hover:bg-emerald-800 hover:bg-opacity-50'
                  }`}
                >
                  <item.icon size={20} />
                  <span className="font-medium">{item.label}</span>
                </button>
              </li>
            ))}
          </ul>
        </nav>

        <div className="p-4 border-t border-emerald-800">
          <button
            onClick={handleLogout}
            className="w-full flex items-center gap-3 px-4 py-3 text-emerald-100 hover:bg-emerald-800 hover:bg-opacity-50 rounded-lg transition-all"
          >
            <LogOut size={20} />
            <span className="font-medium">Keluar</span>
          </button>
        </div>
      </div>

      {/* Main Content */}
      <div className="main-content">
        <Routes>
          <Route path="/" element={<Dashboard />} />
          <Route path="/detail-kemajuan" element={<DetailKemajuan />} />
        </Routes>
      </div>
    </div>
  );
};

// Dashboard Component
const Dashboard = () => {
  const { user } = useContext(AuthContext);

  return (
    <div>
      <div className="header">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Dashboard Dekan</h1>
          <p className="text-gray-600">Selamat datang, {user?.nama}</p>
        </div>
        <button className="btn btn-primary flex items-center gap-2">
          <Download size={20} />
          Export Grafik ke PDF
        </button>
      </div>

      <div className="content">
        <div className="chart-container">
          <h3 className="chart-title">Total Bimbingan per Program Studi</h3>
          <div className="h-80 flex items-center justify-center bg-gray-50 rounded-lg">
            <div className="text-center">
              <BarChart3 className="w-16 h-16 text-gray-400 mx-auto mb-4" />
              <p className="text-gray-500">Chart will be implemented here</p>
              <p className="text-sm text-gray-400 mt-2">Data agregat dari semua program studi</p>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mt-8">
          <div className="info-card">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-gray-600 text-sm">Total Program Studi</p>
                <p className="text-3xl font-bold text-gray-900 mt-2">5</p>
              </div>
              <div className="bg-blue-100 p-3 rounded-full">
                <BookOpen className="w-8 h-8 text-blue-600" />
              </div>
            </div>
          </div>

          <div className="info-card">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-gray-600 text-sm">Total Mahasiswa</p>
                <p className="text-3xl font-bold text-gray-900 mt-2">127</p>
              </div>
              <div className="bg-green-100 p-3 rounded-full">
                <TrendingUp className="w-8 h-8 text-green-600" />
              </div>
            </div>
          </div>

          <div className="info-card">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-gray-600 text-sm">Total Dosen</p>
                <p className="text-3xl font-bold text-gray-900 mt-2">24</p>
              </div>
              <div className="bg-purple-100 p-3 rounded-full">
                <BarChart3 className="w-8 h-8 text-purple-600" />
              </div>
            </div>
          </div>

          <div className="info-card">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-gray-600 text-sm">Bimbingan Bulan Ini</p>
                <p className="text-3xl font-bold text-gray-900 mt-2">342</p>
              </div>
              <div className="bg-orange-100 p-3 rounded-full">
                <TrendingUp className="w-8 h-8 text-orange-600" />
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

// Detail Kemajuan Component
const DetailKemajuan = () => {
  const [currentLevel, setCurrentLevel] = useState('prodi');
  const [selectedProdi, setSelectedProdi] = useState(null);
  const [selectedDosen, setSelectedDosen] = useState(null);

  const renderLevel1 = () => (
    <div className="data-table">
      <div className="p-6 border-b border-gray-200 flex justify-between items-center">
        <div>
          <h2 className="text-xl font-bold text-gray-900">Kemajuan per Program Studi</h2>
          <div className="flex gap-4 mt-2">
            <select className="form-select">
              <option value="">Filter Bulan</option>
              <option value="2024-12">Desember 2024</option>
              <option value="2024-11">November 2024</option>
            </select>
            <select className="form-select">
              <option value="">Filter Tahun</option>
              <option value="2024">2024</option>
              <option value="2023">2023</option>
            </select>
          </div>
        </div>
        <button className="btn btn-secondary flex items-center gap-2">
          <Download size={16} />
          Export to Excel
        </button>
      </div>
      <div className="overflow-x-auto">
        <table>
          <thead>
            <tr>
              <th>No</th>
              <th>Nama Program Studi</th>
              <th>Total Bimbingan Dosen Bulan Ini</th>
              <th>Aksi</th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <td>1</td>
              <td>Teknik Informatika</td>
              <td>145</td>
              <td>
                <button 
                  onClick={() => {
                    setCurrentLevel('dosen');
                    setSelectedProdi('Teknik Informatika');
                  }}
                  className="btn btn-primary btn-sm flex items-center gap-1"
                >
                  <Eye size={14} />
                  Detail Prodi
                </button>
              </td>
            </tr>
            <tr>
              <td>2</td>
              <td>Sistem Informasi</td>
              <td>89</td>
              <td>
                <button 
                  onClick={() => {
                    setCurrentLevel('dosen');
                    setSelectedProdi('Sistem Informasi');
                  }}
                  className="btn btn-primary btn-sm flex items-center gap-1"
                >
                  <Eye size={14} />
                  Detail Prodi
                </button>
              </td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>
  );

  const renderLevel2 = () => (
    <div className="data-table">
      <div className="p-6 border-b border-gray-200">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-xl font-bold text-gray-900">
            Dosen - {selectedProdi}
          </h2>
          <button 
            onClick={() => setCurrentLevel('prodi')}
            className="btn btn-outline"
          >
            Kembali
          </button>
        </div>
      </div>
      <div className="overflow-x-auto">
        <table>
          <thead>
            <tr>
              <th>No</th>
              <th>Nama Dosen</th>
              <th>Jumlah Mahasiswa Bimbingan</th>
              <th>Jumlah Bimbingan Bulan Ini</th>
              <th>Aksi</th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <td>1</td>
              <td>Dr. Ahmad Dosen</td>
              <td>8</td>
              <td>45</td>
              <td>
                <button 
                  onClick={() => {
                    setCurrentLevel('bimbingan');
                    setSelectedDosen('Dr. Ahmad Dosen');
                  }}
                  className="btn btn-primary btn-sm flex items-center gap-1"
                >
                  <Eye size={14} />
                  Detail Dosen
                </button>
              </td>
            </tr>
            <tr>
              <td>2</td>
              <td>Dr. Siti Dosen</td>
              <td>6</td>
              <td>32</td>
              <td>
                <button 
                  onClick={() => {
                    setCurrentLevel('bimbingan');
                    setSelectedDosen('Dr. Siti Dosen');
                  }}
                  className="btn btn-primary btn-sm flex items-center gap-1"
                >
                  <Eye size={14} />
                  Detail Dosen
                </button>
              </td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>
  );

  const renderLevel3 = () => (
    <div className="data-table">
      <div className="p-6 border-b border-gray-200">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-xl font-bold text-gray-900">
            Log Bimbingan - {selectedDosen}
          </h2>
          <button 
            onClick={() => setCurrentLevel('dosen')}
            className="btn btn-outline"
          >
            Kembali
          </button>
        </div>
      </div>
      <div className="overflow-x-auto">
        <table>
          <thead>
            <tr>
              <th>No</th>
              <th>Tanggal</th>
              <th>Nama Mahasiswa</th>
              <th>Isi Bimbingan</th>
              <th>Peran Dosen</th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <td>1</td>
              <td>01 Des 2024</td>
              <td>Andi Mahasiswa</td>
              <td>Diskusi mengenai requirement analysis dan use case diagram</td>
              <td>Pembimbing 1</td>
            </tr>
            <tr>
              <td>2</td>
              <td>03 Des 2024</td>
              <td>Budi Mahasiswa</td>
              <td>Review progress implementasi sistem</td>
              <td>Pembimbing 1</td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>
  );

  return (
    <div>
      <div className="header">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Detail Kemajuan</h1>
          <p className="text-gray-600">Monitoring kemajuan bimbingan secara mendetail</p>
        </div>
      </div>

      <div className="content">
        {currentLevel === 'prodi' && renderLevel1()}
        {currentLevel === 'dosen' && renderLevel2()}
        {currentLevel === 'bimbingan' && renderLevel3()}
      </div>
    </div>
  );
};

export default DekanDashboard;