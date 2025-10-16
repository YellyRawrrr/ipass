import React, { useEffect, useState } from 'react';
import axios from '../../api/axios';
import Layout from '../../components/Layout';
import { FaClipboardList, FaCheckCircle, FaTimesCircle, FaClock } from 'react-icons/fa';

// Travel Calendar Component
const TravelCalendar = ({ travelOrders }) => {
  const [currentDate, setCurrentDate] = useState(new Date());
  
  const getDaysInMonth = (date) => {
    const year = date.getFullYear();
    const month = date.getMonth();
    const firstDay = new Date(year, month, 1);
    const lastDay = new Date(year, month + 1, 0);
    const daysInMonth = lastDay.getDate();
    const startingDayOfWeek = firstDay.getDay();
    
    const days = [];
    
    // Add empty cells for days before the first day of the month
    for (let i = 0; i < startingDayOfWeek; i++) {
      days.push(null);
    }
    
    // Add days of the month
    for (let day = 1; day <= daysInMonth; day++) {
      days.push(new Date(year, month, day));
    }
    
    return days;
  };
  
  const getTravelsForDate = (date) => {
    if (!date) return [];
    const dateStr = date.toISOString().split('T')[0];
    return travelOrders.filter(order => {
      const fromDate = new Date(order.date_travel_from).toISOString().split('T')[0];
      const toDate = new Date(order.date_travel_to).toISOString().split('T')[0];
      return dateStr >= fromDate && dateStr <= toDate;
    });
  };
  
  const getStatusColor = (status) => {
    switch (status?.toLowerCase()) {
      case 'approved':
        return 'bg-green-100 text-green-800 border-green-200';
      case 'rejected':
        return 'bg-red-100 text-red-800 border-red-200';
      case 'pending':
        return 'bg-yellow-100 text-yellow-800 border-yellow-200';
      default:
        return 'bg-gray-100 text-gray-800 border-gray-200';
    }
  };
  
  const monthNames = [
    'January', 'February', 'March', 'April', 'May', 'June',
    'July', 'August', 'September', 'October', 'November', 'December'
  ];
  
  const dayNames = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
  
  const days = getDaysInMonth(currentDate);
  
  const goToPreviousMonth = () => {
    setCurrentDate(new Date(currentDate.getFullYear(), currentDate.getMonth() - 1, 1));
  };
  
  const goToNextMonth = () => {
    setCurrentDate(new Date(currentDate.getFullYear(), currentDate.getMonth() + 1, 1));
  };
  
  return (
    <div className="w-full">
      {/* Calendar Header */}
      <div className="flex items-center justify-between mb-4">
        <button
          onClick={goToPreviousMonth}
          className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
        >
          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
          </svg>
        </button>
        <h3 className="text-lg font-semibold text-gray-800">
          {monthNames[currentDate.getMonth()]} {currentDate.getFullYear()}
        </h3>
        <button
          onClick={goToNextMonth}
          className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
        >
          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
          </svg>
        </button>
      </div>
      
      {/* Calendar Grid */}
      <div className="grid grid-cols-7 gap-0.5">
        {/* Day Headers */}
        {dayNames.map(day => (
          <div key={day} className="p-1 text-center text-xs font-medium text-gray-500 bg-gray-50">
            {day}
          </div>
        ))}
        
        {/* Calendar Days */}
        {days.map((day, index) => {
          const travels = getTravelsForDate(day);
          const isToday = day && day.toDateString() === new Date().toDateString();
          
          return (
            <div
              key={index}
              className={`min-h-[45px] p-1 border border-gray-200 ${
                day ? 'bg-white hover:bg-gray-50' : 'bg-gray-50'
              } ${isToday ? 'ring-1 ring-blue-500' : ''}`}
            >
              {day && (
                <>
                  <div className={`text-xs font-medium mb-0.5 ${isToday ? 'text-blue-600' : 'text-gray-900'}`}>
                    {day.getDate()}
                  </div>
                  <div className="space-y-0.5">
                    {travels.slice(0, 1).map((travel, travelIndex) => (
                      <div
                        key={travelIndex}
                        className={`text-xs px-1 py-0.5 rounded border truncate ${getStatusColor(travel.status)}`}
                        title={`${travel.destination} - ${travel.status}`}
                      >
                        {travel.destination.length > 6 ? travel.destination.substring(0, 6) + '...' : travel.destination}
                      </div>
                    ))}
                    {travels.length > 1 && (
                      <div className="text-xs text-gray-500">
                        +{travels.length - 1}
                      </div>
                    )}
                  </div>
                </>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
};

const DirectorDashboard = () => {
  const [data, setData] = useState(null);

  useEffect(() => {
    axios.get('/director-dashboard/')
      .then(res => setData(res.data))
      .catch(err => console.error('Failed to load director dashboard', err));
  }, []);

  return (
    <Layout>
      <div className="min-h-screen bg-gray-50">
        <div className="max-w-7xl mx-auto px-6 py-8">
       

          {/* Summary Cards */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          {/* Total Travel Request */}
          <div className="bg-white rounded-2xl p-6 shadow-sm border border-gray-100 hover:shadow-md transition-all duration-200">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-500 uppercase tracking-wide">Total Requests</p>
                <p className="text-3xl font-light text-gray-900 mt-2">{data?.stats?.total_travel_request || 0}</p>
              </div>
              <div className="w-12 h-12 bg-blue-50 rounded-xl flex items-center justify-center">
                <FaClipboardList className="text-blue-600" size={20} />
              </div>
            </div>
          </div>

          {/* Approve Travel Request */}
          <div className="bg-white rounded-2xl p-6 shadow-sm border border-gray-100 hover:shadow-md transition-all duration-200">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-500 uppercase tracking-wide">Approved</p>
                <p className="text-3xl font-light text-gray-900 mt-2">{data?.stats?.approve_travel_request || 0}</p>
              </div>
              <div className="w-12 h-12 bg-green-50 rounded-xl flex items-center justify-center">
                <FaCheckCircle className="text-green-600" size={20} />
              </div>
            </div>
          </div>

          {/* Disapprove Travel Request */}
          <div className="bg-white rounded-2xl p-6 shadow-sm border border-gray-100 hover:shadow-md transition-all duration-200">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-500 uppercase tracking-wide">Disapproved</p>
                <p className="text-3xl font-light text-gray-900 mt-2">{data?.stats?.disapprove_travel_request || 0}</p>
              </div>
              <div className="w-12 h-12 bg-red-50 rounded-xl flex items-center justify-center">
                <FaTimesCircle className="text-red-600" size={20} />
              </div>
            </div>
          </div>

          {/* Total Claims */}
          <div className="bg-white rounded-2xl p-6 shadow-sm border border-gray-100 hover:shadow-md transition-all duration-200">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-500 uppercase tracking-wide">Total Claims</p>
                <p className="text-3xl font-light text-gray-900 mt-2">{data?.stats?.total_claims || 0}</p>
              </div>
              <div className="w-12 h-12 bg-purple-50 rounded-xl flex items-center justify-center">
                <FaClipboardList className="text-purple-600" size={20} />
              </div>
            </div>
          </div>

          {/* Pending Approvals */}
          <div className="bg-white rounded-2xl p-6 shadow-sm border border-gray-100 hover:shadow-md transition-all duration-200">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-500 uppercase tracking-wide">Pending</p>
                <p className="text-3xl font-light text-gray-900 mt-2">{data?.stats?.pending_approvals || 0}</p>
              </div>
              <div className="w-12 h-12 bg-yellow-50 rounded-xl flex items-center justify-center">
                <FaClock className="text-yellow-600" size={20} />
              </div>
            </div>
          </div>

          {/* Approved Travels */}
          <div className="bg-white rounded-2xl p-6 shadow-sm border border-gray-100 hover:shadow-md transition-all duration-200">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-500 uppercase tracking-wide">Approved Travels</p>
                <p className="text-3xl font-light text-gray-900 mt-2">{data?.stats?.approved_travels || 0}</p>
              </div>
              <div className="w-12 h-12 bg-green-50 rounded-xl flex items-center justify-center">
                <FaCheckCircle className="text-green-600" size={20} />
              </div>
            </div>
          </div>

          {/* Rejected Travels */}
          <div className="bg-white rounded-2xl p-6 shadow-sm border border-gray-100 hover:shadow-md transition-all duration-200">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-500 uppercase tracking-wide">Rejected Travels</p>
                <p className="text-3xl font-light text-gray-900 mt-2">{data?.stats?.rejected_travels || 0}</p>
              </div>
              <div className="w-12 h-12 bg-red-50 rounded-xl flex items-center justify-center">
                <FaTimesCircle className="text-red-600" size={20} />
              </div>
            </div>
          </div>
        </div>

        {/* Travel Calendar */}
        <div className="bg-white rounded-2xl p-8 shadow-sm border border-gray-100">
          <div className="mb-6">
            <h2 className="text-xl font-light text-gray-900">Travel Calendar</h2>
            <p className="text-gray-500 text-sm mt-1">Monthly view of travel schedules</p>
          </div>
          <TravelCalendar travelOrders={data?.travel_orders || []} />
        </div>
      </div>
    </div>
    </Layout>
  );
};

export default DirectorDashboard;
