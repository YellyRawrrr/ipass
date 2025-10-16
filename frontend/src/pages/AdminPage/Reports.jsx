import React, { useState, useEffect } from 'react';
import Layout from '../../components/Layout';
import axios from '../../api/axios';
import { FaFileAlt, FaCheckCircle, FaDownload, FaSearch, FaFilter, FaFilePdf } from 'react-icons/fa';
import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';
// Removed locationFormatter - using direct destination field

const Reports = () => {
  const [activeTab, setActiveTab] = useState('travel-orders');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  
  // Travel Orders Data
  const [travelOrders, setTravelOrders] = useState([]);
  const [travelOrdersFilter, setTravelOrdersFilter] = useState({
    search: '',
    office: '',
    status: '',
    date_from: '',
    date_to: ''
  });
  
  // Liquidations Data
  const [liquidations, setLiquidations] = useState([]);
  const [liquidationsFilter, setLiquidationsFilter] = useState({
    search: '',
    office: '',
    status: '',
    date_from: '',
    date_to: ''
  });

  // Office mapping function
  const getOfficeDisplayName = (officeValue) => {
    const officeMap = {
      'urdaneta_csc': 'Urdaneta CSC',
      'sison_csc': 'Sison CSC',
      'pugo_csc': 'Pugo CSC',
      'sudipen_csc': 'Sudipen CSC',
      'tagudin_csc': 'Tagudin CSC',
      'banayoyo_csc': 'Banayoyo CSC',
      'dingras_csc': 'Dingras CSC',
      'pangasinan_po': 'Pangasinan PO',
      'ilocossur_po': 'Ilocos Sur PO',
      'ilocosnorte_po': 'Ilocos Norte PO',
      'launion_po': 'La Union PO',
      'tmsd': 'TMSD',
      'afsd': 'AFSD',
      'regional': 'Regional',
      '01_RF': '01-RF',
      '07_TF': '07-TF'
    };
    return officeMap[officeValue] || officeValue || 'N/A';
  };
  

  const tabs = [
    { id: 'travel-orders', label: 'Travel Orders', icon: FaFileAlt },
    { id: 'liquidations', label: 'Liquidations', icon: FaCheckCircle }
  ];

  // Fetch travel orders with filters
  const fetchTravelOrders = async (filters = {}) => {
    try {
      setLoading(true);
      const params = new URLSearchParams({ type: 'travels', ...filters });
      const response = await axios.get(`/admin/reports/?${params}`);
      setTravelOrders(response.data.travels || []);
    } catch (error) {
      console.error('Error fetching travel orders:', error);
      setError('Failed to fetch travel orders');
    } finally {
      setLoading(false);
    }
  };

  // Fetch liquidations with filters
  const fetchLiquidations = async (filters = {}) => {
    try {
      setLoading(true);
      const params = new URLSearchParams({ type: 'liquidations', ...filters });
      const response = await axios.get(`/admin/reports/?${params}`);
      setLiquidations(response.data.liquidations || []);
    } catch (error) {
      console.error('Error fetching liquidations:', error);
      setError('Failed to fetch liquidations');
    } finally {
      setLoading(false);
    }
  };


  useEffect(() => {
    if (activeTab === 'travel-orders') {
      fetchTravelOrders(travelOrdersFilter);
    } else if (activeTab === 'liquidations') {
      fetchLiquidations(liquidationsFilter);
    }
  }, [activeTab]);

  // Handle filter changes
  const handleTravelOrdersFilterChange = (field, value) => {
    const newFilter = { ...travelOrdersFilter, [field]: value };
    setTravelOrdersFilter(newFilter);
    fetchTravelOrders(newFilter);
  };

  const handleLiquidationsFilterChange = (field, value) => {
    const newFilter = { ...liquidationsFilter, [field]: value };
    setLiquidationsFilter(newFilter);
    fetchLiquidations(newFilter);
  };


  // Export to PDF functions
  const exportTravelOrdersToPDF = () => {
    const doc = new jsPDF();
    
    // Ensure autoTable is available
    if (typeof autoTable !== 'function') {
      console.error('autoTable plugin not loaded');
      alert('PDF export is not available. Please refresh the page and try again.');
      return;
    }
    
    // Add title
    doc.setFontSize(16);
    doc.text('Travel Orders Report', 14, 22);
    
    // Add date
    doc.setFontSize(10);
    doc.text(`Generated on: ${new Date().toLocaleDateString()}`, 14, 30);
    
    // Add filter info
    if (travelOrdersFilter.search || travelOrdersFilter.fund_cluster || travelOrdersFilter.status || travelOrdersFilter.date_from || travelOrdersFilter.date_to) {
      doc.text('Filters Applied:', 14, 38);
      let yPos = 46;
      if (travelOrdersFilter.search) {
        doc.text(`Search: ${travelOrdersFilter.search}`, 20, yPos);
        yPos += 6;
      }
      if (travelOrdersFilter.fund_cluster) {
        doc.text(`Office: ${travelOrdersFilter.fund_cluster}`, 20, yPos);
        yPos += 6;
      }
      if (travelOrdersFilter.status) {
        doc.text(`Status: ${travelOrdersFilter.status}`, 20, yPos);
        yPos += 6;
      }
      if (travelOrdersFilter.date_from) {
        doc.text(`From: ${travelOrdersFilter.date_from}`, 20, yPos);
        yPos += 6;
      }
      if (travelOrdersFilter.date_to) {
        doc.text(`To: ${travelOrdersFilter.date_to}`, 20, yPos);
        yPos += 6;
      }
      yPos += 6;
    }
    
    // Prepare table data
    const tableData = travelOrders.map(order => [
      order.travel_order_number || ' ',
      order.prepared_by_name || ' ',
      getOfficeDisplayName(order.office),
      order.destination || ' ',
      order.date_travel_from || ' ',
      order.date_travel_to || ' ',
      order.status || ' '
    ]);
    
    // Add table
    autoTable(doc, {
      head: [['Travel Order #', 'Prepared By', 'Office', 'Destination', 'Date Travel From', 'Date Travel To', 'Status']],
      body: tableData,
      startY: travelOrdersFilter.search || travelOrdersFilter.fund_cluster || travelOrdersFilter.status || travelOrdersFilter.date_from || travelOrdersFilter.date_to ? 60 : 40,
      styles: { fontSize: 8 },
      headStyles: { fillColor: [66, 139, 202] }
    });
    
    doc.save('travel_orders_report.pdf');
  };

  const exportLiquidationsToPDF = () => {
    const doc = new jsPDF();
    
    // Ensure autoTable is available
    if (typeof autoTable !== 'function') {
      console.error('autoTable plugin not loaded');
      alert('PDF export is not available. Please refresh the page and try again.');
      return;
    }
    
    // Add title
    doc.setFontSize(16);
    doc.text('Liquidations Report', 14, 22);
    
    // Add date
    doc.setFontSize(10);
    doc.text(`Generated on: ${new Date().toLocaleDateString()}`, 14, 30);
    
    // Add filter info
    if (liquidationsFilter.search || liquidationsFilter.fund_cluster || liquidationsFilter.status || liquidationsFilter.date_from || liquidationsFilter.date_to) {
      doc.text('Filters Applied:', 14, 38);
      let yPos = 46;
      if (liquidationsFilter.search) {
        doc.text(`Search: ${liquidationsFilter.search}`, 20, yPos);
        yPos += 6;
      }
      if (liquidationsFilter.fund_cluster) {
        doc.text(`Office: ${liquidationsFilter.fund_cluster}`, 20, yPos);
        yPos += 6;
      }
      if (liquidationsFilter.status) {
        doc.text(`Status: ${liquidationsFilter.status}`, 20, yPos);
        yPos += 6;
      }
      if (liquidationsFilter.date_from) {
        doc.text(`From: ${liquidationsFilter.date_from}`, 20, yPos);
        yPos += 6;
      }
      if (liquidationsFilter.date_to) {
        doc.text(`To: ${liquidationsFilter.date_to}`, 20, yPos);
        yPos += 6;
      }
      yPos += 6;
    }
    
    // Prepare table data
    const tableData = liquidations.map(liquidation => [
      liquidation.travel_order?.travel_order_number || ' ',
      liquidation.travel_order?.prepared_by_name || ' ',
      getOfficeDisplayName(liquidation.travel_order?.office),
      liquidation.travel_order?.destination || ' ',
      liquidation.travel_order?.date_travel_from || ' ',
      liquidation.travel_order?.date_travel_to || ' ',
      liquidation.status || 'Pending'
    ]);
    
    // Add table
    autoTable(doc, {
      head: [['Travel Order #', 'Prepared By', 'Office', 'Destination', 'Date Travel From', 'Date Travel To', 'Status']],
      body: tableData,
      startY: liquidationsFilter.search || liquidationsFilter.fund_cluster || liquidationsFilter.status || liquidationsFilter.date_from || liquidationsFilter.date_to ? 60 : 40,
      styles: { fontSize: 8 },
      headStyles: { fillColor: [66, 139, 202] }
    });
    
    doc.save('liquidations_report.pdf');
  };


  // Render filter section
  const renderFilterSection = (type) => {
    const isTravelOrders = type === 'travel-orders';
    const isLiquidations = type === 'liquidations';
    
    const filter = isTravelOrders ? travelOrdersFilter : liquidationsFilter;
    const handleChange = isTravelOrders ? handleTravelOrdersFilterChange : handleLiquidationsFilterChange;

  return (
      <div className="mb-6 flex flex-col sm:flex-row gap-4">
        {/* Search Input */}
        <div className="flex-1">
          <input
            type="text"
            placeholder={isTravelOrders ? "Search by destination, travel order number, or prepared by..." : "Search by travel order number, submitted by, or destination..."}
            value={filter.search}
            onChange={(e) => handleChange('search', e.target.value)}
            className="w-full px-4 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
          />
        </div>
        
        {/* Office Filter */}
        <div className="sm:w-48">
          <select
            value={filter.office}
            onChange={(e) => handleChange('office', e.target.value)}
            className="w-full px-4 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
          >
            <option value="">All Offices</option>
            <option value="urdaneta_csc">Urdaneta CSC</option>
            <option value="sison_csc">Sison CSC</option>
            <option value="pugo_csc">Pugo CSC</option>
            <option value="sudipen_csc">Sudipen CSC</option>
            <option value="tagudin_csc">Tagudin CSC</option>
            <option value="banayoyo_csc">Banayoyo CSC</option>
            <option value="dingras_csc">Dingras CSC</option>
            <option value="pangasinan_po">Pangasinan PO</option>
            <option value="ilocossur_po">Ilocos Sur PO</option>
            <option value="ilocosnorte_po">Ilocos Norte PO</option>
            <option value="launion_po">La Union PO</option>
            <option value="tmsd">TMSD</option>
            <option value="afsd">AFSD</option>
            <option value="regional">Regional</option>
          </select>
    </div>
        
        {/* Status Filter */}
        <div className="sm:w-48">
          <select
            value={filter.status}
            onChange={(e) => handleChange('status', e.target.value)}
            className="w-full px-4 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
          >
            <option value="">All Status</option>
            {isTravelOrders ? (
              <>
                <option value="approved">Approved</option>
                <option value="pending">Pending</option>
              </>
            ) : (
              <>
                <option value="completed">Completed</option>
                <option value="pending">Pending</option>
              </>
            )}
          </select>
  </div>

        {/* Date From */}
        <div className="sm:w-40">
          <input
            type="date"
            value={filter.date_from}
            onChange={(e) => handleChange('date_from', e.target.value)}
            className="w-full px-4 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
          />
        </div>
        
        {/* Date To */}
        <div className="sm:w-40">
          <input
            type="date"
            value={filter.date_to}
            onChange={(e) => handleChange('date_to', e.target.value)}
            className="w-full px-4 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
          />
        </div>
      </div>
    );
  };

  // Render travel orders table
  const renderTravelOrdersTable = () => (
    <div className="overflow-x-auto bg-white shadow-md rounded-lg">
      <div className="px-6 py-4 border-b border-gray-200 flex justify-between items-center">
        <h3 className="text-lg font-semibold text-gray-800">Travel Orders ({travelOrders.length})</h3>
          <button
          onClick={exportTravelOrdersToPDF}
          className="flex items-center gap-2 px-4 py-2 bg-red-600 text-white rounded-md hover:bg-red-700 transition-colors"
          >
          <FaFilePdf />
          Export PDF
          </button>
      </div>
      <table className="min-w-full table-auto">
        <thead className="bg-blue-800">
          <tr>
            {['Travel Order #', 'Prepared By', 'Office', 'Destination', 'Date Travel From', 'Date Travel To', 'Status'].map((header) => (
              <th
                key={header}
                className={`px-6 py-3 text-sm font-semibold text-white border-b ${
                  header === 'Status' ? 'text-right' : 'text-left'
                }`}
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
          ) : travelOrders.length > 0 ? (
            travelOrders.map((order) => (
              <tr key={order.id} className="hover:bg-gray-50">
                <td className="px-6 py-3 text-sm text-gray-800 border-b">{order.travel_order_number || ' '}</td>
                <td className="px-6 py-3 text-sm text-gray-800 border-b">{order.prepared_by_name || 'N/A'}</td>
                <td className="px-6 py-3 text-sm text-gray-800 border-b">{getOfficeDisplayName(order.office)}</td>
                <td className="px-6 py-3 text-sm text-gray-800 border-b">{order.destination || 'N/A'}</td>
                <td className="px-6 py-3 text-sm text-gray-800 border-b">{order.date_travel_from || 'N/A'}</td>
                <td className="px-6 py-3 text-sm text-gray-800 border-b">{order.date_travel_to || 'N/A'}</td>
                <td className="px-6 py-3 text-sm text-gray-800 border-b text-right">
                  <span className={`px-2 py-1 rounded text-xs font-medium ${
                    order.status?.toLowerCase().includes('approved by the regional director')
                      ? 'bg-green-100 text-green-800'
                      : order.status?.toLowerCase().includes('rejected')
                      ? 'bg-red-100 text-red-800'
                      : order.status?.toLowerCase().includes('approved')
                      ? 'bg-blue-100 text-blue-800'
                      : 'bg-yellow-100 text-yellow-800'
                  }`}>
                    {order.status?.replace('The travel order has been ', '').replace('the travel order has been ', '') || 'N/A'}
                  </span>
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
    </div>
  );

  // Render liquidations table
  const renderLiquidationsTable = () => (
    <div className="overflow-x-auto bg-white shadow-md rounded-lg">
      <div className="px-6 py-4 border-b border-gray-200 flex justify-between items-center">
        <h3 className="text-lg font-semibold text-gray-800">Liquidations ({liquidations.length})</h3>
            <button
          onClick={exportLiquidationsToPDF}
          className="flex items-center gap-2 px-4 py-2 bg-red-600 text-white rounded-md hover:bg-red-700 transition-colors"
            >
          <FaFilePdf />
          Export PDF
            </button>
        </div>
      <table className="min-w-full table-auto">
        <thead className="bg-blue-800">
          <tr>
            {['Travel Order #', 'Prepared By', 'Office', 'Destination', 'Date Travel From', 'Date Travel To', 'Status'].map((header) => (
              <th
                key={header}
                className={`px-6 py-3 text-sm font-semibold text-white border-b ${
                  header === 'Status' ? 'text-right' : 'text-left'
                }`}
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
              <tr key={liquidation.id} className="hover:bg-gray-50">
                <td className="px-6 py-3 text-sm text-gray-800 border-b">{liquidation.travel_order?.travel_order_number || 'N/A'}</td>
                <td className="px-6 py-3 text-sm text-gray-800 border-b">{liquidation.travel_order?.prepared_by_name || 'N/A'}</td>
                <td className="px-6 py-3 text-sm text-gray-800 border-b">{getOfficeDisplayName(liquidation.travel_order?.office)}</td>
                <td className="px-6 py-3 text-sm text-gray-800 border-b">{liquidation.travel_order?.destination || 'N/A'}</td>
                <td className="px-6 py-3 text-sm text-gray-800 border-b">{liquidation.travel_order?.date_travel_from || 'N/A'}</td>
                <td className="px-6 py-3 text-sm text-gray-800 border-b">{liquidation.travel_order?.date_travel_to || 'N/A'}</td>
                <td className="px-6 py-3 text-sm text-gray-800 border-b text-right">
                  <span className={`px-2 py-1 rounded text-xs font-medium ${
                    liquidation.status === 'Ready for Claim'
                      ? 'bg-green-100 text-green-800'
                      : liquidation.status === 'Rejected'
                      ? 'bg-red-100 text-red-800'
                      : liquidation.status === 'Under Final Audit'
                      ? 'bg-blue-100 text-blue-800'
                      : liquidation.status === 'Under Pre-Audit'
                      ? 'bg-purple-100 text-purple-800'
                      : 'bg-yellow-100 text-yellow-800'
                  }`}>
                    {liquidation.status || 'Pending'}
                  </span>
                </td>
              </tr>
            ))
          ) : (
            <tr>
              <td colSpan="7" className="text-center text-gray-500 py-8">
                No liquidations found.
              </td>
            </tr>
          )}
        </tbody>
            </table>
          </div>
  );


  return (
    <Layout>
      <div className="max-w-6xl mx-auto p-6 mt-10 bg-white rounded-lg shadow-md">
        <h1 className="text-2xl font-semibold text-gray-800 mb-6">Reports</h1>
        
        {/* Tabs */}
        <div className="border-b border-gray-200 mb-6">
          <nav className="-mb-px flex">
            {tabs.map((tab) => (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`flex-1 py-2 px-1 border-b-2 font-medium text-sm text-center ${
                  activeTab === tab.id
                    ? 'border-blue-500 text-blue-600'
                    : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </nav>
        </div>

        {/* Error Message */}
        {error && (
          <div className="mb-4 p-4 bg-red-100 border border-red-400 text-red-700 rounded">
            {error}
          </div>
        )}

        {/* Loading State */}
        {loading && (
          <div className="flex justify-center items-center py-8">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
          </div>
        )}

        {/* Content */}
        {!loading && (
          <>
            {/* Filters */}
            {renderFilterSection(activeTab)}

            {/* Results Count */}
            <div className="mb-4 text-sm text-gray-600">
              {activeTab === 'travel-orders' && (
                <>
                  Showing {travelOrders.length} travel orders
                  {travelOrdersFilter.search && ` matching "${travelOrdersFilter.search}"`}
                  {travelOrdersFilter.office && ` from ${getOfficeDisplayName(travelOrdersFilter.office)}`}
                  {travelOrdersFilter.status && ` with status "${travelOrdersFilter.status}"`}
                </>
              )}
              {activeTab === 'liquidations' && (
                <>
                  Showing {liquidations.length} liquidations
                  {liquidationsFilter.search && ` matching "${liquidationsFilter.search}"`}
                  {liquidationsFilter.office && ` from ${getOfficeDisplayName(liquidationsFilter.office)}`}
                  {liquidationsFilter.status && ` with status "${liquidationsFilter.status}"`}
                </>
              )}
            </div>

            {/* Tables */}
            {activeTab === 'travel-orders' && renderTravelOrdersTable()}
            {activeTab === 'liquidations' && renderLiquidationsTable()}
          </>
        )}
      </div>
    </Layout>
  );
};

export default Reports;