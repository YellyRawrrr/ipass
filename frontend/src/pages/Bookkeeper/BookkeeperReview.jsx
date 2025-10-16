// BookkeeperReview.jsx
// Component for bookkeepers to review and approve/reject liquidation components
import { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import axios from "../../api/axios";
import toast from "react-hot-toast";
import Layout from "../../components/Layout";
import { format, isAfter, addMonths, parseISO } from "date-fns";
import { BlobProvider } from '@react-pdf/renderer';
import TravelOrderPDF from '../../components/TravelOrderPDF';
import CertificateOfTravelCompletedPDF from '../../components/CertificateOfTravelCompletedPDF';
import AfterTravelReportPDF from '../../components/AfterTravelReportPDF';
// Removed locationFormatter - using direct destination field

export default function BookkeeperReview() {
  const { id } = useParams();
  const [data, setData] = useState(null);
  const [comment, setComment] = useState("");
  const [activeTab, setActiveTab] = useState('travel-order');
  const [rejectingComponent, setRejectingComponent] = useState(null);
  const [rejectComment, setRejectComment] = useState("");
  const [showConfirm, setShowConfirm] = useState(false);
  const [confirmAction, setConfirmAction] = useState(null);
  const [itineraries, setItineraries] = useState([]);
  const [transportationMap, setTransportationMap] = useState({});
  const navigate = useNavigate();

  // Function to view liquidation files
  const viewLiquidationFile = (fileUrl) => {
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

  const fetchItineraries = async () => {
    try {
      const res = await axios.get(`/travel-itinerary/${id}/`);
      setItineraries(res.data);
    } catch (err) {
      console.error('Error fetching itineraries:', err);
    }
  };

  const fetchTransportation = async () => {
    try {
      const res = await axios.get(`/transportation/`);
      const map = {};
      res.data.forEach(item => {
        map[item.id] = item.means_of_transportation;
      });
      setTransportationMap(map);
    } catch (err) {
      console.error('Error fetching transportation:', err);
    }
  };

  useEffect(() => {
    const fetchData = async () => {
      try {
        const res = await axios.get(`/liquidation/${id}/bookkeeper-review/`);
        setData(res.data);
        
        // Fetch itineraries and transportation data
        await fetchItineraries();
        await fetchTransportation();
      } catch (err) {
        console.error("Error loading liquidation:", err);
        if (err.response?.status === 403) {
          toast.error("You are not authorized to view this liquidation");
        } else if (err.response?.status === 400) {
          toast.error(err.response.data.error || "Liquidation is not in a reviewable state");
        } else {
          toast.error("Failed to load liquidation");
        }
        navigate("/liquidation-view");
      }
    };

    fetchData();
  }, [id, navigate]);

  const handleDecision = async (decision) => {
    try {
      await axios.patch(`/liquidation/${id}/bookkeeper-review/`, {
        approve: decision === "approved",
        comment,
      });
      toast.success(`Marked as ${decision}`);
      navigate("/liquidation-view");
    } catch (err) {
      console.error("Review error", err);
      toast.error("Failed to submit review");
    }
  };

  const handleComponentReview = (component, approve) => {
    /**Handle approval/rejection of individual liquidation components*/
    if (!approve && !rejectComment.trim()) {
      toast.error('Comment is required to reject.');
      return;
    }
    setConfirmAction({ component, approve });
    setShowConfirm(true);
  };

  const confirmComponentReview = async () => {
    try {
      const { component, approve } = confirmAction;
      const comment = approve ? "" : rejectComment;
      await axios.patch(`/liquidation/${id}/bookkeeper-review/${component}/`, {
        approve,
        comment,
      });
      toast.success(`Component ${component} ${approve ? 'approved' : 'rejected'} successfully`);
      
      // Reset states
      setRejectingComponent(null);
      setRejectComment("");
      setShowConfirm(false);
      setConfirmAction(null);
      
      // Refresh data
      const res = await axios.get(`/liquidation/${id}/bookkeeper-review/`);
      setData(res.data);
    } catch (err) {
      console.error("Component review error", err);
      toast.error("Failed to submit component review");
    }
  };

  if (!data) return <div className="p-6">Loading...</div>;

  const travelDateStr = data?.travel_order?.date_travel_to;
  const travelDate = travelDateStr ? parseISO(travelDateStr) : null;

  const tabs = [
    { id: 'travel-order', label: 'Travel Order', available: true },
    { id: 'after-travel-report', label: 'After Travel Report', available: !!data.after_travel_report },
    { id: 'certificate-of-travel', label: 'Certificate of Travel Completed', available: !!data.certificate_of_travel },
    { id: 'certificate-of-appearance', label: 'Certificate of Appearance', available: !!data.certificate_of_appearance }
  ];

  const renderTabContent = () => {
    switch (activeTab) {
      case 'travel-order':
        return (
          <div className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <span className="text-sm text-gray-600">Date of Filing:</span>
                <p className="font-medium">{data.travel_order?.date_of_filing || ""}</p>
              </div>
              <div>
                <span className="text-sm text-gray-600">Travel Order No.:</span>
                <p className="font-medium">{data.travel_order?.travel_order_number || ""}</p>
              </div>
              <div>
                <span className="text-sm text-gray-600">Fund Cluster:</span>
                <p>{data.travel_order?.fund_cluster || ""}</p>
              </div>
              <div>
                <span className="text-sm text-gray-600">Employee(s):</span>
                <p>{data.uploaded_by_name || ""}</p>
              </div>
              <div>
                <span className="text-sm text-gray-600">Travel Dates:</span>
                <p>{data.travel_order?.date_travel_from} to {data.travel_order?.date_travel_to}</p>
              </div>
              <div>
                <span className="text-sm text-gray-600">Official Station:</span>
                <p>{data.travel_order?.official_station || ""}</p>
              </div>
              <div>
                <span className="text-sm text-gray-600">Destination:</span>
                <p>{data.travel_order?.destination || ""}</p>
              </div>
              <div>
                <span className="text-sm text-gray-600">Purpose:</span>
                <p>{data.travel_order?.purpose || ""}</p>
              </div>
              <div>
                <span className="text-sm text-gray-600">Specific Role:</span>
                <p>{data.travel_order?.specific_role || ""}</p>
              </div>
              <div>
                <span className="text-sm text-gray-600">Distance:</span>
                <p>{data.travel_order?.distance ? `${data.travel_order.distance} km` : ""}</p>
              </div>
              
            </div>

            {/* Approval Chain */}
            {data.travel_order?.approver_position && Object.keys(data.travel_order.approver_position).length > 0 && (
              <div className="mb-6">
                <h2 className="text-lg font-semibold mb-4">Approval Chain</h2>
                <div className="space-y-2">
                  {Object.entries(data.travel_order.approver_position).map(([level, position]) => (
                    <div key={level} className="flex items-center justify-between">
                      <span className="text-sm font-medium text-gray-600">
                        {level === 'regional' ? 'Regional Director' : `${level.replace(/_/g, ' ').toUpperCase()} Head`}
                      </span>
                      <span className="text-sm text-gray-900">{position || ''}</span>
                    </div>
                  ))}
                </div>
              </div>
            )}
            
            {/* Open Travel Order PDF Button */}
            {(() => {
              // Get the most recent approver's signature (last in the approvals array)
              const lastApproval = data?.travel_order?.approvals && data.travel_order.approvals.length > 0 
                ? data.travel_order.approvals[data.travel_order.approvals.length - 1] 
                : null;
              
              // If there are approvers, show their signature, otherwise show employee signature
              const signatureToShow = lastApproval?.signature_photo || data?.travel_order?.employee_signature?.signature_photo;
              const signatureLabel = lastApproval ? `Latest Approver (${lastApproval.signed_by_name})` : 'Employee Signature';
              
              return signatureToShow ? (
                <button
                  onClick={() => {
                    window.open(signatureToShow, '_blank');
                  }}
                  className="mb-6 px-4 py-2 text-white bg-red-600 rounded hover:bg-red-700"
                >
                  Open Travel PDF 
                </button>
              ) : (
                <div className="mb-6 px-4 py-2 text-gray-500 bg-gray-200 rounded text-center">
                  No signature available
                </div>
              );
            })()}

            {/* Itinerary Table */}
            {itineraries.length > 0 && (
              <div className="mb-6">
                <h2 className="text-lg font-semibold mb-4">Itinerary of Travel</h2>
                <div className="overflow-x-auto">
                  <table className="min-w-full border rounded">
                    <thead className="bg-gray-50">
                      <tr>
                        <th className="px-4 py-3 text-left text-sm font-medium text-gray-600">Date</th>
                        <th className="px-4 py-3 text-left text-sm font-medium text-gray-600">Destination</th>
                        <th className="px-4 py-3 text-left text-sm font-medium text-gray-600">Departure</th>
                        <th className="px-4 py-3 text-left text-sm font-medium text-gray-600">Arrival</th>
                        <th className="px-4 py-3 text-left text-sm font-medium text-gray-600">Transportation</th>
                        <th className="px-4 py-3 text-left text-sm font-medium text-gray-600">Transpo Allowance</th>
                        <th className="px-4 py-3 text-left text-sm font-medium text-gray-600">Per Diem</th>
                        <th className="px-4 py-3 text-left text-sm font-medium text-gray-600">Other Expense</th>
                        <th className="px-4 py-3 text-left text-sm font-medium text-gray-600">Total</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-200">
                      {itineraries.map((item, i) => (
                        <tr key={i}>
                          <td className="px-4 py-3 text-sm text-gray-900">{item.itinerary_date}</td>
                          <td className="px-4 py-3 text-sm text-gray-900">{item.destination_display || item.destination || ''}</td>
                          <td className="px-4 py-3 text-sm text-gray-900">{item.departure_time}</td>
                          <td className="px-4 py-3 text-sm text-gray-900">{item.arrival_time}</td>
                          <td className="px-4 py-3 text-sm text-gray-900">
                            {transportationMap[item.transportation] || ''}
                          </td>
                          <td className="px-4 py-3 text-sm text-gray-900">₱{item.transportation_allowance}</td>
                          <td className="px-4 py-3 text-sm text-gray-900">₱{item.per_diem}</td>
                          <td className="px-4 py-3 text-sm text-gray-900">₱{item.other_expense}</td>
                          <td className="px-4 py-3 text-sm font-medium text-gray-900">₱{item.total_amount}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            )}
          </div>
        );
      case 'after-travel-report':
        return (
          <div className="space-y-6">
            {data.after_travel_report ? (
              <>
                {/* Report Details */}
                <div className="mb-6">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <span className="text-sm text-gray-600">Program/Activity/Project (PAP):</span>
                      <p className="font-medium">{data.after_travel_report.pap || ''}</p>
                    </div>
                    <div>
                      <span className="text-sm text-gray-600">Actual Output:</span>
                      <p>{data.after_travel_report.actual_output || ''}</p>
                    </div>
                    <div>
                      <span className="text-sm text-gray-600">Cash Advance Date:</span>
                      <p>{data.after_travel_report.cash_advance ? format(parseISO(data.after_travel_report.cash_advance), "MMM dd, yyyy") : ''}</p>
                    </div>
                    <div>
                      <span className="text-sm text-gray-600">Period of Implementation:</span>
                      <p>{data.after_travel_report.period_of_implementation ? format(parseISO(data.after_travel_report.period_of_implementation), "MMM dd, yyyy") : ''}</p>
                    </div>
                    <div>
                      <span className="text-sm text-gray-600">Date of Submission:</span>
                      <p>{data.after_travel_report.date_of_submission ? format(parseISO(data.after_travel_report.date_of_submission), "MMM dd, yyyy") : ''}</p>
                    </div>
                    <div>
                      <span className="text-sm text-gray-600">Prepared By:</span>
                      <p>{data.after_travel_report.prepared_by_names ? data.after_travel_report.prepared_by_names.join(', ') : ''}</p>
                    </div>
                    <div>
                      <span className="text-sm text-gray-600">Reviewed by:</span>
                      <p>{data.after_travel_report.office_head_name || ''}</p>
                    </div>
                    <div>
                      <span className="text-sm text-gray-600">Regional Director:</span>
                      <p>{data.after_travel_report.regional_director_name || ''}</p>
                    </div>
                  </div>
                </div>

                {/* Background */}
                <div className="mb-6">
                  <h2 className="text-lg font-semibold mb-4">Background</h2>
                  <p className="text-gray-900 whitespace-pre-wrap">{data.after_travel_report.background || ''}</p>
                </div>

                {/* Highlights of Activity */}
                <div className="mb-6">
                  <h2 className="text-lg font-semibold mb-4">Highlights of Activity</h2>
                  <p className="text-gray-900 whitespace-pre-wrap">{data.after_travel_report.highlights_of_activity || ''}</p>
                </div>

                {/* Ways Forward */}
                <div className="mb-6">
                  <h2 className="text-lg font-semibold mb-4">Ways Forward</h2>
                  <p className="text-gray-900 whitespace-pre-wrap">{data.after_travel_report.ways_forward || ''}</p>
                </div>

                {/* Photo Documentation */}
                {data.after_travel_report.photo_documentation_urls && data.after_travel_report.photo_documentation_urls.length > 0 && (
                  <div className="mb-6">
                    <h2 className="text-lg font-semibold mb-4">Photo Documentation ({data.after_travel_report.photo_documentation_urls.length} photos)</h2>
                    <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3">
                      {data.after_travel_report.photo_documentation_urls.map((photoUrl, index) => (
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
              </>
            ) : (
              <div className="text-center text-gray-500 py-8">
                No After Travel Report submitted yet.
              </div>
            )}
          </div>
        );
      case 'certificate-of-travel':
        return (
          <div className="space-y-6">
            {data.certificate_of_travel ? (
              <>
                {/* Certificate Details */}
                <div className="mb-6">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <span className="text-sm text-gray-600">Agency Head:</span>
                      <p className="font-medium">{data.certificate_of_travel.agency_head_name || ""}</p>
                    </div>
                    <div>
                      <span className="text-sm text-gray-600">Station:</span>
                      <p>{data.certificate_of_travel.station_display || data.certificate_of_travel.station || ""}</p>
                    </div>
                    <div>
                      <span className="text-sm text-gray-600">Travel Order Number:</span>
                      <p className="font-medium">{data.certificate_of_travel.travel_order_number || ""}</p>
                    </div>
                    <div>
                      <span className="text-sm text-gray-600">Evidence of Travel:</span>
                      <p>{data.certificate_of_travel.evidence_type_display || data.certificate_of_travel.evidence_type || ""}</p>
                    </div>
                    <div>
                      <span className="text-sm text-gray-600">Date of Travel (From):</span>
                      <p>{data.certificate_of_travel.date_travel_from ? format(parseISO(data.certificate_of_travel.date_travel_from), "MMM dd, yyyy") : ""}</p>
                    </div>
                    <div>
                      <span className="text-sm text-gray-600">Date of Travel (To):</span>
                      <p>{data.certificate_of_travel.date_travel_to ? format(parseISO(data.certificate_of_travel.date_travel_to), "MMM dd, yyyy") : ""}</p>
                    </div>
                    <div>
                      <span className="text-sm text-gray-600">Respectfully Submitted:</span>
                      <p>{data.certificate_of_travel.respectfully_submitted_names && data.certificate_of_travel.respectfully_submitted_names.length > 0 ? data.certificate_of_travel.respectfully_submitted_names.join(', ') : ""}</p>
                    </div>
                    <div>
                      <span className="text-sm text-gray-600">Approved:</span>
                      <p className="font-medium">{data.certificate_of_travel.approved_name || ""}</p>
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

                      const selectedDeviations = data.certificate_of_travel.deviation_types || [];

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
                  <p className="text-gray-900 whitespace-pre-wrap">{data.certificate_of_travel.explanations_justifications || ""}</p>
                </div>
              </>
            ) : (
              <div className="text-center text-gray-500 py-8">
                No Certificate of Travel Completed submitted yet.
              </div>
            )}
          </div>
        );
      case 'certificate-of-appearance':
        return (
          <div className="space-y-6">
            {data.certificate_of_appearance ? (
              <div className="mb-6">
                {(() => {
                  const fileUrl = data.certificate_of_appearance.startsWith('http') 
                    ? data.certificate_of_appearance 
                    : `${axios.defaults.baseURL}${data.certificate_of_appearance}`;
                  
                  const isPDF = data.certificate_of_appearance.toLowerCase().endsWith('.pdf');
                  
                  if (isPDF) {
                    return (
                      <div className="text-center p-8 border rounded">
                        <p className="text-gray-600 mb-4">PDF Document Available</p>
                        <button
                          onClick={() => window.open(fileUrl, '_blank')}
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
                            onClick={() => window.open(fileUrl, '_blank')}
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
            ) : (
              <div className="text-center text-gray-500 py-8">
                No Certificate of Appearance submitted yet.
              </div>
            )}
          </div>
        );
      default:
        return null;
    }
  };

  return (
    <Layout>
      <div className="max-w-6xl mx-auto p-6 mt-10 bg-white rounded-lg shadow-md">
        {/* Header */}
        <div className="mb-6">
          <h1 className="text-2xl font-bold text-gray-900 mb-2">Bookkeeper Review</h1>
        </div>

          {/* Navigation Tabs */}
          <nav className="flex text-sm font-medium text-gray-500 mb-8">
            {tabs.map((tab) => (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                disabled={!tab.available}
                className={`flex-1 py-3 px-4 border-b-2 transition-colors ${
                  activeTab === tab.id
                    ? 'border-blue-600 text-blue-600'
                    : tab.available
                    ? 'border-transparent hover:text-blue-600 hover:border-blue-500'
                    : 'border-transparent text-gray-300 cursor-not-allowed'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </nav>

          {/* Tab Content */}
          {renderTabContent()}

          {/* Action Buttons for Each Component - Only show for approvable tabs */}
          {(activeTab === 'after-travel-report' || activeTab === 'certificate-of-travel' || activeTab === 'certificate-of-appearance') && (
            <div className="pt-6 border-t mt-8">
              
              {/* After Travel Report Actions */}
              {activeTab === 'after-travel-report' && data.after_travel_report && 
               (data.after_travel_report_status === 'pending_review' || data.after_travel_report_status === 'reviewer_approved') && (
                <div className="mb-6 p-4 rounded-lg">
                  <div className="flex gap-2">
                    <button
                      onClick={() => handleComponentReview('after_travel_report', true)}
                      className="flex-1 bg-green-600 hover:bg-green-700 text-white px-4 py-2 rounded text-sm">
                      Approve After Travel Report
                    </button>
                    <button
                      onClick={() => setRejectingComponent('after_travel_report')}
                      className="flex-1 bg-red-600 hover:bg-red-700 text-white px-4 py-2 rounded text-sm">
                      Reject After Travel Report
                    </button>
                  </div>
                </div>
              )}

              {/* Certificate of Travel Actions */}
              {activeTab === 'certificate-of-travel' && data.certificate_of_travel && 
               (data.certificate_of_travel_status === 'pending_review' || data.certificate_of_travel_status === 'reviewer_approved') && (
                <div className="mb-6 p-4 rounded-lg">
                  <div className="flex gap-2">
                    <button
                      onClick={() => handleComponentReview('certificate_of_travel', true)}
                      className="flex-1 bg-green-600 hover:bg-green-700 text-white px-4 py-2 rounded text-sm">
                      Approve Certificate of Travel
                    </button>
                    <button
                      onClick={() => setRejectingComponent('certificate_of_travel')}
                      className="flex-1 bg-red-600 hover:bg-red-700 text-white px-4 py-2 rounded text-sm">
                      Reject Certificate of Travel
                    </button>
                  </div>
                </div>
              )}

              {/* Certificate of Appearance Actions */}
              {activeTab === 'certificate-of-appearance' && data.certificate_of_appearance && 
               data.certificate_of_appearance_status === 'pending' && (
                <div className="mb-6 p-4 rounded-lg">
                  <div className="flex gap-2">
                    <button
                      onClick={() => handleComponentReview('certificate_of_appearance', true)}
                      className="flex-1 bg-green-600 hover:bg-green-700 text-white px-4 py-2 rounded text-sm">
                      Approve Certificate of Appearance
                    </button>
                    <button
                      onClick={() => setRejectingComponent('certificate_of_appearance')}
                      className="flex-1 bg-red-600 hover:bg-red-700 text-white px-4 py-2 rounded text-sm">
                      Reject Certificate of Appearance
                    </button>
                  </div>
                </div>
              )}

              {/* Show message when no pending actions available */}
              {((activeTab === 'after-travel-report' && !data.after_travel_report) ||
                (activeTab === 'certificate-of-travel' && !data.certificate_of_travel) ||
                (activeTab === 'certificate-of-appearance' && !data.certificate_of_appearance) ||
                (activeTab === 'after-travel-report' && data.after_travel_report && 
                 data.after_travel_report_status !== 'pending_review' && data.after_travel_report_status !== 'reviewer_approved') ||
                (activeTab === 'certificate-of-travel' && data.certificate_of_travel && 
                 data.certificate_of_travel_status !== 'pending_review' && data.certificate_of_travel_status !== 'reviewer_approved') ||
                (activeTab === 'certificate-of-appearance' && data.certificate_of_appearance && data.certificate_of_appearance_status !== 'pending')) && (
                <div className="p-4 bg-gray-50 rounded-lg">
                  <p className="text-gray-600 text-sm">
                    {activeTab === 'after-travel-report' 
                      ? !data.after_travel_report 
                        ? 'No After Travel Report submitted yet.'
                        : data.after_travel_report_status === 'bookkeeper_approved' || data.after_travel_report_status === 'accountant_approved'
                          ? 'After Travel Report has been approved.'
                          : data.after_travel_report_status === 'bookkeeper_rejected' || data.after_travel_report_status === 'accountant_rejected'
                            ? 'After Travel Report has been rejected.'
                            : 'No action available for After Travel Report.'
                      : activeTab === 'certificate-of-travel'
                      ? !data.certificate_of_travel 
                        ? 'No Certificate of Travel Completed submitted yet.'
                        : data.certificate_of_travel_status === 'bookkeeper_approved' || data.certificate_of_travel_status === 'accountant_approved'
                          ? 'Certificate of Travel has been approved.'
                          : data.certificate_of_travel_status === 'bookkeeper_rejected' || data.certificate_of_travel_status === 'accountant_rejected'
                            ? 'Certificate of Travel has been rejected.'
                            : 'No action available for Certificate of Travel.'
                      : !data.certificate_of_appearance 
                        ? 'No Certificate of Appearance submitted yet.'
                        : data.certificate_of_appearance_status === 'bookkeeper_approved' || data.certificate_of_appearance_status === 'accountant_approved'
                          ? 'Certificate of Appearance has been approved.'
                          : data.certificate_of_appearance_status === 'bookkeeper_rejected' || data.certificate_of_appearance_status === 'accountant_rejected'
                            ? 'Certificate of Appearance has been rejected.'
                            : 'No action available for Certificate of Appearance.'}
                  </p>
                </div>
              )}
            </div>
          )}

                   {/* Component Rejection Modal */}
                   {rejectingComponent && (
                     <div className="fixed inset-0 bg-black/30 backdrop-blur-sm z-50 flex items-center justify-center">
                       <div className="bg-white w-[90%] sm:w-[80%] md:w-[60%] lg:w-[50%] p-6 space-y-6 relative border border-gray-200">
                         {/* Close Button */}
                         <button
                           onClick={() => {
                             setRejectingComponent(null);
                             setRejectComment('');
                           }}
                           className="absolute top-2 right-3 text-gray-500 hover:text-gray-800 text-xl"
                         >
                           ✕
                         </button>

                         {/* Header */}
                         <h2 className="text-xl font-bold text-gray-800">
                           Reject {rejectingComponent.replace('_', ' ')}
                         </h2>

                         {/* Rejection Comment */}
                         <div className="space-y-2">
                           <label className="text-sm text-gray-700 font-medium">
                             Rejection Comment:
                           </label>
                           <textarea
                             rows="4"
                             className="w-full border border-gray-300 bg-gray-50 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-gray-500"
                             value={rejectComment}
                             onChange={(e) => setRejectComment(e.target.value)}
                             placeholder="Enter the reason for rejecting this component..."
                           />
                         </div>

                         {/* Action */}
                         <div className="flex justify-end pt-4 border-t border-gray-200">
                           <button
                             onClick={() => {
                               setConfirmAction({ component: rejectingComponent, approve: false });
                               setShowConfirm(true);
                             }}
                             disabled={!rejectComment.trim()}
                             className={`px-6 py-2 rounded-md text-white font-semibold transition-colors ${
                               !rejectComment.trim()
                                 ? 'bg-gray-400 cursor-not-allowed'
                                 : 'bg-red-600 hover:bg-red-700'
                             }`}
                           >
                             Reject
                           </button>
                         </div>
                       </div>
                     </div>
                   )}

                   {/* Confirmation Modal */}
                   {showConfirm && confirmAction && (
                     <div className="fixed inset-0 z-70 flex items-center justify-center bg-black/50 backdrop-blur-sm p-4">
                       <div className="bg-white rounded-xl shadow-xl w-full max-w-sm p-6 text-center border border-gray-200">
                         <h2 className="text-lg font-semibold text-gray-800 mb-4">
                           Confirm {confirmAction.approve ? 'Approval' : 'Rejection'}
                         </h2>
                         <p className="text-gray-600 mb-6">
                           Are you sure you want to {confirmAction.approve ? 'approve' : 'reject'} this {confirmAction.component.replace('_', ' ')}?
                         </p>
                         <div className="flex justify-center space-x-4">
                           <button
                             onClick={() => {
                               setShowConfirm(false);
                               setConfirmAction(null);
                             }}
                             className="px-4 py-2 rounded-md border border-gray-400 text-gray-700 hover:bg-gray-100 transition-colors"
                           >
                             Cancel
                           </button>
                           <button
                             onClick={confirmComponentReview}
                             className={`px-4 py-2 rounded-md text-white transition-colors ${
                               confirmAction.approve
                                 ? 'bg-green-600 hover:bg-green-700'
                                 : 'bg-red-600 hover:bg-red-700'
                             }`}
                           >
                             {confirmAction.approve ? 'Approve' : 'Reject'}
                           </button>
                         </div>
                       </div>
                     </div>
                   )}

       


      </div>
    </Layout>
  );
}
