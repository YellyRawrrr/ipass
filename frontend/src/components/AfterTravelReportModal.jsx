import { useState, useEffect } from "react";
import axios from "../api/axios";
import toast from "react-hot-toast";
import { useAuth } from "../context/AuthContext";
import AfterTravelReportStep from "./LiquidationFormSteps/AfterTravelReportStep";

export default function AfterTravelReportModal({ isOpen, onClose, order, fetchData }) {
  const { user } = useAuth();
  const [formData, setFormData] = useState({
    after_travel_report: null,
  });
  const [employees, setEmployees] = useState([]);
  const [loading, setLoading] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [showCloseConfirm, setShowCloseConfirm] = useState(false);
  const [showSubmitConfirm, setShowSubmitConfirm] = useState(false);
  const [submitClicked, setSubmitClicked] = useState(false);
  const [selectedPhotos, setSelectedPhotos] = useState([]);
  const [photoFiles, setPhotoFiles] = useState([]);

  // Check if this is a view mode (submitted liquidation) or edit mode (rejected liquidation)
  const isViewMode = order?.type === 'submitted' && order?.after_travel_report && 
    !(order.after_travel_report_status === 'reviewer_rejected' || 
      order.after_travel_report_status === 'bookkeeper_rejected' || 
      order.after_travel_report_status === 'accountant_rejected');
  
  const isEditMode = order?.type === 'submitted' && order?.after_travel_report && 
    (order.after_travel_report_status === 'reviewer_rejected' || 
     order.after_travel_report_status === 'bookkeeper_rejected' || 
     order.after_travel_report_status === 'accountant_rejected');

  // Reset form when modal opens
  useEffect(() => {
    if (isOpen) {
      if (isViewMode) {
        // Load existing data for viewing
        setFormData({
          after_travel_report: order.after_travel_report,
        });
        setSubmitted(true); // Mark as submitted to show view-only mode
      } else if (isEditMode) {
        // Load existing data for editing
        setFormData({
          after_travel_report: order.after_travel_report,
        });
        setSubmitted(false); // Allow editing
      } else {
        // Reset for new submission
        setFormData({
          after_travel_report: null,
        });
        setSubmitted(false);
        setSelectedPhotos([]);
        setPhotoFiles([]);
      }
      fetchEmployees();
    }
  }, [isOpen, isViewMode, isEditMode, order]);

  const fetchEmployees = async () => {
    try {
      const response = await axios.get("/employees/");
      setEmployees(response.data);
    } catch (error) {
      console.error("Error fetching employees:", error);
    }
  };

  // Photo documentation handlers
  const handlePhotoChange = (files) => {
    const fileList = Array.from(files || []);
    
    if (fileList.length > 0) {
      // Validate file types for photos
      const allowedTypes = ['image/jpeg', 'image/jpg', 'image/png', 'image/gif', 'image/bmp', 'image/tiff', 'image/webp'];
      for (const file of fileList) {
        if (!allowedTypes.includes(file.type)) {
          alert('Please select only image files (JPG, PNG, GIF, BMP, TIFF, WEBP)');
          return;
        }
        
        // Validate file size (5MB limit for photos)
        const maxSize = 5 * 1024 * 1024; // 5MB
        if (file.size > maxSize) {
          alert(`Photo file "${file.name}" size must be less than 5MB`);
          return;
        }
      }
    }

    // Set all selected files
    setPhotoFiles(fileList);
    setSelectedPhotos(fileList.map(f => f.name));

    // Update form data
    setFormData(prev => ({
      ...prev,
      after_travel_report: {
        ...prev.after_travel_report,
        photo_documentation: fileList
      }
    }));
  };

  const isFormValid = () => {
    if (!formData.after_travel_report) return false;
    
    const report = formData.after_travel_report;
    
    // Check required text fields
    const hasRequiredFields = !!(
      report.pap &&
      report.actual_output &&
      report.cash_advance &&
      report.period_of_implementation &&
      report.date_of_submission &&
      report.background &&
      report.highlights_of_activity &&
      report.ways_forward &&
      report.prepared_by.length > 0 &&
      report.office_head
    );
    
    if (!hasRequiredFields) return false;
    
    // For edit mode, we don't require new photos since existing ones are already there
    if (isEditMode) {
      return true;
    }
    
    // For new submissions, require at least 3 photos
    return photoFiles && photoFiles.length >= 3;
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
    
    // Create a copy of the data without files for JSON serialization
    const reportData = { ...formData.after_travel_report };
    
    // Add files separately - only upload actual File objects, not URLs
    if (photoFiles && photoFiles.length > 0) {
      photoFiles.forEach((file) => {
        // Only append if it's a File object (new upload), not a URL string (existing photo)
        if (file instanceof File) {
          uploadData.append("photo_documentation", file);
        }
      });
    }
    
    
    // Remove files from JSON data
    delete reportData.photo_documentation;
    
    uploadData.append("after_travel_report", JSON.stringify(reportData));

    const orderId = order.travel_order_id || 
      (order.id.toString().startsWith('pending-') 
        ? order.id.toString().replace('pending-', '') 
        : order.id.toString().startsWith('submitted-')
        ? order.id.toString().replace('submitted-', '')
        : order.id);

    try {
      if (isEditMode) {
        // Update existing after travel report
        await axios.put(`/liquidation/${orderId}/update-after-travel-report/`, uploadData, {
          headers: { "Content-Type": "multipart/form-data" },
        });
        toast.success("After travel report updated successfully!");
      } else {
        // Submit new after travel report
        await axios.post(`/liquidation/${orderId}/submit-after-travel-report/`, uploadData, {
          headers: { "Content-Type": "multipart/form-data" },
        });
        toast.success("After travel report submitted successfully!");
      }
      
      setSubmitted(true);
      if (fetchData) {
        await fetchData();
      }
      // Auto-close modal after successful submission
      onClose();
    } catch (error) {
      console.error("After travel report submit error:", error);
      toast.error(isEditMode ? "After travel report update failed" : "After travel report submission failed");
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
          {isViewMode ? 'View After Travel Report' : isEditMode ? 'Edit After Travel Report' : 'Submit After Travel Report'}
        </h2>
        
        {/* Rejection Comment Display */}
        {isEditMode && (order?.after_travel_report_reviewer_comment || order?.after_travel_report_bookkeeper_comment || order?.after_travel_report_accountant_comment) && (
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
                  {order.after_travel_report_reviewer_comment || order.after_travel_report_bookkeeper_comment || order.after_travel_report_accountant_comment}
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
            <AfterTravelReportStep
              formData={formData}
              setFormData={setFormData}
              employees={employees}
              setEmployees={setEmployees}
              fetchEmployees={fetchEmployees}
              isViewMode={isViewMode}
              isEditMode={isEditMode}
              loggedInUser={user}
            />
            
            {/* Photo Documentation Section */}
            <div>
              <label className="block mb-1 text-sm font-medium text-gray-700">
                Photo Documentation <span className="text-red-500 ml-1">*</span>
              </label>
              <input
                type="file"
                multiple
                onChange={(e) => handlePhotoChange(e.target.files)}
                accept="image/*"
                required={!isEditMode}
                disabled={isViewMode && !isEditMode}
                className={`w-full px-3 py-2 border border-gray-300 rounded ${isViewMode ? 'bg-gray-100 cursor-not-allowed' : ''}`}
              />
              {selectedPhotos.length > 0 && (
                <div className="mt-2">
                  <p className="text-sm text-gray-600 mb-1">Selected photos:</p>
                  <ul className="text-sm text-gray-500 list-disc list-inside">
                    {selectedPhotos.map((photo, index) => (
                      <li key={index}>{photo}</li>
                    ))}
                  </ul>
                </div>
              )}
              <p className="text-sm text-gray-500 mt-2">
                {selectedPhotos.length} photo(s) selected (minimum 3 required)
              </p>
            </div>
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
                      ? 'bg-green-100 text-green-700 cursor-not-allowed'
                      : !isFormValid()
                      ? 'bg-gray-300 text-gray-500 cursor-not-allowed'
                      : 'bg-blue-800 hover:bg-blue-700'
                  }`}
                >
                  {loading 
                    ? (isEditMode ? 'Updating...' : 'Submitting...') 
                    : submitted 
                      ? (isEditMode ? 'Updated ✓' : 'Submitted ✓') 
                      : (isEditMode ? 'Update' : 'Submit')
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
              Are you sure you want to {isEditMode ? 'update' : 'submit'} this after travel report?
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
                className="px-4 py-2 rounded-md bg-blue-800 text-white hover:bg-blue-700 transition-colors"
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