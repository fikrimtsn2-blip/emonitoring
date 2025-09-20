import React, { useState, useContext } from 'react';
import { Routes, Route, useNavigate } from 'react-router-dom';
import { AuthContext } from '../App';
import { 
  Home, 
  BarChart3, 
  FileCheck, 
  LogOut, 
  BookOpen,
  Download,
  Eye,
  Settings
} from 'lucide-react';

const KaprodiDashboard = () => {
  const { user, logout } = useContext(AuthContext);
  const navigate = useNavigate();
  const [activeMenu, setActiveMenu] = useState('dashboard');

  const menuItems = [
    { id: 'dashboard', label: 'Dashboard', icon: Home, path: '/kaprodi' },
    { id: 'monitoring', label: 'Monitoring Detail', icon: BarChart3, path: '/kaprodi/monitoring' },
    { id: 'pengajuan', label: 'Pengajuan Judul', icon: FileCheck, path: '/kaprodi/pengajuan' }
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
            <p className="text-emerald-200 text-xs">{user?.username} - Kaprodi</p>
            <p className="text-emerald-200 text-xs">{user?.program_studi_nama}</p>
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
          <Route path="/monitoring" element={<MonitoringDetail />} />
          <Route path="/pengajuan" element={<PengajuanJudul />} />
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
          <h1 className="text-2xl font-bold text-gray-900">Dashboard Kaprodi</h1>
          <p className="text-gray-600">Selamat datang, {user?.nama}</p>
        </div>
        <button className="btn btn-primary flex items-center gap-2">
          <Download size={20} />
          Export Laporan PDF
        </button>
      </div>

      <div className="content">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">
          <div className="chart-container">
            <h3 className="chart-title">Kemajuan Bimbingan per Dosen</h3>
            <div className="h-64 flex items-center justify-center bg-gray-50 rounded-lg">
              <p className="text-gray-500">Chart will be implemented here</p>
            </div>
          </div>

          <div className="chart-container">
            <h3 className="chart-title">Aktivitas Bimbingan per Angkatan</h3>
            <div className="h-64 flex items-center justify-center bg-gray-50 rounded-lg">
              <p className="text-gray-500">Chart will be implemented here</p>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="info-card">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-gray-600 text-sm">Total Mahasiswa</p>
                <p className="text-3xl font-bold text-gray-900 mt-2">25</p>
              </div>
              <div className="bg-blue-100 p-3 rounded-full">
                <BarChart3 className="w-8 h-8 text-blue-600" />
              </div>
            </div>
          </div>

          <div className="info-card">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-gray-600 text-sm">Bimbingan Bulan Ini</p>
                <p className="text-3xl font-bold text-gray-900 mt-2">142</p>
              </div>
              <div className="bg-green-100 p-3 rounded-full">
                <BookOpen className="w-8 h-8 text-green-600" />
              </div>
            </div>
          </div>

          <div className="info-card">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-gray-600 text-sm">Pengajuan Pending</p>
                <p className="text-3xl font-bold text-gray-900 mt-2">3</p>
              </div>
              <div className="bg-orange-100 p-3 rounded-full">
                <FileCheck className="w-8 h-8 text-orange-600" />
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

// Monitoring Detail Component
const MonitoringDetail = () => {
  return (
    <div>
      <div className="header">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Monitoring Detail</h1>
          <p className="text-gray-600">Detail monitoring mahasiswa per dosen</p>
        </div>
      </div>

      <div className="content">
        <div className="data-table">
          <div className="p-6 border-b border-gray-200">
            <h2 className="text-xl font-bold text-gray-900">Monitoring per Dosen</h2>
          </div>
          <div className="overflow-x-auto">
            <table>
              <thead>
                <tr>
                  <th>No</th>
                  <th>Nama Dosen</th>
                  <th>Nama Mahasiswa</th>
                  <th>Angkatan</th>
                  <th>Judul Skripsi</th>
                  <th>Total Bimbingan</th>
                  <th>Aksi</th>
                </tr>
              </thead>
              <tbody>
                <tr>
                  <td rowSpan={2}>1</td>
                  <td rowSpan={2}>Dr. Ahmad Dosen</td>
                  <td>Andi Mahasiswa</td>
                  <td>2020</td>
                  <td>Sistem Informasi Manajemen Perpustakaan</td>
                  <td>12</td>
                  <td>
                    <button className="btn btn-primary btn-sm flex items-center gap-1">
                      <Eye size={14} />
                      Detail Log
                    </button>
                  </td>
                </tr>
                <tr>
                  <td>Budi Mahasiswa</td>
                  <td>2020</td>
                  <td>Aplikasi Mobile E-Learning</td>
                  <td>8</td>
                  <td>
                    <button className="btn btn-primary btn-sm flex items-center gap-1">
                      <Eye size={14} />
                      Detail Log
                    </button>
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
};

// Pengajuan Judul Component
const PengajuanJudul = () => {
  const [showModal, setShowModal] = useState(false);

  return (
    <div>
      <div className="header">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Pengajuan Judul Skripsi</h1>
          <p className="text-gray-600">Kelola pengajuan judul skripsi mahasiswa</p>
        </div>
      </div>

      <div className="content">
        <div className="data-table">
          <div className="p-6 border-b border-gray-200">
            <h2 className="text-xl font-bold text-gray-900">Daftar Pengajuan</h2>
          </div>
          <div className="overflow-x-auto">
            <table>
              <thead>
                <tr>
                  <th>No</th>
                  <th>Nama Mahasiswa</th>
                  <th>Angkatan</th>
                  <th>Judul Skripsi</th>
                  <th>Status</th>
                  <th>Aksi</th>
                </tr>
              </thead>
              <tbody>
                <tr>
                  <td>1</td>
                  <td>Budi Mahasiswa</td>
                  <td>2020</td>
                  <td>Aplikasi Mobile E-Learning dengan Gamifikasi</td>
                  <td>
                    <span className="status-badge status-pengajuan">
                      Pengajuan Judul
                    </span>
                  </td>
                  <td>
                    <button 
                      onClick={() => setShowModal(true)}
                      className="btn btn-primary btn-sm flex items-center gap-1"
                    >
                      <Settings size={14} />
                      Kelola
                    </button>
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>

        {/* Modal */}
        {showModal && (
          <div className="modal-overlay" onClick={() => setShowModal(false)}>
            <div className="modal-content" onClick={(e) => e.stopPropagation()}>
              <h3 className="text-xl font-bold text-gray-900 mb-6">Kelola Pengajuan Skripsi</h3>
              
              <div className="space-y-4 mb-6">
                <div>
                  <label className="form-label">Status</label>
                  <select className="form-select">
                    <option value="Pengajuan Judul">Pengajuan Judul</option>
                    <option value="Diterima">Diterima</option>
                    <option value="Ditolak">Ditolak</option>
                  </select>
                </div>
                
                <div>
                  <label className="form-label">Pembimbing 1</label>
                  <select className="form-select">
                    <option value="">Pilih Pembimbing 1</option>
                    <option value="dosen1">Dr. Ahmad Dosen</option>
                    <option value="dosen2">Dr. Siti Dosen</option>
                  </select>
                </div>
                
                <div>
                  <label className="form-label">Pembimbing 2</label>
                  <select className="form-select">
                    <option value="">Pilih Pembimbing 2</option>
                    <option value="dosen1">Dr. Ahmad Dosen</option>
                    <option value="dosen2">Dr. Siti Dosen</option>
                  </select>
                </div>
              </div>
              
              <div className="flex gap-3">
                <button className="btn btn-primary">
                  Simpan
                </button>
                <button 
                  onClick={() => setShowModal(false)}
                  className="btn btn-outline"
                >
                  Batal
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default KaprodiDashboard;