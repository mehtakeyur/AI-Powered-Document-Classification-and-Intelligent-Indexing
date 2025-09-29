import React, { useState, useEffect, useRef } from "react";
import {
  FileText,
  Search,
  RefreshCw,
  Download,
  Trash2,
  Plus,
  BookOpen,
  Filter,
  FileSearch,
} from "lucide-react";
import axios from "axios";

const API_BASE_URL = "http://localhost:8000/api";

const categoriesMap = {
  finance: "Finance",
  hr: "HR",
  contracts: "Contracts",
  technical_reports: "Technical Reports",
  invoices: "Invoices",
  legal: "Legal",
  uncategorized: "Uncategorized",
};

const getConfidenceColor = (conf) => {
  if (conf >= 0.8) return "bg-emerald-50 text-emerald-700 border border-emerald-200";
  if (conf >= 0.6) return "bg-amber-50 text-amber-700 border border-amber-200";
  return "bg-red-50 text-red-700 border border-red-200";
};

const formatDate = (dateStr) =>
  dateStr ? new Date(dateStr).toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" }) : "N/A";

const DocumentDashboard = () => {
  const [documents, setDocuments] = useState([]);
  const [loading, setLoading] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState("");
  const fileInputRef = useRef(null);

  // Fetch documents from backend
  const fetchDocuments = async () => {
    setLoading(true);
    try {
      const token = localStorage.getItem("token");
      const params = {};
      if (filter) params.category = filter;
      if (search) params.search = search;

      const res = await axios.get(`${API_BASE_URL}/documents/`, {
        params,
        headers: { Authorization: `Bearer ${token}` },
      });
      setDocuments(res.data);
    } catch (err) {
      console.error("Error fetching documents:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDocuments();
  }, [filter, search]);

  // Upload files
  const handleFileUpload = async (e) => {
    const files = e.target.files;
    if (!files || files.length === 0) return;

    setUploading(true);
    const token = localStorage.getItem("token");

    for (const file of files) {
      const formData = new FormData();
      formData.append("file", file);
      formData.append("title", file.name);

      try {
        const res = await axios.post(`${API_BASE_URL}/documents/upload/`, formData, {
          headers: {
            "Content-Type": "multipart/form-data",
            Authorization: `Bearer ${token}`,
          },
        });
        setDocuments((prev) => [res.data, ...prev]);
      } catch (err) {
        console.error("Upload failed:", err);
      }
    }

    setUploading(false);
    if (fileInputRef.current) fileInputRef.current.value = "";
  };

  // Document actions
  const handleSummarize = async (doc) => {
    const token = localStorage.getItem("token");
    try {
      const res = await axios.get(`${API_BASE_URL}/documents/${doc.id}/summarize/`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      alert(`Summary of "${doc.title}":\n\n${res.data.summary}`);
    } catch {
      alert(`Summary of "${doc.title}":\n\nNo summary available.`);
    }
  };

  const handleReprocess = async (doc) => {
    const token = localStorage.getItem("token");
    try {
      const res = await axios.post(`${API_BASE_URL}/debug/reprocess/${doc.id}/`, null, {
        headers: { Authorization: `Bearer ${token}` },
      });
      alert(res.data.message || "Document reprocessed.");
      fetchDocuments();
    } catch (err) {
      console.error("Reprocess failed:", err);
      alert("Failed to reprocess document.");
    }
  };

  const handleDownload = (doc) => {
    if (doc.file) window.open(`${API_BASE_URL}${doc.file}`, "_blank");
    else alert("No file available to download.");
  };

  const handleDelete = async (doc) => {
    if (!window.confirm(`Delete "${doc.title}"?`)) return;
    const token = localStorage.getItem("token");
    try {
      await axios.delete(`${API_BASE_URL}/documents/${doc.id}/`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      setDocuments((prev) => prev.filter((d) => d.id !== doc.id));
    } catch (err) {
      console.error("Delete failed:", err);
      alert("Failed to delete document.");
    }
  };

  const filteredDocuments = documents.filter((doc) => {
    const matchesSearch = !search || doc.title.toLowerCase().includes(search.toLowerCase());
    const matchesFilter = !filter || doc.category === filter;
    return matchesSearch && matchesFilter;
  });

  return (
    <div className="min-h-screen bg-slate-50">
      {/* Header */}
      <div className="bg-white shadow border-b">
        <div className="max-w-6xl mx-auto px-6 py-6 flex items-center justify-between">
          <h1 className="text-2xl font-bold text-gray-800">Document Hub</h1>
          <FileText className="h-7 w-7 text-blue-600" />
        </div>
      </div>

      <div className="max-w-6xl mx-auto px-6 py-8">
        {/* Action bar */}
        <div className="bg-white border rounded-xl shadow-sm p-4 mb-6 flex flex-wrap gap-4 items-center justify-between">
          <div className="flex gap-3">
            <input type="file" ref={fileInputRef} className="hidden" onChange={handleFileUpload} multiple accept=".pdf,.txt,.docx,.doc" />
            <button
              onClick={() => fileInputRef.current?.click()}
              disabled={uploading}
              className="flex items-center gap-2 px-4 py-2 bg-blue-600 hover:bg-blue-700 disabled:bg-blue-400 text-white rounded-lg shadow transition-colors"
            >
              {uploading ? <RefreshCw className="h-4 w-4 animate-spin" /> : <Plus className="h-4 w-4" />}
              {uploading ? "Uploading..." : "Upload"}
            </button>
            <button
              onClick={fetchDocuments}
              disabled={loading}
              className="flex items-center gap-2 px-4 py-2 bg-gray-100 hover:bg-gray-200 disabled:bg-gray-300 text-gray-700 rounded-lg border transition-colors"
            >
              <RefreshCw className={`h-4 w-4 ${loading ? "animate-spin" : ""}`} />
              Refresh
            </button>
          </div>

          <div className="flex gap-3">
            <div className="relative">
              <Search className="h-4 w-4 absolute left-3 top-3 text-gray-400" />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search..."
                className="pl-9 pr-3 py-2 border rounded-lg bg-gray-50 focus:bg-white focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none transition-all"
              />
            </div>
            <div className="relative">
              <Filter className="h-4 w-4 absolute left-3 top-3 text-gray-400" />
              <select
                value={filter}
                onChange={(e) => setFilter(e.target.value)}
                className="pl-9 pr-8 py-2 border rounded-lg bg-gray-50 focus:bg-white focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none transition-all appearance-none"
              >
                <option value="">All Categories</option>
                {Object.keys(categoriesMap).map((cat) => (
                  <option key={cat} value={cat}>{categoriesMap[cat]}</option>
                ))}
              </select>
            </div>
          </div>
        </div>

        {/* Documents table */}
        <div className="bg-white border rounded-xl shadow overflow-hidden">
          <table className="min-w-full">
            <thead className="bg-gray-50 border-b">
              <tr>
                <th className="px-6 py-3 text-left text-sm font-semibold text-gray-700">Title</th>
                <th className="px-6 py-3 text-left text-sm font-semibold text-gray-700">Category</th>
                <th className="px-6 py-3 text-left text-sm font-semibold text-gray-700">Confidence</th>
                <th className="px-6 py-3 text-left text-sm font-semibold text-gray-700">Date</th>
                <th className="px-6 py-3 text-left text-sm font-semibold text-gray-700">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-200">
              {loading ? (
                <tr>
                  <td colSpan={5} className="py-10 text-center text-gray-500 flex items-center justify-center gap-2">
                    <RefreshCw className="h-5 w-5 animate-spin" /> Loading documents...
                  </td>
                </tr>
              ) : filteredDocuments.length === 0 ? (
                <tr>
                  <td colSpan={5} className="py-10 text-center text-gray-500 flex flex-col items-center gap-3">
                    <FileText className="h-12 w-12 text-gray-400" />
                    <span>{search || filter ? "No documents match your filters" : "No documents found"}</span>
                  </td>
                </tr>
              ) : (
                filteredDocuments.map((doc) => (
                  <tr key={doc.id} className="hover:bg-gray-50 transition-colors">
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-3">
                        <FileText className="h-5 w-5 text-gray-400 flex-shrink-0" />
                        <div className="min-w-0">
                          <div className="font-medium text-gray-900 truncate">{doc.title}</div>
                        </div>
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <span className="inline-flex px-3 py-1 text-xs font-medium rounded-full bg-blue-100 text-blue-800 capitalize">
                        {categoriesMap[doc.category] || doc.category}
                      </span>
                    </td>
                    <td className="px-6 py-4">
                      {doc.confidence_score != null ? (
                        <span className={`px-2 py-1 rounded-full text-xs font-medium ${getConfidenceColor(doc.confidence_score)}`}>
                          {Math.round(doc.confidence_score * 100)}%
                        </span>
                      ) : (
                        <span className="text-gray-400 text-sm">N/A</span>
                      )}
                    </td>
                    <td className="px-6 py-4 text-gray-600">{formatDate(doc.upload_date)}</td>
                    <td className="px-6 py-4 w-44">
                      <div className="flex items-center gap-2">
                        <button onClick={() => handleSummarize(doc)} className="p-2 rounded-lg hover:bg-purple-50 text-gray-500 hover:text-purple-600 transition-colors" title="Summarize">
                          <BookOpen className="h-4 w-4" />
                        </button>
                        <button onClick={() => handleReprocess(doc)} className="p-2 rounded-lg hover:bg-emerald-50 text-gray-500 hover:text-emerald-600 transition-colors" title="Reprocess">
                          <FileSearch className="h-4 w-4" />
                        </button>
                        <button onClick={() => handleDownload(doc)} className={`p-2 rounded-lg hover:bg-emerald-50 text-gray-500 hover:text-emerald-600 transition-colors ${!doc.file ? "opacity-50 cursor-not-allowed" : ""}`} title="Download" disabled={!doc.file}>
                          <Download className="h-4 w-4" />
                        </button>
                        <button onClick={() => handleDelete(doc)} className="p-2 rounded-lg hover:bg-red-50 text-gray-500 hover:text-red-600 transition-colors" title="Delete">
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
    </div>
  );
};

export default DocumentDashboard;
