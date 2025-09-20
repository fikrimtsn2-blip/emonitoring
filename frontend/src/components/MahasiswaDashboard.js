import React, { useState, useEffect, useContext } from 'react';
import { Routes, Route, useNavigate } from 'react-router-dom';
import { AuthContext } from '../App';
import axios from 'axios';
import { 
  Home, 
  FileText, 
  BookOpen, 
  LogOut, 
  Plus,
  Edit,
  Trash2,
  Calendar,
  User,
  GraduationCap,
  FileCheck
} from 'lucide-react';

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL;
const API = `${BACKEND_URL}/api`;

const MahasiswaDashboard = () => {
  const { user, logout } = useContext(AuthContext);
  const navigate = useNavigate();
  const [activeMenu, setActiveMenu] = useState('dashboard');

  const menuItems = [
    { id: 'dashboard', label: 'Dashboard', icon: Home, path: '/mahasiswa' },
    { id: 'ajukan-skripsi', label: 'Ajukan Skripsi', icon: FileText, path: '/mahasiswa/ajukan-skripsi' },
    { id: 'jurnal-bimbingan', label: 'Jurnal Bimbingan', icon: BookOpen, path: '/mahasiswa/jurnal-bimbingan' }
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
              <GraduationCap className="w-8 h-8 text-emerald-600" />
            </div>
            <div>
              <h1 className="text-white font-bold text-lg">E-Monitoring</h1>
              <p className="text-emerald-200 text-sm">Jurnal Bimbingan</p>
            </div>
          </div>
          <div className="bg-emerald-800 bg-opacity-50 rounded-lg p-3">
            <p className="text-emerald-100 text-sm font-medium">{user?.nama}</p>
            <p className="text-emerald-200 text-xs">{user?.username} - Mahasiswa</p>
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
          <Route path="/ajukan-skripsi" element={<AjukanSkripsi />} />
          <Route path="/jurnal-bimbingan" element={<JurnalBimbingan />} />
        </Routes>
      </div>
    </div>
  );
};

// Dashboard Component
const Dashboard = () => {
  const { user } = useContext(AuthContext);
  const [dashboardData, setDashboardData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchDashboardData();
  }, []);

  const fetchDashboardData = async () => {
    try {
      const response = await axios.get(`${API}/dashboard/mahasiswa`);
      setDashboardData(response.data);
    } catch (error) {
      console.error('Error fetching dashboard data:', error);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-96">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-emerald-600"></div>
      </div>
    );
  }

  return (
    <div>
      <div className="header">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Dashboard Mahasiswa</h1>
          <p className="text-gray-600">Selamat datang, {user?.nama}</p>
        </div>
      </div>

      <div className="content">
        {/* Profile Info */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">
          <div className="info-card">
            <div className="flex items-center gap-4 mb-6">
              <div className="bg-emerald-100 p-3 rounded-full">
                <User className="w-6 h-6 text-emerald-600" />
              </div>
              <h2 className="text-xl font-bold text-gray-900">Informasi Mahasiswa</h2>
            </div>
            <div className="space-y-3">
              <div className="flex justify-between">
                <span className="text-gray-600">Nama:</span>
                <span className="font-semibold">{dashboardData?.nama}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-600">NIM:</span>
                <span className="font-semibold">{dashboardData?.nim}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-600">Program Studi:</span>
                <span className="font-semibold">{dashboardData?.program_studi}</span>
              </div>
            </div>
          </div>

          <div className="info-card">
            <div className="flex items-center gap-4 mb-6">
              <div className="bg-blue-100 p-3 rounded-full">
                <FileCheck className="w-6 h-6 text-blue-600" />
              </div>
              <h2 className="text-xl font-bold text-gray-900">Status Skripsi</h2>
            </div>
            {dashboardData?.skripsi ? (
              <div className="space-y-3">
                <div>
                  <span className="text-gray-600 block">Judul:</span>
                  <span className="font-semibold text-sm">{dashboardData.skripsi.judul}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-600">Status:</span>
                  <span className={`status-badge status-${dashboardData.skripsi.status.toLowerCase().replace(' ', '-')}`}>
                    {dashboardData.skripsi.status}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-600">Pembimbing 1:</span>
                  <span className="font-semibold">{dashboardData.skripsi.pembimbing_1 || '-'}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-600">Pembimbing 2:</span>
                  <span className="font-semibold">{dashboardData.skripsi.pembimbing_2 || '-'}</span>
                </div>
              </div>
            ) : (
              <div className="text-center py-4">
                <p className="text-gray-500 mb-4">Belum mengajukan skripsi</p>
                <a href="/mahasiswa/ajukan-skripsi" className="btn btn-primary">
                  Ajukan Skripsi
                </a>
              </div>
            )}
          </div>
        </div>

        {/* Bimbingan Log Bulan Ini */}
        <div className="data-table">
          <div className="p-6 border-b border-gray-200">
            <h2 className="text-xl font-bold text-gray-900">Jurnal Bimbingan Bulan Ini</h2>
          </div>
          <div className="overflow-x-auto">
            <table>
              <thead>
                <tr>
                  <th>No</th>
                  <th>Tanggal</th>
                  <th>Isi Bimbingan</th>
                  <th>Nama Dosen Pembimbing</th>
                </tr>
              </thead>
              <tbody>
                {dashboardData?.bimbingan_bulan_ini?.length > 0 ? (
                  dashboardData.bimbingan_bulan_ini.map((log, index) => (
                    <tr key={index}>
                      <td>{index + 1}</td>
                      <td>{new Date(log.tanggal).toLocaleDateString('id-ID')}</td>
                      <td>{log.isi_bimbingan}</td>
                      <td>{log.dosen_nama}</td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td colSpan="4" className="text-center py-8 text-gray-500">
                      Belum ada bimbingan bulan ini
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
};

// Ajukan Skripsi Component
const AjukanSkripsi = () => {
  const [skripsi, setSkripsi] = useState(null);
  const [formData, setFormData] = useState({ judul: '' });
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [editing, setEditing] = useState(false);

  useEffect(() => {
    fetchSkripsi();
  }, []);

  const fetchSkripsi = async () => {
    try {
      const response = await axios.get(`${API}/skripsi/my`);
      if (response.data) {
        setSkripsi(response.data);
        setFormData({ judul: response.data.judul });
      }
    } catch (error) {
      console.error('Error fetching skripsi:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);

    try {
      if (skripsi) {
        // Update existing skripsi
        await axios.put(`${API}/skripsi/${skripsi.id}`, formData);
        alert('Judul skripsi berhasil diperbarui');
      } else {
        // Create new skripsi
        await axios.post(`${API}/skripsi`, formData);
        alert('Pengajuan skripsi berhasil');
      }
      setEditing(false);
      fetchSkripsi();
    } catch (error) {
      console.error('Error submitting skripsi:', error);
      alert('Terjadi kesalahan: ' + (error.response?.data?.detail || 'Unknown error'));
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-96">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-emerald-600"></div>
      </div>
    );
  }

  return (
    <div>
      <div className="header">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Ajukan Skripsi</h1>
          <p className="text-gray-600">Kelola pengajuan skripsi Anda</p>
        </div>
      </div>

      <div className="content">
        <div className="max-w-2xl mx-auto">
          {!skripsi || editing ? (
            <div className="info-card">
              <h2 className="text-xl font-bold text-gray-900 mb-6">
                {skripsi ? 'Edit Judul Skripsi' : 'Ajukan Judul Skripsi'}
              </h2>
              <form onSubmit={handleSubmit}>
                <div className="form-group">
                  <label className="form-label">Judul Skripsi</label>
                  <textarea
                    value={formData.judul}
                    onChange={(e) => setFormData({ judul: e.target.value })}
                    className="form-textarea"
                    placeholder="Masukkan judul skripsi Anda"
                    required
                  />
                </div>
                <div className="flex gap-3">
                  <button
                    type="submit"
                    disabled={submitting}
                    className="btn btn-primary"
                  >
                    {submitting ? 'Menyimpan...' : (skripsi ? 'Update' : 'Ajukan')}
                  </button>
                  {editing && (
                    <button
                      type="button"
                      onClick={() => {
                        setEditing(false);
                        setFormData({ judul: skripsi.judul });
                      }}
                      className="btn btn-outline"
                    >
                      Batal
                    </button>
                  )}
                </div>
              </form>
            </div>
          ) : (
            <div className="data-table">
              <div className="p-6 border-b border-gray-200">
                <h2 className="text-xl font-bold text-gray-900">Status Pengajuan Skripsi</h2>
              </div>
              <div className="overflow-x-auto">
                <table>
                  <thead>
                    <tr>
                      <th>No</th>
                      <th>Judul Skripsi</th>
                      <th>Status</th>
                      <th>Aksi</th>
                    </tr>
                  </thead>
                  <tbody>
                    <tr>
                      <td>1</td>
                      <td>{skripsi.judul}</td>
                      <td>
                        <span className={`status-badge status-${skripsi.status.toLowerCase().replace(' ', '-')}`}>
                          {skripsi.status}
                        </span>
                      </td>
                      <td>
                        {skripsi.status === 'Pengajuan Judul' && (
                          <button
                            onClick={() => setEditing(true)}
                            className="btn btn-secondary flex items-center gap-2"
                          >
                            <Edit size={16} />
                            Edit
                          </button>
                        )}
                      </td>
                    </tr>
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

// Jurnal Bimbingan Component
const JurnalBimbingan = () => {
  const [bimbinganLogs, setBimbinganLogs] = useState([]);
  const [pembimbingOptions, setPembimbingOptions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [editingLog, setEditingLog] = useState(null);
  const [formData, setFormData] = useState({
    dosen_id: '',
    tanggal: '',
    isi_bimbingan: '',
    pembimbing_ke: 1
  });

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      const [logsResponse, dosenResponse] = await Promise.all([
        axios.get(`${API}/bimbingan-log/my`),
        axios.get(`${API}/dosen/pembimbing`)
      ]);
      
      setBimbinganLogs(logsResponse.data);
      setPembimbingOptions(dosenResponse.data);
    } catch (error) {
      console.error('Error fetching data:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    try {
      if (editingLog) {
        // Update logic would go here
        alert('Update functionality not implemented yet');
      } else {
        await axios.post(`${API}/bimbingan-log`, formData);
        alert('Log bimbingan berhasil ditambahkan');
      }
      
      setShowForm(false);
      setEditingLog(null);
      setFormData({
        dosen_id: '',
        tanggal: '',
        isi_bimbingan: '',
        pembimbing_ke: 1
      });
      fetchData();
    } catch (error) {
      console.error('Error submitting bimbingan log:', error);
      alert('Terjadi kesalahan: ' + (error.response?.data?.detail || 'Unknown error'));
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-96">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-emerald-600"></div>
      </div>
    );
  }

  return (
    <div>
      <div className="header">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Jurnal Bimbingan</h1>
          <p className="text-gray-600">Kelola log bimbingan skripsi Anda</p>
        </div>
        <button
          onClick={() => setShowForm(true)}
          className="btn btn-primary flex items-center gap-2"
        >
          <Plus size={20} />
          Tambah Log
        </button>
      </div>

      <div className="content">
        {showForm && (
          <div className="info-card mb-6">
            <h2 className="text-xl font-bold text-gray-900 mb-6">Tambah Log Bimbingan</h2>
            <form onSubmit={handleSubmit}>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="form-group">
                  <label className="form-label">Tanggal</label>
                  <input
                    type="date"
                    value={formData.tanggal}
                    onChange={(e) => setFormData({ ...formData, tanggal: e.target.value })}
                    className="form-input"
                    required
                  />
                </div>
                <div className="form-group">
                  <label className="form-label">Nama Pembimbing</label>
                  <select
                    value={formData.dosen_id}
                    onChange={(e) => {
                      const selectedDosen = pembimbingOptions.find(d => d.id === e.target.value);
                      setFormData({ 
                        ...formData, 
                        dosen_id: e.target.value,
                        pembimbing_ke: selectedDosen ? (pembimbingOptions.indexOf(selectedDosen) + 1) : 1
                      });
                    }}
                    className="form-select"
                    required
                  >
                    <option value="">Pilih Pembimbing</option>
                    {pembimbingOptions.map((dosen, index) => (
                      <option key={dosen.id} value={dosen.id}>
                        {dosen.nama} (Pembimbing {index + 1})
                      </option>
                    ))}
                  </select>
                </div>
              </div>
              <div className="form-group">
                <label className="form-label">Isi Bimbingan</label>
                <textarea
                  value={formData.isi_bimbingan}
                  onChange={(e) => setFormData({ ...formData, isi_bimbingan: e.target.value })}
                  className="form-textarea"
                  placeholder="Describe what was discussed during the supervision session"
                  required
                />
              </div>
              <div className="flex gap-3">
                <button type="submit" className="btn btn-primary">
                  Simpan
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setShowForm(false);
                    setEditingLog(null);
                  }}
                  className="btn btn-outline"
                >
                  Batal
                </button>
              </div>
            </form>
          </div>
        )}

        <div className="data-table">
          <div className="p-6 border-b border-gray-200">
            <h2 className="text-xl font-bold text-gray-900">Riwayat Bimbingan</h2>
          </div>
          <div className="overflow-x-auto">
            <table>
              <thead>
                <tr>
                  <th>No</th>
                  <th>Tanggal</th>
                  <th>Isi Bimbingan</th>
                  <th>Nama Dosen Pembimbing</th>
                  <th>Aksi</th>
                </tr>
              </thead>
              <tbody>
                {bimbinganLogs.length > 0 ? (
                  bimbinganLogs.map((log, index) => (
                    <tr key={log.id}>
                      <td>{index + 1}</td>
                      <td>{new Date(log.tanggal).toLocaleDateString('id-ID')}</td>
                      <td>{log.isi_bimbingan}</td>
                      <td>{log.dosen_nama}</td>
                      <td>
                        <div className="flex gap-2">
                          <button
                            onClick={() => {
                              setEditingLog(log);
                              setFormData({
                                dosen_id: log.dosen_id,
                                tanggal: log.tanggal,
                                isi_bimbingan: log.isi_bimbingan,
                                pembimbing_ke: log.pembimbing_ke
                              });
                              setShowForm(true);
                            }}
                            className="btn btn-secondary btn-sm flex items-center gap-1"
                          >
                            <Edit size={14} />
                          </button>
                          <button
                            onClick={() => {
                              if (window.confirm('Yakin ingin menghapus log ini?')) {
                                // Delete logic would go here
                                alert('Delete functionality not implemented yet');
                              }
                            }}
                            className="btn btn-danger btn-sm flex items-center gap-1"
                          >
                            <Trash2 size={14} />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td colSpan="5" className="text-center py-8 text-gray-500">
                      Belum ada log bimbingan
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
};

export default MahasiswaDashboard;