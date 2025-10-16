import React, { useEffect, useState } from 'react';
import Layout from '../../components/Layout';
import axios from '../../api/axios';
import { Bar, Pie } from 'react-chartjs-2';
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
import { FaCheckCircle, FaTimesCircle, FaClipboardList, FaFileInvoice } from 'react-icons/fa';

Chart.register(CategoryScale, LinearScale, BarElement, Title, Tooltip, Legend, ArcElement);

const AdminDashboard = () => {
  const [chartData, setChartData] = useState(null);
  const [summaryCounts, setSummaryCounts] = useState({
    totalTravelRequests: 0,
    approvedByDirector: 0,
    disapproved: 0,
    totalLiquidationClaims: 0,
  });
  const [liquidationChartData, setLiquidationChartData] = useState(null);

useEffect(() => {
  // Fetch travel data
  axios
    .get('/admin-dashboard/')
    .then((res) => {
      setChartData(res.data);
      setSummaryCounts(prev => ({
        ...prev,
        totalTravelRequests: res.data.total_travel_requests,
        approvedByDirector: res.data.approved_by_director,
        disapproved: res.data.disapproved,
        totalLiquidationClaims: Object.keys(res.data.liquidation_amounts || {}).length,
      }));

      // Process liquidation amounts for pie chart
      if (res.data.liquidation_amounts) {
        const liquidationAmounts = res.data.liquidation_amounts;
        
        // Prepare pie chart data
        const pieData = {
          labels: Object.keys(liquidationAmounts),
          datasets: [{
            data: Object.values(liquidationAmounts),
            backgroundColor: [
              '#3b82f6', '#f97316', '#10b981', '#facc15', '#ef4444', '#8b5cf6', '#06b6d4', '#84cc16'
            ],
            borderWidth: 2,
            borderColor: '#fff'
          }]
        };

        setLiquidationChartData(pieData);
      }
    })
    .catch((err) => console.error('Chart load error:', err));

  // Liquidation data is now included in the main admin dashboard response
  // No need for separate API call
}, []);


  const colors = ['#3b82f6', '#f97316', '#10b981', '#facc15'];

  const data = chartData && {
    labels: chartData.labels,
    datasets: chartData.datasets.map((ds, idx) => ({
      label: ds.label,
      data: ds.data,
      backgroundColor: colors[idx % colors.length],
    })),
  };

  const options = {
    responsive: true,
    plugins: {
      title: {
        display: true,
        text: 'Travel Orders per Office',
        font: {
          size: 18,
        },
      },
      legend: {
        position: 'top',
      },
    },
    scales: {
      y: {
        beginAtZero: true,
        ticks: {
          precision: 0,
        },
      },
    },
  };

  return (
    <Layout>
      <div className="min-h-screen bg-gray-50">
        <div className="max-w-7xl mx-auto px-6 py-8">
          

          {/* Summary Cards */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
            {/* Total Travel Requests */}
            <div className="bg-white rounded-2xl p-6 shadow-sm border border-gray-100 hover:shadow-md transition-all duration-200">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-gray-500 uppercase tracking-wide">Total Requests</p>
                  <p className="text-3xl font-light text-gray-900 mt-2">{summaryCounts.totalTravelRequests}</p>
                </div>
                <div className="w-12 h-12 bg-blue-50 rounded-xl flex items-center justify-center">
                  <FaClipboardList className="text-blue-600" size={20} />
                </div>
              </div>
            </div>

            {/* Approved by Director */}
            <div className="bg-white rounded-2xl p-6 shadow-sm border border-gray-100 hover:shadow-md transition-all duration-200">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-gray-500 uppercase tracking-wide">Approved</p>
                  <p className="text-3xl font-light text-gray-900 mt-2">{summaryCounts.approvedByDirector}</p>
                </div>
                <div className="w-12 h-12 bg-green-50 rounded-xl flex items-center justify-center">
                  <FaCheckCircle className="text-green-600" size={20} />
                </div>
              </div>
            </div>

            {/* Disapproved Travel Orders */}
            <div className="bg-white rounded-2xl p-6 shadow-sm border border-gray-100 hover:shadow-md transition-all duration-200">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-gray-500 uppercase tracking-wide">Disapproved</p>
                  <p className="text-3xl font-light text-gray-900 mt-2">{summaryCounts.disapproved}</p>
                </div>
                <div className="w-12 h-12 bg-red-50 rounded-xl flex items-center justify-center">
                  <FaTimesCircle className="text-red-600" size={20} />
                </div>
              </div>
            </div>

            {/* Total Liquidation Claims */}
            <div className="bg-white rounded-2xl p-6 shadow-sm border border-gray-100 hover:shadow-md transition-all duration-200">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-gray-500 uppercase tracking-wide">Liquidation Claims</p>
                  <p className="text-3xl font-light text-gray-900 mt-2">{summaryCounts.totalLiquidationClaims}</p>
                </div>
                <div className="w-12 h-12 bg-purple-50 rounded-xl flex items-center justify-center">
                  <FaFileInvoice className="text-purple-600" size={20} />
                </div>
              </div>
            </div>
          </div>

          {/* Charts Section */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
            {/* Travel Orders Chart */}
            <div className="bg-white rounded-2xl p-8 shadow-sm border border-gray-100">
              <div className="mb-6">
                <h3 className="text-xl font-light text-gray-900">Travel Orders per Office</h3>
                <p className="text-gray-500 text-sm mt-1">Monthly distribution by office</p>
              </div>
              <div className="h-80">
                {chartData ? (
                  <Bar 
                    data={data} 
                    options={{
                      ...options,
                      maintainAspectRatio: false,
                      responsive: true,
                      plugins: {
                        ...options.plugins,
                        title: {
                          display: false
                        },
                        legend: {
                          position: 'top',
                          labels: {
                            usePointStyle: true,
                            padding: 20,
                            font: {
                              size: 12
                            }
                          }
                        }
                      },
                      scales: {
                        y: {
                          beginAtZero: true,
                          grid: {
                            color: 'rgba(0, 0, 0, 0.05)',
                            drawBorder: false
                          },
                          ticks: {
                            precision: 0,
                            font: {
                              size: 11
                            },
                            color: '#6b7280'
                          }
                        },
                        x: {
                          grid: {
                            display: false
                          },
                          ticks: {
                            font: {
                              size: 11
                            },
                            color: '#6b7280'
                          }
                        }
                      }
                    }} 
                  />
                ) : (
                  <div className="flex items-center justify-center h-full">
                    <div className="text-center">
                      <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600 mx-auto mb-4"></div>
                      <p className="text-gray-500">Loading chart data...</p>
                    </div>
                  </div>
                )}
              </div>
            </div>

            {/* Liquidation Claims Pie Chart */}
            <div className="bg-white rounded-2xl p-8 shadow-sm border border-gray-100">
              <div className="mb-6">
                <h3 className="text-xl font-light text-gray-900">Total Amount per Office</h3>
                <p className="text-gray-500 text-sm mt-1">Financial distribution by office</p>
              </div>
              <div className="h-80">
                {liquidationChartData ? (
                  <Pie 
                    data={liquidationChartData} 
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

export default AdminDashboard;
