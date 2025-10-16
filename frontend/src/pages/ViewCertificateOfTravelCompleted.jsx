import { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import axios from "../api/axios";
import toast from "react-hot-toast";
import Layout from "../components/Layout";
import { format, parseISO } from "date-fns";
import { BlobProvider } from '@react-pdf/renderer';
import CertificateOfTravelCompletedPDF from '../components/CertificateOfTravelCompletedPDF';

export default function ViewCertificateOfTravelCompleted() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [liquidationData, setLiquidationData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const fetchLiquidationData = async () => {
      setLoading(true);
      try {
        console.log("Fetching liquidation data for ID:", id);
        const response = await axios.get(`/liquidations/${id}/`);
        console.log("Liquidation data received:", response.data);
        setLiquidationData(response.data);
      } catch (err) {
        console.error("Error fetching liquidation:", err);
        console.error("Error details:", err.response?.data);
        setError(`Failed to load liquidation data. Error: ${err.response?.data?.detail || err.message}`);
        toast.error("Failed to load liquidation data");
        navigate("/liquidation");
      } finally {
        setLoading(false);
      }
    };

    if (id) {
      fetchLiquidationData();
    }
  }, [id, navigate]);

  if (loading) return (
    <Layout>
      <div className="p-6 flex justify-center items-center h-64">
        <div className="inline-block animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
        <p className="mt-2 ml-2">Loading...</p>
      </div>
    </Layout>
  );
  if (error) return <div className="p-6 text-red-600">{error}</div>;
  if (!liquidationData?.certificate_of_travel) {
    return <div className="p-6 text-gray-600">No certificate of travel completed found.</div>;
  }

  const certificateData = liquidationData.certificate_of_travel;

  return (
    <Layout>
      <div className="max-w-6xl mx-auto p-6 mt-10 bg-white rounded-lg shadow-md">
        {/* Header */}
        <div className="mb-6">
          <h1 className="text-2xl font-bold text-gray-900 mb-2">Certificate of Travel Completed</h1>
          <div className="flex items-center justify-between">
            <span className="text-sm text-gray-600">Certificate Details</span>
            
            {/* Generate PDF Button */}
            {(() => {
              const latestApprover = liquidationData?.certificate_of_travel_reviewed_by_name;
              const latestSignature = liquidationData?.certificate_of_travel_reviewer_signature;
              
              return latestSignature ? (
                <button
                  onClick={() => window.open(latestSignature, '_blank')}
                  className="px-4 py-2 bg-red-600 text-white rounded hover:bg-red-700"
                >
                  Open PDF
                </button>
              ) : (
                <BlobProvider document={<CertificateOfTravelCompletedPDF data={liquidationData} />}>
                  {({ url, loading, error }) => (
                    <button
                      onClick={() => { if (url) window.open(url, '_blank'); }}
                      className="px-4 py-2 bg-red-600 text-white rounded hover:bg-red-700 disabled:opacity-50"
                      disabled={loading}
                    >
                      {loading ? 'Generating...' : 'Open PDF'}
                    </button>
                  )}
                </BlobProvider>
              );
            })()}
          </div>
        </div>

        {/* Certificate Details */}
        <div className="mb-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <span className="text-sm text-gray-600">Agency Head:</span>
              <p className="font-medium">{certificateData.agency_head_name || ""}</p>
            </div>
            <div>
              <span className="text-sm text-gray-600">Station:</span>
              <p>{certificateData.station_display || certificateData.station || ""}</p>
            </div>
            <div>
              <span className="text-sm text-gray-600">Travel Order Number:</span>
              <p className="font-medium">{certificateData.travel_order_number || ""}</p>
            </div>
            <div>
              <span className="text-sm text-gray-600">Evidence of Travel:</span>
              <p>{certificateData.evidence_type_display || certificateData.evidence_type || ""}</p>
            </div>
            <div>
              <span className="text-sm text-gray-600">Date of Travel (From):</span>
              <p>{certificateData.date_travel_from ? format(parseISO(certificateData.date_travel_from), "MMM dd, yyyy") : ""}</p>
            </div>
            <div>
              <span className="text-sm text-gray-600">Date of Travel (To):</span>
              <p>{certificateData.date_travel_to ? format(parseISO(certificateData.date_travel_to), "MMM dd, yyyy") : ""}</p>
            </div>
            <div>
              <span className="text-sm text-gray-600">Respectfully Submitted:</span>
              <p>{certificateData.respectfully_submitted_names && certificateData.respectfully_submitted_names.length > 0 ? certificateData.respectfully_submitted_names.join(', ') : ""}</p>
            </div>
            <div>
              <span className="text-sm text-gray-600">Approved:</span>
              <p className="font-medium">{certificateData.approved_name || ""}</p>
            </div>
          </div>
        </div>

        {/* Deviation Types */}
        <div className="mb-6">
          <h2 className="text-lg font-semibold mb-4">Deviation Types</h2>
          <div className="space-y-2">
            {(() => {
              const allDeviations = [
                {
                  key: 'strictly_accordance',
                  label: 'Strictly in accordance with the approved itinerary'
                },
                {
                  key: 'cut_short_excess',
                  label: 'Cut short as explained below. Excess payment in the amount of P____________'
                },
                {
                  key: 'cut_short_refunded',
                  label: 'was refunded under O.R. No. _____________ dated _____________'
                },
                {
                  key: 'extended',
                  label: 'Extended as explained below. Additional itinerary was submitted'
                },
                {
                  key: 'other_deviation',
                  label: 'Other deviation as explained below'
                }
              ];

              const selectedDeviations = certificateData.deviation_types || [];

              return allDeviations.map((deviation, index) => {
                const isSelected = selectedDeviations.includes(deviation.key);
                return (
                  <div key={index} className="flex items-start space-x-2">
                    <span className="text-gray-600 font-bold text-lg">
                      {isSelected ? '✓' : '○'}
                    </span>
                    <span className={`text-sm ${isSelected ? 'text-gray-800 font-medium' : 'text-gray-400'}`}>
                      {deviation.label}
                    </span>
                  </div>
                );
              });
            })()}
          </div>
        </div>

        {/* Explanations */}
        <div className="mb-6">
          <h2 className="text-lg font-semibold mb-4">Explanations or Justifications</h2>
          <p className="text-gray-900 whitespace-pre-wrap">{certificateData.explanations_justifications || ""}</p>
        </div>
      </div>
    </Layout>
  );
}
