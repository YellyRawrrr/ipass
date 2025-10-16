import React, { useState } from 'react';
import { FaSearch, FaTimes, FaSignInAlt, FaDesktop, FaUsers, FaBus, FaCheckCircle, FaCoins, FaChartBar, FaCog, FaDatabase } from 'react-icons/fa';
import Layout from '../../components/Layout';
import LoginGuide from '../LoginGuide';
import UserManagementGuide from '../UserManagementGuide';
import TravelManagementGuide from '../TravelManagementGuide';
import TravelApprovalGuide from '../TravelApprovalGuide';
import LiquidationManagementGuide from '../LiquidationManagementGuide';
import LiquidationApprovalGuide from '../LiquidationApprovalGuide';
import ReportsGuide from '../ReportsGuide';
import BackupRestoreGuide from '../BackupRestoreGuide';

const Help = () => {
  const [searchQuery, setSearchQuery] = useState('');
  const [activeGuide, setActiveGuide] = useState('login');

  const handleSearch = (query) => {
    setSearchQuery(query);
  };

  const handleNavigation = (page) => {
    setActiveGuide(page);
  };

  return (
    <Layout>
      <div className="min-h-screen bg-gray-50">
        <div className="flex h-screen">
          {/* Main Content - Guide Display */}
          <div className="flex-1 p-6 overflow-y-auto">
            {activeGuide === 'login' && <LoginGuide />}
            {activeGuide === 'user-management' && <UserManagementGuide />}
            {activeGuide === 'travel-management' && <TravelManagementGuide />}
            {activeGuide === 'travel-approval' && <TravelApprovalGuide />}
            {activeGuide === 'liquidation-management' && <LiquidationManagementGuide />}
            {activeGuide === 'liquidation-approval' && <LiquidationApprovalGuide />}
            {activeGuide === 'dashboard' && (
              <div className="text-center py-12">
                <h2 className="text-2xl font-light text-gray-900 mb-4">Dashboard Guide</h2>
                <p className="text-gray-500">Dashboard functionality guide coming soon...</p>
              </div>
            )}
            {activeGuide === 'reports' && <ReportsGuide />}
            {activeGuide === 'utilities' && (
              <div className="text-center py-12">
                <h2 className="text-2xl font-light text-gray-900 mb-4">Utilities Guide</h2>
                <p className="text-gray-500">Utilities functionality guide coming soon...</p>
              </div>
            )}
            {activeGuide === 'backup-restore' && <BackupRestoreGuide />}
          </div>

        {/* Right Sidebar - Search & Navigation */}
        <div className="w-80 bg-white border-l border-gray-200 p-6 overflow-y-auto">
          <div className="sticky top-0">
            <h3 className="text-lg font-medium text-gray-900 mb-4">Search Help</h3>
            
            {/* Search Bar */}
            <div className="relative mb-6">
              <FaSearch className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" size={16} />
              <input
                type="text"
                placeholder="Search for help..."
                value={searchQuery}
                onChange={(e) => handleSearch(e.target.value)}
                className="w-full pl-10 pr-10 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none"
              />
              {searchQuery && (
                <button
                  onClick={() => setSearchQuery('')}
                  className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-400 hover:text-gray-600"
                >
                  <FaTimes size={14} />
                </button>
              )}
            </div>

            {/* Navigation Menu */}
            <div className="border-t border-gray-200 pt-6">
              <div className="space-y-1">
                <button 
                  onClick={() => handleNavigation('login')}
                  className={`w-full flex items-center p-3 text-left text-sm rounded-lg transition-colors ${
                    activeGuide === 'login' ? 'bg-blue-50 text-blue-700 font-medium' : 'text-gray-700 hover:bg-gray-50'
                  }`}
                >
                  <FaSignInAlt className="mr-3 text-blue-600" size={14} />
                  <span>Login</span>
                </button>
                <button 
                  onClick={() => handleNavigation('dashboard')}
                  className={`w-full flex items-center p-3 text-left text-sm rounded-lg transition-colors ${
                    activeGuide === 'dashboard' ? 'bg-blue-50 text-blue-700 font-medium' : 'text-gray-700 hover:bg-gray-50'
                  }`}
                >
                  <FaDesktop className="mr-3 text-blue-600" size={14} />
                  <span>Dashboard</span>
                </button>
                <button 
                  onClick={() => handleNavigation('user-management')}
                  className={`w-full flex items-center p-3 text-left text-sm rounded-lg transition-colors ${
                    activeGuide === 'user-management' ? 'bg-blue-50 text-blue-700 font-medium' : 'text-gray-700 hover:bg-gray-50'
                  }`}
                >
                  <FaUsers className="mr-3 text-blue-600" size={14} />
                  <span>User Management</span>
                </button>
                <button 
                  onClick={() => handleNavigation('travel-management')}
                  className={`w-full flex items-center p-3 text-left text-sm rounded-lg transition-colors ${
                    activeGuide === 'travel-management' ? 'bg-blue-50 text-blue-700 font-medium' : 'text-gray-700 hover:bg-gray-50'
                  }`}
                >
                  <FaBus className="mr-3 text-blue-600" size={14} />
                  <span>Travel Management</span>
                </button>
                <button 
                  onClick={() => handleNavigation('travel-approval')}
                  className={`w-full flex items-center p-3 text-left text-sm rounded-lg transition-colors ${
                    activeGuide === 'travel-approval' ? 'bg-blue-50 text-blue-700 font-medium' : 'text-gray-700 hover:bg-gray-50'
                  }`}
                >
                  <FaCheckCircle className="mr-3 text-blue-600" size={14} />
                  <span>Travel Approval</span>
                </button>
                <button 
                  onClick={() => handleNavigation('liquidation-management')}
                  className={`w-full flex items-center p-3 text-left text-sm rounded-lg transition-colors ${
                    activeGuide === 'liquidation-management' ? 'bg-blue-50 text-blue-700 font-medium' : 'text-gray-700 hover:bg-gray-50'
                  }`}
                >
                  <FaCoins className="mr-3 text-blue-600" size={14} />
                  <span>Liquidation Management</span>
                </button>
                <button 
                  onClick={() => handleNavigation('liquidation-approval')}
                  className={`w-full flex items-center p-3 text-left text-sm rounded-lg transition-colors ${
                    activeGuide === 'liquidation-approval' ? 'bg-blue-50 text-blue-700 font-medium' : 'text-gray-700 hover:bg-gray-50'
                  }`}
                >
                  <FaCheckCircle className="mr-3 text-blue-600" size={14} />
                  <span>Liquidation Approval</span>
                </button>
                <button 
                  onClick={() => handleNavigation('reports')}
                  className={`w-full flex items-center p-3 text-left text-sm rounded-lg transition-colors ${
                    activeGuide === 'reports' ? 'bg-blue-50 text-blue-700 font-medium' : 'text-gray-700 hover:bg-gray-50'
                  }`}
                >
                  <FaChartBar className="mr-3 text-blue-600" size={14} />
                  <span>Reports</span>
                </button>
                <button 
                  onClick={() => handleNavigation('utilities')}
                  className={`w-full flex items-center p-3 text-left text-sm rounded-lg transition-colors ${
                    activeGuide === 'utilities' ? 'bg-blue-50 text-blue-700 font-medium' : 'text-gray-700 hover:bg-gray-50'
                  }`}
                >
                  <FaCog className="mr-3 text-blue-600" size={14} />
                  <span>Utilities</span>
                </button>
                <button 
                  onClick={() => handleNavigation('backup-restore')}
                  className={`w-full flex items-center p-3 text-left text-sm rounded-lg transition-colors ${
                    activeGuide === 'backup-restore' ? 'bg-blue-50 text-blue-700 font-medium' : 'text-gray-700 hover:bg-gray-50'
                  }`}
                >
                  <FaDatabase className="mr-3 text-blue-600" size={14} />
                  <span>Backup and Restore</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
    </Layout>
  );
};

export default Help;
