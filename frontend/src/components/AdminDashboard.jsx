// import React, { useState, useEffect, useRef } from "react";
// import axios from "axios";
// import {
//   Upload,
//   RefreshCw,
//   Download,
//   Trash2,
//   FileSearch,
//   BookOpen,
//   Search,
//   Filter,
// } from "lucide-react";

// const API_BASE = "http://localhost:8000/api";

// const AdminDashboard = () => {
//   const [documents, setDocuments] = useState([]);
//   const [loading, setLoading] = useState(false);
//   const [uploading, setUploading] = useState(false);
//   const [search, setSearch] = useState("");
//   const [filter, setFilter] = useState("");
//   const fileInputRef = useRef(null);

//   const categories = {
//     finance: { label: "Finance", color: "bg-green-100 text-green-800" },
//     hr: { label: "HR", color: "bg-blue-100 text-blue-800" },
//     contracts: { label: "Contracts", color: "bg-purple-100 text-purple-800" },
//     legal: { label: "Legal", color: "bg-red-100 text-red-800" },
//     technical_reports: { label: "Tech Reports", color: "bg-indigo-100 text-indigo-800" },
//     invoices: { label: "Invoices", color: "bg-orange-100 text-orange-800" },
//     uncategorized: { label: "Uncategorized", color: "bg-gray-100 text-gray-800" },
//   };

//   useEffect(() => {
//     fetchDocuments();
//   }, []);

//   const fetchDocuments = async () => {
//     setLoading(true);
//     try {
//       const res = await axios.get(`${API_BASE}/documents/`, {
//         headers: { Authorization: `Bearer ${localStorage.getItem("token")}` },
//       });
//       setDocuments(res.data);
//     } catch (err) {
//       console.error("Error fetching documents:", err);
//     } finally {
//       setLoading(false);
//     }
//   };

//   const handleFileUpload = async (e) => {
//     const file = e.target.files[0];
//     if (!file) return;
//     const formData = new FormData();
//     formData.append("file", file);
//     formData.append("title", file.name);
//     try {
//       setUploading(true);
//       const res = await axios.post(`${API_BASE}/documents/upload/`, formData, {
//         headers: {
//           "Content-Type": "multipart/form-data",
//           Authorization: `Bearer ${localStorage.getItem("token")}`,
//         },
//       });
//       setDocuments((prev) => [res.data, ...prev]);
//     } catch (err) {
//       console.error("Upload failed:", err);
//     } finally {
//       setUploading(false);
//       if (fileInputRef.current) fileInputRef.current.value = "";
//     }
//   };

//   const handleDelete = async (id) => {
//     if (!window.confirm("Delete this document?")) return;
//     try {
//       await axios.delete(`${API_BASE}/documents/${id}/`, {
//         headers: { Authorization: `Bearer ${localStorage.getItem("token")}` },
//       });
//       setDocuments((prev) => prev.filter((d) => d.id !== id));
//     } catch (err) {
//       console.error("Delete failed:", err);
//     }
//   };

//   const handleReprocess = async (id) => {
//     try {
//       const res = await axios.post(`${API_BASE}/debug/reprocess/${id}/`, null, {
//         headers: { Authorization: `Bearer ${localStorage.getItem("token")}` },
//       });
//       alert(res.data.message || "Reprocessed");
//       fetchDocuments();
//     } catch (err) {
//       console.error("Reprocess failed:", err);
//     }
//   };

//   const handleSummarize = async (doc) => {
//     try {
//       const res = await axios.get(`${API_BASE}/documents/${doc.id}/summarize/`, {
//         headers: { Authorization: `Bearer ${localStorage.getItem("token")}` },
//       });
//       alert(`Summary for "${doc.title}":\n\n${res.data.summary || "No summary available."}`);
//     } catch (err) {
//       console.error("Summarize failed:", err);
//       alert(`Summary for "${doc.title}":\n\nCould not fetch summary.`);
//     }
//   };

//   const handleDownload = (doc) => {
//     if (doc.file) {
//       window.open(`http://localhost:8000${doc.file}`, "_blank");
//     } else {
//       alert("No file available for download.");
//     }
//   };

//   const formatDate = (iso) => (iso ? new Date(iso).toLocaleDateString("en-GB") : "N/A");

//   const filteredDocs = documents.filter((doc) => {
//     const s = search.toLowerCase();
//     return (!filter || doc.category === filter) &&
//            (doc.title.toLowerCase().includes(s) || (doc.summary || "").toLowerCase().includes(s));
//   });

//   return (
//     <div className="p-6 min-h-screen bg-slate-50">
//       <h1 className="text-2xl font-bold mb-4">Admin Dashboard</h1>

//       {/* Upload & Refresh */}
//       <div className="flex gap-4 mb-6">
//         <input
//           ref={fileInputRef}
//           type="file"
//           className="hidden"
//           accept=".pdf,.txt,.doc,.docx"
//           onChange={handleFileUpload}
//         />
//         <button
//           onClick={() => fileInputRef.current.click()}
//           disabled={uploading}
//           className="bg-blue-600 text-white px-4 py-2 rounded flex items-center gap-2"
//         >
//           <Upload className="h-4 w-4" />
//           {uploading ? "Uploading…" : "Upload"}
//         </button>
//         <button
//           onClick={fetchDocuments}
//           disabled={loading}
//           className="bg-gray-600 text-white px-4 py-2 rounded flex items-center gap-2"
//         >
//           <RefreshCw className={`h-4 w-4 ${loading ? "animate-spin" : ""}`} />
//           Refresh
//         </button>
//       </div>

//       {/* Search & Filter */}
//       <div className="flex gap-4 mb-6">
//         <div className="relative">
//           <Search className="absolute left-2 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
//           <input
//             value={search}
//             onChange={(e) => setSearch(e.target.value)}
//             placeholder="Search…"
//             className="pl-8 border rounded px-2 py-1"
//           />
//         </div>
//         <select
//           value={filter}
//           onChange={(e) => setFilter(e.target.value)}
//           className="border rounded px-2 py-1"
//         >
//           <option value="">All Categories</option>
//           {Object.entries(categories).map(([k, v]) => (
//             <option key={k} value={k}>{v.label}</option>
//           ))}
//         </select>
//       </div>

//       {/* Documents Table */}
//       <div className="overflow-x-auto bg-white border rounded-lg">
//         <table className="min-w-full table-auto">
//           <thead className="bg-gray-100">
//             <tr>
//               <th className="p-2 text-left">Title123</th>
//               <th className="p-2 text-left">Category</th>
//               <th className="p-2 text-left">Confidence</th>
//               <th className="p-2 text-left">Date</th>
//               <th className="p-2 text-left">Actions</th>
//             </tr>
//           </thead>
//           <tbody>
//             {loading ? (
//               <tr>
//                 <td colSpan={5} className="p-4 text-center text-gray-500">
//                   Loading documents...
//                 </td>
//               </tr>
//             ) : filteredDocs.length === 0 ? (
//               <tr>
//                 <td colSpan={5} className="p-4 text-center text-gray-500">
//                   No documents found
//                 </td>
//               </tr>
//             ) : (
//               filteredDocs.map((doc) => (
//                 <tr key={doc.id} className="border-t hover:bg-gray-50">
//                   <td className="p-2">{doc.title}</td>
//                   <td className="p-2">
//                     <span className={`px-2 py-1 rounded ${categories[doc.category]?.color}`}>
//                       {categories[doc.category]?.label || doc.category}
//                     </span>
//                   </td>
//                   <td className="p-2">
//                     {doc.confidence_score != null
//                       ? `${(doc.confidence_score * 100).toFixed(1)}%`
//                       : "N/A"}
//                   </td>
//                   <td className="p-2">{formatDate(doc.upload_date)}</td>
//                   <td className="p-2 flex gap-2">
//                     <button
//                       onClick={() => handleDownload(doc)}
//                       title="Download"
//                       className="text-blue-600 hover:text-blue-800"
//                     >
//                       <Download className="h-4 w-4" />
//                     </button>
//                     <button
//                       onClick={() => handleReprocess(doc.id)}
//                       title="Reprocess"
//                       className="text-emerald-600 hover:text-emerald-800"
//                     >
//                       <FileSearch className="h-4 w-4" />
//                     </button>
//                     <button
//                       onClick={() => handleSummarize(doc)}
//                       title="Summarize"
//                       className="text-purple-600 hover:text-purple-800"
//                     >
//                       <BookOpen className="h-4 w-4" />
//                     </button>
//                     <button
//                       onClick={() => handleDelete(doc.id)}
//                       title="Delete"
//                       className="text-red-600 hover:text-red-800"
//                     >
//                       <Trash2 className="h-4 w-4" />
//                     </button>
//                   </td>
//                 </tr>
//               ))
//             )}
//           </tbody>
//         </table>
//       </div>
//     </div>
//   );
// };

// export default AdminDashboard;
import React, { useState, useEffect, useRef } from "react";
import axios from "axios";
import {
  Upload,
  RefreshCw,
  Download,
  Trash2,
  FileSearch,
  BookOpen,
  Search,
  Filter,
  Users, // Add this import for the employee management icon
} from "lucide-react";

const API_BASE = "http://localhost:8000/api";

const AdminDashboard = ({ onNavigate }) => {
  const [documents, setDocuments] = useState([]);
  const [loading, setLoading] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState("");
  const fileInputRef = useRef(null);

  const categories = {
    finance: { label: "Finance", color: "bg-green-100 text-green-800" },
    hr: { label: "HR", color: "bg-blue-100 text-blue-800" },
    contracts: { label: "Contracts", color: "bg-purple-100 text-purple-800" },
    legal: { label: "Legal", color: "bg-red-100 text-red-800" },
    technical_reports: { label: "Tech Reports", color: "bg-indigo-100 text-indigo-800" },
    invoices: { label: "Invoices", color: "bg-orange-100 text-orange-800" },
    uncategorized: { label: "Uncategorized", color: "bg-gray-100 text-gray-800" },
  };

  useEffect(() => {
    fetchDocuments();
  }, []);

  const fetchDocuments = async () => {
    setLoading(true);
    try {
      const res = await axios.get(`${API_BASE}/documents/`, {
        headers: { Authorization: `Bearer ${localStorage.getItem("token")}` },
      });
      setDocuments(res.data);
    } catch (err) {
      console.error("Error fetching documents:", err);
    } finally {
      setLoading(false);
    }
  };

  const handleFileUpload = async (e) => {
    const file = e.target.files[0];
    if (!file) return;
    const formData = new FormData();
    formData.append("file", file);
    formData.append("title", file.name);
    try {
      setUploading(true);
      const res = await axios.post(`${API_BASE}/documents/upload/`, formData, {
        headers: {
          "Content-Type": "multipart/form-data",
          Authorization: `Bearer ${localStorage.getItem("token")}`,
        },
      });
      setDocuments((prev) => [res.data, ...prev]);
    } catch (err) {
      console.error("Upload failed:", err);
    } finally {
      setUploading(false);
      if (fileInputRef.current) fileInputRef.current.value = "";
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm("Delete this document?")) return;
    try {
      await axios.delete(`${API_BASE}/documents/${id}/`, {
        headers: { Authorization: `Bearer ${localStorage.getItem("token")}` },
      });
      setDocuments((prev) => prev.filter((d) => d.id !== id));
    } catch (err) {
      console.error("Delete failed:", err);
    }
  };

  const handleReprocess = async (id) => {
    try {
      const res = await axios.post(`${API_BASE}/debug/reprocess/${id}/`, null, {
        headers: { Authorization: `Bearer ${localStorage.getItem("token")}` },
      });
      alert(res.data.message || "Reprocessed");
      fetchDocuments();
    } catch (err) {
      console.error("Reprocess failed:", err);
    }
  };

  const handleSummarize = async (doc) => {
    try {
      const res = await axios.get(`${API_BASE}/documents/${doc.id}/summarize/`, {
        headers: { Authorization: `Bearer ${localStorage.getItem("token")}` },
      });
      alert(`Summary for "${doc.title}":\n\n${res.data.summary || "No summary available."}`);
    } catch (err) {
      console.error("Summarize failed:", err);
      alert(`Summary for "${doc.title}":\n\nCould not fetch summary.`);
    }
  };

  const handleDownload = (doc) => {
    if (doc.file) {
      window.open(`http://localhost:8000${doc.file}`, "_blank");
    } else {
      alert("No file available for download.");
    }
  };

  const formatDate = (iso) => (iso ? new Date(iso).toLocaleDateString("en-GB") : "N/A");

  const filteredDocs = documents.filter((doc) => {
    const s = search.toLowerCase();
    return (!filter || doc.category === filter) &&
           (doc.title.toLowerCase().includes(s) || (doc.summary || "").toLowerCase().includes(s));
  });

  return (
    <div className="p-6 min-h-screen bg-slate-50">
      {/* Header with Employee Management Button */}
      <div className="flex justify-between items-center mb-6">
        <div>
          <h1 className="text-2xl font-bold mb-2">Admin Dashboard</h1>
          <p className="text-gray-600">Manage documents and system administration</p>
        </div>
        <button
          onClick={() => onNavigate('employees')} // Navigate to employee management
          className="bg-emerald-600 hover:bg-emerald-700 text-white px-4 py-2 rounded-lg flex items-center gap-2 transition-colors"
        >
          <Users className="h-4 w-4" />
          Manage Employees
        </button>
      </div>

      {/* Upload & Refresh */}
      <div className="flex gap-4 mb-6">
        <input
          ref={fileInputRef}
          type="file"
          className="hidden"
          accept=".pdf,.txt,.doc,.docx"
          onChange={handleFileUpload}
        />
        <button
          onClick={() => fileInputRef.current.click()}
          disabled={uploading}
          className="bg-blue-600 hover:bg-blue-700 disabled:bg-blue-400 text-white px-4 py-2 rounded-lg flex items-center gap-2 transition-colors"
        >
          <Upload className="h-4 w-4" />
          {uploading ? "Uploading…" : "Upload"}
        </button>
        <button
          onClick={fetchDocuments}
          disabled={loading}
          className="bg-gray-600 hover:bg-gray-700 disabled:bg-gray-400 text-white px-4 py-2 rounded-lg flex items-center gap-2 transition-colors"
        >
          <RefreshCw className={`h-4 w-4 ${loading ? "animate-spin" : ""}`} />
          Refresh
        </button>
      </div>

      {/* Search & Filter */}
      <div className="flex gap-4 mb-6">
        <div className="relative">
          <Search className="absolute left-2 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search…"
            className="pl-8 border border-gray-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
          />
        </div>
        <select
          value={filter}
          onChange={(e) => setFilter(e.target.value)}
          className="border border-gray-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
        >
          <option value="">All Categories</option>
          {Object.entries(categories).map(([k, v]) => (
            <option key={k} value={k}>{v.label}</option>
          ))}
        </select>
      </div>

      {/* Documents Table */}
      <div className="overflow-x-auto bg-white border border-gray-200 rounded-lg shadow">
        <table className="min-w-full table-auto">
          <thead className="bg-gray-50">
            <tr>
              <th className="p-4 text-left font-medium text-gray-700">Title</th>
              <th className="p-4 text-left font-medium text-gray-700">Category</th>
              <th className="p-4 text-left font-medium text-gray-700">Confidence</th>
              <th className="p-4 text-left font-medium text-gray-700">Date</th>
              <th className="p-4 text-left font-medium text-gray-700">Actions</th>
            </tr>
          </thead>
          <tbody>
            {loading ? (
              <tr>
                <td colSpan={5} className="p-8 text-center text-gray-500">
                  <RefreshCw className="h-5 w-5 animate-spin mx-auto mb-2" />
                  Loading documents...
                </td>
              </tr>
            ) : filteredDocs.length === 0 ? (
              <tr>
                <td colSpan={5} className="p-8 text-center text-gray-500">
                  No documents found
                </td>
              </tr>
            ) : (
              filteredDocs.map((doc) => (
                <tr key={doc.id} className="border-t hover:bg-gray-50 transition-colors">
                  <td className="p-4 font-medium">{doc.title}</td>
                  <td className="p-4">
                    <span className={`px-3 py-1 rounded-full text-sm ${categories[doc.category]?.color || 'bg-gray-100 text-gray-800'}`}>
                      {categories[doc.category]?.label || doc.category}
                    </span>
                  </td>
                  <td className="p-4">
                    {doc.confidence_score != null
                      ? `${(doc.confidence_score * 100).toFixed(1)}%`
                      : "N/A"}
                  </td>
                  <td className="p-4">{formatDate(doc.upload_date)}</td>
                  <td className="p-4">
                    <div className="flex items-center gap-2">
                      <button
                        onClick={() => handleDownload(doc)}
                        title="Download"
                        className="text-blue-600 hover:text-blue-800 p-1 rounded hover:bg-blue-50 transition-colors"
                      >
                        <Download className="h-4 w-4" />
                      </button>
                      <button
                        onClick={() => handleReprocess(doc.id)}
                        title="Reprocess"
                        className="text-emerald-600 hover:text-emerald-800 p-1 rounded hover:bg-emerald-50 transition-colors"
                      >
                        <FileSearch className="h-4 w-4" />
                      </button>
                      <button
                        onClick={() => handleSummarize(doc)}
                        title="Summarize"
                        className="text-purple-600 hover:text-purple-800 p-1 rounded hover:bg-purple-50 transition-colors"
                      >
                        <BookOpen className="h-4 w-4" />
                      </button>
                      <button
                        onClick={() => handleDelete(doc.id)}
                        title="Delete"
                        className="text-red-600 hover:text-red-800 p-1 rounded hover:bg-red-50 transition-colors"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default AdminDashboard;