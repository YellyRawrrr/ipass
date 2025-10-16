import { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import axios from "../api/axios";
import toast from "react-hot-toast";
import Layout from "../components/Layout";
import { format, parseISO } from "date-fns";
import { BlobProvider } from '@react-pdf/renderer';
import AfterTravelReportPDF from '../components/AfterTravelReportPDF';

export default function ViewAfterTravelReport() {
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
  if (!liquidationData?.after_travel_report) {
    return <div className="p-6 text-gray-600">No after travel report found.</div>;
  }

  const report = liquidationData.after_travel_report;

  return (
    <Layout>
      <div className="max-w-6xl mx-auto p-6 mt-10 bg-white rounded-lg shadow-md">
        {/* Header */}
        <div className="mb-6">
          <h1 className="text-2xl font-bold text-gray-900 mb-2">After Travel Report</h1>
          <div className="flex items-center justify-between">
            <span className="text-sm text-gray-600">Report Details</span>
            
            {/* Generate PDF Button */}
            {(() => {
              const latestApprover = liquidationData?.after_travel_report_reviewed_by_name;
              const latestSignature = liquidationData?.after_travel_report_reviewer_signature;
              
              return latestSignature ? (
                <button
                  onClick={() => window.open(latestSignature, '_blank')}
                  className="px-4 py-2 bg-red-600 text-white rounded hover:bg-red-700"
                >
                  Open PDF
                </button>
              ) : (
                <BlobProvider document={<AfterTravelReportPDF data={liquidationData} />}>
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

        {/* Report Details */}
        <div className="mb-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <span className="text-sm text-gray-600">Program/Activity/Project (PAP):</span>
              <p className="font-medium">{report.pap || ''}</p>
            </div>
            <div>
              <span className="text-sm text-gray-600">Actual Output:</span>
              <p>{report.actual_output || ''}</p>
            </div>
            <div>
              <span className="text-sm text-gray-600">Cash Advance Date:</span>
              <p>{report.cash_advance ? format(parseISO(report.cash_advance), "MMM dd, yyyy") : ''}</p>
            </div>
            <div>
              <span className="text-sm text-gray-600">Period of Implementation:</span>
              <p>{report.period_of_implementation ? format(parseISO(report.period_of_implementation), "MMM dd, yyyy") : ''}</p>
            </div>
            <div>
              <span className="text-sm text-gray-600">Date of Submission:</span>
              <p>{report.date_of_submission ? format(parseISO(report.date_of_submission), "MMM dd, yyyy") : ''}</p>
            </div>
            <div>
              <span className="text-sm text-gray-600">Prepared By:</span>
              <p>{report.prepared_by_names ? report.prepared_by_names.join(', ') : ''}</p>
            </div>
            <div>
              <span className="text-sm text-gray-600">Reviewed by:</span>
              <p>{report.office_head_name || ''}</p>
            </div>
            <div>
              <span className="text-sm text-gray-600">Regional Director:</span>
              <p>{report.regional_director_name || ''}</p>
            </div>
          </div>
        </div>

        {/* Background */}
        <div className="mb-6">
          <h2 className="text-lg font-semibold mb-4">Background</h2>
          <p className="text-gray-900 whitespace-pre-wrap">{report.background || ''}</p>
        </div>

        {/* Highlights of Activity */}
        <div className="mb-6">
          <h2 className="text-lg font-semibold mb-4">Highlights of Activity</h2>
          <p className="text-gray-900 whitespace-pre-wrap">{report.highlights_of_activity || ''}</p>
        </div>

        {/* Ways Forward */}
        <div className="mb-6">
          <h2 className="text-lg font-semibold mb-4">Ways Forward</h2>
          <p className="text-gray-900 whitespace-pre-wrap">{report.ways_forward || ''}</p>
        </div>

        {/* Photo Documentation */}
        {report.photo_documentation_urls && report.photo_documentation_urls.length > 0 && (
          <div className="mb-6">
            <h2 className="text-lg font-semibold mb-4">Photo Documentation ({report.photo_documentation_urls.length} photos)</h2>
            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3">
              {report.photo_documentation_urls.map((photoUrl, index) => (
                <div key={index} className="border rounded overflow-hidden">
                  <div className="aspect-square relative">
                    <img
                      src={photoUrl}
                      alt={`Photo ${index + 1}`}
                      className="w-full h-full object-cover"
                      onError={(e) => {
                        e.target.style.display = 'none';
                        e.target.nextElementSibling.style.display = 'flex';
                      }}
                    />
                    <div className="hidden w-full h-full items-center justify-center bg-gray-200">
                      <svg className="w-8 h-8 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
                      </svg>
                    </div>
                  </div>
                  <div className="p-2">
                    <p className="text-sm text-gray-600 text-center">Photo {index + 1}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </Layout>
  );
}