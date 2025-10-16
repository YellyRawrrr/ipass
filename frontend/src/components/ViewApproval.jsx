import { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import axios from '../api/axios';
import Layout from './Layout';
import ApproveTravel from './ApproveTravel';
import DisapproveTravel from './DisapproveTravel';
// Removed locationFormatter - using direct destination field

export default function ViewApproval() {
  const { id } = useParams();
  const [order, setOrder] = useState(null);
  const [itineraries, setItineraries] = useState([]);
  const [transportationMap, setTransportationMap] = useState({});
  const [isApproveModalOpen, setIsApproveModalOpen] = useState(false);
  const [isDisapproveModalOpen, setIsDisapproveModalOpen] = useState(false);

  // Function to download evidence file using authenticated endpoint
  const downloadEvidence = async (travelOrderId, fileName) => {
    try {
      const response = await axios.get(`/travel-orders/${travelOrderId}/evidence/`, {
        responseType: 'blob',
        withCredentials: true
      });
      
      const blob = new Blob([response.data]);
      const url = window.URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = fileName || 'evidence';
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      window.URL.revokeObjectURL(url);
    } catch (error) {
      console.error('Error downloading file:', error);
      alert('Failed to download evidence file. Please try again.');
    }
  };

  useEffect(() => {
    const fetchOrder = async () => {
      try {
        const res = await axios.get(`/travel-orders/${id}/`);
        setOrder(res.data);
        console.log("Fetched travel order:", res.data);
      } catch (err) {
        console.error('Error fetching travel order:', err);
      }
    };

    const fetchItineraries = async () => {
      try {
        const res = await axios.get(`/travel-itinerary/${id}/`);
        setItineraries(res.data);
      } catch (err) {
        console.error('Error fetching itineraries:', err);
      }
    };

    const fetchTransportation = async () => {
      try {
        const res = await axios.get(`/transportation/`);
        const map = {};
        res.data.forEach(item => {
          map[item.id] = item.means_of_transportation;
        });
        setTransportationMap(map);
      } catch (err) {
        console.error('Error fetching transportation:', err);
      }
    };

    fetchOrder();
    fetchItineraries();
    fetchTransportation();
  }, [id]);

  const fetchOrder = async () => {
    try {
      const res = await axios.get(`/travel-orders/${id}/`);
      setOrder(res.data);
    } catch (err) {
      console.error('Error fetching travel order:', err);
    }
  };

  const openApproveModal = () => setIsApproveModalOpen(true);
  const closeApproveModal = async () => {
    setIsApproveModalOpen(false);
    await fetchOrder();
  };

  const openDisapproveModal = () => setIsDisapproveModalOpen(true);
  const closeDisapproveModal = async () => {
    setIsDisapproveModalOpen(false);
    await fetchOrder();
  };

  if (!order) return <div className="p-6">Loading...</div>;

  return (
    <Layout>
      <div className="max-w-6xl mx-auto p-6 mt-10 bg-white rounded-lg shadow-md">
        {/* Header */}
        <div className="mb-6">
          <h1 className="text-2xl font-bold text-gray-900 mb-2">Travel Approval</h1>
          <div className="flex items-center justify-between">
            <span className={`px-2 py-1 rounded text-sm ${
              order.status === 'Approved by the Regional Director' 
                ? 'bg-green-100 text-green-800' 
                : order.status.includes('Rejected')
                ? 'bg-red-100 text-red-800'
                : 'bg-yellow-100 text-yellow-800'
            }`}>
              {order.status}
            </span>
          </div>
        </div>

        {/* Travel Details */}
        <div className="mb-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <span className="text-sm text-gray-600">Travel Order No.:</span>
              <p className="font-medium">{order.travel_order_number || ''}</p>
            </div>
            <div>
              <span className="text-sm text-gray-600">Date of Filing:</span>
              <p>{order.date_of_filing}</p>
            </div>
            <div>
              <span className="text-sm text-gray-600">Mode of Filing:</span>
              <p>{order.mode_of_filing}</p>
            </div>
            <div>
              <span className="text-sm text-gray-600">Fund Cluster:</span>
              <p>{order.fund_cluster}</p>
            </div>
            <div>
              <span className="text-sm text-gray-600">Employee(s):</span>
              <p>{Array.isArray(order.employee_names) ? order.employee_names.join(', ') : order.employee_names}</p>
            </div>
            <div>
              <span className="text-sm text-gray-600">Travel Dates:</span>
              <p>{order.date_travel_from} to {order.date_travel_to}</p>
            </div>
            <div>
              <span className="text-sm text-gray-600">Official Station:</span>
              <p>{order.official_station || ''}</p>
            </div>
            <div>
              <span className="text-sm text-gray-600">Destination:</span>
              <p>{order.destination}</p>
            </div>
            <div>
              <span className="text-sm text-gray-600">Purpose:</span>
              <p>{order.purpose}</p>
            </div>
            <div>
              <span className="text-sm text-gray-600">Specific Role:</span>
              <p>{order.specific_role}</p>
            </div>
            <div>
              <span className="text-sm text-gray-600">Distance:</span>
              <p>{order.distance ? `${order.distance} km` : ''}</p>
            </div>
          </div>
        </div>

        {/* Evidence */}
        {order.evidence && (
          <div className="mb-6">
            <h2 className="text-lg font-semibold mb-4">Evidence</h2>
            {order.evidence.toLowerCase().endsWith('.pdf') ? (
              <button
                onClick={() => window.open(order.evidence, '_blank')}
                className="px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700"
              >
                Open PDF
              </button>
            ) : (
              <div className="border rounded overflow-hidden">
                <img 
                  src={order.evidence} 
                  alt="Evidence" 
                  className="w-full h-auto max-h-64 object-contain"
                  onError={(e) => {
                    e.target.style.display = 'none';
                    e.target.nextElementSibling.style.display = 'block';
                  }}
                />
                <div className="hidden text-center p-4">
                  <button
                    onClick={() => window.open(order.evidence, '_blank')}
                    className="px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700"
                  >
                    Open Document
                  </button>
                </div>
              </div>
            )}
          </div>
        )}

        {/* Rejection Reason */}
        {order.rejection_comment && (
          <div className="bg-red-50 border border-red-200 rounded-lg p-4 mb-6">
            <h3 className="font-semibold text-red-900 mb-2">Rejection Reason</h3>
            <p className="text-red-800">{order.rejection_comment}</p>
          </div>
        )}

        {/* Approval Chain */}
        {order.approver_position && Object.keys(order.approver_position).length > 0 && (
          <div className="mb-6">
            <h2 className="text-lg font-semibold mb-4">Approval Chain</h2>
            <div className="space-y-2">
              {Object.entries(order.approver_position).map(([level, position]) => (
                <div key={level} className="flex items-center justify-between">
                  <span className="text-sm font-medium text-gray-600">
                    {level === 'regional' ? 'Regional Director' : `${level.replace(/_/g, ' ').toUpperCase()} Head`}
                  </span>
                  <span className="text-sm text-gray-900">{position || ''}</span>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Itinerary Table */}
        {itineraries.length > 0 && (
          <div className="mb-6">
            <h2 className="text-lg font-semibold mb-4">Itinerary of Travel</h2>
            <div className="overflow-x-auto">
              <table className="min-w-full border rounded">
                <thead className="bg-gray-50">
                  <tr>
                    <th className="px-4 py-3 text-left text-sm font-medium text-gray-600">Date</th>
                    <th className="px-4 py-3 text-left text-sm font-medium text-gray-600">Destination</th>
                    <th className="px-4 py-3 text-left text-sm font-medium text-gray-600">Departure</th>
                    <th className="px-4 py-3 text-left text-sm font-medium text-gray-600">Arrival</th>
                    <th className="px-4 py-3 text-left text-sm font-medium text-gray-600">Transportation</th>
                    <th className="px-4 py-3 text-left text-sm font-medium text-gray-600">Transpo Allowance</th>
                    <th className="px-4 py-3 text-left text-sm font-medium text-gray-600">Per Diem</th>
                    <th className="px-4 py-3 text-left text-sm font-medium text-gray-600">Other Expense</th>
                    <th className="px-4 py-3 text-left text-sm font-medium text-gray-600">Total</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-200">
                  {itineraries.map((item, i) => (
                    <tr key={i}>
                      <td className="px-4 py-3 text-sm text-gray-900">{item.itinerary_date}</td>
                      <td className="px-4 py-3 text-sm text-gray-900">{item.destination_display || item.destination || ''}</td>
                      <td className="px-4 py-3 text-sm text-gray-900">{item.departure_time}</td>
                      <td className="px-4 py-3 text-sm text-gray-900">{item.arrival_time}</td>
                      <td className="px-4 py-3 text-sm text-gray-900">
                        {transportationMap[item.transportation] || ''}
                      </td>
                      <td className="px-4 py-3 text-sm text-gray-900">₱{item.transportation_allowance}</td>
                      <td className="px-4 py-3 text-sm text-gray-900">₱{item.per_diem}</td>
                      <td className="px-4 py-3 text-sm text-gray-900">₱{item.other_expense}</td>
                      <td className="px-4 py-3 text-sm font-medium text-gray-900">₱{item.total_amount}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* Action Buttons */}
        <div className="pt-6 border-t">
          <div className="flex gap-4">
            <button
              onClick={openApproveModal}
              className="flex-1 bg-green-600 hover:bg-green-700 text-white px-4 py-2 rounded text-sm font-medium"
            >
              Approve Travel Order
            </button>
            <button
              onClick={openDisapproveModal}
              className="flex-1 bg-red-600 hover:bg-red-700 text-white px-4 py-2 rounded text-sm font-medium"
            >
              Reject Travel Order
            </button>
          </div>
        </div>
      </div>

      {/* Modals */}
      <ApproveTravel
        isOpen={isApproveModalOpen}
        onClose={closeApproveModal}
        orderId={order.id}
        fetchOrders={fetchOrder}
      />
      <DisapproveTravel
        isOpen={isDisapproveModalOpen}
        onClose={closeDisapproveModal}
        fetchOrders={fetchOrder}
        id={order.id}
      />
    </Layout>
  );
}
