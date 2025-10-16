import { useState, useEffect } from 'react';
import axios from '../api/axios';
import { useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import { BlobProvider } from '@react-pdf/renderer';
import TravelOrderPDF from './TravelOrderPDF';

export default function ApproveTravel({ isOpen, onClose, orderId, fetchOrders }) {
  const [comment, setComment] = useState("");
  const [showConfirm, setShowConfirm] = useState(false);
  const [signaturePhoto, setSignaturePhoto] = useState(null);
  const [travelOrder, setTravelOrder] = useState(null);
  const [itineraries, setItineraries] = useState([]);
  const [transportationMap, setTransportationMap] = useState({});
  const [previousApproverSignature, setPreviousApproverSignature] = useState(null);
  const [loading, setLoading] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const navigate = useNavigate();

  // Fetch travel order data when modal opens
  useEffect(() => {
    if (isOpen && orderId) {
      fetchTravelOrderData();
    }
  }, [isOpen, orderId]);

  // Refresh data when orderId changes (for resubmissions)
  useEffect(() => {
    if (isOpen && orderId) {
      fetchTravelOrderData();
    }
  }, [orderId]);

  const fetchTravelOrderData = async () => {
    try {
      // Use the new PDF data endpoint that follows the approval chain logic
      const [pdfDataRes, transportationRes] = await Promise.all([
        axios.get(`/travel-orders/${orderId}/pdf-data/`),
        axios.get(`/transportation/`)
      ]);

      const pdfData = pdfDataRes.data;
      setTravelOrder(pdfData.travel_order_data);
      setItineraries(pdfData.itineraries || []);
      setPreviousApproverSignature(pdfData.previous_approver_signature);
      
      // Create transportation map
      const map = {};
      transportationRes.data.forEach(item => {
        map[item.id] = item.means_of_transportation;
      });
      setTransportationMap(map);
    } catch (error) {
      console.error('Error fetching travel order data:', error);
      toast.error('Failed to load travel order data');
    }
  };

  const refreshData = async () => {
    await fetchTravelOrderData();
  };

  if (!isOpen) return null;

  const handleSignaturePhotoChange = (event) => {
    const file = event.target.files[0];
    if (file) {
      setSignaturePhoto(file);
    }
  };


  const handleApprove = () => {
    if (!signaturePhoto) {
      toast.error('Please upload a signature PDF or photo.');
      return;
    }
    setShowConfirm(true);
  };

  const confirmApprove = async () => {
    setShowConfirm(false);
    setLoading(true);

    const formData = new FormData();
    formData.append('decision', 'approve');
    formData.append('signature_photo', signaturePhoto);
    formData.append('comment', comment);

    try {
      console.log('=== APPROVAL REQUEST DEBUG ===');
      console.log('Order ID:', orderId);
      console.log('Form Data:', formData);
      console.log('Decision:', formData.get('decision'));
      console.log('Comment:', formData.get('comment'));
      console.log('Signature Photo:', formData.get('signature_photo'));
      console.log('===============================');

      const response = await axios.patch(`/approve-travel-order/${orderId}/`, formData, {
        headers: {
          'Content-Type': 'multipart/form-data',
        },
      });

      const travelNumber = response?.data?.travel_order_number;

      if (travelNumber) {
        toast.success(`Approved! Travel Order No: ${travelNumber}`);
      } else {
        toast.success('Approved successfully!');
      }

      setSubmitted(true);
      if (fetchOrders) {
        await fetchOrders();
      }
      // Auto-close modal after successful submission
      onClose();
      navigate('/approve');
    } catch (err) {
      console.error('Approval error:', err);
      console.error('Error response:', err.response?.data);
      console.error('Error status:', err.response?.status);
      
      if (err.response?.data?.debug) {
        console.error('Debug info:', err.response.data.debug);
        toast.error(`Approval failed! Debug: User ${err.response.data.debug.current_user_id} trying to approve for approver ${err.response.data.debug.current_approver_id}`);
      } else {
        toast.error('Approval failed!');
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 bg-black/30 backdrop-blur-sm bg-black bg-opacity-50 z-50 flex items-center justify-center">
      <div className="bg-white w-[90%] sm:w-[80%] md:w-[60%] lg:w-[50%] p-6 space-y-6 relative border border-gray-200">

        {/* Close button */}
        <button
          onClick={onClose}
          className="absolute top-2 right-3 text-gray-500 hover:text-gray-800 text-xl"
        >
          ✕
        </button>

        {/* Header */}
        <h2 className="text-xl font-bold text-gray-800">
          Approve Travel Order
        </h2>

        {/* Generate Travel Order PDF Button */}
        {travelOrder && itineraries.length > 0 && (
          <div className="space-y-2">
            <button
              type="button"
              onClick={() => {
                // Open the employee's signature file directly
                if (previousApproverSignature && previousApproverSignature.signature_photo) {
                  console.log('Opening signature file:', previousApproverSignature.signature_photo);
                  
                  // Ensure the URL is complete
                  let signatureUrl = previousApproverSignature.signature_photo;
                  if (!signatureUrl.startsWith('http')) {
                    // If it's a relative path, make it absolute with backend URL
                    signatureUrl = `http://localhost:8000${signatureUrl}`;
                  }
                  
                  console.log('Full signature URL:', signatureUrl);
                  window.open(signatureUrl, '_blank');
                } else {
                  console.log('No signature found:', previousApproverSignature);
                  toast.error('No employee signature found');
                }
              }}
              className="w-full px-4 py-2 text-white bg-red-600 rounded hover:bg-red-700 transition-colors disabled:opacity-50"
              disabled={!previousApproverSignature || !previousApproverSignature.signature_photo}
            >
              {!previousApproverSignature || !previousApproverSignature.signature_photo 
                ? 'No Employee Signature Available' 
                : 'Open Travel PDF'
              }
            </button>
          </div>
        )}



        {/* Signature Upload Field */}
        <div className="space-y-2">
          <label className="text-gray-700 text-sm font-medium">
            Signature:
          </label>
          <input
            type="file"
            accept=".pdf,image/*"
            onChange={handleSignaturePhotoChange}
            className="w-full px-3 py-2 border border-gray-300 rounded"
            required
          />
        </div>

        {/* Comment Field */}
        <div className="space-y-2">
          <label className="text-gray-700 text-sm font-medium">
            Comment (optional):
          </label>
          <textarea
            value={comment}
            onChange={(e) => setComment(e.target.value)}
            className="w-full border border-gray-300 rounded-md p-2 focus:ring-2 focus:ring-blue-400 focus:outline-none"
            rows={3}
            placeholder="Add your approval comment..."
          />
        </div>

        {/* Action Button */}
        <div className="flex justify-end pt-4 border-t border-gray-200">
          <button
            onClick={handleApprove}
            disabled={loading || submitted}
            className={`font-semibold px-6 py-2 ${
              submitted
                ? 'bg-green-100 text-green-700 cursor-not-allowed'
                : loading
                ? 'bg-gray-400 text-gray-200 cursor-not-allowed'
                : 'bg-green-600 hover:bg-green-700 text-white'
            }`}
          >
            {loading 
              ? 'Approving...' 
              : submitted 
                ? 'Approved ✓' 
                : 'Approve'
            }
          </button>
        </div>
      </div>

      {/* Confirmation Modal */}
      {showConfirm && (
        <div className="fixed inset-0 z-60 flex items-center justify-center bg-black/50 backdrop-blur-sm p-4">
          <div className="bg-white rounded-xl shadow-xl w-full max-w-sm p-6 text-center border border-gray-200">
            <h2 className="text-lg font-semibold text-gray-800 mb-4">Confirm Action</h2>
            <p className="text-gray-600 mb-6">Are you sure you want to approve this travel order?</p>
            <div className="flex justify-center space-x-4">
              <button
                onClick={() => setShowConfirm(false)}
                className="px-4 py-2 rounded-md border border-gray-400 text-gray-700 hover:bg-gray-100 transition-colors"
              >
                Cancel
              </button>
              <button
                onClick={confirmApprove}
                disabled={loading}
                className={`px-4 py-2 rounded-md transition-colors ${
                  loading
                    ? 'bg-gray-400 text-gray-200 cursor-not-allowed'
                    : 'bg-blue-600 text-white hover:bg-blue-700'
                }`}
              >
                {loading ? 'Approving...' : 'Approve'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
