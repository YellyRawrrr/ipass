import { useState, useEffect } from 'react';
import axios from '../api/axios';
import { useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import { BlobProvider } from '@react-pdf/renderer';
import CertificateOfTravelCompletedPDF from './CertificateOfTravelCompletedPDF';

export default function ApproveCertificateOfTravel({ isOpen, onClose, liquidationId, fetchLiquidation, userLevel = 'bookkeeper' }) {
  const [comment, setComment] = useState("");
  const [showConfirm, setShowConfirm] = useState(false);
  const [signaturePhoto, setSignaturePhoto] = useState(null);
  const [liquidationData, setLiquidationData] = useState(null);
  const [loading, setLoading] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const navigate = useNavigate();

  // Fetch liquidation data when modal opens
  useEffect(() => {
    if (isOpen && liquidationId) {
      fetchLiquidationData();
    }
  }, [isOpen, liquidationId]);

  const fetchLiquidationData = async () => {
    try {
      const response = await axios.get(`/liquidations/${liquidationId}/`);
      setLiquidationData(response.data);
    } catch (error) {
      console.error('Error fetching liquidation data:', error);
      toast.error('Failed to load liquidation data');
    }
  };

  if (!isOpen) return null;

  const handleSignaturePhotoChange = (event) => {
    const file = event.target.files[0];
    if (file) {
      setSignaturePhoto(file);
    }
  };


  const handleApprove = () => {
    if ((userLevel === 'head' || userLevel === 'director') && !signaturePhoto) {
      toast.error('Please upload a signature PDF or photo.');
      return;
    }
    setShowConfirm(true);
  };

  const confirmApprove = async () => {
    setShowConfirm(false);
    setLoading(true);

    try {
      let endpoint;
      let requestData;
      
      if (userLevel === 'accountant') {
        endpoint = `/liquidation/${liquidationId}/accountant-review/certificate_of_travel/`;
        requestData = {
          approve: true,
          comment,
        };
      } else if (userLevel === 'bookkeeper') {
        endpoint = `/liquidation/${liquidationId}/bookkeeper-review/certificate_of_travel/`;
        requestData = {
          approve: true,
          comment,
        };
      } else if (userLevel === 'head' || userLevel === 'director') {
        endpoint = `/liquidation/${liquidationId}/review/certificate_of_travel/`;
        const formData = new FormData();
        formData.append('approve', 'true');
        formData.append('comment', comment);
        if (signaturePhoto) {
          formData.append('signature_photo', signaturePhoto);
        }
        requestData = formData;
      } else {
        throw new Error('Invalid user level for approval');
      }
      
      if (userLevel === 'head' || userLevel === 'director') {
        await axios.post(endpoint, requestData, {
          headers: {
            'Content-Type': 'multipart/form-data',
          },
        });
      } else {
        await axios.patch(endpoint, requestData);
      }

      toast.success('Certificate of Travel approved successfully!');
      setSubmitted(true);
      if (fetchLiquidation) {
        await fetchLiquidation();
      }
      // Auto-close modal after successful submission
      onClose();
    } catch (err) {
      console.error(err);
      toast.error('Approval failed!');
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
          Approve Certificate of Travel
        </h2>

        {/* Generate Certificate of Travel Completed PDF Button */}
        {liquidationData && (
          <div className="space-y-2">

            <BlobProvider document={<CertificateOfTravelCompletedPDF data={liquidationData} />}>
              {({ url, loading, error }) => (
                <button
                  type="button"
                  onClick={() => {
                    if (url) window.open(url, '_blank');
                  }}
                  className="w-full px-4 py-2 text-white bg-red-600 rounded hover:bg-red-700 transition-colors disabled:opacity-50"
                  disabled={loading}
                >
                  {loading ? 'Generating PDF...' : 'Generate Certificate of Travel Completed PDF'}
                </button>
              )}
            </BlobProvider>
          </div>
        )}

        {/* Signature Upload Field - Only for head/director level */}
        {(userLevel === 'head' || userLevel === 'director') && (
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
        )}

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
            <h2 className="text-lg font-semibold text-gray-800 mb-4">Confirm Approval</h2>
            <p className="text-gray-600 mb-6">Are you sure you want to approve this Certificate of Travel?</p>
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
                    : 'bg-green-600 text-white hover:bg-green-700'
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