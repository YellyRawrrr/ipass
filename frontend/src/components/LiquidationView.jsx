import { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import axios from '../api/axios';
import Layout from './Layout';
// Removed locationFormatter - using direct destination field
import ApproveAfterTravelReport from './ApproveAfterTravelReport';
import DisapproveAfterTravelReport from './DisapproveAfterTravelReport';
import ApproveCertificateOfTravel from './ApproveCertificateOfTravel';
import DisapproveCertificateOfTravel from './DisapproveCertificateOfTravel';
import { useAuth } from '../context/AuthContext';

export default function LiquidationView() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();
  const [liquidation, setLiquidation] = useState(null);
  const [activeTab, setActiveTab] = useState('travel-order');
  const [itineraries, setItineraries] = useState([]);
  const [transportationMap, setTransportationMap] = useState({});
  
  // Modal states
  const [isApproveAfterTravelOpen, setIsApproveAfterTravelOpen] = useState(false);
  const [isDisapproveAfterTravelOpen, setIsDisapproveAfterTravelOpen] = useState(false);
  const [isApproveCertificateOpen, setIsApproveCertificateOpen] = useState(false);
  const [isDisapproveCertificateOpen, setIsDisapproveCertificateOpen] = useState(false);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const res = await axios.get(`/liquidations/${id}/`);
        setLiquidation(res.data);
        
        // Fetch itineraries and transportation data
        await fetchItineraries();
        await fetchTransportation();
      } catch (err) {
        console.error('Error fetching data:', err);
      }
    };

    fetchData();
  }, [id]);

  const fetchLiquidation = async () => {
    try {
      const res = await axios.get(`/liquidations/${id}/`);
      setLiquidation(res.data);
      console.log("Liquidation data:", res.data);
      console.log("Travel order data:", res.data.travel_order);
      console.log("Travel order approvals:", res.data.travel_order?.approvals);
      console.log("Employee signature:", res.data.travel_order?.employee_signature);
    } catch (err) {
      console.error('Error fetching liquidation:', err);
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

  // Modal handlers
  const openApproveAfterTravel = () => setIsApproveAfterTravelOpen(true);
  const closeApproveAfterTravel = async () => {
    setIsApproveAfterTravelOpen(false);
    await fetchLiquidation();
  };

  const openDisapproveAfterTravel = () => setIsDisapproveAfterTravelOpen(true);
  const closeDisapproveAfterTravel = async () => {
    setIsDisapproveAfterTravelOpen(false);
    await fetchLiquidation();
  };

  const openApproveCertificate = () => setIsApproveCertificateOpen(true);
  const closeApproveCertificate = async () => {
    setIsApproveCertificateOpen(false);
    await fetchLiquidation();
  };

  const openDisapproveCertificate = () => setIsDisapproveCertificateOpen(true);
  const closeDisapproveCertificate = async () => {
    setIsDisapproveCertificateOpen(false);
    await fetchLiquidation();
  };


  if (!liquidation) return <div className="p-6">Loading...</div>;

  const tabs = [
    { id: 'travel-order', label: 'Travel Order', available: true },
    { id: 'after-travel-report', label: 'After Travel Report', available: !!liquidation.after_travel_report },
    { id: 'certificate-of-travel', label: 'Certificate of Travel Completed', available: !!liquidation.certificate_of_travel },
    { id: 'certificate-of-appearance', label: 'Certificate of Appearance', available: !!liquidation.certificate_of_appearance }
  ];

  const renderTabContent = () => {
    switch (activeTab) {
      case 'travel-order':
        return (
          <div className="space-y-6">
            {/* Open Travel Order PDF Button */}
            {(() => {
              console.log("PDF Button Debug - liquidation:", liquidation);
              console.log("PDF Button Debug - travel_order:", liquidation?.travel_order);
              console.log("PDF Button Debug - approvals:", liquidation?.travel_order?.approvals);
              console.log("PDF Button Debug - employee_signature:", liquidation?.travel_order?.employee_signature);
              
              // Get the most recent approver's signature (last in the approvals array)
              const lastApproval = liquidation?.travel_order?.approvals && liquidation.travel_order.approvals.length > 0 
                ? liquidation.travel_order.approvals[liquidation.travel_order.approvals.length - 1] 
                : null;
              
              console.log("PDF Button Debug - lastApproval:", lastApproval);
              
              // If there are approvers, show their signature, otherwise show employee signature
              const signatureToShow = lastApproval?.signature_photo || liquidation?.travel_order?.employee_signature?.signature_photo;
              const signatureLabel = lastApproval ? `Latest Approver (${lastApproval.signed_by_name})` : 'Employee Signature';
              
              console.log("PDF Button Debug - signatureToShow:", signatureToShow);
              console.log("PDF Button Debug - signatureLabel:", signatureLabel);
              
              return signatureToShow ? (
                <button
                  onClick={() => {
                    window.open(signatureToShow, '_blank');
                  }}
                  className="mb-6 px-4 py-2 text-white bg-red-600 rounded hover:bg-red-700"
                >
                  Open Travel Order PDF 
                </button>
              ) : null;
            })()}

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <span className="text-sm text-gray-600">Date of Filing:</span>
                <p className="font-medium">{liquidation.travel_order?.date_of_filing || ""}</p>
              </div>
              <div>
                <span className="text-sm text-gray-600">Travel Order No.:</span>
                <p className="font-medium">{liquidation.travel_order?.travel_order_number || ""}</p>
              </div>
              <div>
                <span className="text-sm text-gray-600">Fund Cluster:</span>
                <p>{liquidation.travel_order?.fund_cluster || ""}</p>
              </div>
              <div>
                <span className="text-sm text-gray-600">Employee(s):</span>
                <p>{liquidation.travel_order?.employee_names ? liquidation.travel_order.employee_names.join(', ') : ''}</p>
              </div>
              <div>
                <span className="text-sm text-gray-600">Travel Dates:</span>
                <p>{liquidation.travel_order?.date_travel_from} to {liquidation.travel_order?.date_travel_to}</p>
              </div>
              <div>
                <span className="text-sm text-gray-600">Official Station:</span>
                <p>{liquidation.travel_order?.official_station || ""}</p>
              </div>
              <div>
                <span className="text-sm text-gray-600">Destination:</span>
                <p>{liquidation.travel_order?.destination || ""}</p>
              </div>
              <div>
                <span className="text-sm text-gray-600">Purpose:</span>
                <p>{liquidation.travel_order?.purpose || ""}</p>
              </div>
              <div>
                <span className="text-sm text-gray-600">Specific Role:</span>
                <p>{liquidation.travel_order?.specific_role || ""}</p>
              </div>
              <div>
                <span className="text-sm text-gray-600">Distance:</span>
                <p>{liquidation.travel_order?.distance ? `${liquidation.travel_order.distance} km` : ""}</p>
              </div>
              
            </div>

            {/* Approval Chain */}
            {liquidation.travel_order?.approver_position && Object.keys(liquidation.travel_order.approver_position).length > 0 && (
              <div className="mb-6">
                <h2 className="text-lg font-semibold mb-4">Approval Chain</h2>
                <div className="space-y-2">
                  {Object.entries(liquidation.travel_order.approver_position).map(([level, position]) => (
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
            {liquidation.after_travel_report ? (
              <>
                {/* Report Details */}
                <div className="mb-6">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <span className="text-sm text-gray-600">Program/Activity/Project (PAP):</span>
                      <p className="font-medium">{liquidation.after_travel_report.pap || ''}</p>
                    </div>
                    <div>
                      <span className="text-sm text-gray-600">Actual Output:</span>
                      <p>{liquidation.after_travel_report.actual_output || ''}</p>
                    </div>
                    <div>
                      <span className="text-sm text-gray-600">Cash Advance Date:</span>
                      <p>{liquidation.after_travel_report.cash_advance ? new Date(liquidation.after_travel_report.cash_advance).toLocaleDateString() : ''}</p>
                    </div>
                    <div>
                      <span className="text-sm text-gray-600">Period of Implementation:</span>
                      <p>{liquidation.after_travel_report.period_of_implementation ? new Date(liquidation.after_travel_report.period_of_implementation).toLocaleDateString() : ''}</p>
                    </div>
                    <div>
                      <span className="text-sm text-gray-600">Date of Submission:</span>
                      <p>{liquidation.after_travel_report.date_of_submission ? new Date(liquidation.after_travel_report.date_of_submission).toLocaleDateString() : ''}</p>
                    </div>
                    <div>
                      <span className="text-sm text-gray-600">Prepared By:</span>
                      <p>{liquidation.after_travel_report.prepared_by_names ? liquidation.after_travel_report.prepared_by_names.join(', ') : ''}</p>
                    </div>
                    <div>
                      <span className="text-sm text-gray-600">Reviewed by:</span>
                      <p>{liquidation.after_travel_report.office_head_name || ''}</p>
                    </div>
                    <div>
                      <span className="text-sm text-gray-600">Regional Director:</span>
                      <p>{liquidation.after_travel_report.regional_director_name || ''}</p>
                    </div>
                  </div>
                </div>

                {/* Background */}
                <div className="mb-6">
                  <h2 className="text-lg font-semibold mb-4">Background</h2>
                  <p className="text-gray-900 whitespace-pre-wrap">{liquidation.after_travel_report.background || ''}</p>
                </div>

                {/* Highlights of Activity */}
                <div className="mb-6">
                  <h2 className="text-lg font-semibold mb-4">Highlights of Activity</h2>
                  <p className="text-gray-900 whitespace-pre-wrap">{liquidation.after_travel_report.highlights_of_activity || ''}</p>
                </div>

                {/* Ways Forward */}
                <div className="mb-6">
                  <h2 className="text-lg font-semibold mb-4">Ways Forward</h2>
                  <p className="text-gray-900 whitespace-pre-wrap">{liquidation.after_travel_report.ways_forward || ''}</p>
                </div>

                {/* Photo Documentation */}
                {liquidation.after_travel_report.photo_documentation_urls && liquidation.after_travel_report.photo_documentation_urls.length > 0 && (
                  <div className="mb-6">
                    <h2 className="text-lg font-semibold mb-4">Photo Documentation ({liquidation.after_travel_report.photo_documentation_urls.length} photos)</h2>
                    <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3">
                      {liquidation.after_travel_report.photo_documentation_urls.map((photoUrl, index) => (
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
            {liquidation.certificate_of_travel ? (
              <>
                {/* Certificate Details */}
                <div className="mb-6">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <span className="text-sm text-gray-600">Agency Head:</span>
                      <p className="font-medium">{liquidation.certificate_of_travel.agency_head_name || ""}</p>
                    </div>
                    <div>
                      <span className="text-sm text-gray-600">Station:</span>
                      <p>{liquidation.certificate_of_travel.station_display || liquidation.certificate_of_travel.station || ""}</p>
                    </div>
                    <div>
                      <span className="text-sm text-gray-600">Travel Order Number:</span>
                      <p className="font-medium">{liquidation.certificate_of_travel.travel_order_number || ""}</p>
                    </div>
                    <div>
                      <span className="text-sm text-gray-600">Evidence of Travel:</span>
                      <p>{liquidation.certificate_of_travel.evidence_type_display || liquidation.certificate_of_travel.evidence_type || ""}</p>
                    </div>
                    <div>
                      <span className="text-sm text-gray-600">Date of Travel (From):</span>
                      <p>{liquidation.certificate_of_travel.date_travel_from ? new Date(liquidation.certificate_of_travel.date_travel_from).toLocaleDateString() : ""}</p>
                    </div>
                    <div>
                      <span className="text-sm text-gray-600">Date of Travel (To):</span>
                      <p>{liquidation.certificate_of_travel.date_travel_to ? new Date(liquidation.certificate_of_travel.date_travel_to).toLocaleDateString() : ""}</p>
                    </div>
                    <div>
                      <span className="text-sm text-gray-600">Respectfully Submitted:</span>
                      <p>{liquidation.certificate_of_travel.respectfully_submitted_names && liquidation.certificate_of_travel.respectfully_submitted_names.length > 0 ? liquidation.certificate_of_travel.respectfully_submitted_names.join(', ') : ""}</p>
                    </div>
                    <div>
                      <span className="text-sm text-gray-600">Approved:</span>
                      <p className="font-medium">{liquidation.certificate_of_travel.approved_name || ""}</p>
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

                      const selectedDeviations = liquidation.certificate_of_travel.deviation_types || [];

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
                  <p className="text-gray-900 whitespace-pre-wrap">{liquidation.certificate_of_travel.explanations_justifications || ""}</p>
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
            {liquidation.certificate_of_appearance ? (
              <div className="mb-6">
                {(() => {
                  const fileUrl = liquidation.certificate_of_appearance.startsWith('http') 
                    ? liquidation.certificate_of_appearance 
                    : `${axios.defaults.baseURL}${liquidation.certificate_of_appearance}`;
                  
                  const isPDF = liquidation.certificate_of_appearance.toLowerCase().endsWith('.pdf');
                  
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
          <h1 className="text-2xl font-bold text-gray-900 mb-2">Liquidation Details</h1>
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

        {/* Action Buttons for Each Component - Only show for assigned reviewers */}
        {(activeTab === 'after-travel-report' || activeTab === 'certificate-of-travel') && 
         user && (user.user_level === 'bookkeeper' || user.user_level === 'accountant' || user.user_level === 'head' || user.user_level === 'director') && (
          <div className="pt-6 border-t mt-8">
            
            {/* After Travel Report Actions - Only show if user is the assigned reviewer */}
            {activeTab === 'after-travel-report' && liquidation.after_travel_report && 
             liquidation.after_travel_report_status === 'pending_review' && 
             liquidation.after_travel_report_reviewer === user.id && (
              <div className="mb-6 p-4 rounded-lg">
                <div className="flex gap-2">
                  <button
                    onClick={openApproveAfterTravel}
                    className="flex-1 bg-green-600 hover:bg-green-700 text-white px-4 py-2 rounded text-sm">
                    Approve After Travel Report
                  </button>
                  <button
                    onClick={openDisapproveAfterTravel}
                    className="flex-1 bg-red-600 hover:bg-red-700 text-white px-4 py-2 rounded text-sm">
                    Reject After Travel Report
                  </button>
                </div>
              </div>
            )}

            {/* Certificate of Travel Actions - Only show if user is the assigned reviewer */}
            {activeTab === 'certificate-of-travel' && liquidation.certificate_of_travel && 
             liquidation.certificate_of_travel_status === 'pending_review' && 
             liquidation.certificate_of_travel_reviewer === user.id && (
              <div className="mb-6 p-4 rounded-lg">
                <div className="flex gap-2">
                  <button
                    onClick={openApproveCertificate}
                    className="flex-1 bg-green-600 hover:bg-green-700 text-white px-4 py-2 rounded text-sm">
                    Approve Certificate of Travel
                  </button>
                  <button
                    onClick={openDisapproveCertificate}
                    className="flex-1 bg-red-600 hover:bg-red-700 text-white px-4 py-2 rounded text-sm">
                    Reject Certificate of Travel
                  </button>
                </div>
              </div>
            )}

            {/* Show message when no pending actions available */}
            {((activeTab === 'after-travel-report' && !liquidation.after_travel_report) ||
              (activeTab === 'certificate-of-travel' && !liquidation.certificate_of_travel) ||
              (activeTab === 'after-travel-report' && liquidation.after_travel_report && 
               (liquidation.after_travel_report_status !== 'pending_review' || liquidation.after_travel_report_reviewer !== user.id)) ||
              (activeTab === 'certificate-of-travel' && liquidation.certificate_of_travel && 
               (liquidation.certificate_of_travel_status !== 'pending_review' || liquidation.certificate_of_travel_reviewer !== user.id))) && (
              <div className="p-4 bg-gray-50 rounded-lg">
                <p className="text-gray-600 text-sm">
                  {activeTab === 'after-travel-report' 
                    ? !liquidation.after_travel_report 
                      ? 'No After Travel Report submitted yet.'
                      : liquidation.after_travel_report_status === 'reviewer_approved' || liquidation.after_travel_report_status === 'bookkeeper_approved' || liquidation.after_travel_report_status === 'accountant_approved'
                        ? 'After Travel Report has been approved.'
                        : liquidation.after_travel_report_status === 'reviewer_rejected' || liquidation.after_travel_report_status === 'bookkeeper_rejected' || liquidation.after_travel_report_status === 'accountant_rejected'
                          ? 'After Travel Report has been rejected.'
                          : liquidation.after_travel_report_reviewer !== user.id
                            ? 'This After Travel Report is assigned to another reviewer.'
                            : 'No action available for After Travel Report.'
                    : !liquidation.certificate_of_travel 
                      ? 'No Certificate of Travel submitted yet.'
                      : liquidation.certificate_of_travel_status === 'reviewer_approved' || liquidation.certificate_of_travel_status === 'bookkeeper_approved' || liquidation.certificate_of_travel_status === 'accountant_approved'
                        ? 'Certificate of Travel has been approved.'
                        : liquidation.certificate_of_travel_status === 'reviewer_rejected' || liquidation.certificate_of_travel_status === 'bookkeeper_rejected' || liquidation.certificate_of_travel_status === 'accountant_rejected'
                          ? 'Certificate of Travel has been rejected.'
                          : liquidation.certificate_of_travel_reviewer !== user.id
                            ? 'This Certificate of Travel is assigned to another reviewer.'
                            : 'No action available for Certificate of Travel.'}
                </p>
              </div>
            )}
          </div>
        )}
      </div>

      {/* Modal Components */}
      <ApproveAfterTravelReport
        isOpen={isApproveAfterTravelOpen}
        onClose={closeApproveAfterTravel}
        liquidationId={liquidation?.id}
        fetchLiquidation={fetchLiquidation}
        userLevel={user?.user_level}
      />
      <DisapproveAfterTravelReport
        isOpen={isDisapproveAfterTravelOpen}
        onClose={closeDisapproveAfterTravel}
        liquidationId={liquidation?.id}
        fetchLiquidation={fetchLiquidation}
        userLevel={user?.user_level}
      />
      <ApproveCertificateOfTravel
        isOpen={isApproveCertificateOpen}
        onClose={closeApproveCertificate}
        liquidationId={liquidation?.id}
        fetchLiquidation={fetchLiquidation}
        userLevel={user?.user_level}
      />
      <DisapproveCertificateOfTravel
        isOpen={isDisapproveCertificateOpen}
        onClose={closeDisapproveCertificate}
        liquidationId={liquidation?.id}
        fetchLiquidation={fetchLiquidation}
        userLevel={user?.user_level}
      />
    </Layout>
  );
}
