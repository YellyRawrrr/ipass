import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from '../../api/axios';
import Layout from '../../components/Layout';
import TravelOrderForm from '../../components/TravelOrderForm';
// Removed locationFormatter - using direct destination field

export default function MyTravels() {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();
  // Pagination state
  const [currentPage, setCurrentPage] = useState(1);
  const ordersPerPage = 6;
  
  // Amend functionality state
  const [isAmendFormOpen, setIsAmendFormOpen] = useState(false);
  const [orderToAmend, setOrderToAmend] = useState(null);
  
  // Edit functionality state
  const [isEditFormOpen, setIsEditFormOpen] = useState(false);
  const [orderToEdit, setOrderToEdit] = useState(null);
  
  // Search and filter state
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  
  // Add new travel modal state
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);

  const fetchOrders = async () => {
    setLoading(true);
    try {
      const response = await axios.get('/my-travel-orders/');
      setOrders(response.data);
    } catch (error) {
      console.error('Error fetching travel orders:', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchOrders();
  }, []);

  // Filtering logic
  const filteredOrders = orders.filter(order => {
    const locationDisplay = order.destination;
    const matchesSearch = 
      locationDisplay?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      order.travel_order_number?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      order.rejection_comment?.toLowerCase().includes(searchTerm.toLowerCase());
    
    const matchesStatus = statusFilter === 'all' || 
      order.status?.toLowerCase().includes(statusFilter.toLowerCase());
    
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

  const handleViewOrder = (order) => {
    navigate(`/travel-order/view/${order.id}`);
  };

  const handleAmendOrder = (order) => {
    setOrderToAmend(order);
    setIsAmendFormOpen(true);
  };

  const handleCloseAmendForm = () => {
    setIsAmendFormOpen(false);
    setOrderToAmend(null);
  };

  const handleAmendSuccess = async () => {
    await fetchOrders(); // Refresh the orders list
    handleCloseAmendForm();
  };

  const handleEditOrder = (order) => {
    setOrderToEdit(order);
    setIsEditFormOpen(true);
  };

  const handleCloseEditForm = () => {
    setIsEditFormOpen(false);
    setOrderToEdit(null);
  };

  const handleEditSuccess = async () => {
    await fetchOrders(); // Refresh the orders list
    handleCloseEditForm();
  };

  const handleAddOrder = () => setIsAddModalOpen(true);
  
  const handleCloseAddModal = async () => {
    setIsAddModalOpen(false);
    await fetchOrders(); // Refresh the orders list
  };

  const getActionButtons = (order) => {
    const buttons = [];
    
    // View button - always available
    buttons.push(
      <button
        key="view"
        onClick={() => handleViewOrder(order)}
        className="bg-white text-blue-800 border border-blue-800 px-4 py-2 rounded-md hover:bg-blue-800 hover:text-white transition"
      >
        View
      </button>
    );

    // Edit & Resubmit button - for rejected orders
    if (order.status?.toLowerCase().includes('rejected')) {
      buttons.push(
        <button
          key="edit"
          onClick={() => handleEditOrder(order)}
          className="bg-white text-orange-800 border border-orange-800 px-4 py-2 rounded-md hover:bg-orange-800 hover:text-white transition"
        >
          Resubmit
        </button>
      );
    }

    // Amend button - for orders with travel order number
    if (order.travel_order_number) {
      buttons.push(
        <button
          key="amend"
          onClick={() => handleAmendOrder(order)}
          className="bg-white text-green-800 border border-green-800 px-4 py-2 rounded-md hover:bg-green-800 hover:text-white transition"
        >
          Amend
        </button>
      );
    }

    return buttons;
  };

  return (
    <Layout>
      <div className="max-w-6xl mx-auto p-6 mt-10 bg-white rounded-lg shadow-md">
        <div className="container mx-auto p-6">
          {/* Header */}
          <div className="flex justify-between items-center mb-6">
            <h1 className="text-2xl font-bold text-gray-800">My Travel Orders</h1>
            <button
              onClick={handleAddOrder}
              className="bg-blue-800 text-white py-2 px-4 rounded-lg text-sm font-semibold hover:bg-blue-700 transition"
            >
              + Add New Travel
            </button>
          </div>

          {/* Search and Filter Controls */}
          <div className="mb-6 flex flex-col sm:flex-row gap-4">
            {/* Search Input */}
            <div className="flex-1">
              <input
                type="text"
                placeholder="Search by destination, travel order number, or rejection comment..."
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
            Showing {paginatedOrders.length} of {filteredOrders.length} travel orders
            {searchTerm && ` matching "${searchTerm}"`}
            {statusFilter !== 'all' && ` with status "${statusFilter}"`}
          </div>

          {/* Single Unified Table */}
          <div className="overflow-x-auto bg-white shadow rounded-lg">
            <table className="min-w-full table-auto border-collapse">
              <thead className="bg-blue-800">
                <tr>
                  {['Travel Order Number', 'Destination', 'Departure', 'Return', 'Status', 'Rejection Comment', 'Actions'].map((header) => (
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
                      <p className="mt-2">Loading travel orders...</p>
                    </td>
                  </tr>
                ) : paginatedOrders.length > 0 ? (
                  paginatedOrders.map((order) => (
                    <tr key={order.id} className="hover:bg-gray-100">
                      <td className="px-6 py-3 text-sm text-gray-800 border-b">{order.travel_order_number || '—'}</td>
                      <td className="px-6 py-3 text-sm text-gray-800 border-b">{order.destination}</td>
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
                      <td className="px-6 py-3 text-sm text-gray-800 border-b">
                        {order.rejection_comment || '—'}
                      </td>
                      <td className="px-6 py-3 text-sm text-gray-800 border-b text-right">
                        <div className="flex gap-2 justify-end">
                          {getActionButtons(order)}
                        </div>
                      </td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td colSpan="7" className="text-center text-gray-500 py-8">
                      No travel orders found.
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
      
      {/* Amend Travel Order Form */}
      {isAmendFormOpen && (
        <TravelOrderForm
          isOpen={isAmendFormOpen}
          onClose={handleCloseAmendForm}
          fetchOrders={fetchOrders}
          mode="amend"
          existingOrder={orderToAmend}
        />
      )}

      {/* Edit Travel Order Form */}
      {isEditFormOpen && (
        <TravelOrderForm
          isOpen={isEditFormOpen}
          onClose={handleCloseEditForm}
          fetchOrders={fetchOrders}
          mode="edit"
          existingOrder={orderToEdit}
          onRemoveRejected={(id) => {
            setOrders(prev => prev.filter(order => order.id !== id));
          }}
        />
      )}

      {/* Add New Travel Order Form */}
      {isAddModalOpen && (
        <TravelOrderForm
          isOpen={isAddModalOpen}
          onClose={handleCloseAddModal}
          fetchOrders={fetchOrders}
        />
      )}
    </Layout>
  );
}
