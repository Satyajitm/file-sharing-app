import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { LogOut, User, Upload, Download } from 'lucide-react';

const Navbar = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <nav className="navbar">
      <div className="container">
        <div className="navbar-content">
          <Link to="/" className="navbar-brand">
            FileShare
          </Link>
          
          <div className="navbar-nav">
            {user ? (
              <>
                <span style={{ color: '#666', marginRight: '16px' }}>
                  Welcome, {user.username}!
                </span>
                <Link to="/dashboard" className="nav-link">
                  <Upload size={16} />
                  My Files
                </Link>
                <button onClick={handleLogout} className="btn btn-secondary">
                  <LogOut size={16} />
                  Logout
                </button>
              </>
            ) : (
              <>
                <Link to="/login" className="nav-link">
                  <User size={16} />
                  Login
                </Link>
                <Link to="/register" className="btn btn-primary">
                  Register
                </Link>
              </>
            )}
          </div>
        </div>
      </div>
    </nav>
  );
};

export default Navbar;
