import React from 'react';
import { HashRouter as Router, Routes, Route } from 'react-router-dom';
import { Layout } from './components/Layout';
import { Home } from './pages/Home';
import { Tools } from './pages/Tools';
import { Tasks } from './pages/Tasks';
import { Spin } from './pages/Spin';
import { Leaderboard } from './pages/Leaderboard';
import { Offers } from './pages/Offers';
import { Profile } from './pages/Profile';
import { Login } from './auth/Login';
import { Register } from './auth/Register';
import { ForgotPassword } from './auth/ForgotPassword';
import { Verification } from './pages/Verification'; // Import
import { AuthProvider } from './context/AuthContext';
import { AdminProvider } from './context/AdminContext';
import { AdminPanel } from './components/AdminPanel';
import { ProtectedRoute } from './components/ProtectedRoute';

const App: React.FC = () => {
  return (
    <AdminProvider>
      <AuthProvider>
        <Router>
          <Layout>
            <Routes>
              {/* Public Routes */}
              <Route path="/" element={<Home />} />
              <Route path="/login" element={<Login />} />
              <Route path="/register" element={<Register />} />
              <Route path="/forgot-password" element={<ForgotPassword />} />
              <Route path="/leaderboard" element={<Leaderboard />} />
              
              {/* Protected Routes */}
              <Route path="/verify-otp" element={
                <ProtectedRoute>
                  <Verification />
                </ProtectedRoute>
              } />
              
              <Route path="/tools" element={
                <ProtectedRoute>
                  <Tools />
                </ProtectedRoute>
              } />
              <Route path="/tasks" element={
                <ProtectedRoute>
                  <Tasks />
                </ProtectedRoute>
              } />
              <Route path="/spin" element={
                <ProtectedRoute>
                  <Spin />
                </ProtectedRoute>
              } />
              <Route path="/offers" element={
                <ProtectedRoute>
                  <Offers />
                </ProtectedRoute>
              } />
              <Route path="/profile" element={
                <ProtectedRoute>
                  <Profile />
                </ProtectedRoute>
              } />
            </Routes>
            <AdminPanel />
          </Layout>
        </Router>
      </AuthProvider>
    </AdminProvider>
  );
};

export default App;