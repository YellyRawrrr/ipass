import { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import axios from "../api/axios";
import toast from "react-hot-toast";
import Layout from "../components/Layout";

export default function ViewCertificateOfAppearance() {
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
        console.log("Certificate of appearance URL:", response.data.certificate_of_appearance);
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

  const openPdf = () => {
    const fileUrl = liquidationData.certificate_of_appearance.startsWith('http') 
      ? liquidationData.certificate_of_appearance 
      : `${axios.defaults.baseURL}${liquidationData.certificate_of_appearance}`;
    console.log('Opening PDF:', fileUrl);
    window.open(fileUrl, '_blank');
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
  if (!liquidationData?.certificate_of_appearance) {
    return <div className="p-6 text-gray-600">No certificate of appearance found.</div>;
  }

  return (
    <Layout>
      <div className="max-w-6xl mx-auto p-6 mt-10 bg-white rounded-lg shadow-md">
        {/* Header */}
        <div className="mb-6">
          <h1 className="text-2xl font-bold text-gray-900 mb-2">Certificate of Appearance</h1>
        </div>

        {/* Certificate Document */}
        <div className="mb-6">
          {(() => {
            const fileUrl = liquidationData.certificate_of_appearance.startsWith('http') 
              ? liquidationData.certificate_of_appearance 
              : `${axios.defaults.baseURL}${liquidationData.certificate_of_appearance}`;
            
            const isPDF = liquidationData.certificate_of_appearance.toLowerCase().endsWith('.pdf');
            
            if (isPDF) {
              return (
                <div className="text-center p-8 border rounded">
                  <p className="text-gray-600 mb-4">PDF Document Available</p>
                  <button
                    onClick={openPdf}
                    className="px-6 py-2 bg-blue-600 text-white rounded hover:bg-blue-700"
                  >
                    Open PDF
                  </button>
                </div>
              );
            } else {
              return (
                <div className="border rounded overflow-hidden">
                  <img
                    src={fileUrl}
                    alt="Certificate of Appearance"
                    className="w-full h-auto max-h-[600px] object-contain"
                    onError={(e) => {
                      console.error('Error loading image:', e);
                      e.target.style.display = 'none';
                      e.target.nextElementSibling.style.display = 'block';
                    }}
                  />
                  <div className="hidden text-center p-4">
                    <button
                      onClick={openPdf}
                      className="px-6 py-2 bg-blue-600 text-white rounded hover:bg-blue-700"
                    >
                      Open Document
                    </button>
                  </div>
                </div>
              );
            }
          })()}
        </div>
      </div>
    </Layout>
  );
}