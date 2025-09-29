import React, { useState, useEffect, useRef } from 'react';
import { Upload, FileText, Filter, Search, RefreshCw, Trash2, Edit, PlusCircle, X, Download, Eye, EyeOff, User as UserIcon, LogOut, FileText as SummaryIcon } from 'lucide-react';
import NavbarComp from './components/Navbar';
import FooterComp from './components/Footer';
import HomePageComp from './components/HomePage';
import Signup from './components/Signup';

// --- API Configuration ---
const API_BASE_URL = 'http://localhost:8000';

const getCsrfToken = () => {
    const csrfCookie = document.cookie.split('; ').find(row => row.startsWith('csrftoken='));
    return csrfCookie ? csrfCookie.split('=')[1] : null;
};

// --- API Functions ---
const api = {
    checkAuth: async () => {
        const res = await fetch(`${API_BASE_URL}/api/auth/check/`, { credentials: 'include' });
        if (!res.ok) throw new Error('Not authenticated');
        return res.json();
    },
    login: async (username, password) => {
        const res = await fetch(`${API_BASE_URL}/api/auth/login/`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json', 'X-CSRFToken': getCsrfToken() },
            body: JSON.stringify({ username, password }),
            credentials: 'include',
        });
        const data = await res.json();
        if (!res.ok) throw new Error(data.non_field_errors?.join(' ') || 'Login failed');
        return data;
    },
    logout: async () => {
        await fetch(`${API_BASE_URL}/api/auth/logout/`, {
            method: 'POST',
            headers: { 'X-CSRFToken': getCsrfToken() },
            credentials: 'include',
        });
    },
    getUsers: async () => {
        const res = await fetch(`${API_BASE_URL}/api/auth/users/`, { credentials: 'include' });
        if (!res.ok) throw new Error('Failed to fetch users');
        return res.json();
    },
    createUser: async (userData) => {
        const res = await fetch(`${API_BASE_URL}/api/auth/users/`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json', 'X-CSRFToken': getCsrfToken() },
            body: JSON.stringify(userData),
            credentials: 'include',
        });
        if (!res.ok) throw new Error('Failed to create user');
        return res.json();
    },
    updateUser: async (userId, userData) => {
        const res = await fetch(`${API_BASE_URL}/api/auth/users/${userId}/`, {
            method: 'PUT',
            headers: { 'Content-Type': 'application/json', 'X-CSRFToken': getCsrfToken() },
            body: JSON.stringify(userData),
            credentials: 'include',
        });
        if (!res.ok) throw new Error('Failed to update user');
        return res.json();
    },
    deleteUser: async (userId) => {
        const res = await fetch(`${API_BASE_URL}/api/auth/users/${userId}/`, {
            method: 'DELETE',
            headers: { 'X-CSRFToken': getCsrfToken() },
            credentials: 'include',
        });
        if (res.status !== 204) throw new Error('Failed to delete user');
    },
    getDocuments: async (params) => {
        const res = await fetch(`${API_BASE_URL}/api/documents/?${params}`, { credentials: 'include' });
        if (!res.ok) throw new Error('Failed to fetch documents');
        return res.json();
    },
    uploadDocument: async (formData) => {
        return fetch(`${API_BASE_URL}/api/documents/upload/`, {
            method: 'POST',
            body: formData,
            credentials: 'include',
            headers: { 'X-CSRFToken': getCsrfToken() }
        });
    },
    deleteDocument: async (docId) => {
        const res = await fetch(`${API_BASE_URL}/api/documents/${docId}/`, {
            method: 'DELETE',
            headers: { 'X-CSRFToken': getCsrfToken() },
            credentials: 'include',
        });
        if (res.status !== 204) throw new Error('Failed to delete document');
    },
    downloadDocument: async (fileUrl) => {
        const res = await fetch(fileUrl, { credentials: 'include' });
        if (!res.ok) throw new Error('Download failed');
        return res.blob();
    },
    updateDocument: async (docId, data) => {
        const res = await fetch(`${API_BASE_URL}/api/documents/${docId}/`, {
            method: 'PATCH',
            headers: { 'Content-Type': 'application/json', 'X-CSRFToken': getCsrfToken() },
            body: JSON.stringify(data),
            credentials: 'include',
        });
        if (!res.ok) throw new Error('Failed to update document visibility');
        return res.json();
    },
    updateProfile: async (formData) => {
        const res = await fetch(`${API_BASE_URL}/api/auth/profile/`, {
            method: 'PATCH',
            body: formData,
            credentials: 'include',
            headers: { 'X-CSRFToken': getCsrfToken() }
        });
        const data = await res.json();
        if (!res.ok) throw new Error(data.detail || 'Failed to update profile');
        return data;
    },
    changePassword: async (passwords) => {
        const res = await fetch(`${API_BASE_URL}/api/auth/profile/change-password/`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json', 'X-CSRFToken': getCsrfToken() },
            body: JSON.stringify(passwords),
            credentials: 'include',
        });
        const data = await res.json();
        if (!res.ok) {
            const errorMsg = Object.values(data).flat().join(' ');
            throw new Error(errorMsg || 'Failed to change password');
        }
        return data;
    }
};

// --- Components ---

const SummaryModal = ({ doc, onClose }) => {
    return (
        <div style={styles.modalOverlay} className="backdrop-blur-sm">
            <div style={styles.modalContent} className="animate-scaleIn">
                <div className="flex justify-between items-center mb-4">
                    <h2 className="text-2xl font-bold">Summary for "{doc.title}"</h2>
                    <button onClick={onClose} className="p-2 rounded hover:bg-gray-100 active:scale-95 transition">
                        <X />
                    </button>
                </div>
                <div style={styles.summaryContent}>
                    {doc.summary ? (
                        <pre style={styles.summaryText}>{doc.summary}</pre>
                    ) : (
                        <p>No summary available for this document.</p>
                    )}
                </div>
                <div className="flex justify-end mt-6">
                    <button type="button" onClick={onClose} style={{...styles.button, width: 'auto'}} className="hover:brightness-95 active:scale-95 transition">Close</button>
                </div>
            </div>
        </div>
    );
};

// Use external Navbar component

const ProfilePage = ({ user, onProfileUpdate }) => {
    const [formData, setFormData] = useState({ first_name: user.first_name, last_name: user.last_name });
    const [avatarFile, setAvatarFile] = useState(null);
    const [avatarPreview, setAvatarPreview] = useState(user.avatar ? `${API_BASE_URL}${user.avatar}` : null);
    const [passwords, setPasswords] = useState({ current_password: '', new_password: '' });
    const [message, setMessage] = useState('');
    const [error, setError] = useState('');
    const avatarInputRef = useRef(null);

    const handleInfoChange = (e) => setFormData({ ...formData, [e.target.name]: e.target.value });
    const handlePasswordChange = (e) => setPasswords({ ...passwords, [e.target.name]: e.target.value });

    const handleAvatarChange = (e) => {
        if (e.target.files[0]) {
            setAvatarFile(e.target.files[0]);
            setAvatarPreview(URL.createObjectURL(e.target.files[0]));
        }
    };

    const handleInfoSubmit = async (e) => {
        e.preventDefault();
        setMessage(''); setError('');
        const data = new FormData();
        data.append('first_name', formData.first_name);
        data.append('last_name', formData.last_name);
        if (avatarFile) {
            data.append('avatar', avatarFile);
        }
        try {
            const updatedUser = await api.updateProfile(data);
            onProfileUpdate(updatedUser);
            setMessage('Profile updated successfully!');
        } catch (err) {
            setError(err.message);
        }
    };

    const handlePasswordSubmit = async (e) => {
        e.preventDefault();
        setMessage(''); setError('');
        try {
            await api.changePassword(passwords);
            setMessage('Password changed successfully!');
            setPasswords({ current_password: '', new_password: '' });
        } catch (err) {
            setError(err.message);
        }
    };

    return (
        <div className="min-h-screen bg-gray-50 p-6">
            <div className="max-w-4xl mx-auto">
                <h1 className="text-3xl font-bold text-gray-900 mb-8">My Profile</h1>
                {message && <div style={styles.successMessage}>{message}</div>}
                {error && <div style={styles.errorMessage}>{error}</div>}
                <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
                    <div className="md:col-span-1">
                        <div className="bg-white p-6 rounded-lg shadow">
                            <h3 className="text-xl font-bold mb-4">Profile Picture</h3>
                            <img 
                                src={avatarPreview || `https://ui-avatars.com/api/?name=${user.first_name}+${user.last_name}&background=0D8ABC&color=fff&size=128`}
                                alt="Avatar Preview"
                                style={styles.profileAvatar}
                            />
                            <input type="file" ref={avatarInputRef} onChange={handleAvatarChange} accept="image/*" className="hidden" />
                            <button onClick={() => avatarInputRef.current.click()} style={{...styles.button, width: '100%', marginTop: '1rem'}}>Change Avatar</button>
                        </div>
                    </div>
                    <div className="md:col-span-2 space-y-8">
                        <div className="bg-white p-6 rounded-lg shadow">
                            <h3 className="text-xl font-bold mb-4">Personal Information</h3>
                            <form onSubmit={handleInfoSubmit}>
                                <div className="grid grid-cols-2 gap-4">
                                    <input name="first_name" value={formData.first_name} onChange={handleInfoChange} placeholder="First Name" style={styles.input} required />
                                    <input name="last_name" value={formData.last_name} onChange={handleInfoChange} placeholder="Last Name" style={styles.input} required />
                                </div>
                                <div className="text-right">
                                    <button type="submit" style={styles.button}>Save Changes</button>
                                </div>
                            </form>
                        </div>
                        <div className="bg-white p-6 rounded-lg shadow">
                            <h3 className="text-xl font-bold mb-4">Change Password</h3>
                            <form onSubmit={handlePasswordSubmit}>
                                <input name="current_password" type="password" value={passwords.current_password} onChange={handlePasswordChange} placeholder="Current Password" style={styles.input} required />
                                <input name="new_password" type="password" value={passwords.new_password} onChange={handlePasswordChange} placeholder="New Password" style={styles.input} required />
                                {user.must_change_password && <p className="text-sm text-yellow-600 mb-4">You are required to change your temporary password.</p>}
                                <div className="text-right">
                                    <button type="submit" style={styles.button}>Update Password</button>
                                </div>
                            </form>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

const Login = ({ onAuthSuccess, onNavigate }) => {
    const [username, setUsername] = useState('');
    const [password, setPassword] = useState('');
    const [error, setError] = useState('');
    const [loading, setLoading] = useState(false);

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError('');
        setLoading(true);
        try {
            const userData = await api.login(username, password);
            onAuthSuccess(userData);
        } catch (err) {
            setError(err.message);
        } finally {
            setLoading(false);
        }
    };
    return (
        <form onSubmit={handleSubmit} style={styles.form}>
            <h2 style={styles.authTitle}>Admin & Employee Login</h2>
            {error && <p style={styles.error}>{error}</p>}
            <input type="text" placeholder="Username (or Email)" value={username} onChange={(e) => setUsername(e.target.value)} required style={styles.input} />
            <input type="password" placeholder="Password" value={password} onChange={(e) => setPassword(e.target.value)} required style={styles.input} />
            <button type="submit" style={styles.button} disabled={loading}>{loading ? 'Logging in...' : 'Login'}</button>
            <div className="text-center mt-3">
                <button type="button" onClick={() => onNavigate('signup')} className="text-sm text-blue-600 hover:underline">Create an account</button>
            </div>
        </form>
    );
};

// Use external HomePage component

const AdminDashboard = () => {
    const [documents, setDocuments] = useState([]);
    const [loading, setLoading] = useState(true);
    const [uploadProgress, setUploadProgress] = useState(false);
    const [filter, setFilter] = useState('');
    const [search, setSearch] = useState('');
    const fileInputRef = useRef(null);
    const [summaryModalOpen, setSummaryModalOpen] = useState(false);
    const [currentDoc, setCurrentDoc] = useState(null);

    const categories = {
        'finance': { label: 'Finance', color: 'bg-green-100 text-green-800' },
        'hr': { label: 'HR', color: 'bg-blue-100 text-blue-800' },
        'contracts': { label: 'Contracts', color: 'bg-purple-100 text-purple-800' },
        'legal': { label: 'Legal', color: 'bg-red-100 text-red-800' },
        'technical_reports': { label: 'Technical Reports', color: 'bg-indigo-100 text-indigo-800' },
        'invoices': { label: 'Invoices', color: 'bg-orange-100 text-orange-800' },
        'uncategorized': { label: 'Uncategorized', color: 'bg-gray-100 text-gray-800' }
    };

    const fetchData = async () => {
        setLoading(true);
        try {
            const params = new URLSearchParams();
            if (filter) params.append('category', filter);
            if (search) params.append('search', search);
            const docData = await api.getDocuments(params);
            setDocuments(Array.isArray(docData) ? docData : (docData.results || []));
        } catch (error) { console.error('Error fetching data:', error); }
        finally { setLoading(false); }
    };

    const handleFileUpload = async (event) => {
        const files = event.target.files;
        if (!files?.length) return;
        setUploadProgress(true);
        const uploadPromises = Array.from(files).map(async (file) => {
            const formData = new FormData();
            formData.append('file', file);
            formData.append('title', file.name);
            try {
                const response = await api.uploadDocument(formData);
                if (!response.ok) { console.error('Upload failed:', await response.text()); }
            } catch (error) { console.error('Error uploading file:', error); }
        });
        await Promise.all(uploadPromises);
        setUploadProgress(false);
        fetchData();
        if (fileInputRef.current) fileInputRef.current.value = '';
    };

    const handleDeleteDocument = async (docId) => {
        if (window.confirm('Are you sure you want to delete this document? This action cannot be undone.')) {
            try {
                await api.deleteDocument(docId);
                fetchData();
            } catch (error) {
                alert('Failed to delete the document.');
            }
        }
    };
    
    const handleDownload = async (fileUrl, fileName) => {
        try {
            const blob = await api.downloadDocument(fileUrl);
            const url = window.URL.createObjectURL(blob);
            const a = document.createElement('a');
            a.style.display = 'none';
            a.href = url;
            a.download = fileName;
            document.body.appendChild(a);
            a.click();
            window.URL.revokeObjectURL(url);
            document.body.removeChild(a);
        } catch (error) {
            console.error('Download error:', error);
            alert('Could not download the file.');
        }
    };

    const handleVisibilityToggle = async (doc) => {
        try {
            await api.updateDocument(doc.id, { is_visible: !doc.is_visible });
            fetchData();
        } catch (error) {
            alert('Failed to update visibility.');
        }
    };

    const handleOpenSummary = (doc) => {
        setCurrentDoc(doc);
        setSummaryModalOpen(true);
    };

    const handleCloseSummary = () => {
        setSummaryModalOpen(false);
        setCurrentDoc(null);
    };

    const formatDate = (d) => new Date(d).toLocaleDateString('en-US', { year: 'numeric', month: 'short', day: 'numeric' });

    useEffect(() => { fetchData(); }, [filter, search]);

    return (
        <div className="min-h-screen bg-gray-50 p-6">
            <div className="max-w-7xl mx-auto">
                <div className="mb-8">
                    <h1 className="text-3xl font-bold text-gray-900 mb-2">Admin Dashboard</h1>
                    <p className="text-gray-600">Upload, manage, and view all company documents.</p>
                </div>
                <div className="bg-white rounded-lg shadow mb-8 p-6">
                    <div className="flex flex-col lg:flex-row gap-4 items-center justify-between">
                        <div className="flex gap-4 items-center">
                            <input type="file" ref={fileInputRef} onChange={handleFileUpload} multiple accept=".pdf,.txt,.docx,.doc" className="hidden" />
                            <button onClick={() => fileInputRef.current?.click()} disabled={uploadProgress} className="flex items-center gap-2 bg-blue-600 hover:bg-blue-700 active:scale-[0.98] text-white px-4 py-2 rounded-lg transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed">
                                <Upload className="h-4 w-4" />{uploadProgress ? 'Uploading...' : 'Upload'}
                            </button>
                            <button onClick={fetchData} disabled={loading} className="flex items-center gap-2 border border-gray-300 hover:bg-gray-50 active:scale-[0.98] px-4 py-2 rounded-lg transition-all duration-200">
                                <RefreshCw className={`h-4 w-4 ${loading ? 'animate-spin' : ''}`} />Refresh
                            </button>
                        </div>
                        <div className="flex gap-4 items-center">
                            <div className="relative">
                                <Search className="h-4 w-4 absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
                                <input type="text" placeholder="Search..." value={search} onChange={(e) => setSearch(e.target.value)} className="pl-10 pr-4 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500/30 focus:border-blue-500 transition" />
                            </div>
                            <div className="relative">
                                <Filter className="h-4 w-4 absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
                                <select value={filter} onChange={(e) => setFilter(e.target.value)} className="pl-10 pr-8 py-2 border rounded-lg appearance-none focus:outline-none focus:ring-2 focus:ring-blue-500/30 focus:border-blue-500 transition">
                                    <option value="">All Categories</option>
                                    {Object.entries(categories).map(([k, c]) => <option key={k} value={k}>{c.label}</option>)}
                                </select>
                            </div>
                        </div>
                    </div>
                </div>
               <div className="bg-white rounded-lg shadow overflow-hidden">
  <div className="overflow-x-auto">
    <table className="min-w-full divide-y divide-gray-200">
      <thead className="bg-gray-50">
        <tr>
          <th className="px-6 py-3 text-left text-sm font-medium text-gray-500">Title</th>
          <th className="px-6 py-3 text-left text-sm font-medium text-gray-500">Category</th>
          <th className="px-6 py-3 text-left text-sm font-medium text-gray-500">Confidence</th> {/* NEW */}
          <th className="px-6 py-3 text-left text-sm font-medium text-gray-500">Date</th>
          <th className="px-6 py-3 text-left text-sm font-medium text-gray-500">Actions</th>
        </tr>
      </thead>
      <tbody className="divide-y divide-gray-200">
        {documents.map((doc) => (
          <tr key={doc.id} className="hover:bg-gray-50 transition-colors">
            <td className="px-6 py-4">{doc.title}</td>
            <td className="px-6 py-4">
              <span className="inline-flex items-center px-2.5 py-1 rounded-full text-xs font-medium bg-gray-100 text-gray-800">
                {doc.category_display}
              </span>
            </td>
            <td className="px-6 py-4">
              {doc.confidence_score ? (doc.confidence_score * 100).toFixed(1) + "%" : "N/A"}
            </td>
            <td className="px-6 py-4">
              {new Date(doc.upload_date).toLocaleDateString()}
            </td>
            <td className="px-6 py-4">
              <div className="flex items-center gap-3">
                <button onClick={() => handleOpenSummary(doc)} title="View Summary" className="inline-flex text-purple-600 hover:text-purple-800 active:scale-95 transition-transform">
                  <SummaryIcon size={18} />
                </button>
                {doc.file && (
                  <button onClick={() => handleDownload(doc.file, doc.title)} title="Download" className="inline-flex text-blue-600 hover:text-blue-800 active:scale-95 transition-transform">
                    <Download size={18} />
                  </button>
                )}
                <button onClick={() => handleVisibilityToggle(doc)} title={doc.is_visible ? "Hide" : "Show"} className="inline-flex text-gray-600 hover:text-gray-800 active:scale-95 transition-transform">
                  {doc.is_visible ? <Eye size={18} /> : <EyeOff size={18} />}
                </button>
                <button onClick={() => handleDeleteDocument(doc.id)} title="Delete" className="inline-flex text-red-600 hover:text-red-800 active:scale-95 transition-transform">
                  <Trash2 size={18} />
                </button>
              </div>
            </td>
          </tr>
        ))}
      </tbody>
    </table>
  </div>
</div>

            </div>
            {summaryModalOpen && <SummaryModal doc={currentDoc} onClose={handleCloseSummary} />}
        </div>
    );
};

const UserDocuments = ({ user }) => {
    const [documents, setDocuments] = useState([]);
    const [loading, setLoading] = useState(true);
    const [search, setSearch] = useState('');
    const [summaryModalOpen, setSummaryModalOpen] = useState(false);
    const [currentDoc, setCurrentDoc] = useState(null);
    const categoryLabel = user?.role ? user.role.replace(/_/g, ' ') : '';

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
    
    const handleDownload = async (fileUrl, fileName) => {
        try {
            const blob = await api.downloadDocument(fileUrl);
            const url = window.URL.createObjectURL(blob);
            const a = document.createElement('a');
            a.style.display = 'none';
            a.href = url;
            a.download = fileName;
            document.body.appendChild(a);
            a.click();
            window.URL.revokeObjectURL(url);
            document.body.removeChild(a);
        } catch (error) {
            console.error('Download error:', error);
            alert('Could not download the file.');
        }
    };

    const handleOpenSummary = (doc) => {
        setCurrentDoc(doc);
        setSummaryModalOpen(true);
    };

    const handleCloseSummary = () => {
        setSummaryModalOpen(false);
        setCurrentDoc(null);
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
                    <button onClick={fetchData} disabled={loading} className="flex items-center gap-2 border border-gray-300 px-4 py-2 rounded-lg">
                        <RefreshCw className={`h-4 w-4 ${loading ? 'animate-spin' : ''}`} />Refresh
                    </button>
                    <div className="relative">
                        <Search className="h-4 w-4 absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
                        <input type="text" placeholder="Search my documents..." value={search} onChange={(e) => setSearch(e.target.value)} className="pl-10 pr-4 py-2 border rounded-lg" />
                    </div>
                </div>
                <div className="bg-white rounded-lg shadow overflow-hidden"><div className="overflow-x-auto"><table className="min-w-full divide-y divide-gray-200"><thead className="bg-gray-50"><tr><th className="th">Title</th><th className="th">Date</th><th className="th">Size (MB)</th><th className="th">Actions</th></tr></thead><tbody className="bg-white divide-y divide-gray-200">{loading ? <tr><td colSpan="4" className="td text-center py-12"><RefreshCw className="h-6 w-6 animate-spin" /></td></tr> : !documents.length ? <tr><td colSpan="4" className="td text-center py-12"><FileText className="h-12 w-12 mx-auto mb-4" />No documents found for your role.</td></tr> : documents.map((doc) => <tr key={doc.id} className="hover:bg-gray-50"><td className="td font-medium">{doc.title}</td><td className="td">{formatDate(doc.upload_date)}</td><td className="td">{doc.file_size_mb}</td><td className="td space-x-4"><button onClick={() => handleOpenSummary(doc)} className="inline-flex text-purple-600 hover:text-purple-800" title="View Summary"><SummaryIcon size={18} /></button><button onClick={() => handleDownload(doc.file, doc.title)} className="inline-flex text-blue-600 hover:text-blue-800" title="Download"><Download size={18} /></button></td></tr>)}</tbody></table></div></div>
            </div>
            {summaryModalOpen && <SummaryModal doc={currentDoc} onClose={handleCloseSummary} />}
        </div>
    );
};


const EmployeeManagement = () => {
    const [users, setUsers] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [currentUser, setCurrentUser] = useState(null);

    const ROLES = ['finance', 'hr', 'contracts', 'legal', 'technical_reports', 'invoices'];

    const fetchUsers = async () => {
        try {
            setLoading(true);
            const data = await api.getUsers();
            setUsers(data);
        } catch (err) {
            setError('Failed to fetch users.');
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchUsers();
    }, []);

    const handleOpenModal = (user = null) => {
        setCurrentUser(user);
        setIsModalOpen(true);
    };

    const handleCloseModal = () => {
        setIsModalOpen(false);
        setCurrentUser(null);
    };

    const handleDelete = async (userId) => {
        if (window.confirm('Are you sure you want to delete this user?')) {
            try {
                await api.deleteUser(userId);
                fetchUsers();
            } catch (err) {
                alert('Failed to delete user.');
            }
        }
    };

    const handleSave = async (userData) => {
        try {
            if (currentUser) {
                await api.updateUser(currentUser.id, userData);
            } else {
                await api.createUser(userData);
            }
            fetchUsers();
            handleCloseModal();
        } catch (err) {
            alert(err.message);
        }
    };

    return (
        <div className="min-h-screen bg-gray-50 p-6">
            <div className="max-w-7xl mx-auto">
                <div className="flex justify-between items-center mb-8">
                    <div>
                        <h1 className="text-3xl font-bold text-gray-900">Employee Management</h1>
                        <p className="text-gray-600">Create, update, and manage employee accounts and roles.</p>
                    </div>
                    <button onClick={() => handleOpenModal()} className="flex items-center gap-2 bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg">
                        <PlusCircle className="h-5 w-5" /> Add Employee
                    </button>
                </div>
                {error && <p className="text-red-500 text-center mb-4">{error}</p>}
                <div className="bg-white rounded-lg shadow overflow-hidden">
                    <table className="min-w-full divide-y divide-gray-200">
                        <thead className="bg-gray-50">
                            <tr>
                                <th className="th">Name</th>
                                <th className="th">Email / Username</th>
                                <th className="th">Role</th>
                                <th className="th">Actions</th>
                            </tr>
                        </thead>
                        <tbody className="bg-white divide-y divide-gray-200">
                            {loading ? (
                                <tr><td colSpan="4" className="td text-center">Loading...</td></tr>
                            ) : (
                                users.map(user => (
                                    <tr key={user.id}>
                                        <td className="td">{user.first_name} {user.last_name}</td>
                                        <td className="td">{user.email}</td>
                                        <td className="td"><span className="badge bg-gray-100 uppercase">{user.role.replace('_', ' ')}</span></td>
                                        <td className="td space-x-2">
                                            <button onClick={() => handleOpenModal(user)} className="text-blue-600 hover:text-blue-800"><Edit size={18} /></button>
                                            <button onClick={() => handleDelete(user.id)} className="text-red-600 hover:text-red-800"><Trash2 size={18} /></button>
                                        </td>
                                    </tr>
                                ))
                            )}
                        </tbody>
                    </table>
                </div>
            </div>
            {isModalOpen && <UserModal user={currentUser} onClose={handleCloseModal} onSave={handleSave} roles={ROLES} />}
        </div>
    );
};

const UserModal = ({ user, onClose, onSave, roles }) => {
    const [formData, setFormData] = useState({
        first_name: user?.first_name || '',
        last_name: user?.last_name || '',
        email: user?.email || '',
        role: user?.role || roles[0],
    });

    const handleChange = (e) => {
        setFormData({ ...formData, [e.target.name]: e.target.value });
    };

    const handleSubmit = (e) => {
        e.preventDefault();
        onSave(formData);
    };

    return (
        <div style={styles.modalOverlay}>
            <div style={styles.modalContent}>
                <div className="flex justify-between items-center mb-4">
                    <h2 className="text-2xl font-bold">{user ? 'Edit Employee' : 'Add New Employee'}</h2>
                    <button onClick={onClose}><X /></button>
                </div>
                <form onSubmit={handleSubmit}>
                    <div className="grid grid-cols-2 gap-4 mb-4">
                        <input name="first_name" value={formData.first_name} onChange={handleChange} placeholder="First Name" style={styles.input} required />
                        <input name="last_name" value={formData.last_name} onChange={handleChange} placeholder="Last Name" style={styles.input} required />
                    </div>
                    <input name="email" type="email" value={formData.email} onChange={handleChange} placeholder="Email Address" style={styles.input} required disabled={!!user} />
                    <select name="role" value={formData.role} onChange={handleChange} style={styles.input} required>
                        {roles.map(r => <option key={r} value={r}>{r.replace(/_/g, ' ').toUpperCase()}</option>)}
                    </select>
                    <p className="text-sm text-gray-500 mt-2">
                        {user ? 'The user role will be updated.' : 'A temporary password will be sent to the user\'s email.'}
                    </p>
                    <div className="flex justify-end gap-4 mt-6">
                        <button type="button" onClick={onClose} style={{...styles.button, backgroundColor: '#6c757d'}}>Cancel</button>
                        <button type="submit" style={styles.button}>{user ? 'Save Changes' : 'Create User'}</button>
                    </div>
                </form>
            </div>
        </div>
    );
};

// Use external Footer component

// --- Main App Component ---
function App() {
    const [user, setUser] = useState(null);
    const [loading, setLoading] = useState(true);
    const [currentView, setCurrentView] = useState('documents');

    useEffect(() => {
        const script = document.createElement('script');
        script.src = 'https://cdn.tailwindcss.com';
        document.head.appendChild(script);
        const styleSheet = document.createElement("style");
        styleSheet.innerText = `
            .th { padding: 12px 24px; text-align: left; font-size: 12px; font-weight: 500; color: #555; text-transform: uppercase; letter-spacing: 0.05em; }
            .td { padding: 16px 24px; white-space: nowrap; font-size: 14px; color: #333; }
            .badge { display: inline-flex; padding: 4px 10px; font-size: 12px; font-weight: 600; border-radius: 9999px; }
        `;
        document.head.appendChild(styleSheet);

        const initAuth = async () => {
            try {
                const userData = await api.checkAuth();
                setUser(userData);
                setCurrentView('documents');
            } catch (error) {
                setCurrentView('login');
            } finally {
                setLoading(false);
            }
        };
        initAuth();
    }, []);

    const handleAuthSuccess = (userData) => { 
        setUser(userData); 
        if (userData.must_change_password) {
            setCurrentView('profile');
        } else {
            setCurrentView('documents');
        }
    };
    const handleLogout = () => { setUser(null); setCurrentView('login'); };
    const handleNavigation = (view) => setCurrentView(view);
    const handleProfileUpdate = (updatedUser) => setUser(updatedUser);

    if (loading) {
        return <div style={styles.loadingContainer}><h2>Loading...</h2></div>;
    }

  const renderView = () => {
    if (!user) {
      return (
        <div style={styles.authContainer}>
          <div style={styles.authCard}>
            {currentView === 'signup' ? (
              <Signup onAuthSuccess={handleAuthSuccess} />
            ) : (
              <Login onAuthSuccess={handleAuthSuccess} onNavigate={handleNavigation} />
            )}
          </div>
        </div>
      );
    }
        switch (currentView) {
            // case 'documents':
            //     return user.is_staff ? <AdminDashboard /> : <UserDocuments user={user} />;
            case 'documents':
    return user.is_staff ? <AdminDashboard onNavigate={handleNavigation} /> : <UserDocuments user={user} />;
            case 'employees':
                return user.is_staff ? <EmployeeManagement /> : <HomePage user={user} />;
            case 'profile':
                return <ProfilePage user={user} onProfileUpdate={handleProfileUpdate} />;
            case 'signup':
                return <Signup onAuthSuccess={handleAuthSuccess} />;
            default:
                return <HomePageComp user={user} />;
        }
    };

    return (
        <div style={styles.app}>
            <NavbarComp user={user} onLogout={handleLogout} onNavigate={handleNavigation} />
            <main style={styles.main}>{renderView()}</main>
            <FooterComp />
        </div>
    );
}

// --- Styles ---
const styles = {
  app: { display: 'flex', flexDirection: 'column', minHeight: '100vh', backgroundColor: '#f5f5f5' },
  main: { flex: 1 },
  loadingContainer: { display: 'flex', justifyContent: 'center', alignItems: 'center', minHeight: '100vh' },
  authContainer: { display: 'flex', justifyContent: 'center', alignItems: 'center', minHeight: 'calc(100vh - 120px)', padding: '20px' },
  authCard: { background: 'white', borderRadius: '16px', width: '100%', maxWidth: '400px', boxShadow: '0 10px 25px rgba(0,0,0,0.1)', overflow: 'hidden' },
  form: { padding: '25px' },
  authTitle: { textAlign: 'center', marginBottom: '20px', color: '#333', fontSize: '24px', fontWeight: '600' },
  input: { width: '100%', padding: '12px', boxSizing: 'border-box', marginBottom: '15px', border: '1px solid #ccc', borderRadius: '4px', fontSize: '16px' },
  button: { width: '100%', padding: '12px', backgroundColor: '#007bff', color: 'white', border: 'none', borderRadius: '4px', cursor: 'pointer', fontSize: '16px', fontWeight: 'bold' },
  error: { color: 'red', textAlign: 'center', marginBottom: '10px' },
  footer: { backgroundColor: '#fff', borderTop: '1px solid #e0e0e0', textAlign: 'center', padding: '20px', color: '#666' },
  navbar: { backgroundColor: '#fff', borderBottom: '1px solid #e0e-e0', padding: '0 20px', position: 'sticky', top: 0, zIndex: 10 },
  navContainer: { display: 'flex', justifyContent: 'space-between', alignItems: 'center', maxWidth: '1200px', margin: '0 auto', height: '60px' },
  brand: { margin: 0, cursor: 'pointer', fontWeight: 600, fontSize: '20px' },
  nav: { display: 'flex', alignItems: 'center', gap: '15px' },
  navButton: { background: 'none', border: 'none', color: '#333', cursor: 'pointer', fontSize: '16px', padding: '8px 12px', borderRadius: '4px' },
  userGreeting: { color: '#666', fontSize: '14px' },
  loginButton: { backgroundColor: '#007bff', color: 'white', border: 'none', padding: '8px 16px', borderRadius: '4px', cursor: 'pointer', fontSize: '14px' },
  logoutButton: { backgroundColor: '#dc3545', color: 'white', border: 'none', padding: '8px 16px', borderRadius: '4px', cursor: 'pointer', fontSize: '14px' },
  pageContainer: { display: 'flex', flexDirection: 'column', justifyContent: 'center', alignItems: 'center', minHeight: 'calc(100vh - 140px)', padding: '40px 20px' },
  title: { fontSize: '32px', color: '#333', marginBottom: '20px', textAlign: 'center' },
  subtitle: { fontSize: '18px', color: '#666', marginBottom: '30px', textAlign: 'center' },
  modalOverlay: { position: 'fixed', top: 0, left: 0, right: 0, bottom: 0, backgroundColor: 'rgba(0,0,0,0.5)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 1000 },
  modalContent: { background: 'white', padding: '2rem', borderRadius: '8px', width: '100%', maxWidth: '500px', boxShadow: '0 10px 25px rgba(0,0,0,0.1)' },
  avatarButton: { background: 'none', border: 'none', cursor: 'pointer', padding: '0', borderRadius: '50%' },
  avatar: { width: '40px', height: '40px', borderRadius: '50%', objectFit: 'cover' },
  dropdownMenu: { position: 'absolute', right: 0, top: '50px', background: 'white', borderRadius: '8px', boxShadow: '0 4px 12px rgba(0,0,0,0.1)', zIndex: 100, width: '200px', border: '1px solid #eee' },
  dropdownHeader: { padding: '12px', borderBottom: '1px solid #eee' },
  dropdownItem: { display: 'flex', alignItems: 'center', gap: '10px', width: '100%', padding: '12px', border: 'none', background: 'none', textAlign: 'left', cursor: 'pointer' },
  profileAvatar: { width: '128px', height: '128px', borderRadius: '50%', objectFit: 'cover', margin: '0 auto' },
  successMessage: { padding: '1rem', backgroundColor: '#d4edda', color: '#155724', border: '1px solid #c3e6cb', borderRadius: '8px', marginBottom: '1rem' },
  errorMessage: { padding: '1rem', backgroundColor: '#f8d7da', color: '#721c24', border: '1px solid #f5c6cb', borderRadius: '8px', marginBottom: '1rem' },
  summaryContent: { maxHeight: '60vh', overflowY: 'auto', backgroundColor: '#f8f9fa', padding: '1rem', borderRadius: '8px', border: '1px solid #dee2e6' },
  summaryText: { whiteSpace: 'pre-wrap', fontFamily: 'monospace', fontSize: '14px', lineHeight: '1.6' }
};

// Tailwind keyframes via utility classes injection
if (typeof document !== 'undefined') {
  const style = document.createElement('style');
  style.innerHTML = `
    @keyframes fadeIn { from { opacity: 0 } to { opacity: 1 } }
    @keyframes scaleIn { from { opacity: 0; transform: scale(0.98) } to { opacity: 1; transform: scale(1) } }
    .animate-fadeIn { animation: fadeIn .18s ease-out both }
    .animate-scaleIn { animation: scaleIn .2s ease-out both }
  `;
  document.head.appendChild(style);
}

export default App;