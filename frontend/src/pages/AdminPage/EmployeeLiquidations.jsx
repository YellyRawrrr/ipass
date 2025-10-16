import React, { useState, useEffect } from 'react';
import Layout from '../../components/Layout'
import axios from '../../api/axios';
import { useNavigate } from 'react-router-dom';
// Removed locationFormatter - using direct destination field

const EmployeeLiquidations = () => {
    const [liquidations, setLiquidations] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    // Pagination state
    const [currentPage, setCurrentPage] = useState(1);
    const navigate = useNavigate();
    const liquidationsPerPage = 6;
    
    // Search and filter state
    const [searchTerm, setSearchTerm] = useState('');
    const [statusFilter, setStatusFilter] = useState('all');
    
    const fetchLiquidations = async () => {
        try {
            setLoading(true);
            setError(null);
            const response = await axios.get('/admin/liquidations/');
            setLiquidations(response.data);
        } catch (error) {
            console.error('Error fetching liquidations:', error);
            setError(error.response?.data?.error || 'Failed to fetch liquidations');
        } finally {
            setLoading(false);
        }
    };
    
    useEffect(() => {
        fetchLiquidations();
    }, []);
    
    // Filtering logic
    const filteredLiquidations = liquidations.filter(liquidation => {
        const destination = liquidation.travel_order?.destination;
        const matchesSearch = 
            destination.toLowerCase().includes(searchTerm.toLowerCase()) ||
            (liquidation.travel_order?.travel_order_number || '').toLowerCase().includes(searchTerm.toLowerCase()) ||
            (liquidation.uploaded_by_name || '').toLowerCase().includes(searchTerm.toLowerCase());
        
        const matchesStatus = statusFilter === 'all' || 
            (liquidation.status || '').toLowerCase().includes(statusFilter.toLowerCase());
        
        return matchesSearch && matchesStatus;
    });

    // Pagination logic
    const totalPages = Math.ceil(filteredLiquidations.length / liquidationsPerPage);
    const paginatedLiquidations = filteredLiquidations.slice((currentPage - 1) * liquidationsPerPage, currentPage * liquidationsPerPage);
    const goToPage = (page) => setCurrentPage(page);

    // Reset to first page when search or filter changes
    useEffect(() => {
        setCurrentPage(1);
    }, [searchTerm, statusFilter]);

    const handleViewLiquidation = (liquidation) => {
        // Navigate to the liquidation view page that shows the tabbed interface
        navigate(`/liquidation-approval/view/${liquidation.id}`);
    };
    
    
    return (
        <Layout>
            <div className="max-w-6xl mx-auto p-6 mt-10 bg-white rounded-lg shadow-md">
                <div className="container mx-auto p-6">
                    {/* Header */}
                   
                    <h1 className="text-2xl font-semibold text-gray-800 mb-6">Employee Liquidations</h1>
                    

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
                        {loading ? (
                            'Loading liquidations...'
                        ) : error ? (
                            <span className="text-red-600">Error: {error}</span>
                        ) : (
                            `Showing ${paginatedLiquidations.length} of ${filteredLiquidations.length} liquidations
                            ${searchTerm ? ` matching "${searchTerm}"` : ''}
                            ${statusFilter !== 'all' ? ` with status "${statusFilter}"` : ''}`
                        )}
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
                                ) : error ? (
                                    <tr>
                                        <td colSpan="7" className="text-center text-red-500 py-8">
                                            Error: {error}
                                        </td>
                                    </tr>
                                ) : paginatedLiquidations.length > 0 ? (
                                    paginatedLiquidations.map((liquidation) => (
                                        <tr key={liquidation.id} className="hover:bg-gray-100">
                                            <td className="px-6 py-3 text-sm text-gray-800 border-b">
                                                {liquidation.travel_order?.travel_order_number || "N/A"}
                                            </td>
                                            <td className="px-6 py-3 text-sm text-gray-800 border-b">
                                                {liquidation.uploaded_by_name || "N/A"}
                                            </td>
                                            <td className="px-6 py-3 text-sm text-gray-800 border-b">
                                                {liquidation.travel_order?.destination}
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
                                                        <span className={`px-2 py-1 rounded text-xs font-medium ${
                                                            liquidation.after_travel_report_status === 'accountant_approved' ? 'bg-green-100 text-green-800' :
                                                            liquidation.after_travel_report_status === 'accountant_rejected' ? 'bg-red-100 text-red-800' :
                                                            liquidation.after_travel_report_status === 'bookkeeper_approved' ? 'bg-blue-100 text-blue-800' :
                                                            liquidation.after_travel_report_status === 'bookkeeper_rejected' ? 'bg-orange-100 text-orange-800' :
                                                            liquidation.after_travel_report_status === 'reviewer_approved' ? 'bg-purple-100 text-purple-800' :
                                                            liquidation.after_travel_report_status === 'reviewer_rejected' ? 'bg-pink-100 text-pink-800' :
                                                            'bg-gray-100 text-gray-800'
                                                        }`}>
                                                            {liquidation.after_travel_report_status ? liquidation.after_travel_report_status.replace('_', ' ') : 'Not Submitted'}
                                                        </span>
                                                    </div>
                                                    
                                                    {/* Certificate of Travel Status */}
                                                    <div className="flex items-center gap-2">
                                                        <span className="text-xs font-medium text-gray-600 w-20">COT:</span>
                                                        <span className={`px-2 py-1 rounded text-xs font-medium ${
                                                            liquidation.certificate_of_travel_status === 'accountant_approved' ? 'bg-green-100 text-green-800' :
                                                            liquidation.certificate_of_travel_status === 'accountant_rejected' ? 'bg-red-100 text-red-800' :
                                                            liquidation.certificate_of_travel_status === 'bookkeeper_approved' ? 'bg-blue-100 text-blue-800' :
                                                            liquidation.certificate_of_travel_status === 'bookkeeper_rejected' ? 'bg-orange-100 text-orange-800' :
                                                            liquidation.certificate_of_travel_status === 'reviewer_approved' ? 'bg-purple-100 text-purple-800' :
                                                            liquidation.certificate_of_travel_status === 'reviewer_rejected' ? 'bg-pink-100 text-pink-800' :
                                                            'bg-gray-100 text-gray-800'
                                                        }`}>
                                                            {liquidation.certificate_of_travel_status ? liquidation.certificate_of_travel_status.replace('_', ' ') : 'Not Submitted'}
                                                        </span>
                                                    </div>
                                                    
                                                    {/* Certificate of Appearance Status */}
                                                    <div className="flex items-center gap-2">
                                                        <span className="text-xs font-medium text-gray-600 w-20">COA:</span>
                                                        <span className={`px-2 py-1 rounded text-xs font-medium ${
                                                            liquidation.certificate_of_appearance_status === 'accountant_approved' ? 'bg-green-100 text-green-800' :
                                                            liquidation.certificate_of_appearance_status === 'accountant_rejected' ? 'bg-red-100 text-red-800' :
                                                            liquidation.certificate_of_appearance_status === 'bookkeeper_approved' ? 'bg-blue-100 text-blue-800' :
                                                            liquidation.certificate_of_appearance_status === 'bookkeeper_rejected' ? 'bg-orange-100 text-orange-800' :
                                                            'bg-gray-100 text-gray-800'
                                                        }`}>
                                                            {liquidation.certificate_of_appearance_status ? liquidation.certificate_of_appearance_status.replace('_', ' ') : 'Not Submitted'}
                                                        </span>
                                                    </div>
                                                </div>
                                            </td>
                                            <td className="px-6 py-3 text-sm text-gray-800 border-b text-right">
                                                <button
                                                    onClick={() => handleViewLiquidation(liquidation)}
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
    )
}

export default EmployeeLiquidations
