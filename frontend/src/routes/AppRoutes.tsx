import { BrowserRouter, Routes, Route } from 'react-router-dom';
import { AuthProvider } from '../context';
import { ProtectedRoute, GuestRoute } from './ProtectedRoute';

// Pages
import Login from '../pages/auth/Login';
import Register from '../pages/auth/Register';
import Home from '../pages/Home';
import SweetsPage from '../pages/SweetsPage';
import AdminSweetsPage from '../pages/admin/AdminSweetsPage';
import NotFound from '../pages/NotFound';

// ============================================
// APP ROUTES
// ============================================

const AppRoutes = () => {
  return (
    <BrowserRouter>
      <AuthProvider>
        <Routes>
          {/* Public routes */}
          <Route path="/" element={<Home />} />
          <Route path="/sweets" element={<SweetsPage />} />

          {/* Guest-only routes */}
          <Route path="/login" element={<GuestRoute><Login /></GuestRoute>} />
          <Route path="/register" element={<GuestRoute><Register /></GuestRoute>} />

          {/* Protected routes */}
          <Route
            path="/profile"
            element={
              <ProtectedRoute>
                <div className="min-h-screen flex items-center justify-center bg-gray-100">
                  <div className="text-center">
                    <h1 className="text-2xl font-bold text-gray-800">Profile</h1>
                    <p className="text-gray-600">Coming Soon</p>
                  </div>
                </div>
              </ProtectedRoute>
            }
          />

          {/* Admin routes */}
          <Route
            path="/admin"
            element={
              <ProtectedRoute requireAdmin>
                <AdminSweetsPage />
              </ProtectedRoute>
            }
          />

          {/* 404 */}
          <Route path="*" element={<NotFound />} />
        </Routes>
      </AuthProvider>
    </BrowserRouter>
  );
};

export default AppRoutes;
