// // // Mock API function to resolve import error
// // const logout = async () => {
// //   console.log('Logging out');
// //   return { success: true };
// // };

// // function Navbar({ user, onLogout, onNavigate }) {
// //   const handleLogout = async () => {
// //     try {
// //       await logout();
// //       onLogout();
// //     } catch (error) {
// //       console.error('Logout failed:', error);
// //       onLogout(); // Still log out on frontend even if API fails
// //     }
// //   };

// //   return (
// //     <nav style={styles.navbar}>
// //       <div style={styles.container}>
// //         <h3 style={styles.brand} onClick={() => onNavigate('home')}>Doc Classifier</h3>
// //         <div style={styles.nav}>
// //           {user ? (
// //             <>
// //               <button onClick={() => onNavigate('home')} style={styles.navButton}>Home</button>
// //               <button onClick={() => onNavigate('documents')} style={styles.navButton}>Documents</button>
// //               <span style={styles.userGreeting}>Welcome, {user.first_name || user.username}</span>
// //               <button onClick={handleLogout} style={styles.logoutButton}>Logout</button>
// //             </>
// //           ) : (
// //             <button onClick={() => onNavigate('login')} style={styles.loginButton}>Login</button>
// //           )}
// //         </div>
// //       </div>
// //     </nav>
// //   );
// // }

// // const styles = {
// //   navbar: { backgroundColor: '#fff', borderBottom: '1px solid #e0e0e0', padding: '0 20px' },
// //   container: { display: 'flex', justifyContent: 'space-between', alignItems: 'center', maxWidth: '1200px', margin: '0 auto', height: '60px' },
// //   brand: { margin: 0, cursor: 'pointer', fontWeight: 600 },
// //   nav: { display: 'flex', alignItems: 'center', gap: '15px' },
// //   navButton: { background: 'none', border: 'none', color: '#333', cursor: 'pointer', fontSize: '16px', padding: '8px 12px', borderRadius: '4px' },
// //   userGreeting: { color: '#666', fontSize: '14px' },
// //   loginButton: { backgroundColor: '#007bff', color: 'white', border: 'none', padding: '8px 16px', borderRadius: '4px', cursor: 'pointer', fontSize: '14px' },
// //   logoutButton: { backgroundColor: '#dc3545', color: 'white', border: 'none', padding: '8px 16px', borderRadius: '4px', cursor: 'pointer', fontSize: '14px' },
// // };

// // export default Navbar;
// import React, { useState } from 'react';
// import { Home, FileText, LogIn, LogOut, User, Settings, Menu, X, ChevronDown } from 'lucide-react';

// // Mock API function to resolve import error
// const logout = async () => {
//   console.log('Logging out');
//   return { success: true };
// };

// function Navbar({ user, onLogout, onNavigate }) {
//   const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
//   const [isUserMenuOpen, setIsUserMenuOpen] = useState(false);

//   const handleLogout = async () => {
//     try {
//       await logout();
//       onLogout();
//       setIsUserMenuOpen(false);
//     } catch (error) {
//       console.error('Logout failed:', error);
//       onLogout(); // Still log out on frontend even if API fails
//     }
//   };

//   const navItems = [
//     { id: 'home', label: 'Home', icon: Home },
//     { id: 'documents', label: 'Documents', icon: FileText }
//   ];

//   return (
//     <nav className="bg-white shadow-lg border-b border-gray-200 sticky top-0 z-50">
//       <div className="max-w-7xl mx-auto px-6">
//         <div className="flex justify-between items-center h-16">
//           {/* Brand */}
//           <div 
//             className="flex items-center gap-3 cursor-pointer group"
//             onClick={() => onNavigate('home')}
//           >
//             <div className="relative">
//               <div className="w-10 h-10 bg-gradient-to-r from-blue-500 to-purple-600 rounded-xl flex items-center justify-center transform group-hover:scale-105 transition-transform">
//                 <FileText className="h-5 w-5 text-white" />
//               </div>
//               <div className="absolute -top-1 -right-1 w-4 h-4 bg-gradient-to-r from-emerald-400 to-emerald-500 rounded-full opacity-0 group-hover:opacity-100 transition-opacity"></div>
//             </div>
//             <div>
//               <h1 className="text-xl font-bold bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent">
//                 DocClassifier
//               </h1>
//               <p className="text-xs text-gray-500 -mt-1">AI Powered</p>
//             </div>
//           </div>

//           {/* Desktop Navigation */}
//           <div className="hidden md:flex items-center gap-2">
//             {user ? (
//               <>
//                 {/* Navigation Items */}
//                 <div className="flex items-center gap-1 mr-6">
//                   {navItems.map((item) => {
//                     const Icon = item.icon;
//                     return (
//                       <button
//                         key={item.id}
//                         onClick={() => onNavigate(item.id)}
//                         className="flex items-center gap-2 px-4 py-2 rounded-xl text-gray-600 hover:text-blue-600 hover:bg-blue-50 transition-all duration-200 font-medium"
//                       >
//                         <Icon className="h-4 w-4" />
//                         {item.label}
//                       </button>
//                     );
//                   })}
//                 </div>

//                 {/* User Menu */}
//                 <div className="relative">
//                   <button
//                     onClick={() => setIsUserMenuOpen(!isUserMenuOpen)}
//                     className="flex items-center gap-3 px-4 py-2 rounded-xl bg-gray-50 hover:bg-gray-100 transition-all duration-200 border border-gray-200 hover:border-gray-300"
//                   >
//                     <div className="w-8 h-8 bg-gradient-to-r from-blue-500 to-purple-600 rounded-full flex items-center justify-center">
//                       <User className="h-4 w-4 text-white" />
//                     </div>
//                     <div className="text-left">
//                       <p className="text-sm font-medium text-gray-900">
//                         {user.first_name || user.username}
//                       </p>
//                       <p className="text-xs text-gray-500">Member</p>
//                     </div>
//                     <ChevronDown className={`h-4 w-4 text-gray-400 transition-transform ${isUserMenuOpen ? 'rotate-180' : ''}`} />
//                   </button>

//                   {/* User Dropdown */}
//                   {isUserMenuOpen && (
//                     <div className="absolute right-0 mt-2 w-64 bg-white rounded-xl shadow-xl border border-gray-200 py-2 z-50">
//                       <div className="px-4 py-3 border-b border-gray-100">
//                         <p className="text-sm font-medium text-gray-900">{user.first_name || user.username}</p>
//                         <p className="text-sm text-gray-500">{user.email}</p>
//                         <p className="text-xs text-gray-400 mt-1">
//                           Member since {new Date(user.date_joined).toLocaleDateString()}
//                         </p>
//                       </div>
                      
//                       <button
//                         onClick={handleLogout}
//                         className="w-full flex items-center gap-3 px-4 py-2 text-left text-red-600 hover:bg-red-50 transition-colors"
//                       >
//                         <LogOut className="h-4 w-4" />
//                         <span className="font-medium">Sign Out</span>
//                       </button>
//                     </div>
//                   )}
//                 </div>
//               </>
//             ) : (
//               <div className="flex items-center gap-3">
//                 <button
//                   onClick={() => onNavigate('login')}
//                   className="flex items-center gap-2 bg-white text-gray-700 border border-gray-300 hover:bg-gray-50 px-6 py-2 rounded-xl font-medium transition-all duration-200"
//                 >
//                   <LogIn className="h-4 w-4" />
//                   Login
//                 </button>
//                 <button
//                   onClick={() => onNavigate('signup')}
//                   className="flex items-center gap-2 bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700 text-white px-6 py-2 rounded-xl font-medium transition-all duration-200 transform hover:scale-105 shadow-lg hover:shadow-xl"
//                 >
//                   Sign Up
//                 </button>
//               </div>
//             )}
//           </div>

//           {/* Mobile menu button */}
//           <button
//             onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
//             className="md:hidden p-2 rounded-lg text-gray-600 hover:text-gray-900 hover:bg-gray-100 transition-colors"
//           >
//             {isMobileMenuOpen ? (
//               <X className="h-6 w-6" />
//             ) : (
//               <Menu className="h-6 w-6" />
//             )}
//           </button>
//         </div>
//       </div>

//       {/* Mobile Menu */}
//       {isMobileMenuOpen && (
//         <div className="md:hidden border-t border-gray-200 bg-white">
//           <div className="px-6 py-4 space-y-3">
//             {user ? (
//               <>
//                 {/* User Info */}
//                 <div className="flex items-center gap-3 pb-4 border-b border-gray-200">
//                   <div className="w-12 h-12 bg-gradient-to-r from-blue-500 to-purple-600 rounded-full flex items-center justify-center">
//                     <User className="h-6 w-6 text-white" />
//                   </div>
//                   <div>
//                     <p className="font-medium text-gray-900">{user.first_name || user.username}</p>
//                     <p className="text-sm text-gray-500">{user.email}</p>
//                   </div>
//                 </div>

//                 {/* Navigation Items */}
//                 <div className="space-y-1">
//                   {navItems.map((item) => {
//                     const Icon = item.icon;
//                     return (
//                       <button
//                         key={item.id}
//                         onClick={() => {
//                           onNavigate(item.id);
//                           setIsMobileMenuOpen(false);
//                         }}
//                         className="w-full flex items-center gap-3 px-4 py-3 rounded-xl text-gray-600 hover:text-blue-600 hover:bg-blue-50 transition-all duration-200"
//                       >
//                         <Icon className="h-5 w-5" />
//                         <span className="font-medium">{item.label}</span>
//                       </button>
//                     );
//                   })}
//                 </div>

//                 {/* Logout Button */}
//                 <button
//                   onClick={() => {
//                     handleLogout();
//                     setIsMobileMenuOpen(false);
//                   }}
//                   className="w-full flex items-center gap-3 px-4 py-3 rounded-xl text-red-600 hover:bg-red-50 transition-colors mt-4"
//                 >
//                   <LogOut className="h-5 w-5" />
//                   <span className="font-medium">Sign Out</span>
//                 </button>
//               </>
//             ) : (
//               <div className="space-y-3">
//                 <button
//                   onClick={() => {
//                     onNavigate('login');
//                     setIsMobileMenuOpen(false);
//                   }}
//                   className="w-full flex items-center justify-center gap-2 bg-white text-gray-700 border border-gray-300 hover:bg-gray-50 px-6 py-3 rounded-xl font-medium transition-all duration-200"
//                 >
//                   <LogIn className="h-5 w-5" />
//                   Login
//                 </button>
//                 <button
//                   onClick={() => {
//                     onNavigate('signup');
//                     setIsMobileMenuOpen(false);
//                   }}
//                   className="w-full flex items-center justify-center gap-2 bg-gradient-to-r from-blue-600 to-purple-600 text-white px-6 py-3 rounded-xl font-medium transition-all duration-200"
//                 >
//                   Sign Up
//                 </button>
//               </div>
//             )}
//           </div>
//         </div>
//       )}

//       {/* Overlay for mobile menu */}
//       {isMobileMenuOpen && (
//         <div 
//           className="fixed inset-0 bg-black bg-opacity-25 z-40 md:hidden"
//           onClick={() => setIsMobileMenuOpen(false)}
//         />
//       )}

//       {/* Overlay for user menu */}
//       {isUserMenuOpen && (
//         <div 
//           className="fixed inset-0 z-40"
//           onClick={() => setIsUserMenuOpen(false)}
//         />
//       )}
//     </nav>
//   );
// }

// export default Navbar;
import React, { useState } from 'react';
import { Home, FileText, LogIn, LogOut, User, Settings, Menu, X, ChevronDown, Users } from 'lucide-react';

// Mock API function to resolve import error
const logout = async () => {
  console.log('Logging out');
  return { success: true };
};

function Navbar({ user, onLogout, onNavigate }) {
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [isUserMenuOpen, setIsUserMenuOpen] = useState(false);

  const handleLogout = async () => {
    try {
      await logout();
      onLogout();
      setIsUserMenuOpen(false);
    } catch (error) {
      console.error('Logout failed:', error);
      onLogout(); // Still log out on frontend even if API fails
    }
  };

  const navItems = [
    { id: 'home', label: 'Home', icon: Home },
    { id: 'documents', label: 'Documents', icon: FileText },
    // Add employee management for admin users
    ...(user?.is_staff ? [{ id: 'employees', label: 'Employees', icon: Users }] : [])
  ];

  return (
    <nav className="bg-white shadow-lg border-b border-gray-200 sticky top-0 z-50">
      <div className="max-w-7xl mx-auto px-6">
        <div className="flex justify-between items-center h-16">
          {/* Brand */}
          <div 
            className="flex items-center gap-3 cursor-pointer group"
            onClick={() => onNavigate('home')}
          >
            <div className="relative">
              <div className="w-10 h-10 bg-gradient-to-r from-blue-500 to-purple-600 rounded-xl flex items-center justify-center transform group-hover:scale-105 transition-transform">
                <FileText className="h-5 w-5 text-white" />
              </div>
              <div className="absolute -top-1 -right-1 w-4 h-4 bg-gradient-to-r from-emerald-400 to-emerald-500 rounded-full opacity-0 group-hover:opacity-100 transition-opacity"></div>
            </div>
            <div>
              <h1 className="text-xl font-bold bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent">
                DocClassifier
              </h1>
              <p className="text-xs text-gray-500 -mt-1">AI Powered</p>
            </div>
          </div>

          {/* Desktop Navigation */}
          <div className="hidden md:flex items-center gap-2">
            {user ? (
              <>
                {/* Navigation Items */}
                <div className="flex items-center gap-1 mr-6">
                  {navItems.map((item) => {
                    const Icon = item.icon;
                    return (
                      <button
                        key={item.id}
                        onClick={() => onNavigate(item.id)}
                        className="flex items-center gap-2 px-4 py-2 rounded-xl text-gray-600 hover:text-blue-600 hover:bg-blue-50 transition-all duration-200 font-medium"
                      >
                        <Icon className="h-4 w-4" />
                        {item.label}
                      </button>
                    );
                  })}
                </div>

                {/* User Menu */}
                <div className="relative">
                  <button
                    onClick={() => setIsUserMenuOpen(!isUserMenuOpen)}
                    className="flex items-center gap-3 px-4 py-2 rounded-xl bg-gray-50 hover:bg-gray-100 transition-all duration-200 border border-gray-200 hover:border-gray-300"
                  >
                    <div className="w-8 h-8 bg-gradient-to-r from-blue-500 to-purple-600 rounded-full flex items-center justify-center">
                      <User className="h-4 w-4 text-white" />
                    </div>
                    <div className="text-left">
                      <p className="text-sm font-medium text-gray-900">
                        {user.first_name || user.username}
                      </p>
                      <p className="text-xs text-gray-500">{user.is_staff ? 'Admin' : 'Member'}</p>
                    </div>
                    <ChevronDown className={`h-4 w-4 text-gray-400 transition-transform ${isUserMenuOpen ? 'rotate-180' : ''}`} />
                  </button>

                  {/* User Dropdown */}
                  {isUserMenuOpen && (
                    <div className="absolute right-0 mt-2 w-64 bg-white rounded-xl shadow-xl border border-gray-200 py-2 z-50">
                      <div className="px-4 py-3 border-b border-gray-100">
                        <p className="text-sm font-medium text-gray-900">{user.first_name || user.username}</p>
                        <p className="text-sm text-gray-500">{user.email}</p>
                        <p className="text-xs text-gray-400 mt-1">
                          {user.is_staff ? 'Administrator' : 'Member'} since {new Date(user.date_joined).toLocaleDateString()}
                        </p>
                      </div>
                      
                      <button
                        onClick={handleLogout}
                        className="w-full flex items-center gap-3 px-4 py-2 text-left text-red-600 hover:bg-red-50 transition-colors"
                      >
                        <LogOut className="h-4 w-4" />
                        <span className="font-medium">Sign Out</span>
                      </button>
                    </div>
                  )}
                </div>
              </>
            ) : (
              <div className="flex items-center gap-3">
                <button
                  onClick={() => onNavigate('login')}
                  className="flex items-center gap-2 bg-white text-gray-700 border border-gray-300 hover:bg-gray-50 px-6 py-2 rounded-xl font-medium transition-all duration-200"
                >
                  <LogIn className="h-4 w-4" />
                  Login
                </button>
                <button
                  onClick={() => onNavigate('signup')}
                  className="flex items-center gap-2 bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700 text-white px-6 py-2 rounded-xl font-medium transition-all duration-200 transform hover:scale-105 shadow-lg hover:shadow-xl"
                >
                  Sign Up
                </button>
              </div>
            )}
          </div>

          {/* Mobile menu button */}
          <button
            onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
            className="md:hidden p-2 rounded-lg text-gray-600 hover:text-gray-900 hover:bg-gray-100 transition-colors"
          >
            {isMobileMenuOpen ? (
              <X className="h-6 w-6" />
            ) : (
              <Menu className="h-6 w-6" />
            )}
          </button>
        </div>
      </div>

      {/* Mobile Menu */}
      {isMobileMenuOpen && (
        <div className="md:hidden border-t border-gray-200 bg-white">
          <div className="px-6 py-4 space-y-3">
            {user ? (
              <>
                {/* User Info */}
                <div className="flex items-center gap-3 pb-4 border-b border-gray-200">
                  <div className="w-12 h-12 bg-gradient-to-r from-blue-500 to-purple-600 rounded-full flex items-center justify-center">
                    <User className="h-6 w-6 text-white" />
                  </div>
                  <div>
                    <p className="font-medium text-gray-900">{user.first_name || user.username}</p>
                    <p className="text-sm text-gray-500">{user.email}</p>
                    <p className="text-xs text-gray-400">{user.is_staff ? 'Administrator' : 'Member'}</p>
                  </div>
                </div>

                {/* Navigation Items */}
                <div className="space-y-1">
                  {navItems.map((item) => {
                    const Icon = item.icon;
                    return (
                      <button
                        key={item.id}
                        onClick={() => {
                          onNavigate(item.id);
                          setIsMobileMenuOpen(false);
                        }}
                        className="w-full flex items-center gap-3 px-4 py-3 rounded-xl text-gray-600 hover:text-blue-600 hover:bg-blue-50 transition-all duration-200"
                      >
                        <Icon className="h-5 w-5" />
                        <span className="font-medium">{item.label}</span>
                      </button>
                    );
                  })}
                </div>

                {/* Logout Button */}
                <button
                  onClick={() => {
                    handleLogout();
                    setIsMobileMenuOpen(false);
                  }}
                  className="w-full flex items-center gap-3 px-4 py-3 rounded-xl text-red-600 hover:bg-red-50 transition-colors mt-4"
                >
                  <LogOut className="h-5 w-5" />
                  <span className="font-medium">Sign Out</span>
                </button>
              </>
            ) : (
              <div className="space-y-3">
                <button
                  onClick={() => {
                    onNavigate('login');
                    setIsMobileMenuOpen(false);
                  }}
                  className="w-full flex items-center justify-center gap-2 bg-white text-gray-700 border border-gray-300 hover:bg-gray-50 px-6 py-3 rounded-xl font-medium transition-all duration-200"
                >
                  <LogIn className="h-5 w-5" />
                  Login
                </button>
                <button
                  onClick={() => {
                    onNavigate('signup');
                    setIsMobileMenuOpen(false);
                  }}
                  className="w-full flex items-center justify-center gap-2 bg-gradient-to-r from-blue-600 to-purple-600 text-white px-6 py-3 rounded-xl font-medium transition-all duration-200"
                >
                  Sign Up
                </button>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Overlay for mobile menu */}
      {isMobileMenuOpen && (
        <div 
          className="fixed inset-0 bg-black bg-opacity-25 z-40 md:hidden"
          onClick={() => setIsMobileMenuOpen(false)}
        />
      )}

      {/* Overlay for user menu */}
      {isUserMenuOpen && (
        <div 
          className="fixed inset-0 z-40"
          onClick={() => setIsUserMenuOpen(false)}
        />
      )}
    </nav>
  );
}

export default Navbar;