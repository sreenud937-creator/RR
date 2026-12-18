import { BrowserRouter, Routes, Route } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';
import { AuthProvider } from './context/AuthContext';
import MainLayout from './layouts/MainLayout';
import ProtectedRoute from './components/ProtectedRoute';

import HomePage from './pages/HomePage';
import TrainSearchPage from './pages/TrainSearchPage';
import TrainDetailsPage from './pages/TrainDetailsPage';
import TrainSchedulePage from './pages/TrainSchedulePage';
import LocalTrainsPage from './pages/LocalTrainsPage';
import PnrStatusPage from './pages/PnrStatusPage';
import LiveStatusPage from './pages/LiveStatusPage';
import BookingPage from './pages/BookingPage';
import TicketViewPage from './pages/TicketViewPage';
import CustomerDashboardPage from './pages/CustomerDashboardPage';
import AdminDashboardPage from './pages/AdminDashboardPage';
import LoginPage from './pages/LoginPage';
import RegisterPage from './pages/RegisterPage';
import ForgotPasswordPage from './pages/ForgotPasswordPage';
import NotFoundPage from './pages/NotFoundPage';

const App = () => (
  <AuthProvider>
    <BrowserRouter>
      <Toaster
        position="top-right"
        toastOptions={{
          duration: 3500,
          style: {
            borderRadius: '12px',
            background: '#0B1D3A',
            color: '#fff',
            fontSize: '13px',
          },
        }}
      />
      <Routes>
        <Route element={<MainLayout />}>
          <Route path="/" element={<HomePage />} />
          <Route path="/search" element={<TrainSearchPage />} />
          <Route path="/trains/:id" element={<TrainDetailsPage />} />
          <Route path="/schedules" element={<TrainSchedulePage />} />
          <Route path="/local-trains" element={<LocalTrainsPage />} />
          <Route path="/pnr-status" element={<PnrStatusPage />} />
          <Route path="/live-status" element={<LiveStatusPage />} />

          <Route path="/login" element={<LoginPage />} />
          <Route path="/register" element={<RegisterPage />} />
          <Route path="/forgot-password" element={<ForgotPasswordPage />} />

          <Route
            path="/book/:trainId"
            element={
              <ProtectedRoute>
                <BookingPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/tickets/:id"
            element={
              <ProtectedRoute>
                <TicketViewPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/dashboard"
            element={
              <ProtectedRoute>
                <CustomerDashboardPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/admin"
            element={
              <ProtectedRoute roles={['admin']}>
                <AdminDashboardPage />
              </ProtectedRoute>
            }
          />

          <Route path="*" element={<NotFoundPage />} />
        </Route>
      </Routes>
    </BrowserRouter>
  </AuthProvider>
);

export default App;
