import React, { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import axios from 'axios';

const DepartmentDetails = () => {
  const { id } = useParams();
  const [department, setDepartment] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchDept = async () => {
      try {
        const res = await axios.get('http://localhost:5000/api/departments/all');
        const dept = res.data.departments.find(d => d._id === id);
        setDepartment(dept);
      } catch (err) { }
      setLoading(false);
    };
    fetchDept();
  }, [id]);

  if (loading) return <div className="page-wrapper container">Loading...</div>;
  if (!department) return <div className="page-wrapper container">Department Not Found</div>;

  return (
    <div className="page-wrapper container" style={{ display: 'flex', justifyContent: 'center' }}>
      <div className="card" style={{ width: '100%', maxWidth: '600px' }}>
        <Link to="/" style={{ color: 'var(--primary-color)',textDecoration: 'underline', marginBottom: '20px', display: 'inline-block' }}>← Back Home</Link>
        
        <h2 style={{ fontSize: '2.2rem', borderBottom: '2px solid #eee', paddingBottom: '10px' }}>
          {department.name} Department
        </h2>
        
        <div style={{ marginTop: '20px', display: 'flex', flexDirection: 'column', gap: '15px' }}>
          <div style={{ padding: '15px', background: '#f9f9f9', borderRadius: '8px' }}>
            <strong>Head Officer:</strong> <span style={{ fontSize: '1.1rem' }}>{department.headOfficer}</span>
          </div>
          <div style={{ padding: '15px', background: '#f9f9f9', borderRadius: '8px' }}>
            <strong>Assistant / Clerk:</strong> <span style={{ fontSize: '1.1rem' }}>{department.assistant}</span>
          </div>
          <div style={{ padding: '15px', background: '#eef6fc', borderRadius: '8px', borderLeft: '4px solid var(--primary-color)' }}>
            <h4 style={{ margin: '0 0 10px 0' }}>Contact Information</h4>
            <p><strong>Email:</strong> {department.contactEmail}</p>
            <p><strong>Phone:</strong> {department.contactPhone}</p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default DepartmentDetails;
