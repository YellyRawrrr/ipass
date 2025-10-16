import { useEffect, useState } from 'react';
import axios from '../api/axios';
import { useAuth } from '../context/AuthContext';
import { BlobProvider } from '@react-pdf/renderer';
import TravelOrderPDF from './TravelOrderPDF';
// Removed locationFormatter - using direct destination field

export default function HeadApprovalPanel() {
  const [orders, setOrders] = useState([]);
  const [signaturePhoto, setSignaturePhoto] = useState(null);
  const [itineraries, setItineraries] = useState({});
  const [transportationMap, setTransportationMap] = useState({});
  const { user } = useAuth();

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [ordersRes, transportationRes] = await Promise.all([
          axios.get('/my-pending-approvals/'),
          axios.get('/transportation/')
        ]);
        
        setOrders(ordersRes.data);
        
        const map = {};
        transportationRes.data.forEach(item => {
          map[item.id] = item.means_of_transportation;
        });
        setTransportationMap(map);
        
        // Fetch itineraries for each order
        const itineraryPromises = ordersRes.data.map(async (order) => {
          try {
            const itineraryRes = await axios.get(`/travel-itinerary/${order.id}/`);
            return { orderId: order.id, itineraries: itineraryRes.data };
          } catch (error) {
            console.error(`Failed to fetch itinerary for order ${order.id}:`, error);
            return { orderId: order.id, itineraries: [] };
          }
        });
        
        const itineraryResults = await Promise.all(itineraryPromises);
        const itineraryMap = {};
        itineraryResults.forEach(({ orderId, itineraries }) => {
          itineraryMap[orderId] = itineraries;
        });
        setItineraries(itineraryMap);
        
      } catch (e) {
        console.error("Failed to fetch data:", e);
      }
    };
    fetchData();
  }, []);

  const handleSignaturePhotoChange = (event) => {
    const file = event.target.files[0];
    if (file) {
      setSignaturePhoto(file);
    }
  };

  const handleClearSignature = () => {
    setSignaturePhoto(null);
    const fileInput = document.getElementById('head-approval-signature-photo-input');
    if (fileInput) {
      fileInput.value = '';
    }
  };

  const handleDecision = async (id, decision, comment = '') => {
    if (!user?.id) {
      alert("User ID not found.");
      return;
    }

    if (decision === 'approve') {
      if (!signaturePhoto) {
        alert('Please upload a signature PDF or photo.');
        return;
      }
    } else {
      if (!comment.trim()) {
        alert('Please enter a reason for rejection.');
        return;
      }
    }

    const formData = new FormData();
    formData.append('decision', decision);
    formData.append('user_id', user.id);
    
    if (decision === 'approve') {
      formData.append('signature_photo', signaturePhoto);
    } else {
      formData.append('comment', comment);
    }

    try {
      await axios.patch(`approve-travel-order/${id}/`, formData, {
        headers: {
          'Content-Type': 'multipart/form-data',
        },
      });
      alert(`${decision}d successfully`);
      setOrders(prev => prev.filter(order => order.id !== id));
      setSignaturePhoto(null); // Clear signature after approval
    } catch (err) {
      console.error(`Error ${decision}ing travel order #${id}:`, err);
      const message = err.response?.data?.error || err.message;
      alert(`Failed to ${decision} travel order #${id}: ${message}`);
    }
  };

  return (
    <div className="container mx-auto px-4 py-8 max-w-2xl">
      {orders.map(order => (
        <div
          key={order.id}
          className="bg-white border-b border-gray-200 py-6 my-0 last:border-b-0"
        >
          <h3 className="text-lg font-medium text-gray-800 mb-2">
            Travel Order #<span className="text-blue-700">{order.id}</span>
          </h3>
          <p className="text-gray-600 text-sm mb-1">
            <strong className="font-semibold">Destination:</strong> {order.destination}
          </p>
          <p className="text-gray-600 text-sm mb-4">
            <strong className="font-semibold">Purpose:</strong> {order.purpose}
          </p>

          {/* Generate Travel Order PDF Button */}
          <div className="mb-4 pt-4 border-t border-gray-100">
            <label className="block text-gray-700 text-xs font-semibold uppercase mb-2 tracking-wide">
              Travel Order PDF:
            </label>
            <BlobProvider document={<TravelOrderPDF data={{...order, itineraries: itineraries[order.id] || [], transportation: transportationMap}} />}>
              {({ url, loading, error }) => (
                <button
                  type="button"
                  onClick={() => {
                    if (url) window.open(url, '_blank');
                  }}
                  className="w-full px-4 py-2 text-white bg-red-600 rounded hover:bg-red-700 transition-colors disabled:opacity-50"
                  disabled={loading}
                >
                  {loading ? 'Generating PDF...' : 'Generate Travel Order PDF'}
                </button>
              )}
            </BlobProvider>
          </div>

          {/* Employee Signature Display */}
          {order?.employee_signature?.signature_photo && (
            <div className="mb-4">
            <label className="block text-gray-700 text-xs font-semibold uppercase mb-2 tracking-wide">
              Employee Signature:
            </label>
              <div className="border border-gray-300 rounded bg-gray-50 p-4">
                {order.employee_signature.signature_photo.toLowerCase().endsWith('.pdf') ? (
                  <div className="flex items-center gap-3 p-4 bg-red-50 border rounded">
                    <svg className="w-8 h-8 text-red-600" fill="currentColor" viewBox="0 0 20 20">
                      <path fillRule="evenodd" d="M4 4a2 2 0 012-2h4.586A2 2 0 0112 2.586L15.414 6A2 2 0 0116 7.414V16a2 2 0 01-2 2H6a2 2 0 01-2-2V4zm2 6a1 1 0 011-1h6a1 1 0 110 2H7a1 1 0 01-1-1zm1 3a1 1 0 100 2h6a1 1 0 100-2H7z" clipRule="evenodd" />
                    </svg>
                    <div>
                      <p className="text-sm font-medium text-gray-700">PDF Signature</p>
                      <p className="text-xs text-gray-500">{order.employee_signature.signed_by_name}</p>
                      <div className="flex gap-2 mt-2">
                        <button
                          onClick={() => window.open(order.employee_signature.signature_photo, '_blank')}
                          className="px-3 py-1 text-xs bg-blue-600 text-white rounded hover:bg-blue-700"
                        >
                          View PDF
                        </button>
                        <button
                          onClick={() => {
                            const link = document.createElement('a');
                            link.href = order.employee_signature.signature_photo;
                            link.download = `employee_signature_${order.employee_signature.signed_by_name.replace(/\s+/g, '_')}.pdf`;
                            document.body.appendChild(link);
                            link.click();
                            document.body.removeChild(link);
                          }}
                          className="px-3 py-1 text-xs bg-green-600 text-white rounded hover:bg-green-700"
                        >
                          Download PDF
                        </button>
                      </div>
                    </div>
                  </div>
                ) : (
                  <div className="text-center">
                    <img
                      src={order.employee_signature.signature_photo}
                      alt="Employee Signature"
                      className="max-w-full h-32 object-contain border rounded mx-auto"
                    />
                    <p className="text-sm text-gray-600 mt-2">{order.employee_signature.signed_by_name}</p>
                    <button
                      onClick={() => {
                        const link = document.createElement('a');
                        link.href = order.employee_signature.signature_photo;
                        link.download = `employee_signature_${order.employee_signature.signed_by_name.replace(/\s+/g, '_')}.jpg`;
                        document.body.appendChild(link);
                        link.click();
                        document.body.removeChild(link);
                      }}
                      className="mt-2 px-3 py-1 text-xs bg-green-600 text-white rounded hover:bg-green-700"
                    >
                      Download Image
                    </button>
                  </div>
                )}
              </div>
            </div>
          )}

          {/* Previous Approver Signatures Display */}
          {order?.approvals && order.approvals.length > 0 && (
            <div className="mb-4">
              <label className="block text-gray-700 text-xs font-semibold uppercase mb-2 tracking-wide">
                Previous Approver Signatures:
              </label>
              <div className="space-y-3">
                {order.approvals.map((approval, index) => (
                  <div key={index} className="border border-gray-300 rounded bg-gray-50 p-4">
                    <div className="flex items-center justify-between mb-2">
                      <span className="text-sm font-medium text-gray-700">
                        {approval.signed_by_name} - {approval.position}
                      </span>
                      <span className="text-xs text-gray-500">
                        {approval.signed_at ? new Date(approval.signed_at).toLocaleDateString() : ''}
                      </span>
                    </div>
                    {approval.signature_photo && (
                      <div>
                        {approval.signature_photo.toLowerCase().endsWith('.pdf') ? (
                          <div className="flex items-center gap-3 p-3 bg-red-50 border rounded">
                            <svg className="w-6 h-6 text-red-600" fill="currentColor" viewBox="0 0 20 20">
                              <path fillRule="evenodd" d="M4 4a2 2 0 012-2h4.586A2 2 0 0112 2.586L15.414 6A2 2 0 0116 7.414V16a2 2 0 01-2 2H6a2 2 0 01-2-2V4zm2 6a1 1 0 011-1h6a1 1 0 110 2H7a1 1 0 01-1-1zm1 3a1 1 0 100 2h6a1 1 0 100-2H7z" clipRule="evenodd" />
                            </svg>
                            <div>
                              <p className="text-sm font-medium text-gray-700">PDF Signature</p>
                              <div className="flex gap-2 mt-1">
                                <button
                                  onClick={() => window.open(approval.signature_photo, '_blank')}
                                  className="px-2 py-1 text-xs bg-blue-600 text-white rounded hover:bg-blue-700"
                                >
                                  View PDF
                                </button>
                                <button
                                  onClick={() => {
                                    const link = document.createElement('a');
                                    link.href = approval.signature_photo;
                                    link.download = `approver_${index + 1}_signature_${approval.signed_by_name.replace(/\s+/g, '_')}.pdf`;
                                    document.body.appendChild(link);
                                    link.click();
                                    document.body.removeChild(link);
                                  }}
                                  className="px-2 py-1 text-xs bg-green-600 text-white rounded hover:bg-green-700"
                                >
                                  Download
                                </button>
                              </div>
                            </div>
                          </div>
                        ) : (
                          <div className="text-center">
                            <img
                              src={approval.signature_photo}
                              alt={`Approver ${index + 1} Signature`}
                              className="max-w-full h-24 object-contain border rounded mx-auto"
                            />
                            <button
                              onClick={() => {
                                const link = document.createElement('a');
                                link.href = approval.signature_photo;
                                link.download = `approver_${index + 1}_signature_${approval.signed_by_name.replace(/\s+/g, '_')}.jpg`;
                                document.body.appendChild(link);
                                link.click();
                                document.body.removeChild(link);
                              }}
                              className="mt-2 px-2 py-1 text-xs bg-green-600 text-white rounded hover:bg-green-700"
                            >
                              Download Image
                            </button>
                          </div>
                        )}
                      </div>
                    )}
                    {approval.comment && (
                      <p className="text-xs text-gray-600 mt-2 italic">Comment: {approval.comment}</p>
                    )}
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Signature Upload Field */}
          <div className="mb-4">
            <label className="block text-gray-700 text-xs font-semibold uppercase mb-2 tracking-wide">
              Your Signature (Photo or PDF):
            </label>
            <div className="border border-gray-300 rounded bg-gray-50 p-4">
              <input
                id="head-approval-signature-photo-input"
                type="file"
                accept=".pdf,image/*"
                onChange={handleSignaturePhotoChange}
                className="w-full px-3 py-2 border border-gray-300 rounded mb-3"
              />
              {signaturePhoto && (
                <div className="mt-3">
                  <p className="text-sm text-gray-600 mb-2">Selected file:</p>
                  <div className="relative inline-block">
                    {signaturePhoto.type === 'application/pdf' ? (
                      <div className="border rounded p-4 bg-red-50 flex items-center gap-3">
                        <svg className="w-8 h-8 text-red-600" fill="currentColor" viewBox="0 0 20 20">
                          <path fillRule="evenodd" d="M4 4a2 2 0 012-2h4.586A2 2 0 0112 2.586L15.414 6A2 2 0 0116 7.414V16a2 2 0 01-2 2H6a2 2 0 01-2-2V4zm2 6a1 1 0 011-1h6a1 1 0 110 2H7a1 1 0 01-1-1zm1 3a1 1 0 100 2h6a1 1 0 100-2H7z" clipRule="evenodd" />
                        </svg>
                        <div>
                          <p className="text-sm font-medium text-gray-700">PDF Document</p>
                          <p className="text-xs text-gray-500">{signaturePhoto.name}</p>
                        </div>
                      </div>
                    ) : (
                      <img
                        src={URL.createObjectURL(signaturePhoto)}
                        alt="Signature preview"
                        className="max-w-full h-32 object-contain border rounded"
                      />
                    )}
                    <button
                      type="button"
                      onClick={handleClearSignature}
                      className="absolute -top-2 -right-2 bg-red-500 text-white rounded-full w-6 h-6 flex items-center justify-center text-xs hover:bg-red-600"
                    >
                      ×
                    </button>
                  </div>
                </div>
              )}
            </div>
          </div>

          <div className="flex flex-col sm:flex-row sm:space-x-4 space-y-3 sm:space-y-0 mt-6">
            <button
              onClick={() => handleDecision(order.id, 'approve')}
              className="bg-blue-600 hover:bg-blue-700 text-white font-medium py-2 px-4 rounded-md"
            >
              Approve
            </button>

            <div className="flex flex-col flex-grow space-y-3">
              <textarea
                placeholder="Enter rejection comment..."
                id={`reject-${order.id}`}
                className="border border-gray-300 rounded-md w-full py-2 px-3 text-gray-700 text-sm h-20 resize-y"
              />
              <button
                onClick={() =>
                  handleDecision(order.id, 'reject', document.getElementById(`reject-${order.id}`).value)
                }
                className="border border-red-500 text-red-500 hover:bg-red-50 hover:text-red-600 font-medium py-2 px-4 rounded-md"
              >
                Reject
              </button>
            </div>
          </div>
        </div>
      ))}
    </div>
  );
}
