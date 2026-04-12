import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { useLocation, useNavigate } from 'react-router-dom';

const LodgeComplaint = () => {
  const locationState = useLocation().state;
  const navigate = useNavigate();
  
  const [formData, setFormData] = useState({
    name: '',
    phone: '',
    email: '',
    location: '',
    department: 'Police',
    description: '',
    priority: 'Medium'
  });
  const [file, setFile] = useState(null);
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState('');
  const [error, setError] = useState('');

  useEffect(() => {
    if (locationState?.prefill) {
       setFormData(prev => ({ ...prev, ...locationState.prefill }));
    }
  }, [locationState]);

  const handleChange = (e) => {
    setFormData({...formData, [e.target.name]: e.target.value});
  };

  const handleAutoDetectLocation = () => {
    if ("geolocation" in navigator) {
      navigator.geolocation.getCurrentPosition(
        (position) => {
          setFormData({...formData, location: `Lat: ${position.coords.latitude.toFixed(4)}, Lng: ${position.coords.longitude.toFixed(4)}`});
        },
        (error) => alert("Could not fetch location automatically.")
      );
    } else {
      alert("Geolocation is not supported by your browser.");
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    
    const tokenParams = new FormData();
    Object.keys(formData).forEach(key => tokenParams.append(key, formData[key]));
    if (file) {
      tokenParams.append('attachment', file);
    }

    try {
      const res = await axios.post('http://localhost:5000/api/complaints/create', tokenParams, {
        headers: { 'Content-Type': 'multipart/form-data' }
      });
      setSuccess(`Complaint Registered! Your Complaint ID is: ${res.data.complaintId}`);
      window.scrollTo(0, 0);
    } catch (err) {
      setError('An error occurred while submitting. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  if (success) {
    return (
      <div className="page-wrapper container">
        <div className="card" style={{ textAlign: 'center', maxWidth: '600px', margin: '0 auto' }}>
          <h2 style={{ color: 'var(--success-color)' }}>Success!</h2>
          <p style={{ fontSize: '1.2rem', marginBottom: '20px' }}>{success}</p>
          <button className="btn" onClick={() => navigate('/track', { state: { complaintId: success.split(': ')[1] } })}>
            Track Status Now
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="page-wrapper container">
      <div className="card" style={{ maxWidth: '800px', margin: '0 auto' }}>
        <h2>Lodge a Grievance</h2>
        <p style={{ marginBottom: '20px', color: '#666' }}>Please fill out the form below carefully.</p>
        
        {error && <div style={{ color: 'red', marginBottom: '15px' }}>{error}</div>}

        <form onSubmit={handleSubmit}>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '20px' }}>
            <div className="form-group">
              <label>Name</label>
              <input type="text" className="form-control" name="name" required value={formData.name} onChange={handleChange} />
            </div>
            <div className="form-group">
              <label>Phone Number</label>
              <input type="tel" className="form-control" name="phone" required value={formData.phone} onChange={handleChange} />
            </div>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '20px' }}>
            <div className="form-group">
              <label>Email (Optional)</label>
              <input type="email" className="form-control" name="email" value={formData.email} onChange={handleChange} />
            </div>
            <div className="form-group">
              <label style={{ display: 'flex', justifyContent: 'space-between' }}>
                Location 
                <span style={{ fontSize: '0.8rem', color: 'var(--primary-color)', cursor: 'pointer', textDecoration: 'underline' }} onClick={handleAutoDetectLocation}>
                  Auto-detect
                </span>
              </label>
              <input type="text" className="form-control" name="location" required value={formData.location} onChange={handleChange} />
            </div>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '20px' }}>
            <div className="form-group">
              <label>Department</label>
              <select className="form-control" name="department" value={formData.department} onChange={handleChange}>
                <option value="Police">Police</option>
                <option value="Municipality">Municipality</option>
                <option value="Electricity">Electricity</option>
                <option value="Water">Water Board</option>
                <option value="Other">Other</option>
              </select>
            </div>
            <div className="form-group">
              <label>Priority</label>
              <select className="form-control" name="priority" value={formData.priority} onChange={handleChange}>
                <option value="Low">Low</option>
                <option value="Medium">Medium</option>
                <option value="High">High</option>
              </select>
            </div>
          </div>

          <div className="form-group">
            <label>Complaint Description</label>
            <textarea className="form-control" name="description" rows="5" required value={formData.description} onChange={handleChange}></textarea>
          </div>

          <div className="form-group">
            <label>Upload Media (Image/Video) - Optional</label>
            <input type="file" className="form-control" onChange={(e) => setFile(e.target.files[0])} accept="image/*,video/*" />
          </div>

          <button type="submit" className="btn btn-large" style={{ width: '100%' }} disabled={loading}>
            {loading ? 'Submitting...' : 'Submit Grievance'}
          </button>
        </form>
      </div>
    </div>
  );
};

export default LodgeComplaint;
