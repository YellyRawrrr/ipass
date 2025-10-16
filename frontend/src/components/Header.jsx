import React, { useState, useRef, useEffect } from 'react';
import logo from '../img/ncip-logo.png';
import { useAuth } from '../context/AuthContext';
import { FaSignOutAlt } from 'react-icons/fa';
import NotificationDropdown from './NotificationDropdown';


const Header = () => {
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const [showLogoutConfirm, setShowLogoutConfirm] = useState(false);
  const dropdownRef = useRef(null);
  const { logout, user } = useAuth(); // 👈 make sure user contains 'username'

  // Close dropdown when clicking outside
  useEffect(() => {
    function handleClickOutside(e) {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target)) {
        setDropdownOpen(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const handleLogoutClick = () => {
    setDropdownOpen(false);
    setShowLogoutConfirm(true);
  };

  const confirmLogout = () => {
    setShowLogoutConfirm(false);
    logout();
  };

  const cancelLogout = () => {
    setShowLogoutConfirm(false);
  };

  return (
    <header className="flex items-center justify-between bg-blue-800 px-6 py-4 shadow-md text-white w-full">
      {/* Logo and title */}
      <div className="flex items-center gap-3">
        <img src={logo} alt="Logo" className="w-14 h-14 rounded-full" />
        <div className='ml-1'>
          <h3 className="text-2xl font-serif tracking-wide">National Commission on Indigenous Peoples</h3>
          <h6 className="font-serif tracking-wide">IPass: Travel Order System</h6>
        </div>
      </div>

      {/* Right side: notifications + username + dropdown */}
      <div className="flex items-center gap-4">
        {/* Notification Bell */}
        <NotificationDropdown />

        {/* User dropdown */}
        <div className="relative" ref={dropdownRef}>
  <button
    onClick={() => setDropdownOpen(!dropdownOpen)}
    className="flex flex-col items-start gap-0 bg-white text-blue-800 font-medium rounded-full px-3 py-1.5 shadow border border-blue-100 hover:bg-blue-50 transition min-w-[170px]"
  >
    <span className="truncate max-w-[140px] text-base font-semibold leading-tight">{user?.full_name || user?.username || "User"}</span>
    <span className="text-xs text-gray-500 leading-tight">
      {user?.employee_type ? user.employee_type.toUpperCase() : ''}
      {user?.user_level ? `  ${user.user_level.charAt(0).toUpperCase() + user.user_level.slice(1)}` : ''}
    </span>
    <span className="absolute right-3 top-1/2 -translate-y-1/2">
      <svg
        className={`w-4 h-4 ml-1 transition-transform ${dropdownOpen ? 'rotate-180' : ''}`}
        fill="none"
        stroke="currentColor"
        viewBox="0 0 24 24"
        xmlns="http://www.w3.org/2000/svg"
      >
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
      </svg>
    </span>
  </button>

  {dropdownOpen && (
    <div className="absolute right-0 mt-2 w-56 bg-white text-sm text-gray-800 rounded-md shadow-xl ring-1 ring-gray-200 z-50">
      <div className="px-4 py-3 border-b border-gray-100">
        <div className="font-semibold truncate text-base">{user?.full_name || user?.username || "User"}</div>
        <div className="text-xs text-gray-500 mt-1">
          {user?.employee_type ? (
            <span className="block">Employee Type: <span className="font-medium text-gray-700">{user.employee_type.toUpperCase()}</span></span>
          ) : (
            <span className="block">Employee Type: <span className="text-gray-400"></span></span>
          )}
          <span className="block">User Level: <span className="font-medium text-gray-700">{user?.user_level ? user.user_level.charAt(0).toUpperCase() + user.user_level.slice(1) : 'N/A'}</span></span>
        </div>
      </div>
      <button
        onClick={handleLogoutClick}
        className="flex items-center gap-2 w-full text-left px-4 py-2 hover:bg-gray-100 transition text-red-600 font-medium"
      >
        <FaSignOutAlt className="inline-block text-lg" />
        <span>Logout</span>
      </button>
    </div>
  )}
</div>
      </div>

      {/* Logout Confirmation Modal */}
      {showLogoutConfirm && (
        <div className="fixed inset-0 z-60 flex items-center justify-center bg-black/50 backdrop-blur-sm p-4">
          <div className="bg-white rounded-xl shadow-xl w-full max-w-sm p-6 text-center border border-gray-200">
            <h2 className="text-lg font-semibold text-gray-800 mb-4">Confirm Logout</h2>
            <p className="text-gray-600 mb-6">Are you sure you want to logout?</p>
            <div className="flex justify-center space-x-4">
              <button
                onClick={cancelLogout}
                className="px-4 py-2 rounded-md border border-gray-400 text-gray-700 hover:bg-gray-100 transition-colors"
              >
                Cancel
              </button>
              <button
                onClick={confirmLogout}
                className="px-4 py-2 rounded-md bg-red-600 text-white hover:bg-red-700 transition-colors"
              >
                Logout
              </button>
            </div>
          </div>
        </div>
      )}
    </header>
  );
};

export default Header;
