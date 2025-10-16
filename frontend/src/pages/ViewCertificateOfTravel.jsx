import { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import axios from "../api/axios";
import toast from "react-hot-toast";
import Layout from "../components/Layout";
import { format, parseISO } from "date-fns";

export default function ViewCertificateOfTravel() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [liquidationData, setLiquidationData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const fetchLiquidationData = async () => {
      setLoading(true);
      try {
        const response = await axios.get(`/liquidations/${id}/`);
        setLiquidationData(response.data);
      } catch (err) {
        console.error("Error fetching liquidation:", err);
        setError("Failed to load liquidation data.");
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

  const viewDocument = (fileUrl) => {
    try {
      // If the fileUrl is a relative path, construct the full URL
      const fullUrl = fileUrl.startsWith('http') ? fileUrl : `${axios.defaults.baseURL}${fileUrl}`;
      
      // Open the file in a new tab for viewing
      window.open(fullUrl, '_blank');
    } catch (error) {
      console.error('Error opening file:', error);
      toast.error('Failed to open file. Please try again.');
    }
  };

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
    return <div className="p-6 text-gray-600">No certificate of travel found.</div>;
  }

  const certificateData = liquidationData.certificate_of_travel;

  return (
    <Layout>
      <div className="max-w-6xl mx-auto p-6 mt-10 bg-white rounded-lg shadow-md">
        <div className="container mx-auto p-6">
          <div className="max-w-4xl mx-auto p-6">
            
            {/* Header */}
            <div className="mb-8">
              <h1 className="text-2xl font-bold text-gray-800">Certificate of Travel Completed</h1>
            </div>

            {/* Certificate Details */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-8 gap-y-4 text-base">
              <div>
                <span className="font-medium">Agency Head:</span> {certificateData.agency_head_name || "N/A"}
              </div>
              <div>
                <span className="font-medium">Fund Cluster:</span> {certificateData.fund_cluster_display || certificateData.fund_cluster || "N/A"}
              </div>
              <div>
                <span className="font-medium">Station:</span> {certificateData.station_display || certificateData.station || "N/A"}
              </div>
              <div>
                <span className="font-medium">Travel Order Number:</span> {certificateData.travel_order_number || "N/A"}
              </div>
              <div>
                <span className="font-medium">Date of Official Travel (From):</span> {certificateData.date_travel_from ? format(parseISO(certificateData.date_travel_from), "MMM dd, yyyy") : "N/A"}
              </div>
              <div>
                <span className="font-medium">Date of Official Travel (To):</span> {certificateData.date_travel_to ? format(parseISO(certificateData.date_travel_to), "MMM dd, yyyy") : "N/A"}
              </div>
              <div className="sm:col-span-2">
                <span className="font-medium">Respectfully Submitted:</span> {certificateData.respectfully_submitted_names && certificateData.respectfully_submitted_names.length > 0 ? certificateData.respectfully_submitted_names.join(', ') : "N/A"}
              </div>
              <div className="sm:col-span-2">
                <span className="font-medium">Approved:</span> {certificateData.approved_name || "N/A"}
              </div>
            </div>
          </div>
        </div>
      </div>
    </Layout>
  );
}
