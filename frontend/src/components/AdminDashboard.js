import React, { useState, useEffect, useContext } from 'react';
import { Routes, Route, useNavigate } from 'react-router-dom';
import { AuthContext } from '../App';
import axios from 'axios';
import { 
  Home, 
  Users, 
  GraduationCap, 
  LogOut, 
  Plus,
  Edit,
  Trash2,
  BookOpen,
  Building2,
  UserPlus
} from 'lucide-react';

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL;
const API = `${BACKEND_URL}/api`;

const AdminDashboard = () => {
  const { user, logout } = useContext(AuthContext);
  const navigate = useNavigate();
  const [activeMenu, setActiveMenu] = useState('dashboard');

  const menuItems = [
    { id: 'dashboard', label: 'Dashboard', icon: Home, path: '/admin' },
    { id: 'program-studi', label: 'Master Program Studi', icon: Building2, path: '/admin/program-studi' },
    { id: 'users', label: 'Master User', icon: Users, path: '/admin/users' }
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
            <p className="text-emerald-200 text-xs">{user?.username} - Administrator</p>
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
          <Route path="/program-studi" element={<ProgramStudi />} />
          <Route path="/users" element={<UsersManagement />} />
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
      const response = await axios.get(`${API}/dashboard/admin`);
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
          <h1 className="text-2xl font-bold text-gray-900">Dashboard Administrator</h1>
          <p className="text-gray-600">Selamat datang, {user?.nama}</p>
        </div>
      </div>

      <div className="content">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="info-card">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-gray-600 text-sm">Total Program Studi</p>
                <p className="text-3xl font-bold text-gray-900 mt-2">
                  {dashboardData?.total_program_studi || 0}
                </p>
              </div>
              <div className="bg-blue-100 p-3 rounded-full">
                <Building2 className="w-8 h-8 text-blue-600" />
              </div>
            </div>
          </div>

          <div className="info-card">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-gray-600 text-sm">Total Dosen</p>
                <p className="text-3xl font-bold text-gray-900 mt-2">
                  {dashboardData?.total_dosen || 0}
                </p>
              </div>
              <div className="bg-green-100 p-3 rounded-full">
                <Users className="w-8 h-8 text-green-600" />
              </div>
            </div>
          </div>

          <div className="info-card">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-gray-600 text-sm">Total Mahasiswa</p>
                <p className="text-3xl font-bold text-gray-900 mt-2">
                  {dashboardData?.total_mahasiswa || 0}
                </p>
              </div>
              <div className="bg-purple-100 p-3 rounded-full">
                <GraduationCap className="w-8 h-8 text-purple-600" />
              </div>
            </div>
          </div>
        </div>

        <div className="mt-8 grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div className="info-card">
            <h2 className="text-xl font-bold text-gray-900 mb-4">Akses Cepat</h2>
            <div className="space-y-3">
              <a href="/admin/program-studi" className="block p-3 bg-gray-50 rounded-lg hover:bg-gray-100 transition-colors">
                <div className="flex items-center gap-3">
                  <Building2 className="w-5 h-5 text-blue-600" />
                  <span className="font-medium">Kelola Program Studi</span>
                </div>
              </a>
              <a href="/admin/users" className="block p-3 bg-gray-50 rounded-lg hover:bg-gray-100 transition-colors">
                <div className="flex items-center gap-3">
                  <Users className="w-5 h-5 text-green-600" />
                  <span className="font-medium">Kelola Pengguna</span>
                </div>
              </a>
            </div>
          </div>

          <div className="info-card">
            <h2 className="text-xl font-bold text-gray-900 mb-4">Informasi Sistem</h2>
            <div className="space-y-3">
              <div className="flex justify-between">
                <span className="text-gray-600">Versi Sistem:</span>
                <span className="font-semibold">1.0.0</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-600">Database:</span>
                <span className="font-semibold">MongoDB</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-600">Status:</span>
                <span className="font-semibold text-green-600">Online</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

// Program Studi Component
const ProgramStudi = () => {
  const [programStudi, setProgramStudi] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [editingProdi, setEditingProdi] = useState(null);
  const [formData, setFormData] = useState({ nama_prodi: '' });

  useEffect(() => {
    fetchProgramStudi();
  }, []);

  const fetchProgramStudi = async () => {
    try {
      const response = await axios.get(`${API}/program-studi`);
      setProgramStudi(response.data);
    } catch (error) {
      console.error('Error fetching program studi:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    try {
      if (editingProdi) {
        // Update logic would go here
        alert('Update functionality not implemented yet');
      } else {
        await axios.post(`${API}/program-studi`, formData);
        alert('Program Studi berhasil ditambahkan');
      }
      
      setShowForm(false);
      setEditingProdi(null);
      setFormData({ nama_prodi: '' });
      fetchProgramStudi();
    } catch (error) {
      console.error('Error submitting program studi:', error);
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
          <h1 className="text-2xl font-bold text-gray-900">Master Program Studi</h1>
          <p className="text-gray-600">Kelola data program studi</p>
        </div>
        <button
          onClick={() => setShowForm(true)}
          className="btn btn-primary flex items-center gap-2"
        >
          <Plus size={20} />
          Tambah Prodi
        </button>
      </div>

      <div className="content">
        {showForm && (
          <div className="info-card mb-6">
            <h2 className="text-xl font-bold text-gray-900 mb-6">
              {editingProdi ? 'Edit Program Studi' : 'Tambah Program Studi'}
            </h2>
            <form onSubmit={handleSubmit}>
              <div className="form-group">
                <label className="form-label">Nama Program Studi</label>
                <input
                  type="text"
                  value={formData.nama_prodi}
                  onChange={(e) => setFormData({ nama_prodi: e.target.value })}
                  className="form-input"
                  placeholder="Masukkan nama program studi"
                  required
                />
              </div>
              <div className="flex gap-3">
                <button type="submit" className="btn btn-primary">
                  {editingProdi ? 'Update' : 'Simpan'}
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setShowForm(false);
                    setEditingProdi(null);
                    setFormData({ nama_prodi: '' });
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
            <h2 className="text-xl font-bold text-gray-900">Daftar Program Studi</h2>
          </div>
          <div className="overflow-x-auto">
            <table>
              <thead>
                <tr>
                  <th>No</th>
                  <th>Nama Program Studi</th>
                  <th>Aksi</th>
                </tr>
              </thead>
              <tbody>
                {programStudi.length > 0 ? (
                  programStudi.map((prodi, index) => (
                    <tr key={prodi.id}>
                      <td>{index + 1}</td>
                      <td>{prodi.nama_prodi}</td>
                      <td>
                        <div className="flex gap-2">
                          <button
                            onClick={() => {
                              setEditingProdi(prodi);
                              setFormData({ nama_prodi: prodi.nama_prodi });
                              setShowForm(true);
                            }}
                            className="btn btn-secondary btn-sm flex items-center gap-1"
                          >
                            <Edit size={14} />
                            Edit
                          </button>
                          <button
                            onClick={() => {
                              if (window.confirm('Yakin ingin menghapus program studi ini?')) {
                                alert('Delete functionality not implemented yet');
                              }
                            }}
                            className="btn btn-danger btn-sm flex items-center gap-1"
                          >
                            <Trash2 size={14} />
                            Hapus
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td colSpan="3" className="text-center py-8 text-gray-500">
                      Belum ada program studi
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

// UsersManagement Component  
const UsersManagement = () => {
  const [users, setUsers] = useState([]);
  const [programStudi, setProgramStudi] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [editingUser, setEditingUser] = useState(null);
  const [activeTab, setActiveTab] = useState('Dekan');
  const [formData, setFormData] = useState({
    username: '',
    password: '',
    nama: '',
    role: 'Dekan',
    angkatan: '',
    program_studi_id: ''
  });

  const userRoles = ['Dekan', 'Kaprodi', 'Dosen', 'Mahasiswa'];

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      const [usersResponse, prodiResponse] = await Promise.all([
        axios.get(`${API}/users`),
        axios.get(`${API}/program-studi`)
      ]);
      
      setUsers(usersResponse.data);
      setProgramStudi(prodiResponse.data);
    } catch (error) {
      console.error('Error fetching data:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    try {
      if (editingUser) {
        // Update logic would go here
        alert('Update functionality not implemented yet');
      } else {
        await axios.post(`${API}/users`, formData);
        alert('User berhasil ditambahkan');
      }
      
      setShowForm(false);
      setEditingUser(null);
      setFormData({
        username: '',
        password: '',
        nama: '',
        role: 'Dekan',
        angkatan: '',
        program_studi_id: ''
      });
      fetchData();
    } catch (error) {
      console.error('Error submitting user:', error);
      alert('Terjadi kesalahan: ' + (error.response?.data?.detail || 'Unknown error'));
    }
  };

  const filteredUsers = users.filter(user => user.role === activeTab);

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
          <h1 className="text-2xl font-bold text-gray-900">Master User</h1>
          <p className="text-gray-600">Kelola data pengguna sistem</p>
        </div>
        <button
          onClick={() => {
            setFormData({ ...formData, role: activeTab });
            setShowForm(true);
          }}
          className="btn btn-primary flex items-center gap-2"
        >
          <UserPlus size={20} />
          Tambah {activeTab}
        </button>
      </div>

      <div className="content">
        {showForm && (
          <div className="info-card mb-6">
            <h2 className="text-xl font-bold text-gray-900 mb-6">
              {editingUser ? `Edit ${formData.role}` : `Tambah ${formData.role}`}
            </h2>
            <form onSubmit={handleSubmit}>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="form-group">
                  <label className="form-label">Username (NIM/NIP)</label>
                  <input
                    type="text"
                    value={formData.username}
                    onChange={(e) => setFormData({ ...formData, username: e.target.value })}
                    className="form-input"
                    placeholder="Masukkan username"
                    required
                  />
                </div>
                <div className="form-group">
                  <label className="form-label">Password</label>
                  <input
                    type="password"
                    value={formData.password}
                    onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                    className="form-input"
                    placeholder="Masukkan password"
                    required={!editingUser}
                  />
                </div>
                <div className="form-group">
                  <label className="form-label">Nama Lengkap</label>
                  <input
                    type="text"
                    value={formData.nama}
                    onChange={(e) => setFormData({ ...formData, nama: e.target.value })}
                    className="form-input"
                    placeholder="Masukkan nama lengkap"
                    required
                  />
                </div>
                <div className="form-group">
                  <label className="form-label">Role</label>
                  <select
                    value={formData.role}
                    onChange={(e) => setFormData({ ...formData, role: e.target.value })}
                    className="form-select"
                    required
                  >
                    {userRoles.map(role => (
                      <option key={role} value={role}>{role}</option>
                    ))}
                  </select>
                </div>
                {(formData.role === 'Mahasiswa') && (
                  <div className="form-group">
                    <label className="form-label">Angkatan</label>
                    <input
                      type="text"
                      value={formData.angkatan}
                      onChange={(e) => setFormData({ ...formData, angkatan: e.target.value })}
                      className="form-input"
                      placeholder="Contoh: 2020"
                      required
                    />
                  </div>
                )}
                {(formData.role === 'Kaprodi' || formData.role === 'Dosen' || formData.role === 'Mahasiswa') && (
                  <div className="form-group">
                    <label className="form-label">Program Studi</label>
                    <select
                      value={formData.program_studi_id}
                      onChange={(e) => setFormData({ ...formData, program_studi_id: e.target.value })}
                      className="form-select"
                      required
                    >
                      <option value="">Pilih Program Studi</option>
                      {programStudi.map(prodi => (
                        <option key={prodi.id} value={prodi.id}>{prodi.nama_prodi}</option>
                      ))}
                    </select>
                  </div>
                )}
              </div>
              <div className="flex gap-3">
                <button type="submit" className="btn btn-primary">
                  {editingUser ? 'Update' : 'Simpan'}
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setShowForm(false);
                    setEditingUser(null);
                    setFormData({
                      username: '',
                      password: '',
                      nama: '',
                      role: 'Dekan',
                      angkatan: '',
                      program_studi_id: ''
                    });
                  }}
                  className="btn btn-outline"
                >
                  Batal
                </button>
              </div>
            </form>
          </div>
        )}

        {/* Role Tabs */}
        <div className="flex space-x-1 mb-6 bg-gray-100 p-1 rounded-lg">
          {userRoles.map(role => (
            <button
              key={role}
              onClick={() => setActiveTab(role)}
              className={`flex-1 py-2 px-4 rounded-md font-medium transition-all ${
                activeTab === role
                  ? 'bg-white text-emerald-600 shadow-sm'
                  : 'text-gray-600 hover:text-gray-900'
              }`}
            >
              {role}
            </button>
          ))}
        </div>

        <div className="data-table">
          <div className="p-6 border-b border-gray-200">
            <h2 className="text-xl font-bold text-gray-900">Daftar {activeTab}</h2>
          </div>
          <div className="overflow-x-auto">
            <table>
              <thead>
                <tr>
                  <th>No</th>
                  <th>Username</th>
                  <th>Nama</th>
                  {activeTab === 'Mahasiswa' && <th>Angkatan</th>}
                  {(activeTab === 'Kaprodi' || activeTab === 'Dosen' || activeTab === 'Mahasiswa') && <th>Program Studi</th>}
                  <th>Aksi</th>
                </tr>
              </thead>
              <tbody>
                {filteredUsers.length > 0 ? (
                  filteredUsers.map((user, index) => (
                    <tr key={user.id}>
                      <td>{index + 1}</td>
                      <td>{user.username}</td>
                      <td>{user.nama}</td>
                      {activeTab === 'Mahasiswa' && <td>{user.angkatan}</td>}
                      {(activeTab === 'Kaprodi' || activeTab === 'Dosen' || activeTab === 'Mahasiswa') && 
                        <td>{user.program_studi_nama || '-'}</td>
                      }
                      <td>
                        <div className="flex gap-2">
                          <button
                            onClick={() => {
                              setEditingUser(user);
                              setFormData({
                                username: user.username,
                                password: '',
                                nama: user.nama,
                                role: user.role,
                                angkatan: user.angkatan || '',
                                program_studi_id: user.program_studi_id || ''
                              });
                              setShowForm(true);
                            }}
                            className="btn btn-secondary btn-sm flex items-center gap-1"
                          >
                            <Edit size={14} />
                            Edit
                          </button>
                          <button
                            onClick={() => {
                              if (window.confirm('Yakin ingin menghapus user ini?')) {
                                alert('Delete functionality not implemented yet');
                              }
                            }}
                            className="btn btn-danger btn-sm flex items-center gap-1"
                          >
                            <Trash2 size={14} />
                            Hapus
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td colSpan="6" className="text-center py-8 text-gray-500">
                      Belum ada {activeTab.toLowerCase()}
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

export default AdminDashboard;