import React, { useState, useEffect } from 'react';
import { NavLink, useLocation } from 'react-router-dom';
import { FaBus, FaDesktop, FaCog, FaCoins, FaUser, FaChevronDown, FaChevronUp, FaPrint, FaCheckCircle, FaDatabase, FaDownload, FaUpload, FaFileInvoice, FaChartBar, FaQuestionCircle } from 'react-icons/fa';
import { useAuth } from '../context/AuthContext';
import axios from '../api/axios'; // adjust path if needed

const Sidebar = ({ fetchOrders }) => {
  const { user } = useAuth();
  const [pendingCount, setPendingCount] = useState(0);
  const [utilitiesOpen, setUtilitiesOpen] = useState(false);
  const location = useLocation();
  const [rejectedCount, setRejectedCount] = useState(0);
  const [liquidationCount, setLiquidationCount] = useState(0);
  const [liquidationApprovalCount, setLiquidationApprovalCount] = useState(0);

  // Clear badges when navigating to relevant pages
  useEffect(() => {
    if (location.pathname.startsWith('/travel-order') || location.pathname === '/rejected') {
      setRejectedCount(0);
    }
    if (location.pathname === '/approve') {
      setPendingCount(0);
    }
    if (location.pathname === '/liquidation') {
      setLiquidationCount(0);
    }
    if (location.pathname === '/liquidation-approval' || location.pathname === '/liquidation-list') {
      setLiquidationApprovalCount(0);
    }
  }, [location.pathname]);




  // Fetch pending approvals count using axios
  useEffect(() => {
  const fetchRejectedCount = async () => {
    if (user && (user.user_level === 'employee' || user.user_level === 'head')) {
      try {
        const res = await axios.get('/my-travel-orders/');
        const rejected = res.data.filter(order =>
          order.status && order.status.toLowerCase().includes('rejected')
        );
        setRejectedCount(rejected.length);
      } catch (err) {
        console.error('Failed to fetch rejected orders:', err);
        setRejectedCount(0);
      }
    }
  };

  fetchRejectedCount();
}, [user]);

  useEffect(() => {
    const fetchPendingApprovals = async () => {
      if (user && (user.user_level === 'head' || user.user_level === 'director')) {
        try {
          const res = await axios.get('/my-pending-approvals/', { withCredentials: true });
          setPendingCount(res.data.length);
        } catch (err) {
          console.error('Failed to fetch pending approvals:', err);
          setPendingCount(0);
        }
      }
    };
    fetchPendingApprovals();
  }, [user]);

  // Fetch liquidation count for employees
  useEffect(() => {
    const fetchLiquidationCount = async () => {
      if (user && user.user_level === 'employee') {
        try {
          const res = await axios.get('/travel-orders-needing-liquidation/');
          setLiquidationCount(res.data.length);
        } catch (err) {
          console.error('Failed to fetch liquidation count:', err);
          setLiquidationCount(0);
        }
      }
    };
    fetchLiquidationCount();
  }, [user]);

  // Fetch liquidation approval count for heads, directors, bookkeepers, and accountants
  useEffect(() => {
    const fetchLiquidationApprovalCount = async () => {
      if (user && (user.user_level === 'head' || user.user_level === 'director' || user.user_level === 'bookkeeper' || user.user_level === 'accountant')) {
        try {
          let res;
          if (user.user_level === 'bookkeeper' || user.user_level === 'accountant') {
            // Use liquidation-list endpoint for bookkeepers and accountants
            res = await axios.get('/liquidations/');
          } else {
            // Use liquidation-reviewer endpoint for heads and directors
            res = await axios.get('/liquidation-reviewer/?status=pending_review');
          }
          setLiquidationApprovalCount(res.data.length);
        } catch (err) {
          console.error('Failed to fetch liquidation approval count:', err);
          setLiquidationApprovalCount(0);
        }
      }
    };
    fetchLiquidationApprovalCount();
  }, [user]);

  return (
    <aside className="w-68 bg-white  p-6 h-screen flex flex-col justify-between">
      <div>

        <div className="mb-12">
         
          <nav className="space-y-5">
            <NavLink
              to={
                user?.user_level === 'admin'
                  ? '/admin-dashboard'
                  : user?.user_level === 'director'
                  ? '/director-dashboard'
                  : user?.user_level === 'head'
                  ? '/head-dashboard'
                  : user?.user_level === 'employee'
                  ? '/employee-dashboard'
                  : user?.user_level === 'bookkeeper'
                  ? '/bookkeeper-dashboard'
                  : user?.user_level === 'accountant'
                  ? '/accountant-dashboard'
                  : '/dashboard'
              }
              className={({ isActive }) =>
                `flex items-center gap-4 px-3 py-2 rounded-lg transition nav-item ${
                  isActive ? 'nav-item-active bg-blue-100' : 'hover:text-blue-700'
                }`
              }
            >
              <FaDesktop size={24} />
              <span>Dashboard</span>
            </NavLink>

            {user && (user.user_level === 'employee' || user.user_level === 'head' || user.user_level === 'director') && (
              <>
                <NavLink
                  to="/travel-order"
                  className={() => {
                    const isTravelRelated =
                      location.pathname.startsWith('/travel-order') || location.pathname === '/rejected';
                    return `flex items-center gap-4 px-3 py-2 rounded-lg transition relative nav-item ${
                      isTravelRelated ? 'nav-item-active bg-blue-100' : 'hover:text-blue-700'
                    }`;
                  }}
                >
                  <span className="relative">
                    <FaBus size={24} />
                    {rejectedCount > 0 && (
                      <span className="absolute -top-1 -right-1 bg-red-600 rounded-full w-3 h-3 border-2 border-white shadow-sm"></span>
                    )}
                  </span>
                  <span>My Travels</span>
                </NavLink>

                {(user?.user_level === 'head' || user?.user_level === 'director') && (
                  <NavLink
                    to="/approve"
                    className={({ isActive }) =>
                      `flex items-center gap-4 px-3 py-2 rounded-lg transition relative ${
                        isActive ? 'bg-blue-100 text-blue-700 font-semibold' : 'text-gray-800 hover:text-blue-700'
                      }`
                    }
                  >
                    <span className="relative">
                      <FaCheckCircle size={24} />
                      {pendingCount > 0 && (
                        <span className="absolute -top-1 -right-1 bg-red-600 rounded-full w-3 h-3 border-2 border-white shadow-sm"></span>
                      )}
                    </span>
                    <span>Travel Approval</span>
                  </NavLink>
                )}

                {user.user_level !== 'director' && (
                  <NavLink
                    to="/liquidation"
                    className={({ isActive }) =>
                      `flex items-center gap-4 px-3 py-2 rounded-lg transition relative ${
                        isActive ? 'bg-blue-100 text-blue-700 font-semibold' : 'text-gray-800 hover:text-blue-700'
                      }`
                    }
                  >
                    <span className="relative">
                      <FaCoins size={24} />
                      {liquidationCount > 0 && (
                        <span className="absolute -top-1 -right-1 bg-red-600 rounded-full w-3 h-3 border-2 border-white shadow-sm"></span>
                      )}
                    </span>
                    <span>Liquidation</span>
                  </NavLink>
                )}

                <NavLink
                  to="/liquidation-approval"
                  className={({ isActive }) =>
                    `flex items-center gap-4 px-3 py-2 rounded-lg transition relative ${
                      isActive ? 'bg-blue-100 text-blue-700 font-semibold' : 'text-gray-800 hover:text-blue-700'
                    }`
                  }
                >
                  <span className="relative">
                    <FaCheckCircle size={24} />
                    {liquidationApprovalCount > 0 && (
                      <span className="absolute -top-1 -right-1 bg-red-600 rounded-full w-3 h-3 border-2 border-white shadow-sm"></span>
                    )}
                  </span>
                  <span>Liquidation Approval</span>
                </NavLink>
              </>
            )}

            {(user?.user_level === 'bookkeeper' || user?.user_level === 'accountant') && (
              <>
                <NavLink
                  to="/liquidation-list"
                  className={({ isActive }) =>
                    `flex items-center gap-4 px-3 py-2 rounded-lg transition relative ${
                      isActive ? 'bg-blue-100 text-blue-700 font-semibold' : 'text-gray-800 hover:text-blue-700'
                    }`
                  }
                >
                  <span className="relative">
                    <FaCheckCircle size={24} />
                    {liquidationApprovalCount > 0 && (
                      <span className="absolute -top-1 -right-1 bg-red-600 rounded-full w-3 h-3 border-2 border-white shadow-sm"></span>
                    )}
                  </span>
                  <span>Liquidation Approval</span>
                </NavLink>
              </>
            )}

            {user?.user_level === 'admin' && (
              <>
                <NavLink
                  to="/admin/employee-travel"
                  className={({ isActive }) =>
                    `flex items-center gap-4 px-3 py-2 rounded-lg transition ${
                      isActive ? 'bg-blue-100 text-blue-700 font-semibold' : 'text-gray-800 hover:text-blue-700'
                    }`
                  }
                >
                  <FaBus size={24} />
                  <span>Employee Travels</span>
                </NavLink>

                <NavLink
                  to="/admin/employee-liquidations"
                  className={({ isActive }) =>
                    `flex items-center gap-4 px-3 py-2 rounded-lg transition ${
                      isActive ? 'bg-blue-100 text-blue-700 font-semibold' : 'text-gray-800 hover:text-blue-700'
                    }`
                  }
                >
                  <FaFileInvoice size={24} />
                  <span>Employee Liquidations</span>
                </NavLink>

                <NavLink
                  to="/admin/user-management"
                  className={({ isActive }) =>
                    `flex items-center gap-4 px-3 py-2 rounded-lg transition ${
                      isActive ? 'bg-blue-100 text-blue-700 font-semibold' : 'text-gray-800 hover:text-blue-700'
                    }`
                  }
                >
                  <FaUser size={24} />
                  <span>User Management</span>
                </NavLink>

                <NavLink
                  to="/admin/reports"
                  className={({ isActive }) =>
                    `flex items-center gap-4 px-3 py-2 rounded-lg transition ${
                      isActive ? 'bg-blue-100 text-blue-700 font-semibold' : 'text-gray-800 hover:text-blue-700'
                    }`
                  }
                >
                  <FaChartBar size={24} />
                  <span>Reports</span>
                </NavLink>
                {/* Utilities Dropdown */}
                <button
                  type="button"
                  onClick={() => setUtilitiesOpen((prev) => !prev)}
                  className={`flex items-center gap-4 px-3 py-2 rounded-lg transition w-full text-left nav-item ${
                    utilitiesOpen ? 'nav-item-active bg-blue-100' : 'hover:text-blue-700'
                  }`}
                  style={{ outline: 'none', border: 'none', background: 'none' }}
                >
                  <FaCog size={24} />
                  <span>Utilities</span>
                  <span className="ml-auto">{utilitiesOpen ? <FaChevronUp size={18} /> : <FaChevronDown size={18} />}</span>
                </button>
                {utilitiesOpen && (
                  <div className="ml-8 flex flex-col gap-1 mt-1">
                    <NavLink
                      to="/admin-funds"
                      className={({ isActive }) =>
                        `flex items-center gap-3 px-3 py-2 rounded-lg transition nav-item ${
                          isActive ? 'nav-item-active bg-blue-50' : 'hover:text-blue-700'
                        }`
                      }
                    >
                      <span>Funds</span>
                    </NavLink>
                    <NavLink
                      to="/admin-transportation"
                      className={({ isActive }) =>
                        `flex items-center gap-3 px-3 py-2 rounded-lg transition nav-item ${
                          isActive ? 'nav-item-active bg-blue-50' : 'hover:text-blue-700'
                        }`
                      }
                    >
                      <span>Transportation</span>
                    </NavLink>
                    <NavLink
                      to="/admin-empposition"
                      className={({ isActive }) =>
                        `flex items-center gap-3 px-3 py-2 rounded-lg transition nav-item ${
                          isActive ? 'nav-item-active bg-blue-50' : 'hover:text-blue-700'
                        }`
                      }
                    >
                      <span>Employee Positions</span>
                    </NavLink>
                  </div>
                )}

                <NavLink
                  to="/admin-audit-log"
                  className={({ isActive }) =>
                    `flex items-center gap-4 px-3 py-2 rounded-lg transition ${
                      isActive ? 'bg-blue-100 text-blue-700 font-semibold' : 'text-gray-800 hover:text-blue-700'
                    }`
                  }
                >
                  <FaPrint size={24} />
                  <span>Audit Log</span>
                </NavLink>

                <NavLink
                  to="/admin-backup"
                  className={({ isActive }) =>
                    `flex items-center gap-4 px-3 py-2 rounded-lg transition ${
                      isActive ? 'bg-blue-100 text-blue-700 font-semibold' : 'text-gray-800 hover:text-blue-700'
                    }`
                  }
                >
                  <FaDatabase size={24} />
                  <span>Backup & Restore</span>
                </NavLink>
              </>
            )}

            {/* Help - Available for all users */}
            <NavLink
              to="/help"
              className={({ isActive }) =>
                `flex items-center gap-4 px-3 py-2 rounded-lg transition ${
                  isActive ? 'bg-blue-100 text-blue-700 font-semibold' : 'text-gray-800 hover:text-blue-700'
                }`
              }
            >
              <FaQuestionCircle size={24} />
              <span>Help</span>
            </NavLink>
          </nav>
        </div>
      </div>
    </aside>
  );
};

export default Sidebar;
