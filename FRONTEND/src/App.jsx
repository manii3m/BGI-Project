import React from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import Header from './components/Header';
import Chatbot from './components/Chatbot';

import Home from './pages/Home';
import LodgeComplaint from './pages/LodgeComplaint';
import TrackComplaint from './pages/TrackComplaint';
import Login from './pages/Login';
import AdminDashboard from './pages/AdminDashboard';
import DepartmentDetails from './pages/DepartmentDetails';

function App() {
  return (
    <Router>
      <div className="app-container">
        <Header />
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/lodge" element={<LodgeComplaint />} />
          <Route path="/track" element={<TrackComplaint />} />
          <Route path="/login" element={<Login />} />
          <Route path="/admin" element={<AdminDashboard />} />
          <Route path="/department/:id" element={<DepartmentDetails />} />
        </Routes>
        <Chatbot />
      </div>
    </Router>
  );
}

export default App;
