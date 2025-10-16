import React, { useState, useEffect } from 'react';
import Layout from '../../components/Layout'
import axios from '../../api/axios';
import { useNavigate } from 'react-router-dom';
// Removed locationFormatter - using direct destination field
import { FaCalendarAlt, FaTimes } from 'react-icons/fa';

const EmployeeTravel = () => {
    const [orders, setOrders] = useState([]);
    // Pagination state
    const [currentPage, setCurrentPage] = useState(1);
    const navigate = useNavigate();
    const ordersPerPage = 6;
    
    // Search and filter state
    const [searchTerm, setSearchTerm] = useState('');
    const [statusFilter, setStatusFilter] = useState('all');
    
    // Records modal state
    const [showRecordsModal, setShowRecordsModal] = useState(false);
    const [selectedYear, setSelectedYear] = useState(new Date().getFullYear());
    const [yearlyRecords, setYearlyRecords] = useState([]);
    
      const fetchOrders = async () => {
        try {
          const response = await axios.get('/admin/travels/');
          setOrders(response.data);
        } catch (error) {
          console.error('Error fetching users:', error);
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
        (order.travel_order_number || '').toLowerCase().includes(searchTerm.toLowerCase()) ||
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

    // Dummy handleViewOrder for now (should be implemented as needed)
    const handleViewOrder = (order) => {
      navigate(`/travel-order/view/${order.id}`);
    };

    // Records modal functions
    const handleOpenRecords = () => {
      setShowRecordsModal(true);
      filterRecordsByYear(selectedYear);
    };

    const handleCloseRecords = () => {
      setShowRecordsModal(false);
    };

    const filterRecordsByYear = (year) => {
      const filtered = orders.filter(order => {
        const travelDate = new Date(order.date_travel_from);
        return travelDate.getFullYear() === year;
      });
      setYearlyRecords(filtered);
    };

    const handleYearChange = (year) => {
      setSelectedYear(year);
      filterRecordsByYear(year);
    };

    // Get available years from orders
    const getAvailableYears = () => {
      const years = new Set();
      orders.forEach(order => {
        if (order.date_travel_from) {
          const year = new Date(order.date_travel_from).getFullYear();
          years.add(year);
        }
      });
      return Array.from(years).sort((a, b) => b - a);
    };
    
  return (
    <Layout>
      <div className="max-w-6xl mx-auto p-6 mt-10 bg-white rounded-lg shadow-md">
        <div className="flex justify-between items-center mb-8">
          <h1 className="text-2xl font-semibold text-gray-800">Employee Travels</h1>
          <button
            onClick={handleOpenRecords}
            className="inline-flex items-center bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-md transition-colors"
          >
            <FaCalendarAlt className="mr-2" />
            Records
          </button>
        </div>
        
        {/* Search and Filter Controls */}
        <div className="mb-6 flex flex-col sm:flex-row gap-4">
          {/* Search Input */}
          <div className="flex-1">
            <input
              type="text"
              placeholder="Search by destination, travel order number, or prepared by..."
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
                  
        <div className="overflow-x-auto bg-white shadow-md rounded-lg">
          <table className="min-w-full table-auto">
            <thead className="bg-blue-800">
              <tr>
                {['Travel Order No.', 'Prepared by', 'Destination', 'Departure', 'Return','Status','Actions'].map((header) => (
                  <th
                    key={header}
                    className={`px-6 py-3 text-sm font-semibold text-white border-b ${
                      header === 'Actions' ? 'text-right' : 'text-left'
                    }`}
                  >
                    {header}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {paginatedOrders.length > 0 ? (
                paginatedOrders.map((order) => (
                  <tr key={order.id} className="hover:bg-gray-50">
                    <td className="px-6 py-3 text-sm text-gray-800 border-b">{order.travel_order_number}</td>
                    <td className="px-6 py-3 text-sm text-gray-800 border-b">{order.prepared_by_name}</td>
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
                    <td className="px-6 py-4 text-sm text-gray-800 border-b text-right">
                      <button
                        onClick={() => handleViewOrder(order)}
                        className="bg-white text-blue-800 border border-blue-800 px-4 py-1.5 rounded-md hover:bg-blue-800 hover:text-white transition"
                      >
                        View
                      </button>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan="7" className="text-center text-gray-500 py-8">
                    No orders found.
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

        {/* Records Modal */}
        {showRecordsModal && (
          <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
            <div className="bg-white rounded-lg w-full max-w-5xl max-h-[85vh] overflow-hidden">
              {/* Modal Header */}
              <div className="px-6 py-4 border-b">
                <div className="flex justify-between items-center">
                  <h2 className="text-lg font-semibold text-gray-800">Travel Records by Year</h2>
                  <button
                    onClick={handleCloseRecords}
                    className="text-gray-400 hover:text-gray-600"
                  >
                    <FaTimes className="w-5 h-5" />
                  </button>
                </div>
              </div>

              {/* Year Selector */}
              <div className="px-6 py-4 border-b bg-gray-50">
                <div className="flex items-center gap-3">
                  <label className="text-sm text-gray-600">Year:</label>
                  <select
                    value={selectedYear}
                    onChange={(e) => handleYearChange(parseInt(e.target.value))}
                    className="px-3 py-1 border border-gray-300 rounded text-sm"
                  >
                    {getAvailableYears().map(year => (
                      <option key={year} value={year}>{year}</option>
                    ))}
                  </select>
                  <span className="text-sm text-gray-500">
                    {yearlyRecords.length} record{yearlyRecords.length !== 1 ? 's' : ''}
                  </span>
                </div>
              </div>

              {/* Records Table */}
              <div className="overflow-auto max-h-96">
                <table className="min-w-full">
                  <thead className="bg-gray-50">
                    <tr>
                      {['Travel Order No.', 'Prepared by', 'Destination', 'Departure', 'Return', 'Status'].map((header) => (
                        <th
                          key={header}
                          className="px-4 py-3 text-xs font-medium text-gray-500 uppercase tracking-wider text-left"
                        >
                          {header}
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody className="bg-white divide-y divide-gray-200">
                    {yearlyRecords.length > 0 ? (
                      yearlyRecords.map((order) => (
                        <tr key={order.id} className="hover:bg-gray-50">
                          <td className="px-4 py-3 text-sm text-gray-900">{order.travel_order_number}</td>
                          <td className="px-4 py-3 text-sm text-gray-900">{order.prepared_by_name}</td>
                          <td className="px-4 py-3 text-sm text-gray-900">{order.destination}</td>
                          <td className="px-4 py-3 text-sm text-gray-900">{order.date_travel_from}</td>
                          <td className="px-4 py-3 text-sm text-gray-900">{order.date_travel_to}</td>
                          <td className="px-4 py-3 text-sm">
                            <span
                              className={`px-2 py-1 rounded-full text-xs ${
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
                        </tr>
                      ))
                    ) : (
                      <tr>
                        <td colSpan="6" className="px-4 py-8 text-center text-gray-500 text-sm">
                          No travel records found for {selectedYear}.
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>

              {/* Modal Footer */}
              <div className="px-6 py-3 border-t bg-gray-50">
                <button
                  onClick={handleCloseRecords}
                  className="px-4 py-2 bg-gray-600 hover:bg-gray-700 text-white text-sm rounded"
                >
                  Close
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </Layout>
  )
}

export default EmployeeTravel
