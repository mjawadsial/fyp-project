import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import { lazy, Suspense } from 'react';
import { AuthProvider } from './contexts/AuthContext';
import Navbar from './components/Navbar';
import Footer from './components/Footer';
import ScrollToTop from './components/ScrollToTop';
import ErrorBoundary from './components/ErrorBoundary';
import ProtectedRoute from './components/ProtectedRoute';
import Homepage from './pages/Homepage';
import Marketplace from './pages/Marketplace';
import Login from './pages/Login';
import Signup from './pages/Signup';
const NewListing = lazy(() => import('./pages/NewListing'));
import EditListing from './pages/EditListing';
import ListingDetails from './pages/ListingDetails';
import Profile from './pages/Profile';
import AdminDashboard from './pages/AdminDashboard';
import NotificationsPage from './pages/NotificationsPage';
import Pricing from './pages/Pricing';
import AboutUs from './pages/AboutUs';
import DiagnosticPanel from './components/DiagnosticPanel';
import PriceTester from './pages/PriceTester';

function App() {
  return (
    <ErrorBoundary>
      <AuthProvider>
        <Router>
          <ScrollToTop />
          <div className="min-h-screen" style={{
            background: 'linear-gradient(180deg, var(--bg) 0%, color-mix(in srgb, var(--bg), black 12%) 100%)',
            color: 'var(--text)'
          }}>
            <Navbar />
            <main>
                <Routes>
                  <Route path="/" element={<Homepage />} />
                  <Route path="/marketplace" element={<Marketplace />} />
                  <Route path="/login" element={<Login />} />
                  <Route path="/signup" element={<Signup />} />
                  <Route path="/listings/new" element={
                    <ProtectedRoute>
                      <Suspense fallback={
                        <div className="min-h-screen flex items-center justify-center" style={{
                          background: 'linear-gradient(180deg, var(--bg) 0%, color-mix(in srgb, var(--bg), black 12%) 100%)',
                          color: 'var(--text)'
                        }}>
                          <div className="text-center">
                            <div 
                              className="animate-spin rounded-full h-12 w-12 mx-auto mb-4"
                              style={{
                                border: '3px solid rgba(168, 255, 90, 0.2)',
                                borderTopColor: '#A8FF5A',
                                borderRightColor: '#A8FF5A',
                                boxShadow: '0 0 20px rgba(168, 255, 90, 0.4)'
                              }}
                            ></div>
                            <p style={{ color: 'var(--subtext)' }}>Loading...</p>
                          </div>
                        </div>
                      }>
                        <NewListing />
                      </Suspense>
                    </ProtectedRoute>
                  } />
                  <Route path="/listings/:id/edit" element={
                    <ProtectedRoute>
                      <EditListing />
                    </ProtectedRoute>
                  } />
                  <Route path="/listings/:id" element={<ListingDetails />} />
                  <Route path="/profile/:id" element={<Profile />} />
                  <Route path="/admin" element={
                    <ProtectedRoute>
                      <AdminDashboard />
                    </ProtectedRoute>
                  } />
                  <Route path="/notifications" element={
                    <ProtectedRoute>
                      <NotificationsPage />
                    </ProtectedRoute>
                  } />
                  <Route path="/pricing" element={<Pricing />} />
                  <Route path="/price-tester" element={<PriceTester />} />
                  <Route path="/about" element={<AboutUs />} />
                </Routes>
            </main>
            <Footer />
          </div>
          <DiagnosticPanel />
        </Router>
      </AuthProvider>
    </ErrorBoundary>
  );
}

export default App;
