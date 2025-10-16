import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import axios from "../../api/axios";
import Layout from "../../components/Layout";
import AfterTravelReportModal from "../../components/AfterTravelReportModal";
import CertificateOfTravelModal from "../../components/CertificateOfTravelModal";
import CertificateOfAppearanceModal from "../../components/CertificateOfAppearanceModal";
import toast from "react-hot-toast";
// Removed locationFormatter - using direct destination field

export default function EmployeeLiquidation() {
  const [orders, setOrders] = useState([]);
  const [liquidations, setLiquidations] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const navigate = useNavigate();
  
  // Pagination state
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 6;
  
  // Search and filter state
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  
  // Modal states
  const [isAfterTravelReportModalOpen, setIsAfterTravelReportModalOpen] = useState(false);
  const [isCertificateOfTravelModalOpen, setIsCertificateOfTravelModalOpen] = useState(false);
  const [isCertificateOfAppearanceModalOpen, setIsCertificateOfAppearanceModalOpen] = useState(false);
  const [selectedOrder, setSelectedOrder] = useState(null);

  const fetchData = async () => {
    setLoading(true);
    try {
      // Fetch pending liquidations (travel orders needing liquidation)
      const ordersRes = await axios.get("/travel-orders-needing-liquidation/");
      setOrders(ordersRes.data);

      // Fetch submitted liquidations (user's own liquidations)
      const liquidationsRes = await axios.get("/liquidations/");
      setLiquidations(liquidationsRes.data);
    } catch (err) {
      console.error("Fetch error:", err);
      setError("Failed to fetch liquidation data.");
      toast.error("Failed to load liquidation data");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  // Combine all items for unified display
  const allItems = [
    ...orders.map(order => ({ ...order, type: 'pending', id: `pending-${order.id}` })),
    ...liquidations.map(liquidation => ({ 
      ...liquidation, 
      type: 'submitted', 
      id: `submitted-${liquidation.id}`,
      travel_order_id: liquidation.travel_order?.id // Add travel order ID for backend calls
    }))
  ];
  

  // Filtering logic
  const filteredItems = allItems.filter(item => {
    // Handle different data structures for destination
    let locationDisplay = '';
    if (item.type === 'pending') {
      // For pending orders, destination is directly on the item
      locationDisplay = item.destination || '';
    } else if (item.type === 'submitted') {
      // For submitted liquidations, destination might be in travel_order or directly on item
      locationDisplay = item.travel_order?.destination || item.destination || '';
    }
    
    const matchesSearch = 
      locationDisplay?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      (item.travel_order_number || item.travel_order?.travel_order_number || '').toLowerCase().includes(searchTerm.toLowerCase());
    
    const matchesStatus = statusFilter === 'all' || 
      (item.type === 'pending' && statusFilter === 'pending') ||
      (item.type === 'submitted' && item.status?.toLowerCase().includes(statusFilter.toLowerCase()));
    
    return matchesSearch && matchesStatus;
  });

  // Pagination logic
  const totalPages = Math.ceil(filteredItems.length / itemsPerPage);
  const paginatedItems = filteredItems.slice((currentPage - 1) * itemsPerPage, currentPage * itemsPerPage);
  const goToPage = (page) => setCurrentPage(page);

  // Reset to first page when search or filter changes
  useEffect(() => {
    setCurrentPage(1);
  }, [searchTerm, statusFilter]);

  const handleAfterTravelReport = (order) => {
    if (order.type === 'submitted' && order.after_travel_report) {
      // Check if it's rejected (needs editing)
      const isRejected = order.after_travel_report_status === 'reviewer_rejected' || 
                        order.after_travel_report_status === 'bookkeeper_rejected' || 
                        order.after_travel_report_status === 'accountant_rejected';
      
      if (isRejected) {
        // Open modal for editing rejected items
        setSelectedOrder(order);
        setIsAfterTravelReportModalOpen(true);
      } else {
        // Navigate to view page for approved/pending items
        const liquidationId = order.id.replace('submitted-', '');
        navigate(`/view-after-travel-report/${liquidationId}`);
      }
    } else {
      // Open modal for new submissions
      setSelectedOrder(order);
      setIsAfterTravelReportModalOpen(true);
    }
  };

  const handleCertificateOfTravel = (order) => {
    if (order.type === 'submitted' && order.certificate_of_travel) {
      // Check if it's rejected (needs editing)
      const isRejected = order.certificate_of_travel_status === 'reviewer_rejected' || 
                        order.certificate_of_travel_status === 'bookkeeper_rejected' || 
                        order.certificate_of_travel_status === 'accountant_rejected';
      
      if (isRejected) {
        // Open modal for editing rejected items
        setSelectedOrder(order);
        setIsCertificateOfTravelModalOpen(true);
      } else {
        // Navigate to view page for approved/pending items
        const liquidationId = order.id.replace('submitted-', '');
        navigate(`/view-certificate-of-travel-completed/${liquidationId}`);
      }
    } else {
      // Open modal for new submissions
      setSelectedOrder(order);
      setIsCertificateOfTravelModalOpen(true);
    }
  };

  const handleCertificateOfAppearance = (order) => {
    if (order.type === 'submitted' && order.certificate_of_appearance) {
      // Check if it's rejected (needs editing)
      const isRejected = order.certificate_of_appearance_status === 'bookkeeper_rejected' || 
                        order.certificate_of_appearance_status === 'accountant_rejected';
      
      if (isRejected) {
        // Open modal for editing rejected items
        setSelectedOrder(order);
        setIsCertificateOfAppearanceModalOpen(true);
      } else {
        // Navigate to view page for approved/pending items
        const liquidationId = order.id.replace('submitted-', '');
        navigate(`/view-certificate-of-appearance/${liquidationId}`);
      }
    } else {
      // Open modal for new submissions
      setSelectedOrder(order);
      setIsCertificateOfAppearanceModalOpen(true);
    }
  };

  const handleCloseAfterTravelReportModal = async () => {
    setIsAfterTravelReportModalOpen(false);
    setSelectedOrder(null);
    if (fetchData) await fetchData();
  };

  const handleCloseCertificateOfTravelModal = async () => {
    setIsCertificateOfTravelModalOpen(false);
    setSelectedOrder(null);
    if (fetchData) await fetchData();
  };

  const handleCloseCertificateOfAppearanceModal = async () => {
    setIsCertificateOfAppearanceModalOpen(false);
    setSelectedOrder(null);
    if (fetchData) await fetchData();
  };


  const getActionButtons = (item) => {
    const buttons = [];
    
    // Check if liquidation period has expired (3 months from travel end date)
    const isLiquidationExpired = () => {
      const travelEndDate = new Date(item.date_travel_to || item.travel_order?.date_travel_to);
      const threeMonthsAgo = new Date();
      threeMonthsAgo.setDate(threeMonthsAgo.getDate() - 90); // 3 months = ~90 days
      return travelEndDate < threeMonthsAgo;
    };
    
    const isExpired = isLiquidationExpired();
    
    // Check if liquidation components exist for submitted items
    const hasAfterTravelReport = item.type === 'submitted' && item.after_travel_report;
    const hasCertificateOfTravel = item.type === 'submitted' && item.certificate_of_travel;
    const hasCertificateOfAppearance = item.type === 'submitted' && item.certificate_of_appearance;
    
    // Check if components are rejected (need editing)
    const isAfterTravelReportRejected = hasAfterTravelReport && 
      (item.after_travel_report_status === 'reviewer_rejected' || 
       item.after_travel_report_status === 'bookkeeper_rejected' || 
       item.after_travel_report_status === 'accountant_rejected');
    
    const isCertificateOfTravelRejected = hasCertificateOfTravel && 
      (item.certificate_of_travel_status === 'reviewer_rejected' || 
       item.certificate_of_travel_status === 'bookkeeper_rejected' || 
       item.certificate_of_travel_status === 'accountant_rejected');
    
    const isCertificateOfAppearanceRejected = hasCertificateOfAppearance && 
      (item.certificate_of_appearance_status === 'bookkeeper_rejected' || 
       item.certificate_of_appearance_status === 'accountant_rejected');
    
    // After Travel Report button
    buttons.push(
      <button
        key="after-travel-report"
        onClick={() => !isExpired && handleAfterTravelReport(item)}
        disabled={isExpired}
        className={`px-2 py-1 rounded text-xs transition ${
          isExpired
            ? 'bg-gray-100 text-gray-400 border border-gray-300 cursor-not-allowed'
            : hasAfterTravelReport 
              ? isAfterTravelReportRejected
                ? 'bg-orange-100 text-orange-700 border border-orange-300 hover:bg-orange-200'
                : 'bg-blue-100 text-blue-700 border border-blue-300 hover:bg-blue-200'
              : 'bg-white text-blue-800 border border-blue-800 hover:bg-blue-800 hover:text-white'
        }`}
        title={isExpired ? 'Liquidation period has expired (3 months from travel end date)' : ''}
      >
        {hasAfterTravelReport 
          ? isAfterTravelReportRejected 
            ? 'Edit After Travel Report' 
            : 'View After Travel Report'
          : 'After Travel Report'
        }
      </button>
    );

    // Certificate of Travel button
    buttons.push(
      <button
        key="certificate-of-travel"
        onClick={() => !isExpired && handleCertificateOfTravel(item)}
        disabled={isExpired}
        className={`px-2 py-1 rounded text-xs transition ${
          isExpired
            ? 'bg-gray-100 text-gray-400 border border-gray-300 cursor-not-allowed'
            : hasCertificateOfTravel 
              ? isCertificateOfTravelRejected
                ? 'bg-orange-100 text-orange-700 border border-orange-300 hover:bg-orange-200'
                : 'bg-green-100 text-green-700 border border-green-300 hover:bg-green-200'
              : 'bg-white text-green-800 border border-green-800 hover:bg-green-800 hover:text-white'
        }`}
        title={isExpired ? 'Liquidation period has expired (3 months from travel end date)' : ''}
      >
        {hasCertificateOfTravel 
          ? isCertificateOfTravelRejected 
            ? 'Edit Certificate Completed' 
            : 'View Certificate Completed'
          : 'Certificate of Travel Completed'
        }
      </button>
    );

    // Certificate of Appearance button
    buttons.push(
      <button
        key="certificate-of-appearance"
        onClick={() => !isExpired && handleCertificateOfAppearance(item)}
        disabled={isExpired}
        className={`px-2 py-1 rounded text-xs transition ${
          isExpired
            ? 'bg-gray-100 text-gray-400 border border-gray-300 cursor-not-allowed'
            : hasCertificateOfAppearance 
              ? isCertificateOfAppearanceRejected
                ? 'bg-orange-100 text-orange-700 border border-orange-300 hover:bg-orange-200'
                : 'bg-purple-100 text-purple-700 border border-purple-300 hover:bg-purple-200'
              : 'bg-white text-purple-800 border border-purple-800 hover:bg-purple-800 hover:text-white'
        }`}
        title={isExpired ? 'Liquidation period has expired (3 months from travel end date)' : ''}
      >
        {hasCertificateOfAppearance 
          ? isCertificateOfAppearanceRejected 
            ? 'Edit Certificate of Appearance' 
            : 'View Certificate of Appearance'
          : 'Certificate of Appearance'
        }
      </button>
    );

    return buttons;
  };


  return (
    <Layout>
      <div className="max-w-6xl mx-auto p-6 mt-10 bg-white rounded-lg shadow-md">
        <div className="container mx-auto p-6">
          {/* Header */}
          <div className="flex justify-between items-center mb-6">
            <h1 className="text-2xl font-bold text-gray-800">Liquidation Management</h1>
          </div>

          {/* Search and Filter Controls */}
          <div className="mb-6 flex flex-col sm:flex-row gap-4">
            {/* Search Input */}
            <div className="flex-1">
              <input
                type="text"
                placeholder="Search by destination or travel order number..."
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
                <option value="pending">Ready for Liquidation</option>
                <option value="pending">Pending</option>
                <option value="ready for claim">Ready for Claim</option>
                <option value="rejected">Rejected</option>
                <option value="under pre-audit">Under Pre-Audit</option>
                <option value="under final audit">Under Final Audit</option>
              </select>
            </div>
          </div>

          {/* Results Count */}
          <div className="mb-4 text-sm text-gray-600">
            Showing {paginatedItems.length} of {filteredItems.length} liquidation records
            {searchTerm && ` matching "${searchTerm}"`}
            {statusFilter !== 'all' && ` with status "${statusFilter}"`}
          </div>

          {/* Single Unified Table */}
          <div className="overflow-x-auto bg-white shadow rounded-lg">
            <table className="min-w-full table-auto border-collapse">
              <thead className="bg-blue-800">
                <tr>
                  {['Travel Order Number', 'Destination', 'Departure', 'Return', 'Liquidation Requirements'].map((header) => (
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
                    <td colSpan="5" className="text-center text-gray-500 py-8">
                      <div className="inline-block animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
                      <p className="mt-2">Loading...</p>
                    </td>
                  </tr>
                ) : error ? (
                  <tr>
                    <td colSpan="5" className="text-center text-red-500 py-8">
                      {error}
                    </td>
                  </tr>
                ) : paginatedItems.length > 0 ? (
                  paginatedItems.map((item) => {
                    // Check if liquidation period has expired
                    const isLiquidationExpired = () => {
                      const travelEndDate = new Date(item.date_travel_to || item.travel_order?.date_travel_to);
                      const threeMonthsAgo = new Date();
                      threeMonthsAgo.setDate(threeMonthsAgo.getDate() - 90);
                      return travelEndDate < threeMonthsAgo;
                    };
                    
                    const isExpired = isLiquidationExpired();
                    
                    return (
                      <tr key={item.id} className="hover:bg-gray-100">
                        <td className="px-6 py-3 text-sm text-gray-800 border-b">
                          {item.travel_order_number || item.travel_order?.travel_order_number || '—'}
                        </td>
                        <td className="px-6 py-3 text-sm text-gray-800 border-b">
                          {item.type === 'pending' 
                            ? (item.destination || '—')
                            : (item.travel_order?.destination || item.destination || '—')
                          }
                        </td>
                        <td className="px-6 py-3 text-sm text-gray-800 border-b">
                          {item.date_travel_from || item.travel_order?.date_travel_from || '—'}
                        </td>
                        <td className="px-6 py-3 text-sm text-gray-800 border-b">
                          {item.date_travel_to || item.travel_order?.date_travel_to || '—'}
                        </td>
                        <td className="px-6 py-3 text-sm text-gray-800 border-b text-right">
                          <div className="flex gap-2 justify-end">
                            {getActionButtons(item)}
                          </div>
                        </td>
                      </tr>
                    );
                  })
                ) : (
                  <tr>
                    <td colSpan="5" className="text-center text-gray-500 py-8">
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

      {/* Individual Component Modals */}
      {selectedOrder && (
        <>
          <AfterTravelReportModal
            isOpen={isAfterTravelReportModalOpen}
            onClose={handleCloseAfterTravelReportModal}
            order={selectedOrder}
            fetchData={fetchData}
          />
          <CertificateOfTravelModal
            isOpen={isCertificateOfTravelModalOpen}
            onClose={handleCloseCertificateOfTravelModal}
            order={selectedOrder}
            fetchData={fetchData}
          />
          <CertificateOfAppearanceModal
            isOpen={isCertificateOfAppearanceModalOpen}
            onClose={handleCloseCertificateOfAppearanceModal}
            order={selectedOrder}
            fetchData={fetchData}
          />
        </>
      )}
    </Layout>
  );
}
