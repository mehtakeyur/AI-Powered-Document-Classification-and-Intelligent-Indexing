// src/components/UserDocuments.jsx

import React, { useState, useEffect } from 'react';
import { FileText, RefreshCw, Search } from 'lucide-react';
import { api } from '../api';

const UserDocuments = ({ user }) => {
  const [documents, setDocuments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');

  const categoryLabel = user.role.replace('_', ' ');

  const fetchData = async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams();
      if (search) params.append('search', search);
      const docData = await api.getDocuments(params);
      setDocuments(Array.isArray(docData) ? docData : (docData.results || []));
    } catch (error) { console.error('Error fetching documents:', error); }
    finally { setLoading(false); }
  };
  
  const formatDate = (d) => new Date(d).toLocaleDateString('en-US', { year: 'numeric', month: 'short', day: 'numeric' });

  useEffect(() => { fetchData(); }, [search]);

  return (
    <div className="min-h-screen bg-gray-50 p-6">
      <div className="max-w-7xl mx-auto">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900 mb-2">My Documents</h1>
          <p className="text-gray-600">Showing documents in the <span className="font-semibold capitalize">{categoryLabel}</span> category.</p>
        </div>
        <div className="bg-white rounded-lg shadow mb-8 p-6 flex justify-between items-center">
            <button onClick={fetchData} disabled={loading} className="... refresh button styles ...">
                <RefreshCw className={`h-4 w-4 ${loading ? 'animate-spin' : ''}`} />Refresh
            </button>
            <div className="relative"><Search className="..." /><input type="text" placeholder="Search my documents..." value={search} onChange={(e) => setSearch(e.target.value)} className="..." /></div>
        </div>
        <div className="bg-white rounded-lg shadow overflow-hidden">
            {/* ... Table to display documents (similar to AdminDashboard but without category column) ... */}
        </div>
      </div>
    </div>
  );
};

export default UserDocuments;