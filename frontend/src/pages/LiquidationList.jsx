import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import axios from "../api/axios";
import toast from "react-hot-toast";
import Layout from "../components/Layout";
import { useAuth } from "../context/AuthContext";
// Removed locationFormatter - using direct destination field

export default function LiquidationList() {
  const [records, setRecords] = useState([]);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();
  const { user } = useAuth();
  
  // Pagination state
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 6;
  
  // Search and filter state
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');

  const fetchLiquidations = () => {
    setLoading(true);
    axios.get("/liquidations/")
      .then((res) => {
        setRecords(res.data);
      })
      .catch((err) => {
        console.error("Error loading liquidations:", err);
        toast.error("Failed to load liquidation records");
      })
      .finally(() => {
        setLoading(false);
      });
  };

  useEffect(() => {
    fetchLiquidations();
  }, []);

  // Auto-refresh when page becomes visible (user navigates back from review page)
  useEffect(() => {
    const handleVisibilityChange = () => {
      if (!document.hidden) {
        fetchLiquidations();
      }
    };

    document.addEventListener('visibilitychange', handleVisibilityChange);
    return () => document.removeEventListener('visibilitychange', handleVisibilityChange);
  }, []);

  // Filter records to only show liquidations that are not fully completed
  const baseFilteredRecords = records.filter(rec => {
    // Check if all three components are approved by the accountant
    const afterTravelReportApproved = rec.after_travel_report_status === 'accountant_approved';
    const certificateOfTravelApproved = rec.certificate_of_travel_status === 'accountant_approved';
    const certificateOfAppearanceApproved = rec.certificate_of_appearance_status === 'accountant_approved';
    
    // A liquidation is fully completed ONLY when ALL three components are approved by the accountant
    // ALL THREE must be 'accountant_approved' for the liquidation to be considered complete
    const isFullyCompleted = afterTravelReportApproved && certificateOfTravelApproved && certificateOfAppearanceApproved;
    
    
    // Return true to show the liquidation if it's NOT fully completed
    // This means: show the liquidation unless ALL THREE are approved by accountant
    return !isFullyCompleted;
  });

  // Additional filtering for search and status
  const filteredRecords = baseFilteredRecords.filter(rec => {
    const matchesSearch = 
      rec.travel_order?.travel_order_number?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      rec.uploaded_by_name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      rec.travel_order?.destination?.toLowerCase().includes(searchTerm.toLowerCase());
    
    const matchesStatus = statusFilter === 'all' || 
      rec.status?.toLowerCase().includes(statusFilter.toLowerCase());
    
    return matchesSearch && matchesStatus;
  });

  // Debug summary

  // Pagination logic
  const totalPages = Math.ceil(filteredRecords.length / itemsPerPage);
  const paginatedItems = filteredRecords.slice((currentPage - 1) * itemsPerPage, currentPage * itemsPerPage);
  const goToPage = (page) => setCurrentPage(page);

  // Reset to first page when search or filter changes
  useEffect(() => {
    setCurrentPage(1);
  }, [searchTerm, statusFilter]);

  // Debug: Log completed liquidations (for development)
  useEffect(() => {
    if (records.length > 0) {
      const completedLiquidations = records.filter(rec => {
        const afterTravelReportApproved = rec.after_travel_report_status === 'accountant_approved';
        const certificateOfTravelApproved = rec.certificate_of_travel_status === 'accountant_approved';
        const certificateOfAppearanceApproved = rec.certificate_of_appearance_status === 'accountant_approved';
        const isFullyCompleted = afterTravelReportApproved && certificateOfTravelApproved && certificateOfAppearanceApproved;
        return isFullyCompleted;
      });
      
      if (completedLiquidations.length > 0) {
        console.log(`Found ${completedLiquidations.length} completed liquidations that will be hidden from the list:`, 
          completedLiquidations.map(rec => ({
            id: rec.id,
            travel_order_number: rec.travel_order?.travel_order_number,
            after_travel_report_status: rec.after_travel_report_status,
            certificate_of_travel_status: rec.certificate_of_travel_status,
            certificate_of_appearance_status: rec.certificate_of_appearance_status
          }))
        );
      }
    }
  }, [records]);


  return (
    <Layout>
      <div className="max-w-6xl mx-auto p-6 mt-10 bg-white rounded-lg shadow-md">
        <div className="container mx-auto p-6">
          {/* Header */}
          <div className="flex justify-between items-center mb-6">
            <h1 className="text-2xl font-bold text-gray-800">Liquidation Records</h1>
          </div>

          {/* Search and Filter Controls */}
          <div className="mb-6 flex flex-col sm:flex-row gap-4">
            {/* Search Input */}
            <div className="flex-1">
              <input
                type="text"
                placeholder="Search by travel order number, submitted by, or destination..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full px-4 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              />
            </div>
            
            {/* Status Filter */}
            <div className="sm:w-48">
              <select
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
                className="w-full px-4 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              >
                <option value="all">All Status</option>
                <option value="pending">Pending</option>
                <option value="under pre-audit">Under Pre-Audit</option>
                <option value="under final audit">Under Final Audit</option>
                <option value="ready for claim">Ready for Claim</option>
                <option value="rejected">Rejected</option>
              </select>
            </div>
          </div>

          {/* Results Count */}
          <div className="mb-4 text-sm text-gray-600">
            Showing {paginatedItems.length} of {filteredRecords.length} liquidations
            {searchTerm && ` matching "${searchTerm}"`}
            {statusFilter !== 'all' && ` with status "${statusFilter}"`}
            <span className="block text-xs text-gray-500 mt-1">
              (Liquidations with all components approved by accountant are automatically hidden)
            </span>
          </div>

          {/* Table */}
          <div className="overflow-x-auto bg-white shadow rounded-lg">
            <table className="min-w-full table-auto border-collapse">
              <thead className="bg-blue-800">
                <tr>
                  {['Travel Order #', 'Submitted By', 'Destination', 'Departure', 'Return', 'Components Status', 'Actions'].map((header) => (
                    <th
                      key={header}
                      className={`px-6 py-3 text-sm font-semibold text-white border-b ${header === 'Actions' ? 'text-right' : 'text-left'}`}
                    >
                      {header}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {loading ? (
                  <tr>
                    <td colSpan="7" className="text-center text-gray-500 py-8">
                      <div className="inline-block animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
                      <p className="mt-2">Loading liquidations...</p>
                    </td>
                  </tr>
                ) : paginatedItems.length > 0 ? (
                  paginatedItems.map((rec) => (
                    <tr key={rec.id} className="hover:bg-gray-100">
                      <td className="px-6 py-3 text-sm text-gray-800 border-b">
                        {rec.travel_order?.travel_order_number || "N/A"}
                      </td>
                      <td className="px-6 py-3 text-sm text-gray-800 border-b">
                        {rec.uploaded_by_name || "N/A"}
                      </td>
                      <td className="px-6 py-3 text-sm text-gray-800 border-b">
                        {rec.travel_order?.destination || "N/A"}
                      </td>
                      <td className="px-6 py-3 text-sm text-gray-800 border-b">
                        {rec.travel_order?.date_travel_from || "N/A"}
                      </td>
                      <td className="px-6 py-3 text-sm text-gray-800 border-b">
                        {rec.travel_order?.date_travel_to || "N/A"}
                      </td>
                      <td className="px-6 py-3 text-sm text-gray-800 border-b">
                        <div className="space-y-1">
                          {/* After Travel Report Status */}
                          <div className="flex items-center gap-2">
                            <span className="text-xs font-medium text-gray-600 w-20">ATR:</span>
                            <span className={`px-2 py-1 rounded text-xs font-medium ${
                              rec.after_travel_report_status === 'accountant_approved' ? 'bg-green-100 text-green-800' :
                              rec.after_travel_report_status === 'accountant_rejected' ? 'bg-red-100 text-red-800' :
                              rec.after_travel_report_status === 'bookkeeper_approved' ? 'bg-blue-100 text-blue-800' :
                              rec.after_travel_report_status === 'bookkeeper_rejected' ? 'bg-orange-100 text-orange-800' :
                              rec.after_travel_report_status === 'reviewer_approved' ? 'bg-purple-100 text-purple-800' :
                              rec.after_travel_report_status === 'reviewer_rejected' ? 'bg-pink-100 text-pink-800' :
                              'bg-gray-100 text-gray-800'
                            }`}>
                              {rec.after_travel_report_status ? rec.after_travel_report_status.replace('_', ' ') : 'Not Submitted'}
                            </span>
                          </div>
                          
                          {/* Certificate of Travel Status */}
                          <div className="flex items-center gap-2">
                            <span className="text-xs font-medium text-gray-600 w-20">COT:</span>
                            <span className={`px-2 py-1 rounded text-xs font-medium ${
                              rec.certificate_of_travel_status === 'accountant_approved' ? 'bg-green-100 text-green-800' :
                              rec.certificate_of_travel_status === 'accountant_rejected' ? 'bg-red-100 text-red-800' :
                              rec.certificate_of_travel_status === 'bookkeeper_approved' ? 'bg-blue-100 text-blue-800' :
                              rec.certificate_of_travel_status === 'bookkeeper_rejected' ? 'bg-orange-100 text-orange-800' :
                              rec.certificate_of_travel_status === 'reviewer_approved' ? 'bg-purple-100 text-purple-800' :
                              rec.certificate_of_travel_status === 'reviewer_rejected' ? 'bg-pink-100 text-pink-800' :
                              'bg-gray-100 text-gray-800'
                            }`}>
                              {rec.certificate_of_travel_status ? rec.certificate_of_travel_status.replace('_', ' ') : 'Not Submitted'}
                            </span>
                          </div>
                          
                          {/* Certificate of Appearance Status */}
                          <div className="flex items-center gap-2">
                            <span className="text-xs font-medium text-gray-600 w-20">COA:</span>
                            <span className={`px-2 py-1 rounded text-xs font-medium ${
                              rec.certificate_of_appearance_status === 'accountant_approved' ? 'bg-green-100 text-green-800' :
                              rec.certificate_of_appearance_status === 'accountant_rejected' ? 'bg-red-100 text-red-800' :
                              rec.certificate_of_appearance_status === 'bookkeeper_approved' ? 'bg-blue-100 text-blue-800' :
                              rec.certificate_of_appearance_status === 'bookkeeper_rejected' ? 'bg-orange-100 text-orange-800' :
                              'bg-gray-100 text-gray-800'
                            }`}>
                              {rec.certificate_of_appearance_status ? rec.certificate_of_appearance_status.replace('_', ' ') : 'Not Submitted'}
                            </span>
                          </div>
                        </div>
                      </td>
                      <td className="px-6 py-3 text-sm text-gray-800 border-b text-right">
                        <button
                          onClick={() => {
                            const userRole = localStorage.getItem("user_level") || user?.user_level;
                            
                            if (userRole === "bookkeeper") {
                              navigate(`/liquidation/bookkeeper/${rec.id}`);
                            } else if (userRole === "accountant") {
                              navigate(`/liquidation/accountant/${rec.id}`);
                            } else {
                              toast.error(`No valid role found. Current role: ${userRole}. Please try logging in again.`);
                            }
                          }}
                          className="bg-white text-blue-800 border border-blue-800 px-4 py-2 rounded-md hover:bg-blue-800 hover:text-white transition"
                        >
                          View
                        </button>
                      </td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td colSpan="7" className="text-center text-gray-500 py-8">
                      No liquidation records found.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
            
            {/* Pagination Controls */}
            {totalPages > 1 && (
              <div className="flex justify-end items-center gap-2 px-6 py-4">
                <button
                  onClick={() => goToPage(currentPage - 1)}
                  disabled={currentPage === 1}
                  className="px-3 py-1 rounded border text-sm disabled:opacity-50"
                >
                  Prev
                </button>
                {Array.from({ length: totalPages }, (_, i) => i + 1).map((page) => (
                  <button
                    key={page}
                    onClick={() => goToPage(page)}
                    className={`px-3 py-1 rounded border text-sm ${page === currentPage ? 'bg-blue-800 text-white border-blue-800' : 'bg-white text-blue-800 border-blue-200 hover:bg-blue-50'}`}
                  >
                    {page}
                  </button>
                ))}
                <button
                  onClick={() => goToPage(currentPage + 1)}
                  disabled={currentPage === totalPages}
                  className="px-3 py-1 rounded border text-sm disabled:opacity-50"
                >
                  Next
                </button>
              </div>
            )}
          </div>
        </div>
      </div>
    </Layout>
  );
}