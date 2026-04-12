import React, { useState } from 'react';
import { NavLink } from 'react-router-dom';
import { ShieldAlert, Menu, X } from 'lucide-react';

const Header = () => {
  const [menuOpen, setMenuOpen] = useState(false);

  const toggleMenu = () => setMenuOpen(!menuOpen);
  const closeMenu = () => setMenuOpen(false);

  return (
    <header className="main-header">
      <div className="container header-container">
        <div className="logo">
          <ShieldAlert size={32} />
          <span>Grievance Portal</span>
        </div>
        
        <button className="menu-toggle" onClick={toggleMenu}>
          {menuOpen ? <X size={28} /> : <Menu size={28} />}
        </button>

        <nav className={`nav-links ${menuOpen ? 'open' : ''}`}>
          <NavLink to="/" end onClick={closeMenu} className={({ isActive }) => (isActive ? 'active' : '')}>Home</NavLink>
          <NavLink to="/lodge" onClick={closeMenu} className={({ isActive }) => (isActive ? 'active' : '')}>Lodge Complaint</NavLink>
          <NavLink to="/track" onClick={closeMenu} className={({ isActive }) => (isActive ? 'active' : '')}>Track Complaint</NavLink>
          <NavLink to="/admin" onClick={closeMenu} className={({ isActive }) => (isActive ? 'active' : '')}>Admin Dashboard</NavLink>
        </nav>
      </div>
    </header>
  );
};

export default Header;
