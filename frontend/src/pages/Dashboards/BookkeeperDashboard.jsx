import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from '../../api/axios';
import Layout from '../../components/Layout';
import { FaFileInvoice, FaCheckCircle, FaClock, FaExclamationTriangle, FaClipboardList } from 'react-icons/fa';
import { Pie } from 'react-chartjs-2';
import {
  Chart,
  CategoryScale,
  LinearScale,
  BarElement,
  Title,
  Tooltip,
  Legend,
  ArcElement,
} from 'chart.js';

Chart.register(CategoryScale, LinearScale, BarElement, Title, Tooltip, Legend, ArcElement);

const BookkeeperDashboard = () => {
  const navigate = useNavigate();
  const [stats, setStats] = useState({
    totalLiquidations: 0,
    unliquidated: 0,
    approved: 0,
    rejected: 0
  });
  const [loading, setLoading] = useState(true);
  const [pieChartData, setPieChartData] = useState(null);

  useEffect(() => {
    fetchStats();
  }, []);

  const fetchStats = async () => {
    try {
      setLoading(true);
      const response = await axios.get('/liquidations/');
      const liquidations = response.data;

      // Calculate statistics
      const totalLiquidations = liquidations.length;
      const unliquidated = liquidations.filter(l => 
        !l.after_travel_report && !l.certificate_of_travel && !l.certificate_of_appearance
      ).length;
      const approved = liquidations.filter(l => 
        l.after_travel_report_status === 'bookkeeper_approved' || 
        l.certificate_of_travel_status === 'bookkeeper_approved' ||
        l.certificate_of_appearance_status === 'bookkeeper_approved'
      ).length;
      const rejected = liquidations.filter(l => 
        l.after_travel_report_status === 'bookkeeper_rejected' || 
        l.certificate_of_travel_status === 'bookkeeper_rejected' ||
        l.certificate_of_appearance_status === 'bookkeeper_rejected'
      ).length;

      const stats = {
        totalLiquidations,
        unliquidated,
        approved,
        rejected
      };

      setStats(stats);

      // Create pie chart data for total amounts per office based on employee assignments
      const officeAmounts = {
        'Pangasinan PO and CSC': 0,
        'La Union PO and CSC': 0,
        'Ilocos Sur PO and CSC': 0,
        'Ilocos Norte PO and CSC': 0,
        'Regional Office': 0
      };
      console.log('Liquidations data:', liquidations); // Debug log
      liquidations.forEach(liquidation => {
        if (!liquidation.travel_order) return;
        
        // Get office from travel order office field (employee_type of prepared_by)
        const employeeType = liquidation.travel_order.office;
        let officeName = 'Unknown Office';
        
        if (employeeType) {
          // Map employee_type to office names
          if (['pangasinan_po', 'urdaneta_csc', 'sison_csc'].includes(employeeType)) {
            officeName = 'Pangasinan PO and CSC';
          } else if (['launion_po', 'sudipen_csc', 'pugo_csc'].includes(employeeType)) {
            officeName = 'La Union PO and CSC';
          } else if (['ilocossur_po', 'tagudin_csc', 'banayoyo_csc'].includes(employeeType)) {
            officeName = 'Ilocos Sur PO and CSC';
          } else if (['ilocosnorte_po', 'dingras_csc'].includes(employeeType)) {
            officeName = 'Ilocos Norte PO and CSC';
          } else if (['tmsd', 'afsd', 'regional'].includes(employeeType)) {
            officeName = 'Regional Office';
          } else {
            officeName = employeeType.replace('_', ' ').replace(/\b\w/g, l => l.toUpperCase()) + ' Office';
          }
        } else {
          // Fallback to fund_cluster if employee_type is not set
          const fundCluster = liquidation.travel_order.fund_cluster;
          if (fundCluster) {
            const fundClusterLower = fundCluster.toLowerCase();
            if (fundClusterLower.includes('pangasinan')) {
              officeName = 'Pangasinan PO and CSC';
            } else if (fundClusterLower.includes('la union')) {
              officeName = 'La Union PO and CSC';
            } else if (fundClusterLower.includes('ilocos sur')) {
              officeName = 'Ilocos Sur PO and CSC';
            } else if (fundClusterLower.includes('ilocos norte')) {
              officeName = 'Ilocos Norte PO and CSC';
            } else {
              officeName = fundCluster + ' Office';
            }
          }
        }
        
        // Calculate total amount from itineraries
        let totalAmount = 0;
        if (liquidation.travel_order && liquidation.travel_order.itinerary && Array.isArray(liquidation.travel_order.itinerary)) {
          console.log('Processing itineraries for office:', officeName, liquidation.travel_order.itinerary); // Debug log
          liquidation.travel_order.itinerary.forEach(itinerary => {
            if (itinerary && typeof itinerary.total_amount !== 'undefined') {
              totalAmount += parseFloat(itinerary.total_amount || 0);
            }
          });
        } else {
          console.log('No itinerary data for liquidation:', liquidation.id, liquidation.travel_order); // Debug log
        }
        
        // Only add to officeAmounts if it's a known office
        if (officeAmounts.hasOwnProperty(officeName)) {
          officeAmounts[officeName] += totalAmount;
        } else {
          // For unknown offices, add to Regional Office as fallback
          officeAmounts['Regional Office'] += totalAmount;
        }
      });

      // Prepare pie chart data
      const pieData = {
        labels: Object.keys(officeAmounts),
        datasets: [{
          data: Object.values(officeAmounts),
          backgroundColor: [
            '#3b82f6', '#f97316', '#10b981', '#facc15', '#ef4444', '#8b5cf6', '#06b6d4', '#84cc16'
          ],
          borderWidth: 2,
          borderColor: '#fff'
        }]
      };

      console.log('Final pie chart data:', pieData); // Debug log
      setPieChartData(pieData);
    } catch (error) {
      console.error('Error fetching stats:', error);
    } finally {
      setLoading(false);
    }
  };

  const statCards = [
    {
      title: 'Total Liquidations',
      value: stats.totalLiquidations,
      icon: FaClipboardList,
      color: 'bg-blue-100',
      textColor: 'text-blue-600'
    },
    {
      title: 'Unliquidated',
      value: stats.unliquidated,
      icon: FaClock,
      color: 'bg-yellow-100',
      textColor: 'text-yellow-600'
    },
    {
      title: 'Approved',
      value: stats.approved,
      icon: FaCheckCircle,
      color: 'bg-green-100',
      textColor: 'text-green-600'
    },
    {
      title: 'Rejected',
      value: stats.rejected,
      icon: FaExclamationTriangle,
      color: 'bg-red-100',
      textColor: 'text-red-600'
    }
  ];


  if (loading) {
    return (
      <Layout>
        <div className="max-w-7xl mx-auto p-6 mt-10">
          <div className="flex justify-center items-center h-64">
            <div className="inline-block animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
            <p className="mt-2 ml-2">Loading...</p>
          </div>
        </div>
      </Layout>
    );
  }

  return (
    <Layout>
      <div className="min-h-screen bg-gray-50">
        <div className="max-w-7xl mx-auto px-6 py-8">
          

          {/* Summary Cards */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
            {statCards.map((card, index) => (
              <div key={index} className="bg-white rounded-2xl p-6 shadow-sm border border-gray-100 hover:shadow-md transition-all duration-200">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-medium text-gray-500 uppercase tracking-wide">{card.title}</p>
                    <p className="text-3xl font-light text-gray-900 mt-2">{card.value}</p>
                  </div>
                  <div className={`w-12 h-12 ${card.color} rounded-xl flex items-center justify-center`}>
                    <card.icon className={`${card.color.replace('50', '600')}`} size={20} />
                  </div>
                </div>
              </div>
            ))}
          </div>

          {/* Charts Section */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
            {/* Recent Activity */}
            <div className="bg-white rounded-2xl p-8 shadow-sm border border-gray-100">
              <div className="mb-6">
                <h3 className="text-xl font-light text-gray-900">Recent Activity</h3>
                <p className="text-gray-500 text-sm mt-1">Latest liquidation submissions</p>
              </div>
              <div className="space-y-4">
                <div className="flex items-center space-x-3 p-3 bg-gray-50 rounded-lg">
                  <div className="w-2 h-2 bg-blue-500 rounded-full"></div>
                  <div className="flex-1">
                    <p className="text-sm font-medium text-gray-900">Liquidation Review</p>
                    <p className="text-xs text-gray-500">Review pending liquidation requests</p>
                  </div>
                  <button
                    onClick={() => navigate('/liquidation-list')}
                    className="text-blue-600 hover:text-blue-800 text-sm font-medium"
                  >
                    View →
                  </button>
                </div>
                <div className="flex items-center space-x-3 p-3 bg-gray-50 rounded-lg">
                  <div className="w-2 h-2 bg-green-500 rounded-full"></div>
                  <div className="flex-1">
                    <p className="text-sm font-medium text-gray-900">Approved Claims</p>
                    <p className="text-xs text-gray-500">View recently approved liquidations</p>
                  </div>
                  <span className="text-green-600 text-sm font-medium">
                    {stats.approved} items
                  </span>
                </div>
                <div className="flex items-center space-x-3 p-3 bg-gray-50 rounded-lg">
                  <div className="w-2 h-2 bg-yellow-500 rounded-full"></div>
                  <div className="flex-1">
                    <p className="text-sm font-medium text-gray-900">Unliquidated Claims</p>
                    <p className="text-xs text-gray-500">Claims awaiting liquidation submission</p>
                  </div>
                  <span className="text-yellow-600 text-sm font-medium">
                    {stats.unliquidated} items
                  </span>
                </div>
              </div>
            </div>

            {/* Liquidation Amounts Pie Chart */}
            <div className="bg-white rounded-2xl p-8 shadow-sm border border-gray-100">
              <div className="mb-6">
                <h3 className="text-xl font-light text-gray-900">Total Amount per Office</h3>
                <p className="text-gray-500 text-sm mt-1">Financial distribution by office</p>
              </div>
              <div className="h-80">
                {pieChartData ? (
                  <Pie 
                    data={pieChartData} 
                    options={{
                      responsive: true,
                      maintainAspectRatio: false,
                      plugins: {
                        legend: {
                          position: 'right',
                          labels: {
                            usePointStyle: true,
                            padding: 20,
                            font: {
                              size: 12
                            },
                            color: '#374151'
                          }
                        },
                        tooltip: {
                          backgroundColor: 'rgba(0, 0, 0, 0.8)',
                          titleColor: 'white',
                          bodyColor: 'white',
                          borderColor: 'rgba(255, 255, 255, 0.1)',
                          borderWidth: 1,
                          callbacks: {
                            label: function(context) {
                              const label = context.label || '';
                              const value = context.parsed;
                              const total = context.dataset.data.reduce((a, b) => a + b, 0);
                              const percentage = ((value / total) * 100).toFixed(1);
                              return `${label}: ₱${value.toLocaleString()} (${percentage}%)`;
                            }
                          }
                        }
                      }
                    }} 
                  />
                ) : (
                  <div className="flex items-center justify-center h-full">
                    <div className="text-center">
                      <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-purple-600 mx-auto mb-4"></div>
                      <p className="text-gray-500">Loading amount data...</p>
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>
    </Layout>
  );
};

export default BookkeeperDashboard;
