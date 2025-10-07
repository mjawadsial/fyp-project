import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import { DarkModeProvider } from './hooks/useDarkMode.jsx';
import Navbar from './components/Navbar';
import Footer from './components/Footer';
import ScrollToTop from './components/ScrollToTop';
import Homepage from './pages/Homepage';
import Marketplace from './pages/Marketplace';
import Login from './pages/Login';
import Signup from './pages/Signup';
import NewListing from './pages/NewListing';
import ListingDetails from './pages/ListingDetails';
import Profile from './pages/Profile';

function App() {
  return (
        <DarkModeProvider>
          <Router>
            <ScrollToTop />
            <div className="min-h-screen bg-white text-gray-900 dark:bg-gray-950 dark:text-white">
          <Navbar />
          <main>
            <Routes>
              <Route path="/" element={<Homepage />} />
              <Route path="/marketplace" element={<Marketplace />} />
              <Route path="/login" element={<Login />} />
              <Route path="/signup" element={<Signup />} />
              <Route path="/listings/new" element={<NewListing />} />
              <Route path="/listings/:id" element={<ListingDetails />} />
              <Route path="/profile/:id" element={<Profile />} />
            </Routes>
          </main>
          <Footer />
        </div>
      </Router>
    </DarkModeProvider>
  );
}

export default App;
