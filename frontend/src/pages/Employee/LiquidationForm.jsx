import { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import axios from "../../api/axios";
import toast from "react-hot-toast";
import AfterTravelReportStep from "../../components/LiquidationFormSteps/AfterTravelReportStep";
import CertificateOfTravelStep from "../../components/LiquidationFormSteps/CertificateOfTravelStep";
import CertificateOfAppearanceStep from "../../components/LiquidationFormSteps/CertificateOfAppearanceStep";

export default function LiquidationForm({ isOpen, onClose, order, fetchData, mode = 'create' }) {
  const { id } = useParams();
  const navigate = useNavigate();
  const [orderData, setOrderData] = useState(order);
  const [loadingOrder, setLoadingOrder] = useState(false);

  // If used as a route component, fetch the order data
  useEffect(() => {
    if (id && !order) {
      fetchOrderData();
    } else if (order) {
      setOrderData(order);
    }
  }, [id, order]);

  const fetchOrderData = async () => {
    setLoadingOrder(true);
    try {
      const response = await axios.get(`/travel-orders/${id}/`);
      setOrderData(response.data);
    } catch (error) {
      console.error("Error fetching order:", error);
      toast.error("Failed to load travel order");
      navigate("/liquidation");
    } finally {
      setLoadingOrder(false);
    }
  };

  // Show loading state when fetching order data
  if (loadingOrder) {
    return (
      <div className="fixed inset-0 bg-black/30 backdrop-blur-sm flex justify-center items-center z-50">
        <div className="bg-white rounded-lg shadow-lg p-8">
          <div className="text-center">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600 mx-auto mb-4"></div>
            <p>Loading travel order...</p>
          </div>
        </div>
      </div>
    );
  }

  // If used as modal and not open, don't render
  if (isOpen === false) return null;
  
  // If no order data, don't render
  if (!orderData) return null;

  // Tab navigation
  const tabs = ['after_travel_report', 'certificate_of_travel', 'certificate_of_appearance'];
  const tabLabels = {
    after_travel_report: 'After Travel Report',
    certificate_of_travel: 'Certificate of Travel',
    certificate_of_appearance: 'Certificate of Appearance',
  };

  // Form state
  const [activeTab, setActiveTab] = useState('after_travel_report');
  const [formData, setFormData] = useState({
    certificate_of_travel: null,
    certificate_of_appearance: null,
    after_travel_report: null,
  });


  const [employees, setEmployees] = useState([]);
  const [loading, setLoading] = useState(false);
  const [submitClicked, setSubmitClicked] = useState(false);
  const [showCloseConfirm, setShowCloseConfirm] = useState(false);
  const [showSubmitConfirm, setShowSubmitConfirm] = useState(false);

  // Reset form when modal opens
  useEffect(() => {
    if (isOpen) {
      setFormData({
        certificate_of_travel: null,
        certificate_of_appearance: null,
        after_travel_report: null,
      });
      setActiveTab('after_travel_report');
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

  const goToNextTab = () => {
    if (!isCurrentTabValid()) {
      toast.error('Please fill in all required fields before proceeding.');
      return;
    }
    const index = tabs.indexOf(activeTab);
    if (index < tabs.length - 1) setActiveTab(tabs[index + 1]);
  };

  const goToPreviousTab = () => {
    const index = tabs.indexOf(activeTab);
    if (index > 0) setActiveTab(tabs[index - 1]);
  };

  const isCurrentTabValid = () => {
    if (activeTab === 'after_travel_report') {
      const isValid = !!formData.after_travel_report && 
             formData.after_travel_report.pap &&
             formData.after_travel_report.actual_output &&
             formData.after_travel_report.cash_advance &&
             formData.after_travel_report.period_of_implementation &&
             formData.after_travel_report.date_of_submission &&
             formData.after_travel_report.background &&
             formData.after_travel_report.highlights_of_activity &&
             formData.after_travel_report.ways_forward &&
             formData.after_travel_report.prepared_by.length > 0 &&
             formData.after_travel_report.photo_documentation.length >= 3;
      
      console.log("After Travel Report Validation:", {
        hasData: !!formData.after_travel_report,
        data: formData.after_travel_report,
        isValid
      });
      
      return isValid;
    }

    if (activeTab === 'certificate_of_travel') {
      return !!formData.certificate_of_travel;
    }

    if (activeTab === 'certificate_of_appearance') {
      return !!formData.certificate_of_appearance;
    }

    return true;
  };

  const isAllTabsValid = () => {
    // Check if all required components are filled
    const afterTravelValid = formData.after_travel_report && 
      formData.after_travel_report.pap &&
      formData.after_travel_report.actual_output &&
      formData.after_travel_report.cash_advance &&
      formData.after_travel_report.period_of_implementation &&
      formData.after_travel_report.date_of_submission &&
      formData.after_travel_report.background &&
      formData.after_travel_report.highlights_of_activity &&
      formData.after_travel_report.ways_forward &&
      formData.after_travel_report.prepared_by.length > 0 &&
      formData.after_travel_report.photo_documentation.length >= 3;

    const certificateOfTravelValid = !!formData.certificate_of_travel;
    const certificateOfAppearanceValid = !!formData.certificate_of_appearance;

    return afterTravelValid && certificateOfTravelValid && certificateOfAppearanceValid;
  };


  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!submitClicked) return;
    setSubmitClicked(false);
    setShowSubmitConfirm(true);
  };


  const confirmSubmit = async () => {
    setShowSubmitConfirm(false);
    setLoading(true);

    console.log("=== SUBMIT DATA ===");
    console.log("Form Data:", formData);
    console.log("Order Data:", orderData);

    const uploadData = new FormData();
    
    // Add certificate files
    if (formData.certificate_of_travel) {
      uploadData.append("certificate_of_travel", formData.certificate_of_travel);
    }
    if (formData.certificate_of_appearance) {
      uploadData.append("certificate_of_appearance", formData.certificate_of_appearance);
    }

    // Add after travel report data
    if (formData.after_travel_report) {
      // Create a copy of the data without files for JSON serialization
      const reportData = { ...formData.after_travel_report };
      
      // Add files separately
      if (reportData.photo_documentation && reportData.photo_documentation.length > 0) {
        reportData.photo_documentation.forEach((file, index) => {
          uploadData.append("photo_documentation", file);
        });
      }
      
      if (reportData.attachments && reportData.attachments.length > 0) {
        reportData.attachments.forEach((file, index) => {
          uploadData.append("attachments", file);
        });
      }
      
      // Remove files from JSON data
      delete reportData.photo_documentation;
      delete reportData.attachments;
      
      console.log("After Travel Report Data:", reportData);
      uploadData.append("after_travel_report", JSON.stringify(reportData));
    }

    // Extract the original order ID (remove 'pending-' prefix if present)
    const orderId = orderData.id.toString().startsWith('pending-') 
      ? orderData.id.toString().replace('pending-', '') 
      : orderData.id;

    console.log("=== UPLOAD DATA ===");
    console.log("Order ID:", orderId);
    for (let [key, value] of uploadData.entries()) {
      console.log(`${key}:`, value);
    }

    try {
      await axios.post(`/liquidation/${orderId}/submit/`, uploadData, {
        headers: { "Content-Type": "multipart/form-data" },
      });
      toast.success("Liquidation submitted!");
      if (onClose) {
        onClose();
      } else {
        navigate("/liquidation");
      }
      if (fetchData) {
        await fetchData();
      }
    } catch (error) {
      console.error("Submit error:", error);
      toast.error("Submission failed");
    } finally {
      setLoading(false);
    }
  };

  const cancelSubmit = () => {
    setShowSubmitConfirm(false);
  };

  const handleCloseClick = () => {
    setShowCloseConfirm(true);
  };

  const confirmClose = () => {
    setShowCloseConfirm(false);
    if (onClose) {
      onClose();
    } else {
      navigate("/liquidation");
    }
  };

  const cancelClose = () => {
    setShowCloseConfirm(false);
  };

  return (
    <div className="fixed inset-0 bg-black/30 backdrop-blur-sm flex justify-center items-center z-50">
      <div className="bg-white rounded-lg shadow-lg p-8 w-full max-w-7xl relative overflow-y-auto max-h-[95vh]">
        <button
          onClick={handleCloseClick}
          className="absolute top-3 right-3 text-gray-500 hover:text-gray-700"
        >
          ✕
        </button>
        
        <h2 className="text-2xl font-semibold text-gray-800 mb-6 border-b pb-2 border-gray-200">
          {mode === 'amend' ? 'Amend Liquidation' : 'Submit Liquidation'}
        </h2>
        
        <div className="mb-6 p-4 bg-gray-50 rounded-lg border">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-sm">
            <div>
              <span className="font-medium text-gray-700">Travel Order #:</span>
              <p className="text-gray-600">{orderData.travel_order_number}</p>
            </div>
            <div>
              <span className="font-medium text-gray-700">Destination:</span>
              <p className="text-gray-600">{orderData.destination}</p>
            </div>
            <div>
              <span className="font-medium text-gray-700">Travel End Date:</span>
              <p className="text-gray-600">{orderData.date_travel_to}</p>
            </div>
          </div>
        </div>

        {/* Stepper UI */}
        <div className="flex items-center justify-between mb-6">
          {tabs.map((tab, idx) => (
            <div key={tab} className="flex-1 flex flex-col items-center">
              <div
                className={`w-8 h-8 flex items-center justify-center rounded-full border-2 text-sm font-bold mb-1
                  ${activeTab === tab ? 'border-blue-800 bg-blue-800 text-white' :
                    idx < tabs.indexOf(activeTab) ? 'border-blue-800 bg-blue-800 text-white' :
                    'border-gray-300 bg-white text-gray-500'}
                `}
              >
                {idx + 1}
              </div>
              <span className={`text-xs ${activeTab === tab ? 'text-blue-600 font-semibold' : 'text-gray-500'}`}>
                {tabLabels[tab]}
              </span>
              {idx < tabs.length - 1 && (
                <div className="w-full h-0.5 mt-1 mb-1 bg-gray-300" style={{ minWidth: 24 }}></div>
              )}
            </div>
          ))}
        </div>

        <form onSubmit={handleSubmit}
              onKeyDown={e => {
                if (e.key === 'Enter') {
                  e.preventDefault();
                }
              }}
              className="space-y-4"
            >
          {/* After Travel Report Step */}
          {activeTab === 'after_travel_report' && (
            <AfterTravelReportStep
              formData={formData}
              setFormData={setFormData}
              employees={employees}
              setEmployees={setEmployees}
              fetchEmployees={fetchEmployees}
            />
          )}

          {/* Certificate of Travel Step */}
          {activeTab === 'certificate_of_travel' && (
            <CertificateOfTravelStep
              formData={formData}
              setFormData={setFormData}
            />
          )}

          {/* Certificate of Appearance Step */}
          {activeTab === 'certificate_of_appearance' && (
            <CertificateOfAppearanceStep
              formData={formData}
              setFormData={setFormData}
            />
          )}

          <div className="flex justify-between items-center pt-4 border-t">
            <div className="flex space-x-2">
              {activeTab !== 'after_travel_report' && (
                <button type="button" onClick={goToPreviousTab} className="bg-gray-200 hover:bg-gray-300 text-sm px-4 py-1 rounded">
                  Back
                </button>
              )}
              {activeTab !== 'certificate_of_appearance' ? (
                <button
                  type="button"
                  onClick={goToNextTab}
                  className="bg-blue-800 hover:bg-blue-700 text-white text-sm px-4 py-1 rounded"
                >
                  Next
                </button>
              ) : (
                <div className="flex space-x-2">
                  <button
                    type="button"
                    onClick={() => setSubmitClicked(true)}
                    disabled={!isAllTabsValid()}
                    className={`text-sm px-4 py-1 rounded ${
                      !isAllTabsValid()
                        ? 'bg-gray-300 text-gray-500 cursor-not-allowed'
                        : 'bg-blue-800 hover:bg-blue-700 text-white'
                    }`}
                  >
                    Submit All
                  </button>
                </div>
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
            <p className="text-gray-600 mb-6">Are you sure you want to submit this liquidation?</p>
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
                Submit
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
