import { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import axios from '../../api/axios';
import Layout from '../../components/Layout';
import toast from 'react-hot-toast';

export default function ViewLiquidationFiles() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [liquidation, setLiquidation] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchLiquidation = async () => {
      try {
        const response = await axios.get(`/liquidations/${id}/`);
        setLiquidation(response.data);
      } catch (error) {
        if (error.response?.status === 404) {
          toast.error('Liquidation not found');
        } else if (error.response?.status === 403) {
          toast.error('You do not have permission to view this liquidation');
        } else if (error.response?.status === 401) {
          toast.error('Please log in again');
          navigate('/login');
        } else {
          toast.error('Failed to load liquidation details');
        }
        navigate('/liquidation');
      } finally {
        setLoading(false);
      }
    };

    fetchLiquidation();
  }, [id, navigate]);

  if (loading) {
    return (
      <Layout>
        <div className="max-w-4xl mx-auto p-6">
          <div className="text-center py-8">
            <div className="inline-block animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
            <p className="mt-2 text-gray-600">Loading...</p>
          </div>
        </div>
      </Layout>
    );
  }

  if (!liquidation) {
    return (
      <Layout>
        <div className="max-w-4xl mx-auto p-6">
          <div className="text-center py-8">
            <p className="text-gray-600">Liquidation not found.</p>
            <button
              onClick={() => navigate('/liquidation')}
              className="mt-4 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
            >
              Back
            </button>
          </div>
        </div>
      </Layout>
    );
  }

  return (
    <Layout>
      <div className="max-w-6xl mx-auto p-6 mt-10 bg-white rounded-lg shadow-md">
        <div className="container mx-auto p-6">
          {/* Header */}
          <div className="mb-6">
            <h1 className="text-xl font-semibold text-gray-800">
              Travel Order #{liquidation.travel_order?.travel_order_number}
            </h1>
          </div>

        {/* Status */}
        <div className="mb-6">
          <span className={`px-3 py-1 rounded-full text-sm font-medium ${
            liquidation.status === 'Ready for Claim' ? 'bg-green-100 text-green-800' :
            liquidation.status === 'Rejected' ? 'bg-red-100 text-red-800' :
            liquidation.status === 'Pending' ? 'bg-yellow-100 text-yellow-800' :
            liquidation.status === 'Under Pre-Audit' ? 'bg-blue-100 text-blue-800' :
            liquidation.status === 'Under Final Audit' ? 'bg-purple-100 text-purple-800' :
            'bg-gray-100 text-gray-800'
          }`}>
            {liquidation.status}
          </span>
        </div>

        {/* Files */}
        <div className="mb-8">
          <h2 className="text-lg font-medium text-gray-800 mb-4">Documents</h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="border rounded-lg p-4 hover:shadow-md transition-shadow">
              <h3 className="font-medium text-gray-700 mb-2">Certificate of Travel</h3>
              <a 
                href={liquidation.certificate_of_travel} 
                target="_blank" 
                rel="noopener noreferrer"
                className="text-blue-600 hover:text-blue-800 underline"
              >
                View Document
              </a>
            </div>
            <div className="border rounded-lg p-4 hover:shadow-md transition-shadow">
              <h3 className="font-medium text-gray-700 mb-2">Certificate of Appearance</h3>
              <a 
                href={liquidation.certificate_of_appearance} 
                target="_blank" 
                rel="noopener noreferrer"
                className="text-blue-600 hover:text-blue-800 underline"
              >
                View Document
              </a>
            </div>
            <div className="border rounded-lg p-4 hover:shadow-md transition-shadow">
              <h3 className="font-medium text-gray-700 mb-2">After Travel Report</h3>
              <a 
                href={liquidation.after_travel_report} 
                target="_blank" 
                rel="noopener noreferrer"
                className="text-blue-600 hover:text-blue-800 underline"
              >
                View Document
              </a>
            </div>
          </div>
        </div>

        {/* Review History */}
        {(liquidation.reviewed_by_bookkeeper || liquidation.reviewed_by_accountant) && (
          <div className="mb-6">
            <h2 className="text-lg font-medium text-gray-800 mb-4">Review History</h2>
            <div className="space-y-3">
              {liquidation.reviewed_by_bookkeeper && (
                <div className="border-l-4 border-blue-400 pl-4 py-2">
                  <div className="flex items-center justify-between">
                    <span className="font-medium text-gray-700">Bookkeeper</span>
                    <span className={`px-2 py-1 rounded text-xs ${
                      liquidation.is_bookkeeper_approved ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'
                    }`}>
                      {liquidation.is_bookkeeper_approved ? 'Approved' : 'Rejected'}
                    </span>
                  </div>
                  {liquidation.bookkeeper_comment && (
                    <p className="text-sm text-gray-600 mt-1">{liquidation.bookkeeper_comment}</p>
                  )}
                </div>
              )}
              
              {liquidation.reviewed_by_accountant && (
                <div className="border-l-4 border-purple-400 pl-4 py-2">
                  <div className="flex items-center justify-between">
                    <span className="font-medium text-gray-700">Accountant</span>
                    <span className={`px-2 py-1 rounded text-xs ${
                      liquidation.is_accountant_approved ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'
                    }`}>
                      {liquidation.is_accountant_approved ? 'Approved' : 'Rejected'}
                    </span>
                  </div>
                  {liquidation.accountant_comment && (
                    <p className="text-sm text-gray-600 mt-1">{liquidation.accountant_comment}</p>
                  )}
                </div>
              )}
            </div>
          </div>
        )}
        </div>
      </div>
    </Layout>
  );
}
