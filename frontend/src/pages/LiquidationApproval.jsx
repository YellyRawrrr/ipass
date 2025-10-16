import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { useNavigate } from 'react-router-dom';
import axios from '../api/axios';
import toast from 'react-hot-toast';
import Layout from '../components/Layout';
// Removed locationFormatter - using direct destination field

const LiquidationApproval = () => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [liquidations, setLiquidations] = useState([]);
  const [loading, setLoading] = useState(true);
  const [statusFilter, setStatusFilter] = useState('pending_review');

  useEffect(() => {
    fetchLiquidations();
  }, [statusFilter]);

  const fetchLiquidations = async () => {
    try {
      setLoading(true);
      const response = await axios.get(`/liquidation-reviewer/?status=${statusFilter}`);
      setLiquidations(response.data);
    } catch (error) {
      console.error('Error fetching liquidations:', error);
      toast.error('Failed to fetch liquidations');
    } finally {
      setLoading(false);
    }
  };

  const handleView = (liquidation) => {
    navigate(`/liquidation-approval/view/${liquidation.id}`, { state: { liquidation } });
  };

  const getStatusBadge = (status) => {
    const statusConfig = {
      'pending_review': { color: 'bg-yellow-100 text-yellow-800', text: 'Pending Review' },
      'reviewer_approved': { color: 'bg-green-100 text-green-800', text: 'Approved' },
      'reviewer_rejected': { color: 'bg-red-100 text-red-800', text: 'Rejected' },
      'bookkeeper_approved': { color: 'bg-blue-100 text-blue-800', text: 'Bookkeeper Approved' },
      'bookkeeper_rejected': { color: 'bg-red-100 text-red-800', text: 'Bookkeeper Rejected' },
      'accountant_approved': { color: 'bg-purple-100 text-purple-800', text: 'Accountant Approved' },
      'accountant_rejected': { color: 'bg-red-100 text-red-800', text: 'Accountant Rejected' },
    };
    
    const config = statusConfig[status] || { color: 'bg-gray-100 text-gray-800', text: status };
    return (
      <span className={`px-2 py-1 rounded-full text-xs font-medium ${config.color}`}>
        {config.text}
      </span>
    );
  };

  const getComponentStatus = (component) => {
    if (!component) return null;
    return getStatusBadge(component.status);
  };

  const canReview = (component) => {
    return component && component.status === 'pending_review';
  };

  if (loading) {
    return (
      <Layout>
        <div className="max-w-6xl mx-auto p-6 mt-10 bg-white rounded-lg shadow-md">
          <div className="container mx-auto p-6">
            <div className="flex justify-center items-center h-64">
              <div className="inline-block animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
              <p className="mt-2 ml-2">Loading...</p>
            </div>
          </div>
        </div>
      </Layout>
    );
  }

  return (
    <Layout>
      <div className="max-w-6xl mx-auto p-6 mt-10 bg-white rounded-lg shadow-md">
        <div className="container mx-auto p-6">
          {/* Header */}
          <div className="flex justify-between items-center mb-6">
            <h1 className="text-2xl font-bold text-gray-800">Liquidation Approval</h1>
          </div>

          {/* Search and Filter Controls */}
          <div className="mb-6 flex flex-col sm:flex-row gap-4">
            {/* Search Input */}
            <div className="flex-1">
              <input
                type="text"
                placeholder="Search by travel order number, employee, or destination..."
                className="w-full px-4 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                disabled
              />
            </div>
            
            {/* Status Filter */}
            <div className="sm:w-48">
              <select
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
                className="w-full px-4 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              >
                <option value="pending_review">Pending Review</option>
                <option value="reviewer_approved">Approved</option>
                <option value="reviewer_rejected">Rejected</option>
              </select>
            </div>
          </div>

          {/* Results Count */}
          <div className="mb-4 text-sm text-gray-600">
            Showing {liquidations.length} liquidation requests
            {statusFilter !== 'pending_review' && ` with status "${statusFilter}"`}
           
          </div>

          {/* Single Unified Table */}
          <div className="overflow-x-auto bg-white shadow rounded-lg">
            <table className="min-w-full table-auto border-collapse">
              <thead className="bg-blue-800">
                <tr>
                  {['Travel Order Number  ', 'Employee', 'Destination', 'Departure', 'Return', 'Components Status', 'Actions'].map((header) => (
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
                ) : liquidations.length > 0 ? (
                  liquidations.map((liquidation) => (
                    <tr key={liquidation.id} className="hover:bg-gray-100">
                      <td className="px-6 py-3 text-sm text-gray-800 border-b">
                        {liquidation.travel_order?.travel_order_number || "N/A"}
                      </td>
                      <td className="px-6 py-3 text-sm text-gray-800 border-b">
                        {liquidation.uploaded_by?.full_name}
                      </td>
                      <td className="px-6 py-3 text-sm text-gray-800 border-b">
                        {liquidation.travel_order?.destination || "N/A"}
                      </td>
                      <td className="px-6 py-3 text-sm text-gray-800 border-b">
                        {liquidation.travel_order?.date_travel_from || "N/A"}
                      </td>
                      <td className="px-6 py-3 text-sm text-gray-800 border-b">
                        {liquidation.travel_order?.date_travel_to || "N/A"}
                      </td>
                      <td className="px-6 py-3 text-sm text-gray-800 border-b">
                        <div className="space-y-1">
                          {/* After Travel Report Status */}
                          <div className="flex items-center gap-2">
                            <span className="text-xs font-medium text-gray-600 w-20">ATR:</span>
                            {liquidation.after_travel_report ? (
                              <span className={`px-2 py-1 rounded text-xs font-medium ${
                                liquidation.after_travel_report.status === 'pending_review' ? 'bg-yellow-100 text-yellow-800' :
                                liquidation.after_travel_report.status === 'reviewer_approved' ? 'bg-green-100 text-green-800' :
                                liquidation.after_travel_report.status === 'reviewer_rejected' ? 'bg-red-100 text-red-800' :
                                'bg-gray-100 text-gray-800'
                              }`}>
                                {liquidation.after_travel_report.status ? liquidation.after_travel_report.status.replace('_', ' ') : 'Not Submitted'}
                              </span>
                            ) : (
                              <span className="text-gray-400 text-xs">Not Submitted</span>
                            )}
                          </div>
                          
                          {/* Certificate of Travel Status */}
                          <div className="flex items-center gap-2">
                            <span className="text-xs font-medium text-gray-600 w-20">COT:</span>
                            {liquidation.certificate_of_travel ? (
                              <span className={`px-2 py-1 rounded text-xs font-medium ${
                                liquidation.certificate_of_travel.status === 'pending_review' ? 'bg-yellow-100 text-yellow-800' :
                                liquidation.certificate_of_travel.status === 'reviewer_approved' ? 'bg-green-100 text-green-800' :
                                liquidation.certificate_of_travel.status === 'reviewer_rejected' ? 'bg-red-100 text-red-800' :
                                'bg-gray-100 text-gray-800'
                              }`}>
                                {liquidation.certificate_of_travel.status ? liquidation.certificate_of_travel.status.replace('_', ' ') : 'Not Submitted'}
                              </span>
                            ) : (
                              <span className="text-gray-400 text-xs">Not Submitted</span>
                            )}
                          </div>
                          
                          {/* Certificate of Appearance Status */}
                          <div className="flex items-center gap-2">
                            <span className="text-xs font-medium text-gray-600 w-20">COA:</span>
                            {liquidation.certificate_of_appearance ? (
                              <span className={`px-2 py-1 rounded text-xs font-medium ${
                                liquidation.certificate_of_appearance.status === 'pending_review' ? 'bg-yellow-100 text-yellow-800' :
                                liquidation.certificate_of_appearance.status === 'reviewer_approved' ? 'bg-green-100 text-green-800' :
                                liquidation.certificate_of_appearance.status === 'reviewer_rejected' ? 'bg-red-100 text-red-800' :
                                'bg-gray-100 text-gray-800'
                              }`}>
                                {liquidation.certificate_of_appearance.status ? liquidation.certificate_of_appearance.status.replace('_', ' ') : 'Not Submitted'}
                              </span>
                            ) : (
                              <span className="text-gray-400 text-xs">Not Submitted</span>
                            )}
                          </div>
                        </div>
                      </td>
                      <td className="px-6 py-3 text-sm text-gray-800 border-b text-right">
                        <button
                          onClick={() => handleView(liquidation)}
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
                      <p>No liquidation records found.</p>
                     
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>

            </Layout>
          );
        };

export default LiquidationApproval;
