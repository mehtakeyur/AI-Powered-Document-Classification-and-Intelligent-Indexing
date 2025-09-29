// function HomePage({ user }) {
//   return (
//     <div style={styles.container}>
//       <div style={styles.content}>
//         <h1 style={styles.title}>
//           {user ? `Welcome back, ${user.first_name || user.username}!` : 'Welcome to Document Classifier'}
//         </h1>
//         {user ? (
//           <div style={styles.userSection}>
//             <p style={styles.subtitle}>You are successfully logged in. Navigate to the Documents tab to get started.</p>
//             <div style={styles.userInfo}>
//               <h3>Account Information</h3>
//               <div style={styles.infoGrid}>
//                 <InfoItem label="Username" value={user.username} />
//                 <InfoItem label="Email" value={user.email} />
//                 {user.first_name && <InfoItem label="Name" value={`${user.first_name} ${user.last_name}`} />}
//                 <InfoItem label="Member Since" value={new Date(user.date_joined).toLocaleDateString()} />
//               </div>
//             </div>
//           </div>
//         ) : (
//           <div style={styles.guestSection}>
//             <p style={styles.subtitle}>Please log in to upload, manage, and classify your documents automatically.</p>
//             <div style={styles.features}>
//               <h3>Features:</h3>
//               <ul style={styles.featureList}>
//                 <li>Securely upload documents (PDF, DOCX, TXT).</li>
//                 <li>Automatic classification into categories using AI.</li>
//                 <li>Filter and search through your document library.</li>
//                 <li>View statistics about your document collection.</li>
//               </ul>
//             </div>
//           </div>
//         )}
//       </div>
//     </div>
//   );
// }

// const InfoItem = ({ label, value }) => (
//   <div style={styles.infoItem}>
//     <strong>{label}:</strong> {value}
//   </div>
// );

// const styles = {
//   container: { display: 'flex', justifyContent: 'center', alignItems: 'flex-start', minHeight: 'calc(100vh - 140px)', padding: '40px 20px' },
//   content: { maxWidth: '800px', width: '100%' },
//   title: { fontSize: '32px', color: '#333', marginBottom: '20px', textAlign: 'center' },
//   subtitle: { fontSize: '18px', color: '#666', marginBottom: '30px', textAlign: 'center' },
//   userSection: { backgroundColor: '#fff', padding: '30px', borderRadius: '8px', boxShadow: '0 2px 4px rgba(0,0,0,0.1)' },
//   guestSection: { backgroundColor: '#fff', padding: '30px', borderRadius: '8px', boxShadow: '0 2px 4px rgba(0,0,0,0.1)' },
//   userInfo: { marginTop: '20px' },
//   infoGrid: { display: 'grid', gap: '15px', marginTop: '15px' },
//   infoItem: { padding: '10px', backgroundColor: '#f8f9fa', borderRadius: '4px', fontSize: '16px' },
//   features: { marginTop: '20px' },
//   featureList: { listStyleType: 'disc', marginTop: '15px', paddingLeft: '20px', lineHeight: '1.6' },
// };

// export default HomePage;
import React, { useEffect, useState } from 'react';
import { FileText, Upload, Search, BarChart3, Shield, CheckCircle, Zap, Users, Clock } from 'lucide-react';

const formatMemberSince = (dateStr) => {
  if (!dateStr) return '-';
  const d = new Date(dateStr);
  if (Number.isNaN(d.getTime())) return '-';
  return d.toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' });
};

const API_BASE_URL = 'http://localhost:8000';

function HomePage({ user }) {
  const [stats, setStats] = useState({
    documentsCount: 0,
    classificationRate: 0,
    timeSavedHours: 0,
    loading: true
  });

  useEffect(() => {
    let isMounted = true;
    const fetchDocs = async () => {
      try {
        const res = await fetch(`${API_BASE_URL}/api/documents/`, { credentials: 'include' });
        const data = await res.json();
        const docs = Array.isArray(data) ? data : (data.results || []);
        const total = docs.length;
        const summarized = docs.filter(d => typeof d.summary === 'string' && d.summary.trim().length > 0).length;
        const classificationRate = total ? Math.round((summarized / total) * 100) : 0;
        // Simple estimate: 6 minutes saved per document (~0.1 hr)
        const timeSavedHours = +(total * 0.1).toFixed(1);
        if (isMounted) setStats({ documentsCount: total, classificationRate, timeSavedHours, loading: false });
      } catch (e) {
        if (isMounted) setStats({ documentsCount: 0, classificationRate: 0, timeSavedHours: 0, loading: false });
      }
    };
    fetchDocs();
    return () => { isMounted = false; };
  }, []);
  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-indigo-50 to-purple-50">
      {/* Hero Section */}
      <div className="relative overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-r from-blue-600/10 to-purple-600/10"></div>
        <div className="relative max-w-7xl mx-auto px-6 py-16">
          <div className="text-center">
            <div className="flex justify-center mb-8">
              <div className="relative">
                <div className="w-20 h-20 bg-gradient-to-r from-blue-500 to-purple-600 rounded-2xl flex items-center justify-center shadow-lg transform rotate-3">
                  <FileText className="h-10 w-10 text-white" />
                </div>
                <div className="absolute -top-2 -right-2 w-8 h-8 bg-gradient-to-r from-emerald-400 to-emerald-500 rounded-full flex items-center justify-center">
                  <Zap className="h-4 w-4 text-white" />
                </div>
              </div>
            </div>
            
            <h1 className="text-5xl md:text-6xl font-bold mb-6">
              {user ? (
                <span className="bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent">
                  Welcome back, {user.first_name || user.username}! 👋
                </span>
              ) : (
                <span className="bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent">
                  Smart Document Classifier
                </span>
              )}
            </h1>
            
            <p className="text-xl text-gray-600 mb-8 max-w-3xl mx-auto leading-relaxed">
              {user ? 
                "Your intelligent document management system is ready. Navigate to Documents to start organizing your files with AI-powered classification." :
                "Transform your document workflow with AI-powered classification. Upload, organize, and find your documents instantly."
              }
            </p>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="max-w-7xl mx-auto px-6 pb-16">
        {user ? (
          <UserSection user={user} />
        ) : (
          <GuestSection />
        )}
      </div>
    </div>
  );
}

const UserSection = ({ user }) => (
  <div className="space-y-8">
    {/* Quick Stats */}
    <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
      <DynamicStats />
    </div>

    {/* User Account Info */}
    <div className="bg-white rounded-3xl shadow-xl border border-gray-200 overflow-hidden">
      <div className="bg-gradient-to-r from-blue-500 to-purple-600 px-8 py-6">
        <h3 className="text-2xl font-bold text-white">Account Overview</h3>
        <p className="text-blue-100 mt-2">Your profile information and account details</p>
      </div>
      
      <div className="p-8">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <InfoCard label="Username" value={user.username} icon={<Users className="h-5 w-5" />} />
          <InfoCard label="Email" value={user.email} icon={<Shield className="h-5 w-5" />} />
          {user.first_name && (
            <InfoCard 
              label="Full Name" 
              value={`${user.first_name} ${user.last_name}`} 
              icon={<Users className="h-5 w-5" />} 
            />
          )}
          <InfoCard 
            label="Member Since" 
            value={formatMemberSince(user.date_joined)} 
            icon={<Clock className="h-5 w-5" />} 
          />
        </div>
      </div>
    </div>
  </div>
);

const DynamicStats = () => {
  const [stats, setStats] = useState({ documentsCount: 0, classificationRate: 0, timeSavedHours: 0, loading: true });

  useEffect(() => {
    let isMounted = true;
    const fetchDocs = async () => {
      try {
        const res = await fetch(`${API_BASE_URL}/api/documents/`, { credentials: 'include' });
        const data = await res.json();
        const docs = Array.isArray(data) ? data : (data.results || []);
        const total = docs.length;
        const summarized = docs.filter(d => typeof d.summary === 'string' && d.summary.trim().length > 0).length;
        const classificationRate = total ? Math.round((summarized / total) * 100) : 0;
        const timeSavedHours = +(total * 0.1).toFixed(1);
        if (isMounted) setStats({ documentsCount: total, classificationRate, timeSavedHours, loading: false });
      } catch (e) {
        if (isMounted) setStats({ documentsCount: 0, classificationRate: 0, timeSavedHours: 0, loading: false });
      }
    };
    fetchDocs();
    return () => { isMounted = false; };
  }, []);

  if (stats.loading) {
    return (
      <>
        <QuickStatCard icon={<FileText className="h-6 w-6 text-blue-600" />} title="Your Documents" value="-" subtitle="Loading..." bgColor="bg-blue-50" borderColor="border-blue-200" />
        <QuickStatCard icon={<BarChart3 className="h-6 w-6 text-emerald-600" />} title="Classification Rate" value="-" subtitle="Loading..." bgColor="bg-emerald-50" borderColor="border-emerald-200" />
        <QuickStatCard icon={<Clock className="h-6 w-6 text-purple-600" />} title="Time Saved" value="-" subtitle="Loading..." bgColor="bg-purple-50" borderColor="border-purple-200" />
      </>
    );
  }

  return (
    <>
      <QuickStatCard icon={<FileText className="h-6 w-6 text-blue-600" />} title="Your Documents" value={String(stats.documentsCount)} subtitle="Ready to manage" bgColor="bg-blue-50" borderColor="border-blue-200" />
      <QuickStatCard icon={<BarChart3 className="h-6 w-6 text-emerald-600" />} title="Classification Rate" value={`${stats.classificationRate}%`} subtitle="AI accuracy" bgColor="bg-emerald-50" borderColor="border-emerald-200" />
      <QuickStatCard icon={<Clock className="h-6 w-6 text-purple-600" />} title="Time Saved" value={`${stats.timeSavedHours} hrs`} subtitle="This month" bgColor="bg-purple-50" borderColor="border-purple-200" />
    </>
  );
};

const GuestSection = () => (
  <div className="space-y-12">
    {/* Features Grid */}
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
      <FeatureCard
        icon={<Upload className="h-8 w-8 text-blue-600" />}
        title="Smart Upload"
        description="Securely upload documents in multiple formats (PDF, DOCX, TXT) with drag-and-drop simplicity."
        gradient="from-blue-500 to-blue-600"
        bgColor="bg-blue-50"
      />
      <FeatureCard
        icon={<Zap className="h-8 w-8 text-purple-600" />}
        title="AI Classification"
        description="Automatic categorization using advanced machine learning algorithms with high accuracy rates."
        gradient="from-purple-500 to-purple-600"
        bgColor="bg-purple-50"
      />
      <FeatureCard
        icon={<Search className="h-8 w-8 text-emerald-600" />}
        title="Smart Search"
        description="Find documents instantly with intelligent search and filtering across all your files."
        gradient="from-emerald-500 to-emerald-600"
        bgColor="bg-emerald-50"
      />
      <FeatureCard
        icon={<BarChart3 className="h-8 w-8 text-orange-600" />}
        title="Analytics Dashboard"
        description="Comprehensive insights and statistics about your document collection and usage patterns."
        gradient="from-orange-500 to-orange-600"
        bgColor="bg-orange-50"
      />
    </div>

    {/* Benefits Section */}
    <div className="bg-white rounded-3xl shadow-xl border border-gray-200 overflow-hidden">
      <div className="bg-gradient-to-r from-emerald-500 to-blue-600 px-8 py-6">
        <h3 className="text-2xl font-bold text-white">Why Choose Our Platform?</h3>
        <p className="text-emerald-100 mt-2">Experience the future of document management</p>
      </div>
      
      <div className="p-8">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <BenefitItem
            icon={<Shield className="h-6 w-6 text-emerald-600" />}
            title="Enterprise Security"
            description="Bank-grade encryption and secure storage for all your documents"
          />
          <BenefitItem
            icon={<Zap className="h-6 w-6 text-blue-600" />}
            title="Lightning Fast"
            description="Process and classify documents in seconds, not minutes"
          />
          <BenefitItem
            icon={<Users className="h-6 w-6 text-purple-600" />}
            title="Team Collaboration"
            description="Share and collaborate on documents with team members"
          />
          <BenefitItem
            icon={<BarChart3 className="h-6 w-6 text-orange-600" />}
            title="Smart Analytics"
            description="Gain insights into your document usage and patterns"
          />
        </div>
      </div>
    </div>
  </div>
);

const QuickStatCard = ({ icon, title, value, subtitle, bgColor, borderColor }) => (
  <div className="group relative">
    <div className={`${bgColor} border ${borderColor} rounded-2xl p-6 hover:shadow-lg transition-all duration-300 hover:-translate-y-1`}>
      <div className="flex items-center justify-between">
        <div>
          <p className="text-sm font-medium text-gray-600 mb-1">{title}</p>
          <p className="text-3xl font-bold text-gray-900">{value}</p>
          <p className="text-xs text-gray-500 mt-1">{subtitle}</p>
        </div>
        <div className="p-3 bg-white rounded-xl shadow-sm group-hover:scale-110 transition-transform">
          {icon}
        </div>
      </div>
    </div>
  </div>
);

const FeatureCard = ({ icon, title, description, gradient, bgColor }) => (
  <div className="group relative overflow-hidden">
    <div className={`${bgColor} rounded-2xl p-8 hover:shadow-xl transition-all duration-300 hover:-translate-y-2 border border-gray-200`}>
      <div className={`inline-flex p-4 bg-gradient-to-r ${gradient} rounded-xl mb-6 group-hover:scale-110 transition-transform`}>
        {icon}
      </div>
      <h3 className="text-xl font-bold text-gray-900 mb-4">{title}</h3>
      <p className="text-gray-600 leading-relaxed">{description}</p>
    </div>
    <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/10 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300 rounded-2xl"></div>
  </div>
);

const InfoCard = ({ label, value, icon }) => (
  <div className="bg-gray-50 rounded-xl p-4 hover:bg-gray-100 transition-colors group">
    <div className="flex items-center gap-3">
      <div className="p-2 bg-white rounded-lg shadow-sm group-hover:scale-110 transition-transform">
        <div className="text-gray-600">
          {icon}
        </div>
      </div>
      <div className="flex-1 min-w-0">
        <p className="text-sm font-medium text-gray-600">{label}</p>
        <p className="text-base font-semibold text-gray-900 truncate">{value}</p>
      </div>
    </div>
  </div>
);

const BenefitItem = ({ icon, title, description }) => (
  <div className="flex gap-4 group">
    <div className="flex-shrink-0 p-2 bg-gray-50 rounded-lg group-hover:bg-gray-100 transition-colors">
      {icon}
    </div>
    <div>
      <h4 className="font-semibold text-gray-900 mb-2">{title}</h4>
      <p className="text-gray-600 text-sm leading-relaxed">{description}</p>
    </div>
  </div>
);

export default HomePage;