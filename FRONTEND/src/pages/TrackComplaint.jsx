import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { useLocation } from 'react-router-dom';
import { Search } from 'lucide-react';

const TrackComplaint = () => {
  const locationState = useLocation().state;
  const [complaintId, setComplaintId] = useState(locationState?.complaintId || '');
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (locationState?.complaintId) {
      handleSearch(locationState.complaintId);
    }
    // eslint-disable-next-line
  }, [locationState]);

  const handleSearch = async (queryId) => {
    const idToSearch = queryId || complaintId;
    if (!idToSearch) return;
    
    setLoading(true);
    setError('');
    setResult(null);

    try {
      const res = await axios.get(`http://localhost:5000/api/complaints/track/${idToSearch}`);
      setResult(res.data.complaint);
    } catch (err) {
      setError('Complaint ID not found or server error.');
    } finally {
      setLoading(false);
    }
  };

  const statusClass = (status) => status.toLowerCase().replace(' ', '-');

  return (
    <div className="page-wrapper container">
      <div className="card" style={{ maxWidth: '600px', margin: '0 auto 40px' }}>
        <h2>Track Your Complaint</h2>
        <p style={{ color: '#666', marginBottom: '15px' }}>Enter your Complaint ID to view the current status and timeline updates.</p>
        
        <div style={{ display: 'flex', gap: '10px' }}>
          <input 
            type="text" 
            className="form-control" 
            placeholder="e.g. BGI-A1B2C3D4" 
            value={complaintId}
            onChange={(e) => setComplaintId(e.target.value)}
          />
          <button className="btn btn-accent" style={{ display: 'flex', alignItems: 'center', gap: '5px' }} onClick={() => handleSearch()} disabled={loading}>
            <Search size={18} /> Search
          </button>
        </div>
        {error && <div style={{ color: 'red', marginTop: '10px' }}>{error}</div>}
      </div>

      {result && (
        <div className="card" style={{ maxWidth: '800px', margin: '0 auto' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px', paddingBottom: '10px', borderBottom: '1px solid #eee' }}>
            <h3 style={{ margin: 0 }}>ID: {result.complaintId}</h3>
            <span className={`badge ${statusClass(result.status)}`} style={{ fontSize: '1rem', padding: '5px 15px' }}>
              {result.status}
            </span>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '20px', marginBottom: '30px' }}>
            <div>
              <strong>Department:</strong> {result.department}
            </div>
            <div>
              <strong>Priority:</strong> <span className={`badge ${statusClass(result.priority)}`}>{result.priority}</span>
            </div>
            <div>
              <strong>Applicant Name:</strong> {result.name}
            </div>
            <div>
              <strong>Date Lodged:</strong> {new Date(result.createdAt).toLocaleDateString()}
            </div>
          </div>

          <div style={{ marginBottom: '30px' }}>
            <strong>Description:</strong>
            <p style={{ marginTop: '5px', background: '#f9f9f9', padding: '15px', borderRadius: '4px' }}>
              {result.description}
            </p>
          </div>

          <h4>Timeline Updates</h4>
          <div style={{ marginLeft: '10px', borderLeft: '2px solid var(--primary-color)', paddingLeft: '20px' }}>
            {result.timeline.map((tp, idx) => (
              <div key={idx} style={{ position: 'relative', marginBottom: '20px' }}>
                <div style={{
                  position: 'absolute',
                  left: '-27px',
                  top: '0',
                  width: '12px',
                  height: '12px',
                  borderRadius: '50%',
                  background: 'var(--primary-color)'
                }}></div>
                <div style={{ fontWeight: '500', color: 'var(--primary-color)' }}>
                  {new Date(tp.updatedAt).toLocaleString()} - Status: {tp.status}
                </div>
                {tp.remark && <div style={{ color: '#555', marginTop: '5px' }}>Remark: {tp.remark}</div>}
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};

export default TrackComplaint;
