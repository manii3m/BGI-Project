import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { FileText, Search, CheckCircle, Activity, Building } from 'lucide-react';
import axios from 'axios';

const Home = () => {
  const [stats, setStats] = useState({ total: 0, resolved: 0, pending: 0, inProgress: 0 });
  const [departments, setDepartments] = useState([]);
  
  useEffect(() => {
    // Poll stats every 10 seconds natively
    const fetchStats = async () => {
      try {
        const res = await axios.get('http://localhost:5000/api/complaints/public/stats');
        setStats(res.data.stats);
      } catch (err) { console.error('Error fetching live stats'); }
    };
    
    const fetchDepts = async () => {
      try {
        const res = await axios.get('http://localhost:5000/api/departments/all');
        setDepartments(res.data.departments);
      } catch (err) { console.error('Error fetching departments'); }
    };

    fetchStats();
    fetchDepts();
    const interval = setInterval(fetchStats, 10000);
    return () => clearInterval(interval);
  }, []);

  const calculateWidth = (val, max) => max === 0 ? 0 : (val / max) * 100;

  return (
    <div>
      <section className="hero">
        <div className="container">
          <h1>Redress Process Flow</h1>
          <p className="hero-subtitle">Citizen Lodges Complaint — Seamless tracking and fast resolution.</p>
          
          <div className="process-flow">
            <div className="process-step">
              <FileText className="step-icon" />
              <span>1. Complaint Lodge</span>
            </div>
            <div className="arrow">↓</div>
            <div className="process-step">
              <Search className="step-icon" />
              <span>2. Assessment</span>
            </div>
            <div className="arrow">↓</div>
            <div className="process-step">
              <CheckCircle className="step-icon" />
              <span>3. Redressal</span>
            </div>
          </div>
        </div>
      </section>

      {/* LIVE STATS DASHBOARD */}
      <section className="page-wrapper" style={{ backgroundColor: '#fff' }}>
        <div className="container">
          <div style={{ textAlign: 'center', marginBottom: '40px' }}>
            <h2 style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '10px' }}>
              <Activity color="var(--accent-color)" /> Live Status Dashboard
            </h2>
            <p>Real-time analytics of our resolution infrastructure.</p>
          </div>

          <div className="dashboard-grid">
            <div className="stat-card total">
              <h4>Total Complaints</h4>
              <h3>{stats.total}</h3>
            </div>
            <div className="stat-card pending">
              <h4>Pending</h4>
              <h3>{stats.pending}</h3>
              <div className="progress-bar-bg">
                <div className="progress-bar-fill" style={{ background: '#e9c46a', width: `${calculateWidth(stats.pending, stats.total)}%` }}></div>
              </div>
            </div>
            <div className="stat-card progress">
              <h4>In Progress</h4>
              <h3>{stats.inProgress}</h3>
              <div className="progress-bar-bg">
                <div className="progress-bar-fill" style={{ background: '#0077b6', width: `${calculateWidth(stats.inProgress, stats.total)}%` }}></div>
              </div>
            </div>
            <div className="stat-card resolved">
              <h4>Resolved</h4>
              <h3>{stats.resolved}</h3>
              <div className="progress-bar-bg">
                <div className="progress-bar-fill" style={{ background: 'var(--success-color)', width: `${calculateWidth(stats.resolved, stats.total)}%` }}></div>
              </div>
            </div>
          </div>
          
          <div style={{ textAlign: 'center', marginTop: '40px' }}>
            <h2 style={{ fontSize: '2.5rem', marginBottom: '20px' }}>Facing an Issue?</h2>
            <Link to="/lodge" className="btn btn-large btn-accent" style={{ fontSize: '1.3rem', padding: '20px 40px', borderRadius: '50px' }}>
              🚨 Lodge Your Complaint Now
            </Link>
          </div>
        </div>
      </section>

      {/* DEPARTMENT DIRECTORY */}
      <section className="page-wrapper" style={{ backgroundColor: 'var(--bg-color)' }}>
        <div className="container">
          <div style={{ textAlign: 'center', marginBottom: '40px' }}>
            <h2 style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '10px' }}>
              <Building color="var(--primary-color)" /> Department Directory
            </h2>
            <p>View information and contact details for our operating departments.</p>
          </div>

          <div className="dept-grid">
            {departments.map(dept => (
              <div key={dept._id} className="dept-card">
                <h3 style={{ color: 'var(--primary-color)', marginBottom: '5px' }}>{dept.name}</h3>
                <p style={{ color: '#666', fontSize: '0.9rem', marginBottom: '15px' }}>Officer: {dept.headOfficer}</p>
                <Link to={`/department/${dept._id}`} className="btn" style={{ width: '100%', fontSize: '0.9rem' }}>
                  View Details
                </Link>
              </div>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
};

export default Home;
