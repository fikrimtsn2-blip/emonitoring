import React, { useState, useContext } from 'react';
import { Routes, Route, useNavigate } from 'react-router-dom';
import { AuthContext } from '../App';
import { 
  Home, 
  Users, 
  LogOut, 
  BookOpen,
  GraduationCap,
  Eye,
  Filter
} from 'lucide-react';

const DosenDashboard = () => {
  const { user, logout } = useContext(AuthContext);
  const navigate = useNavigate();
  const [activeMenu, setActiveMenu] = useState('dashboard');

  const menuItems = [
    { id: 'dashboard', label: 'Dashboard', icon: Home, path: '/dosen' },
    { id: 'bimbingan', label: 'Detail Bimbingan', icon: Users, path: '/dosen/bimbingan' }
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
            <p className="text-emerald-200 text-xs">{user?.username} - Dosen</p>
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
          <Route path="/bimbingan" element={<DetailBimbingan />} />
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
          <h1 className="text-2xl font-bold text-gray-900">Dashboard Dosen</h1>
          <p className="text-gray-600">Selamat datang, {user?.nama}</p>
        </div>
      </div>

      <div className="content">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">
          <div className="info-card">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-gray-600 text-sm">Total Mahasiswa Bimbingan</p>
                <p className="text-3xl font-bold text-gray-900 mt-2">8</p>
              </div>
              <div className="bg-blue-100 p-3 rounded-full">
                <GraduationCap className="w-8 h-8 text-blue-600" />
              </div>
            </div>
          </div>

          <div className="info-card">
            <div className="flex items-center gap-4 mb-4">
              <div className="bg-green-100 p-3 rounded-full">
                <Filter className="w-6 h-6 text-green-600" />
              </div>
              <h2 className="text-xl font-bold text-gray-900">Filter Angkatan</h2>
            </div>
            <select className="form-select">
              <option value="">Semua Angkatan</option>
              <option value="2020">2020</option>
              <option value="2021">2021</option>
              <option value="2022">2022</option>
            </select>
          </div>
        </div>

        <div className="data-table">
          <div className="p-6 border-b border-gray-200">
            <h2 className="text-xl font-bold text-gray-900">Daftar Mahasiswa Bimbingan</h2>
          </div>
          <div className="overflow-x-auto">
            <table>
              <thead>
                <tr>
                  <th>No</th>
                  <th>Nama Mahasiswa</th>
                  <th>Angkatan</th>
                  <th>Judul Skripsi</th>
                  <th>Total Bimbingan</th>
                  <th>Aksi</th>
                </tr>
              </thead>
              <tbody>
                <tr>
                  <td>1</td>
                  <td>Andi Mahasiswa</td>
                  <td>2020</td>
                  <td>Sistem Informasi Manajemen Perpustakaan Berbasis Web</td>
                  <td>12</td>
                  <td>
                    <button className="btn btn-primary btn-sm flex items-center gap-1">
                      <Eye size={14} />
                      Detail
                    </button>
                  </td>
                </tr>
                <tr>
                  <td>2</td>
                  <td>Budi Mahasiswa</td>
                  <td>2020</td>
                  <td>Aplikasi Mobile E-Learning dengan Gamifikasi</td>
                  <td>8</td>
                  <td>
                    <button className="btn btn-primary btn-sm flex items-center gap-1">
                      <Eye size={14} />
                      Detail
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

// Detail Bimbingan Component
const DetailBimbingan = () => {
  return (
    <div>
      <div className="header">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Detail Bimbingan</h1>
          <p className="text-gray-600">Riwayat bimbingan mahasiswa</p>
        </div>
      </div>

      <div className="content">
        <div className="info-card mb-6">
          <h3 className="text-lg font-semibold text-gray-900 mb-2">Andi Mahasiswa - 2020001</h3>
          <p className="text-gray-600">Sistem Informasi Manajemen Perpustakaan Berbasis Web</p>
        </div>

        <div className="data-table">
          <div className="p-6 border-b border-gray-200">
            <h2 className="text-xl font-bold text-gray-900">Log Bimbingan</h2>
          </div>
          <div className="overflow-x-auto">
            <table>
              <thead>
                <tr>
                  <th>No</th>
                  <th>Tanggal</th>
                  <th>Isi Bimbingan</th>
                  <th>Bimbingan dengan</th>
                </tr>
              </thead>
              <tbody>
                <tr>
                  <td>1</td>
                  <td>01 Des 2024</td>
                  <td>Diskusi mengenai requirement analysis dan use case diagram untuk sistem perpustakaan</td>
                  <td>Pembimbing 1</td>
                </tr>
                <tr>
                  <td>2</td>
                  <td>05 Des 2024</td>
                  <td>Review database design dan ERD untuk sistem perpustakaan</td>
                  <td>Pembimbing 2</td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
};

export default DosenDashboard;