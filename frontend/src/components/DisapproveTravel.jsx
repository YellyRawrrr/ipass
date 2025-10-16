import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from '../api/axios';
import toast from 'react-hot-toast';

export default function DisapproveTravel({ isOpen, onClose, fetchOrders, id }) {
  const [comment, setComment] = useState('');
  const [showConfirm, setShowConfirm] = useState(false);
  const [loading, setLoading] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const navigate = useNavigate();

  if (!isOpen) return null;

  const handleReject = () => {
    if (!comment.trim()) {
      toast.error('Comment is required to reject.');
      return;
    }
    setShowConfirm(true);
  };

  const confirmReject = async () => {
    setShowConfirm(false);
    setLoading(true);

    try {
      await axios.patch(`/approve-travel-order/${id}/`, {
        decision: 'reject',
        comment,
      });

      toast.success('Travel order rejected.');
      setSubmitted(true);
      if (fetchOrders) {
        await fetchOrders();
      }
      // Auto-close modal after successful submission
      onClose();
      navigate('/approve');
    } catch (err) {
      toast.error('Rejection failed.');
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 bg-black/30 backdrop-blur-sm z-50 flex items-center justify-center">
      <div className="bg-white w-[90%] sm:w-[80%] md:w-[60%] lg:w-[50%] p-6 space-y-6 relative border border-gray-200">

        {/* Close Button */}
        <button
          onClick={onClose}
          className="absolute top-2 right-3 text-gray-500 hover:text-gray-800 text-xl"
        >
          ✕
        </button>

        {/* Header */}
        <h2 className="text-xl font-bold text-gray-800">
          Reject Travel Order 
        </h2>

        {/* Rejection Comment */}
        <div className="space-y-2">
          <label className="text-sm text-gray-700 font-medium">
            Rejection Comment:
          </label>
          <textarea
            rows="4"
            className="w-full border border-gray-300 bg-gray-50 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-gray-500"
            value={comment}
            onChange={(e) => setComment(e.target.value)}
            placeholder="Enter the reason for rejecting this travel order..."
          />
        </div>

        {/* Action */}
        <div className="flex justify-end pt-4 border-t border-gray-200">
          <button
            onClick={handleReject}
            disabled={loading || submitted}
            className={`font-semibold px-6 py-2 ${
              submitted
                ? 'bg-red-100 text-red-700 cursor-not-allowed'
                : loading
                ? 'bg-gray-400 text-gray-200 cursor-not-allowed'
                : 'bg-red-600 hover:bg-red-700 text-white'
            }`}
          >
            {loading 
              ? 'Rejecting...' 
              : submitted 
                ? 'Rejected ✓' 
                : 'Reject'
            }
          </button>
        </div>
      </div>

      {/* Confirmation Modal */}
      {showConfirm && (
        <div className="fixed inset-0 z-60 flex items-center justify-center bg-black/50 backdrop-blur-sm p-4">
          <div className="bg-white rounded-xl shadow-xl w-full max-w-sm p-6 text-center border border-gray-200">
            <h2 className="text-lg font-semibold text-gray-800 mb-4">Confirm Action</h2>
            <p className="text-gray-600 mb-6">Are you sure you want to reject this travel order?</p>
            <div className="flex justify-center space-x-4">
              <button
                onClick={() => setShowConfirm(false)}
                className="px-4 py-2 rounded-md border border-gray-400 text-gray-700 hover:bg-gray-100 transition-colors"
              >
                Cancel
              </button>
              <button
                onClick={confirmReject}
                disabled={loading}
                className={`px-4 py-2 rounded-md transition-colors ${
                  loading
                    ? 'bg-gray-400 text-gray-200 cursor-not-allowed'
                    : 'bg-red-600 text-white hover:bg-red-700'
                }`}
              >
                {loading ? 'Rejecting...' : 'Reject'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
