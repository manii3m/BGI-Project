import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { useNavigate } from 'react-router-dom';

const AdminDashboard = () => {
  const [complaints, setComplaints] = useState([]);
  const [departments, setDepartments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [tab, setTab] = useState('COMPLAINTS'); // 'COMPLAINTS' or 'DEPARTMENTS'
  
  // Complaint State
  const [selectedComplaint, setSelectedComplaint] = useState(null);
  const [remark, setRemark] = useState('');
  const [statusVal, setStatusVal] = useState('');
  const [filter, setFilter] = useState('All');

  // Department State
  const [selectedDept, setSelectedDept] = useState(null);
  
  const navigate = useNavigate();

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    const token = localStorage.getItem('adminToken');
    if (!token) {
      navigate('/login');
      return;
    }
    try {
      const [resComplaints, resDepts] = await Promise.all([
        axios.get('http://localhost:5000/api/complaints/admin/all', { headers: { Authorization: `Bearer ${token}` } }),
        axios.get('http://localhost:5000/api/departments/all')
      ]);
      setComplaints(resComplaints.data.complaints);
      setDepartments(resDepts.data.departments);
    } catch (err) {
      if (err.response?.status === 401) {
         localStorage.removeItem('adminToken');
         navigate('/login');
      }
    } finally {
      setLoading(false);
    }
  };

  const handleUpdateStatus = async (e) => {
    e.preventDefault();
    const token = localStorage.getItem('adminToken');
    try {
      await axios.put(`http://localhost:5000/api/complaints/admin/update/${selectedComplaint.complaintId}`, {
        status: statusVal, remark
      }, {
        headers: { Authorization: `Bearer ${token}` }
      });
      alert('Status Updated');
      setSelectedComplaint(null);
      setRemark('');
      fetchData();
    } catch (err) {
      alert('Error updating status');
    }
  };

  const handleUpdateDept = async (e) => {
    e.preventDefault();
    const token = localStorage.getItem('adminToken');
    try {
      await axios.put(`http://localhost:5000/api/departments/admin/update/${selectedDept._id}`, selectedDept, {
        headers: { Authorization: `Bearer ${token}` }
      });
      alert('Department Updated');
      setSelectedDept(null);
      fetchData();
    } catch (err) {
      alert('Error updating department');
    }
  };

  const logout = () => {
    localStorage.removeItem('adminToken');
    navigate('/login');
  };

  const pendingCount = complaints.filter(c => c.status === 'Pending').length;
  const resolvedCount = complaints.filter(c => c.status === 'Resolved').length;
  const totalCount = complaints.length;

  const filteredComplaints = complaints.filter(c => {
    if (filter === 'All') return true;
    return c.status === filter;
  });

  if (loading) return <div className="container page-wrapper">Loading Dashboard...</div>;

  return (
    <div className="container page-wrapper">
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px', flexWrap: 'wrap', gap: '10px' }}>
        <h2>Admin Dashboard</h2>
        <button className="btn" onClick={logout}>Logout</button>
      </div>

      <div className="dashboard-grid">
        <div className="stat-card">
          <h4>Total Complaints</h4>
          <h3>{totalCount}</h3>
        </div>
        <div className="stat-card">
          <h4>Pending</h4>
          <h3 style={{ color: '#d97706' }}>{pendingCount}</h3>
        </div>
        <div className="stat-card">
          <h4>Resolved</h4>
          <h3 style={{ color: 'var(--success-color)' }}>{resolvedCount}</h3>
        </div>
      </div>

      <div className="tabs">
        <button className={`tab-btn ${tab === 'COMPLAINTS' ? 'active' : ''}`} onClick={() => setTab('COMPLAINTS')}>Manage Complaints</button>
        <button className={`tab-btn ${tab === 'DEPARTMENTS' ? 'active' : ''}`} onClick={() => setTab('DEPARTMENTS')}>Manage Departments</button>
      </div>

      {tab === 'COMPLAINTS' && (
        !selectedComplaint ? (
          <div className="card">
            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '20px', flexWrap: 'wrap', gap: '10px' }}>
              <h3>Recent Complaints</h3>
              <select className="form-control" style={{ width: 'auto', minWidth:'200px' }} value={filter} onChange={e => setFilter(e.target.value)}>
                <option value="All">All Statuses</option>
                <option value="Pending">Pending</option>
                <option value="In Progress">In Progress</option>
                <option value="Resolved">Resolved</option>
              </select>
            </div>

            <div className="table-responsive">
              <table className="admin-table">
                <thead>
                  <tr>
                    <th>ID</th>
                    <th>Name</th>
                    <th>Department</th>
                    <th>Priority</th>
                    <th>Status</th>
                    <th>Action</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredComplaints.length === 0 && (
                    <tr><td colSpan="6" style={{ textAlign: 'center' }}>No complaints found.</td></tr>
                  )}
                  {filteredComplaints.map(c => (
                    <tr key={c._id}>
                      <td>{c.complaintId}</td>
                      <td>{c.name}</td>
                      <td>{c.department}</td>
                      <td><span className={`badge ${c.priority.toLowerCase()}`}>{c.priority}</span></td>
                      <td><span className={`badge ${c.status.toLowerCase().replace(' ', '-')}`}>{c.status}</span></td>
                      <td>
                        <button className="action-btn" onClick={() => {
                          setSelectedComplaint(c);
                          setStatusVal(c.status);
                        }}>View / Action</button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        ) : (
          <div className="card">
            <button className="action-btn" style={{ marginBottom: '20px' }} onClick={() => setSelectedComplaint(null)}>
              ← Back to List
            </button>
            
            <div style={{ display: 'grid', gridTemplateColumns: 'minmax(200px, 2fr) minmax(200px, 1fr)', gap: '30px' }}>
              <div>
                <h3>Complaint Details: {selectedComplaint.complaintId}</h3>
                <p><strong>Name:</strong> {selectedComplaint.name} ({selectedComplaint.phone})</p>
                <p><strong>Location:</strong> {selectedComplaint.location}</p>
                <p><strong>Dept:</strong> {selectedComplaint.department}</p>
                <p><strong>Priority (via AI/User):</strong> <span className={`badge ${selectedComplaint.priority.toLowerCase()}`}>{selectedComplaint.priority}</span></p>
                <p><strong>Description:</strong></p>
                <div style={{ background: '#f5f5f5', padding: '15px', borderRadius: '4px', marginBottom: '20px' }}>
                  {selectedComplaint.description}
                </div>
                {selectedComplaint.attachmentUrl && (
                  <p><strong>Attachment:</strong> <a href={`http://localhost:5000${selectedComplaint.attachmentUrl}`} target="_blank" rel="noreferrer" style={{ color: 'blue', textDecoration: 'underline' }}>View File</a></p>
                )}
              </div>
              
              <div style={{ background: '#f9f9f9', padding: '20px', borderRadius: '8px', border: '1px solid #eee' }}>
                <h4>Update Action</h4>
                <form onSubmit={handleUpdateStatus}>
                  <div className="form-group">
                    <label>Update Status</label>
                    <select className="form-control" value={statusVal} onChange={e => setStatusVal(e.target.value)}>
                      <option value="Pending">Pending</option>
                      <option value="In Progress">In Progress</option>
                      <option value="Resolved">Resolved</option>
                    </select>
                  </div>
                  <div className="form-group">
                    <label>Add Remark</label>
                    <textarea className="form-control" rows="4" value={remark} onChange={e => setRemark(e.target.value)} required placeholder="Provide a note for the user..."></textarea>
                  </div>
                  <button type="submit" className="btn btn-accent" style={{ width: '100%' }}>Save Action</button>
                </form>
              </div>
            </div>
          </div>
        )
      )}

      {tab === 'DEPARTMENTS' && (
         !selectedDept ? (
           <div className="card">
             <h3>Manage Departments Directory</h3>
             <div className="table-responsive">
              <table className="admin-table">
                <thead>
                  <tr>
                    <th>Department</th>
                    <th>Officer</th>
                    <th>Email</th>
                    <th>Action</th>
                  </tr>
                </thead>
                <tbody>
                  {departments.map(d => (
                    <tr key={d._id}>
                      <td><strong>{d.name}</strong></td>
                      <td>{d.headOfficer}</td>
                      <td>{d.contactEmail}</td>
                      <td>
                        <button className="action-btn" onClick={() => setSelectedDept({...d})}>Edit Info</button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
             </div>
           </div>
         ) : (
           <div className="card">
              <button className="action-btn" style={{ marginBottom: '20px' }} onClick={() => setSelectedDept(null)}>
                ← Back to List
              </button>
              
              <h3>Edit {selectedDept.name} Department</h3>
              <form onSubmit={handleUpdateDept} style={{ maxWidth: '600px' }}>
                <div className="form-group">
                  <label>Head Officer Name</label>
                  <input type="text" className="form-control" value={selectedDept.headOfficer} onChange={e => setSelectedDept({...selectedDept, headOfficer: e.target.value})} />
                </div>
                <div className="form-group">
                  <label>Assistant / Clerk</label>
                  <input type="text" className="form-control" value={selectedDept.assistant} onChange={e => setSelectedDept({...selectedDept, assistant: e.target.value})} />
                </div>
                <div className="form-group">
                  <label>Contact Email</label>
                  <input type="email" className="form-control" value={selectedDept.contactEmail} onChange={e => setSelectedDept({...selectedDept, contactEmail: e.target.value})} />
                </div>
                <div className="form-group">
                  <label>Contact Phone</label>
                  <input type="text" className="form-control" value={selectedDept.contactPhone} onChange={e => setSelectedDept({...selectedDept, contactPhone: e.target.value})} />
                </div>
                <button type="submit" className="btn btn-accent">Save Department Changes</button>
              </form>
           </div>
         )
      )}
    </div>
  );
};

export default AdminDashboard;
