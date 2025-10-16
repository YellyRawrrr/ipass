import { useState, useEffect } from "react";
import axios from "../api/axios";
import toast from "react-hot-toast";
import { useAuth } from "../context/AuthContext";
import CertificateOfTravelStep from "./LiquidationFormSteps/CertificateOfTravelStep";

export default function CertificateOfTravelModal({ isOpen, onClose, order, fetchData }) {
  const { user } = useAuth();
  const [formData, setFormData] = useState({
    certificate_of_travel: {
      agency_head: "",
      fund_cluster: "",
      station: "",
      travel_order_number: "",
      date_travel_from: "",
      date_travel_to: "",
      respectfully_submitted: [],
      approved: "",
      // Deviation tracking fields
      deviation_types: [],
      explanations_justifications: "",
      evidence_type: "certificate_of_appearance",
      refund_amount: "",
      or_number: "",
      or_date: ""
    },
  });
  const [loading, setLoading] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [employees, setEmployees] = useState([]);
  const [showCloseConfirm, setShowCloseConfirm] = useState(false);
  const [showSubmitConfirm, setShowSubmitConfirm] = useState(false);
  const [submitClicked, setSubmitClicked] = useState(false);

  // Fetch employees
  const fetchEmployees = async () => {
    try {
      const response = await axios.get("/employees/");
      setEmployees(response.data);
    } catch (error) {
      console.error("Error fetching employees:", error);
    }
  };

  // Check if this is a view mode (submitted liquidation) or edit mode (rejected liquidation)
  const isViewMode = order?.type === 'submitted' && order?.certificate_of_travel && 
    !(order.certificate_of_travel_status === 'reviewer_rejected' || 
      order.certificate_of_travel_status === 'bookkeeper_rejected' || 
      order.certificate_of_travel_status === 'accountant_rejected');
  
  const isEditMode = order?.type === 'submitted' && order?.certificate_of_travel && 
    (order.certificate_of_travel_status === 'reviewer_rejected' || 
     order.certificate_of_travel_status === 'bookkeeper_rejected' || 
     order.certificate_of_travel_status === 'accountant_rejected');

  // Reset form when modal opens
  useEffect(() => {
    if (isOpen) {
      if (isViewMode) {
        // Load existing data for viewing
        setFormData({
          certificate_of_travel: order.certificate_of_travel,
        });
        setSubmitted(true); // Mark as submitted to show view-only mode
      } else if (isEditMode) {
        // Load existing data for editing
        setFormData({
          certificate_of_travel: order.certificate_of_travel,
        });
        setSubmitted(false); // Allow editing
      } else {
        // Don't reset form data - let the step component handle auto-population
        setSubmitted(false);
      }
      fetchEmployees();
    }
  }, [isOpen, isViewMode, isEditMode, order]);

  const isFormValid = () => {
    const cert = formData.certificate_of_travel;
    
    // Basic required fields
    const basicValid = !!(
      cert?.agency_head &&
      cert?.fund_cluster &&
      cert?.station &&
      cert?.travel_order_number &&
      cert?.date_travel_from &&
      cert?.date_travel_to &&
      cert?.respectfully_submitted?.length > 0 &&
      cert?.approved &&
      cert?.deviation_types?.length > 0 &&
      cert?.evidence_type
    );
    
    if (!basicValid) return false;
    
    // Always require explanations
    if (!cert?.explanations_justifications) {
      return false;
    }
    
    if (cert.deviation_types.includes("cut_short_excess")) {
      return !!cert?.refund_amount;
    }
    
    if (cert.deviation_types.includes("cut_short_refunded")) {
      return !!(
        cert?.or_number &&
        cert?.or_date
      );
    }
    
    
    return true;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!submitClicked) return;
    setSubmitClicked(false);
    setShowSubmitConfirm(true);
  };

  const confirmSubmit = async () => {
    setShowSubmitConfirm(false);
    
    if (!isFormValid()) {
      toast.error("Please fill in all required fields");
      return;
    }

    setLoading(true);
    const uploadData = new FormData();
    
    // Add all certificate of travel data
    const certData = formData.certificate_of_travel;
    
    uploadData.append("respectfully_submitted", JSON.stringify(certData.respectfully_submitted));
    uploadData.append("fund_cluster", certData.fund_cluster);
    uploadData.append("station", certData.station);
    uploadData.append("travel_order_number", certData.travel_order_number);
    uploadData.append("date_travel_from", certData.date_travel_from);
    uploadData.append("date_travel_to", certData.date_travel_to);
    
    // Add deviation tracking fields
    uploadData.append("deviation_types", JSON.stringify(certData.deviation_types));
    uploadData.append("explanations_justifications", certData.explanations_justifications || "");
    uploadData.append("evidence_type", certData.evidence_type);
    
    // Add reviewer fields
    uploadData.append("approved", certData.approved);
    
    // Add cut short fields if applicable
    if (certData.deviation_types.includes("cut_short_excess")) {
      uploadData.append("refund_amount", certData.refund_amount);
    }
    
    if (certData.deviation_types.includes("cut_short_refunded")) {
      uploadData.append("or_number", certData.or_number);
      uploadData.append("or_date", certData.or_date);
    }

    const orderId = order.travel_order_id || 
      (order.id.toString().startsWith('pending-') 
        ? order.id.toString().replace('pending-', '') 
        : order.id.toString().startsWith('submitted-')
        ? order.id.toString().replace('submitted-', '')
        : order.id);

    try {
      if (isEditMode) {
        // Update existing certificate of travel
        await axios.put(`/liquidation/${orderId}/update-certificate-of-travel/`, uploadData, {
          headers: { "Content-Type": "multipart/form-data" },
        });
        toast.success("Certificate of travel completed updated successfully!");
      } else {
        // Submit new certificate of travel
        await axios.post(`/liquidation/${orderId}/submit-certificate-of-travel/`, uploadData, {
          headers: { "Content-Type": "multipart/form-data" },
        });
        toast.success("Certificate of travel completed submitted successfully!");
      }
      
      setSubmitted(true);
      if (fetchData) {
        await fetchData();
      }
      // Auto-close modal after successful submission
      onClose();
    } catch (error) {
      console.error("Certificate of travel submit error:", error);
      toast.error(isEditMode ? "Certificate of travel completed update failed" : "Certificate of travel completed submission failed");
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

  const cancelSubmit = () => {
    setShowSubmitConfirm(false);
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
        
        <h2 className="text-2xl font-semibold text-gray-800 mb-6 border-b pb-2 border-gray-200">
          {isViewMode ? 'View Certificate of Travel Completed' : isEditMode ? 'Edit Certificate of Travel Completed' : 'Submit Certificate of Travel Completed'}
        </h2>
        
        {/* Rejection Comment Display */}
        {isEditMode && (order?.certificate_of_travel_reviewer_comment || order?.certificate_of_travel_bookkeeper_comment || order?.certificate_of_travel_accountant_comment) && (
          <div className="mb-6 p-4 bg-red-50 border border-red-200 rounded-lg">
            <div className="flex items-start space-x-3">
              <div className="flex-shrink-0">
                <svg className="w-5 h-5 text-red-600 mt-0.5" fill="currentColor" viewBox="0 0 20 20">
                  <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z" clipRule="evenodd" />
                </svg>
              </div>
              <div className="flex-1">
                <h3 className="text-sm font-medium text-red-800 mb-1">Rejection Reason</h3>
                <p className="text-sm text-red-700 whitespace-pre-wrap">
                  {order.certificate_of_travel_reviewer_comment || order.certificate_of_travel_bookkeeper_comment || order.certificate_of_travel_accountant_comment}
                </p>
              </div>
            </div>
          </div>
        )}
        
        <form onSubmit={handleSubmit}
              onKeyDown={e => {
                if (e.key === 'Enter') {
                  e.preventDefault();
                }
              }}
              className="space-y-4"
            >
          <div className="space-y-4">
            <CertificateOfTravelStep
              formData={formData}
              setFormData={setFormData}
              employees={employees}
              setEmployees={setEmployees}
              fetchEmployees={fetchEmployees}
              travelOrder={order}
              isViewMode={isViewMode}
              isEditMode={isEditMode}
              loggedInUser={user}
            />
          </div>

          <div className="flex justify-end items-center pt-4 border-t">
            <div className="flex space-x-2">
              {!isViewMode && (
                <button
                  type="submit"
                  onClick={() => setSubmitClicked(true)}
                  disabled={loading || submitted || !isFormValid()}
                  className={`text-white text-sm px-4 py-1 rounded ${
                    submitted
                      ? 'bg-green-100 text-blue-700 cursor-not-allowed'
                      : !isFormValid()
                      ? 'bg-gray-300 text-gray-500 cursor-not-allowed'
                      : 'bg-blue-800 hover:bg-blue-700'
                  }`}
                >
                  {loading 
                    ? (isEditMode ? 'Updating...' : 'Submitting...') 
                    : submitted 
                      ? (isEditMode ? 'Updated ✓' : 'Submitted ✓') 
                      : (isEditMode ? 'Update Certificate Completed' : 'Submit Certificate Completed')
                  }
                </button>
              )}
            </div>
          </div>
        </form>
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

      {/* Submit Confirmation Modal */}
      {showSubmitConfirm && (
        <div className="fixed inset-0 z-60 flex items-center justify-center bg-black/50 backdrop-blur-sm p-4">
          <div className="bg-white rounded-xl shadow-xl w-full max-w-sm p-6 text-center border border-gray-200">
            <h2 className="text-lg font-semibold text-gray-800 mb-4">Confirm Submission</h2>
            <p className="text-gray-600 mb-6">
              Are you sure you want to {isEditMode ? 'update' : 'submit'} this certificate of travel completed?
            </p>
            <div className="flex justify-center space-x-4">
              <button
                onClick={cancelSubmit}
                className="px-4 py-2 rounded-md border border-gray-400 text-gray-700 hover:bg-gray-100 transition-colors"
              >
                Cancel
              </button>
              <button
                onClick={confirmSubmit}
                className="px-4 py-2 rounded-md bg-blue-600 text-white hover:bg-blue-700 transition-colors"
              >
                {isEditMode ? 'Update' : 'Submit'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}