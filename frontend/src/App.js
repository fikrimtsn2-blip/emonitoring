import React, { useState, useEffect } from "react";
import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import axios from "axios";
import "./App.css";

// Components
import LoginPage from "./components/LoginPage";
import AdminDashboard from "./components/AdminDashboard";
import MahasiswaDashboard from "./components/MahasiswaDashboard";
import DosenDashboard from "./components/DosenDashboard";
import KaprodiDashboard from "./components/KaprodiDashboard";
import DekanDashboard from "./components/DekanDashboard";

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL;
const API = `${BACKEND_URL}/api`;

// Auth Context
export const AuthContext = React.createContext();

// Protected Route Component
const ProtectedRoute = ({ children, allowedRoles }) => {
  const { user, loading } = React.useContext(AuthContext);
  
  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-emerald-600"></div>
      </div>
    );
  }
  
  if (!user) {
    return <Navigate to="/login" replace />;
  }
  
  if (allowedRoles && !allowedRoles.includes(user.role)) {
    return <Navigate to="/unauthorized" replace />;
  }
  
  return children;
};

// Main App Component
function App() {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  // Initialize dummy data on first load
  useEffect(() => {
    const initDummyData = async () => {
      try {
        await axios.post(`${API}/init-dummy-data`);
        console.log('Dummy data initialized');
      } catch (error) {
        console.error('Error initializing dummy data:', error);
      }
    };

    // Check if we need to initialize data (you can add logic here)
    initDummyData();
  }, []);

  // Check for existing session
  useEffect(() => {
    const token = localStorage.getItem('access_token');
    if (token) {
      // Set axios default header
      axios.defaults.headers.common['Authorization'] = `Bearer ${token}`;
      
      // Verify token by fetching user data
      verifyToken();
    } else {
      setLoading(false);
    }
  }, []);

  const verifyToken = async () => {
    try {
      // You can add a verify endpoint or use any protected endpoint
      // For now, we'll assume token is valid if it exists
      const userData = localStorage.getItem('user_data');
      if (userData) {
        setUser(JSON.parse(userData));
      }
    } catch (error) {
      console.error('Token verification failed:', error);
      logout();
    } finally {
      setLoading(false);
    }
  };

  const login = async (username, password) => {
    try {
      const response = await axios.post(`${API}/auth/login`, {
        username,
        password
      });

      const { access_token, user: userData } = response.data;
      
      // Store token and user data
      localStorage.setItem('access_token', access_token);
      localStorage.setItem('user_data', JSON.stringify(userData));
      
      // Set axios default header
      axios.defaults.headers.common['Authorization'] = `Bearer ${access_token}`;
      
      setUser(userData);
      return { success: true };
    } catch (error) {
      console.error('Login error:', error);
      return { 
        success: false, 
        message: error.response?.data?.detail || 'Login gagal' 
      };
    }
  };

  const logout = () => {
    localStorage.removeItem('access_token');
    localStorage.removeItem('user_data');
    delete axios.defaults.headers.common['Authorization'];
    setUser(null);
  };

  const authContextValue = {
    user,
    login,
    logout,
    loading
  };

  return (
    <AuthContext.Provider value={authContextValue}>
      <div className="App">
        <BrowserRouter>
          <Routes>
            <Route path="/login" element={<LoginPage />} />
            
            <Route 
              path="/admin/*" 
              element={
                <ProtectedRoute allowedRoles={['Admin']}>
                  <AdminDashboard />
                </ProtectedRoute>
              } 
            />
            
            <Route 
              path="/mahasiswa/*" 
              element={
                <ProtectedRoute allowedRoles={['Mahasiswa']}>
                  <MahasiswaDashboard />
                </ProtectedRoute>
              } 
            />
            
            <Route 
              path="/dosen/*" 
              element={
                <ProtectedRoute allowedRoles={['Dosen']}>
                  <DosenDashboard />
                </ProtectedRoute>
              } 
            />
            
            <Route 
              path="/kaprodi/*" 
              element={
                <ProtectedRoute allowedRoles={['Kaprodi']}>
                  <KaprodiDashboard />
                </ProtectedRoute>
              } 
            />
            
            <Route 
              path="/dekan/*" 
              element={
                <ProtectedRoute allowedRoles={['Dekan']}>
                  <DekanDashboard />
                </ProtectedRoute>
              } 
            />
            
            <Route 
              path="/" 
              element={
                user ? (
                  <Navigate 
                    to={`/${user.role.toLowerCase()}`} 
                    replace 
                  />
                ) : (
                  <Navigate to="/login" replace />
                )
              } 
            />
            
            <Route 
              path="/unauthorized" 
              element={
                <div className="min-h-screen flex items-center justify-center bg-gray-50">
                  <div className="text-center">
                    <h1 className="text-2xl font-bold text-gray-900 mb-4">
                      Akses Ditolak
                    </h1>
                    <p className="text-gray-600 mb-4">
                      Anda tidak memiliki akses ke halaman ini.
                    </p>
                    <button
                      onClick={() => window.history.back()}
                      className="bg-emerald-600 text-white px-4 py-2 rounded-lg hover:bg-emerald-700 transition-colors"
                    >
                      Kembali
                    </button>
                  </div>
                </div>
              } 
            />
          </Routes>
        </BrowserRouter>
      </div>
    </AuthContext.Provider>
  );
}

export default App;