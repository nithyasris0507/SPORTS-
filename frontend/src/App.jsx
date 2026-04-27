import { BrowserRouter as Router, Routes, Route, NavLink } from 'react-router-dom';
import { Shield, LayoutDashboard, Upload, ScanSearch } from 'lucide-react';
import Dashboard from './pages/Dashboard';
import UploadPage from './pages/UploadPage';
import Chatbot from './components/Chatbot';
import './index.css';

function App() {
  return (
    <Router>
      <div className="app-container">
        {/* Sidebar Navigation */}
        <aside className="sidebar">
          <div className="brand">
            <Shield size={28} />
            Media Shield
          </div>
          <nav className="nav-links">
            <NavLink
              to="/"
              end
              className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}
            >
              <LayoutDashboard size={20} />
              Dashboard
            </NavLink>
            <NavLink
              to="/upload"
              className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}
            >
              <Upload size={20} />
              Upload Media
            </NavLink>
          </nav>
        </aside>

        {/* Main Content Area */}
        <main className="main-content">
          <Routes>
            <Route path="/" element={<Dashboard />} />
            <Route path="/upload" element={<UploadPage />} />
          </Routes>
        </main>

        {/* Floating Chatbot Widget */}
        <Chatbot />
      </div>
    </Router>
  );
}

export default App;
