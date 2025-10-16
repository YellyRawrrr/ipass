import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from '../api/axios';
import toast from 'react-hot-toast';

export default function DisapproveLiquidation({ isOpen, onClose, fetchLiquidation, id }) {
  const [comment, setComment] = useState('');
  const [componentType, setComponentType] = useState("");
  const navigate = useNavigate();

  if (!isOpen) return null;

  const handleReject = async () => {
    if (!comment.trim()) {
      alert('Comment is required to reject.');
      return;
    }

    if (!componentType) {
      alert('Please select a component to reject.');
      return;
    }

    try {
      await axios.post(`/liquidation/${id}/review/${componentType}/`, {
        approve: false,
        comment,
      });

      toast.success('Liquidation component rejected.');
      setComment('');
      setComponentType('');
      onClose();
      if (fetchLiquidation) fetchLiquidation();

      navigate('/liquidation-approval');
    } catch (err) {
      toast.error('Rejection failed.');
      console.error(err);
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
          Reject Liquidation Component 
        </h2>

        {/* Component Selection */}
        <div className="space-y-2">
          <label className="text-gray-700 text-sm font-medium">
            Select Component to Reject:
          </label>
          <select
            value={componentType}
            onChange={(e) => setComponentType(e.target.value)}
            className="w-full border border-gray-300 rounded-md p-2 focus:ring-2 focus:ring-blue-400 focus:outline-none"
          >
            <option value="">-- Select Component --</option>
            <option value="after_travel_report">After Travel Report</option>
            <option value="certificate_of_travel">Certificate of Travel</option>
          </select>
        </div>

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
            placeholder="Enter the reason for rejecting this liquidation component..."
          />
        </div>

        {/* Action */}
        <div className="flex justify-end pt-4 border-t border-gray-200">
          <button
            onClick={handleReject}
            className="bg-red-600 hover:bg-red-700 text-white font-semibold px-6 py-2"
          >
            Reject
          </button>
        </div>
      </div>
    </div>
  );
}
