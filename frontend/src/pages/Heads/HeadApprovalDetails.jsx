import { useEffect, useState } from 'react';
import axios from '../../api/axios';
import { useNavigate } from 'react-router-dom';
import Layout from '../../components/Layout';
// Removed locationFormatter - using direct destination field

export default function HeadApprovalDetails() {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();
  
  // Pagination state
  const [currentPage, setCurrentPage] = useState(1);
  const ordersPerPage = 6;
  
  // Search and filter state
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');

  const fetchOrders = async () => {
    setLoading(true);
    try {
      const res = await axios.get('/my-pending-approvals/');
      console.log("=== API RESPONSE DEBUG ===");
      console.log("Fetched orders data:", res.data);
      console.log("Number of orders:", res.data.length);
      
      if (res.data.length > 0) {
        const sampleOrder = res.data[0];
        console.log("Sample order structure:", sampleOrder);
        console.log("Sample order keys:", Object.keys(sampleOrder));
        console.log("Sample order destination:", sampleOrder.destination);
        console.log("Sample order destination type:", typeof sampleOrder.destination);
        console.log("Sample order itinerary:", sampleOrder.itinerary);
        console.log("Sample order itinerary type:", typeof sampleOrder.itinerary);
        console.log("Sample order itinerary length:", sampleOrder.itinerary?.length);
      }
      setOrders(res.data);
    } catch (e) {
      console.error("Failed to fetch orders:", e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchOrders();
  }, []);

  // Helper function to get destination display
  const getDestinationDisplay = (order) => {
    console.log("=== getDestinationDisplay DEBUG ===");
    console.log("Order object:", order);
    console.log("Order destination:", order?.destination);
    console.log("Order destination type:", typeof order?.destination);
    console.log("Order itinerary:", order?.itinerary);
    
    if (!order) {
      console.log("No order provided - returning N/A");
      return "N/A";
    }
    
    // First, try to use the main destination field
    if (order.destination && String(order.destination).trim() !== "") {
      console.log("✓ Using main destination:", order.destination);
      return String(order.destination);
    }
    
    // If no main destination, try to get destination from itinerary
    if (order.itinerary && Array.isArray(order.itinerary) && order.itinerary.length > 0) {
      const firstItinerary = order.itinerary[0];
      console.log("First itinerary:", firstItinerary);
      if (firstItinerary && firstItinerary.destination && String(firstItinerary.destination).trim() !== "") {
        console.log("✓ Using itinerary destination:", firstItinerary.destination);
        return String(firstItinerary.destination);
      }
    }
    
    console.log("✗ No destination found - returning N/A");
    return "N/A";
  };

  // Filtering logic
  const filteredOrders = orders.filter(order => {
    const destinationText = getDestinationDisplay(order);
    const matchesSearch = 
      destinationText.toLowerCase().includes(searchTerm.toLowerCase()) ||
      (order.prepared_by_name || '').toLowerCase().includes(searchTerm.toLowerCase());
    
    const matchesStatus = statusFilter === 'all' || 
      (order.status || '').toLowerCase().includes(statusFilter.toLowerCase());
    
    return matchesSearch && matchesStatus;
  });

  // Pagination logic
  const totalPages = Math.ceil(filteredOrders.length / ordersPerPage);
  const paginatedOrders = filteredOrders.slice((currentPage - 1) * ordersPerPage, currentPage * ordersPerPage);
  const goToPage = (page) => setCurrentPage(page);

  // Reset to first page when search or filter changes
  useEffect(() => {
    setCurrentPage(1);
  }, [searchTerm, statusFilter]);

  const handleView = (order) => {
    navigate(`/head-approval/view/${order.id}`, { state: { order } });
  };

  return (
    <Layout>
      <div className="max-w-6xl mx-auto p-6 mt-10 bg-white rounded-lg shadow-md">
        <div className="container mx-auto p-6">
          {/* Header */}
          <div className="flex justify-between items-center mb-6">
            <h1 className="text-2xl font-bold text-gray-800">Pending Approvals</h1>
          </div>

          {/* Search and Filter Controls */}
          <div className="mb-6 flex flex-col sm:flex-row gap-4">
            {/* Search Input */}
            <div className="flex-1">
              <input
                type="text"
                placeholder="Search by destination or prepared by..."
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
                <option value="travel request is placed">Travel request is placed</option>
                <option value="the travel order has been approved by the csc head">Approved by the CSC head</option>
                <option value="the travel order has been rejected by the csc head.">Rejected by the CSC head</option>
                <option value="the travel order has been approved by the po head">Approved by the PO head</option>
                <option value="the travel order has been rejected by the po head">Rejected by the PO head</option>
                <option value="the travel order has been approved by the tmsd chief">Approved by the TMSD chief</option>
                <option value="the travel order has been rejected by the tmsd chief">Rejected by the TMSD chief</option>
                <option value="the travel order has been approved by the afsd chief">Approved by the AFSD chief</option>
                <option value="the travel order has been rejected by the afsd chief">Rejected by the AFSD Chief</option>
                <option value="the travel order has been approved by the regional director">Approved by the Regional Director</option>
                <option value="the travel order has been rejected by the regional director">Rejected by the Regional Director</option>
              </select>
            </div>
          </div>

          {/* Results Count */}
          <div className="mb-4 text-sm text-gray-600">
            Showing {paginatedOrders.length} of {filteredOrders.length} approval requests
            {searchTerm && ` matching "${searchTerm}"`}
            {statusFilter !== 'all' && ` with status "${statusFilter}"`}
          </div>

          {/* Single Unified Table */}
          <div className="overflow-x-auto bg-white shadow rounded-lg">
            <table className="min-w-full table-auto border-collapse">
              <thead className="bg-blue-800">
                <tr>
                  {['Prepared by', 'Destination', 'Departure', 'Return', 'Status', 'Actions'].map((header) => (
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
                    <td colSpan="6" className="text-center text-gray-500 py-8">
                      <div className="inline-block animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
                      <p className="mt-2">Loading...</p>
                    </td>
                  </tr>
                ) : paginatedOrders.length > 0 ? (
                  paginatedOrders.map((order) => (
                    <tr key={order.id} className="hover:bg-gray-100">
                      <td className="px-6 py-3 text-sm text-gray-800 border-b">{order.prepared_by_name}</td>
                      <td className="px-6 py-3 text-sm text-gray-800 border-b">{getDestinationDisplay(order)}</td>
                      <td className="px-6 py-3 text-sm text-gray-800 border-b">{order.date_travel_from}</td>
                      <td className="px-6 py-3 text-sm text-gray-800 border-b">{order.date_travel_to}</td>
                      <td className="px-6 py-3 text-sm text-gray-800 border-b">
                        <span
                          className={`px-2 py-1 rounded text-xs font-medium ${
                            order.status?.toLowerCase().includes('the travel order has been approved by the regional director')
                              ? 'bg-green-100 text-green-800'
                              : order.status?.toLowerCase().includes('rejected')
                              ? 'bg-red-100 text-red-800'
                              : order.status?.toLowerCase().includes('approved')
                              ? 'bg-blue-100 text-blue-800'
                              : 'bg-yellow-100 text-yellow-800'
                          }`}
                        >
                          {order.status?.replace('The travel order has been ', '').replace('the travel order has been ', '')}
                        </span>
                      </td>
                      <td className="px-6 py-3 text-sm text-gray-800 border-b text-right">
                        <div className="flex gap-2 justify-end">
                          <button
                            onClick={() => handleView(order)}
                            className="bg-white text-blue-800 border border-blue-800 px-4 py-2 rounded-md hover:bg-blue-800 hover:text-white transition"
                          >
                            View
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td colSpan="6" className="text-center text-gray-500 py-8">
                      No approval requests found.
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
