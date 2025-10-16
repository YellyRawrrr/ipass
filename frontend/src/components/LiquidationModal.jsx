import { useState, useEffect } from "react";
import axios from "../api/axios";
import toast from "react-hot-toast";
import CertificateOfTravelStep from "./LiquidationFormSteps/CertificateOfTravelStep";
import CertificateOfAppearanceStep from "./LiquidationFormSteps/CertificateOfAppearanceStep";
import AfterTravelReportStep from "./LiquidationFormSteps/AfterTravelReportStep";

export default function LiquidationModal({ isOpen, onClose, order, fetchData }) {
  
  const [activeTab, setActiveTab] = useState('certificate_of_travel');
  const [formData, setFormData] = useState({
    certificate_of_travel: null,
    certificate_of_appearance: null,
    after_travel_report: null,
  });
  const [employees, setEmployees] = useState([]);
  const [loading, setLoading] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [showCloseConfirm, setShowCloseConfirm] = useState(false);

  // Helper function to extract order ID
  const getOrderId = (order) => {
    const id = order.id.toString();
    
    if (id.startsWith('pending-')) {
      return id.replace('pending-', '');
    } else if (id.startsWith('submitted-')) {
      // For submitted liquidations, use the travel_order_id
      return order.travel_order_id || order.travel_order?.id;
    }
    return id;
  };

  // Tab navigation
  const tabs = ['after_travel_report', 'certificate_of_travel', 'certificate_of_appearance'];
  const tabLabels = {
    after_travel_report: 'After Travel Report',
    certificate_of_travel: 'Certificate of Travel',
    certificate_of_appearance: 'Certificate of Appearance',
  };

  // Reset form when modal opens
  useEffect(() => {
    if (isOpen) {
      setFormData({
        certificate_of_travel: null,
        certificate_of_appearance: null,
        after_travel_report: null,
      });
      setActiveTab('after_travel_report');
      setSubmitted(false);
      fetchEmployees();
    }
  }, [isOpen]);


  const fetchEmployees = async () => {
    try {
      const response = await axios.get("/employees/");
      setEmployees(response.data);
    } catch (error) {
      console.error("Error fetching employees:", error);
    }
  };

  const isCurrentTabValid = () => {
    // For draft functionality, allow saving with any data
    // Only validate when actually submitting
    return true;
  };

  const isAllStepsValid = () => {
    // For final submission, validate that all components exist
    return formData.after_travel_report && 
           formData.certificate_of_travel && 
           formData.certificate_of_appearance;
  };

  const goToNextTab = () => {
    const index = tabs.indexOf(activeTab);
    if (index < tabs.length - 1) setActiveTab(tabs[index + 1]);
  };

  const goToPreviousTab = () => {
    const index = tabs.indexOf(activeTab);
    if (index > 0) setActiveTab(tabs[index - 1]);
  };


  const handleSubmit = async () => {
    if (!isAllStepsValid()) {
      toast.error("Please complete all steps before submitting");
      return;
    }

    setLoading(true);
    
    try {
      const orderId = getOrderId(order);

      // Submit Certificate of Travel
      if (formData.certificate_of_travel) {
        const certData = formData.certificate_of_travel;
        const certUploadData = new FormData();
        
        certUploadData.append("respectfully_submitted", JSON.stringify(certData.respectfully_submitted));
        certUploadData.append("fund_cluster", certData.fund_cluster);
        certUploadData.append("station", certData.station);
        certUploadData.append("deviation_type", certData.deviation_type);
        certUploadData.append("explanations_justifications", certData.explanations_justifications || "");
        certUploadData.append("evidence_type", certData.evidence_type);
        certUploadData.append("evidence_others_description", certData.evidence_others_description || "");
        
        if (certData.deviation_type === "cut_short_excess") {
          certUploadData.append("refund_amount", certData.refund_amount);
        }
        
        if (certData.deviation_type === "cut_short_refunded") {
          certUploadData.append("or_number", certData.or_number || "");
          certUploadData.append("or_date", certData.or_date || "");
        }

        await axios.post(`/liquidation/${orderId}/submit-certificate-of-travel/`, certUploadData, {
          headers: { "Content-Type": "multipart/form-data" },
        });
      }

      // Submit Certificate of Appearance
      if (formData.certificate_of_appearance) {
        const appearanceUploadData = new FormData();
        appearanceUploadData.append("certificate_of_appearance", formData.certificate_of_appearance);

        await axios.post(`/liquidation/${orderId}/submit-certificate-of-appearance/`, appearanceUploadData, {
          headers: { "Content-Type": "multipart/form-data" },
        });
      }

      // Submit After Travel Report
      if (formData.after_travel_report) {
        const reportData = { ...formData.after_travel_report };
        const reportUploadData = new FormData();
        
        if (reportData.photo_documentation && reportData.photo_documentation.length > 0) {
          reportData.photo_documentation.forEach((file) => {
            reportUploadData.append("photo_documentation", file);
          });
        }
        
        if (reportData.attachments && reportData.attachments.length > 0) {
          reportData.attachments.forEach((file) => {
            reportUploadData.append("attachments", file);
          });
        }
        
        delete reportData.photo_documentation;
        delete reportData.attachments;
        
        reportUploadData.append("after_travel_report", JSON.stringify(reportData));

        await axios.post(`/liquidation/${orderId}/submit-after-travel-report/`, reportUploadData, {
          headers: { "Content-Type": "multipart/form-data" },
        });
      }
      
      setSubmitted(true);
      toast.success("Liquidation submitted successfully!");
      if (fetchData) {
        await fetchData();
      }
    } catch (error) {
      console.error("Liquidation submit error:", error);
      toast.error("Liquidation submission failed");
    } finally {
      setLoading(false);
    }
  };

  const handleCloseClick = () => {
    if (submitted) {
      onClose();
    } else {
      setShowCloseConfirm(true);
    }
  };

  const confirmClose = () => {
    setShowCloseConfirm(false);
    onClose();
  };

  const cancelClose = () => {
    setShowCloseConfirm(false);
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black/30 backdrop-blur-sm flex justify-center items-center z-50">
      <div className="bg-white rounded-lg shadow-lg p-8 w-full max-w-7xl relative overflow-y-auto max-h-[98vh] min-h-[80vh]">
        <button
          onClick={handleCloseClick}
          className="absolute top-3 right-3 text-gray-500 hover:text-gray-700"
        >
          ✕
        </button>
        
        <div className="flex items-center justify-between mb-6 border-b pb-2 border-gray-200">
          <h2 className="text-2xl font-semibold text-gray-800">
            Submit Liquidation
          </h2>
        </div>

        {/* Stepper UI */}
        <div className="flex items-center justify-between mb-6">
          {tabs.map((tab, idx) => (
            <div key={tab} className="flex-1 flex flex-col items-center">
              <div
                className={`w-8 h-8 flex items-center justify-center rounded-full border-2 text-sm font-bold mb-1
                  ${activeTab === tab ? 'border-blue-800 bg-white-600 text-blue' :
                    idx < tabs.indexOf(activeTab) ? 'border-blue-800 bg-blue-800 text-white' :
                    'border-gray-300 bg-white text-gray-500'}
                `}
              >
                {idx + 1}
              </div>
              <span className={`text-xs ${activeTab === tab ? 'text-blue-600 font-semibold' : 'text-gray-500'}`}>{tabLabels[tab]}</span>
              {idx < tabs.length - 1 && (
                <div className="w-full h-0.5 bg-gray-300 mt-1 mb-1" style={{ minWidth: 24 }}></div>
              )}
            </div>
          ))}
        </div>

        {/* Step Content */}
        <div className="mb-8">
          {activeTab === 'after_travel_report' && (
            <AfterTravelReportStep
              formData={formData}
              setFormData={setFormData}
              employees={employees}
              setEmployees={setEmployees}
              fetchEmployees={fetchEmployees}
            />
          )}
          
          {activeTab === 'certificate_of_travel' && (
            <CertificateOfTravelStep
              formData={formData}
              setFormData={setFormData}
              employees={employees}
              setEmployees={setEmployees}
              fetchEmployees={fetchEmployees}
              travelOrder={order}
            />
          )}
          
          {activeTab === 'certificate_of_appearance' && (
            <CertificateOfAppearanceStep
              formData={formData}
              setFormData={setFormData}
            />
          )}
        </div>

        {/* Navigation Buttons */}
        <div className="flex justify-between items-center pt-4 border-t">
          <div className="flex space-x-2">
            {activeTab !== 'after_travel_report' && (
              <button 
                type="button" 
                onClick={goToPreviousTab} 
                className="bg-gray-200 hover:bg-gray-300 text-sm px-4 py-1 rounded"
              >
                Back
              </button>
            )}
          </div>
          
          <div className="flex space-x-2">
            {activeTab !== 'certificate_of_appearance' ? (
              <button
                type="button"
                onClick={goToNextTab}
                className="bg-blue-800 hover:bg-blue-700 text-white text-sm px-4 py-1 rounded"
              >
                Next
              </button>
            ) : (
              <button
                onClick={handleSubmit}
                disabled={loading || submitted || !isAllStepsValid()}
                className={`text-white text-sm px-4 py-1 rounded ${
                  submitted
                    ? 'bg-green-100 text-green-700 cursor-not-allowed'
                    : !isAllStepsValid()
                    ? 'bg-gray-300 text-gray-500 cursor-not-allowed'
                    : 'bg-blue-800 hover:bg-blue-700'
                }`}
              >
                {loading ? 'Submitting...' : submitted ? 'Submitted ✓' : 'Submit Liquidation'}
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Close Confirmation Modal */}
      {showCloseConfirm && (
        <div className="fixed inset-0 z-60 flex items-center justify-center bg-black/50 backdrop-blur-sm p-4">
          <div className="bg-white rounded-xl shadow-xl w-full max-w-sm p-6 text-center border border-gray-200">
            <h2 className="text-lg font-semibold text-gray-800 mb-4">Confirm Action</h2>
            <p className="text-gray-600 mb-6">Are you sure you want to close this form? Any unsaved changes will be lost.</p>
            <div className="flex justify-center space-x-4">
              <button
                onClick={cancelClose}
                className="px-4 py-2 rounded-md border border-gray-400 text-gray-700 hover:bg-gray-100 transition-colors"
              >
                Cancel
              </button>
              <button
                onClick={confirmClose}
                className="px-4 py-2 rounded-md bg-red-600 text-white hover:bg-red-700 transition-colors"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
