import { useEffect, useState, useRef, useCallback } from 'react';
import axios from '../api/axios';
import toast from 'react-hot-toast';
import IdentificationStep from './TravelOrderFormSteps/IdentificationStep';
import EmployeeStep from './TravelOrderFormSteps/EmployeeStep';
import ItineraryStep from './TravelOrderFormSteps/ItineraryStep';
import ValidationStep from './TravelOrderFormSteps/ValidationStep';



export default function TravelOrderForm({ isOpen, onClose, fetchOrders, mode = 'create', existingOrder = null, onRemoveRejected = null }) {

  if (!isOpen) return null;

  // Tab navigation
  const tabs = ['identification', 'employee', 'itinerary', 'validation'];
  const tabLabels = {
    identification: 'Identification',
    employee: 'Employee Details',
    itinerary: 'Itinerary',
    validation: 'Validation',
  };

  // Form state
  const [activeTab, setActiveTab] = useState('identification');
  const [formData, setFormData] = useState({
    distance: 1,
    purpose: '',
    specific_role: '',
    destination: '',
  date_travel_from: '',
  date_travel_to: '',
  official_station: '',
  mode_of_filing: '',
  date_of_filing: new Date().toISOString().split('T')[0],
  fund_cluster: '',
  fund: '',
  prepared_by: '',
  approver_selection: {},
  approver_position: {},
});


  const [itineraryList, setItineraryList] = useState([
    {
      entries: [{
        itinerary_date: '',
        destination: '',
        departure_time: '',
        arrival_time: '',
        transportation:'',
        transportation_allowance: '',
        per_diem: '',
        other_expense: '',
        total_amount: '',
      }]
    },
  ]);

  const [fundList, setFundList] = useState([]);
  const [transportationList, setTransportationList] = useState([]); // ← ADD THIS
  const [signaturePhoto, setSignaturePhoto] = useState(null);

  const [minDateFrom, setMinDateFrom] = useState('');
  const [minDateTo, setMinDateTo] = useState('');
  const [employeeList, setEmployeeList] = useState([]);
  const [selectedEmployees, setSelectedEmployees] = useState([null]);
  const [currentUserId, setCurrentUserId] = useState(null);

  // Autocomplete state for employee selection
  const [employeeSearch, setEmployeeSearch] = useState([]); // array of search strings per employee
  const [showDropdown, setShowDropdown] = useState([]); // array of booleans per employee
  const inputRefs = useRef([]);
  // Autocomplete state for prepared_by
  const [preparedBySearch, setPreparedBySearch] = useState('');
  const [showPreparedByDropdown, setShowPreparedByDropdown] = useState(false);
  const preparedByInputRef = useRef(null);
  const submitBtnRef = useRef();
  const [preparedByPositionName, setPreparedByPositionName] = useState('');
  const [preparedByUserType, setPreparedByUserType] = useState('');
  const [employeePositions, setEmployeePositions] = useState([]);

  const [submitClicked, setSubmitClicked] = useState(false);
  const [showCloseConfirm, setShowCloseConfirm] = useState(false);
  const [showSubmitConfirm, setShowSubmitConfirm] = useState(false);
  const [loading, setLoading] = useState(false);
  const [submitted, setSubmitted] = useState(false);


  const getFutureDate = (days) => {
    const date = new Date();
    date.setDate(date.getDate() + days);
    return date.toISOString().split('T')[0];
  };

useEffect(() => {
  const fetchInitialData = async () => {
    try {
      const [empRes, userRes, fundRes, transRes, posRes] = await Promise.all([
        axios.get('employees/'),
        axios.get('user-info/'),
        axios.get('funds/'),
        axios.get('transportation/'),
        axios.get('employee-position/'),
      ]);

      const nonExcludedEmployees = empRes.data.filter(
        emp => !['admin', 'bookkeeper', 'accountant'].includes(emp.user_level)
      );
      
      // Debug: Log employee data structure
      console.log('Employee data sample:', nonExcludedEmployees[0]);
      console.log('All employee data:', nonExcludedEmployees);
      
      setEmployeeList(nonExcludedEmployees);
      setEmployeePositions(posRes.data);

      setCurrentUserId(userRes.data.id);
      setSelectedEmployees([userRes.data.id.toString()]);
      setEmployeeSearch([userRes.data.full_name]);
      setShowDropdown([false]);
      setFundList(fundRes.data);
      setTransportationList(transRes.data);
      console.log('Transportation data loaded:', transRes.data);
      if (transRes.data.length > 0) {
        console.log('First transportation item:', transRes.data[0]);
        console.log('First transportation item keys:', Object.keys(transRes.data[0]));
      }

      const preparedEmp = nonExcludedEmployees.find(e => e.id === userRes.data.id);
      setPreparedByPositionName(preparedEmp?.employee_position_name || ''); // Optional: placeholder

      // Auto-fill official station based on user's employee_type
      const getOfficialStationFromEmployeeType = (employeeType) => {
        const stationMap = {
          'urdaneta_csc': 'Urdaneta Community Service Center',
          'sison_csc': 'Sison Community Service Center',
          'pugo_csc': 'Pugo Community Service Center',
          'sudipen_csc': 'Sudipen Community Service Center',
          'tagudin_csc': 'Tagudin Community Service Center',
          'banayoyo_csc': 'Banayoyo Community Service Center',
          'dingras_csc': 'Dingras Community Service Center',
          'pangasinan_po': 'Pangasinan Provincial Office',
          'ilocosnorte_po': 'Ilocos Norte Provincial Office',
          'ilocossur_po': 'Ilocos Sur Provincial Office',
          'launion_po': 'Regional Office-La Union',
          'tmsd': 'Regional Office-TMSD',
          'afsd': 'Regional Office-AFSD',
          'regional': 'Regional Office-ORD'
        };
        return stationMap[employeeType] || '';
      };

      const officialStation = getOfficialStationFromEmployeeType(userRes.data.employee_type);

      setFormData((prev) => ({
        ...prev,
        prepared_by: userRes.data.id.toString(),
        official_station: officialStation,
      }));
    } catch (err) {
      console.error('Failed to fetch data:', err);
      toast.error('Failed to load initial data');
    }
  };

  fetchInitialData();
}, []);

useEffect(() => {
  console.log('=== USEEFFECT TRIGGERED ===');
  console.log('existingOrder exists:', !!existingOrder);
  console.log('fundList length:', fundList.length);
  console.log('employeeList length:', employeeList.length);
  console.log('employeePositions length:', employeePositions.length);
  
  if (existingOrder && fundList.length > 0 && employeeList.length > 0) {
    console.log('=== EXISTING ORDER DATA ===');
    console.log('Full existing order:', existingOrder);
    console.log('Date travel from:', existingOrder.date_travel_from);
    console.log('Date travel to:', existingOrder.date_travel_to);
    console.log('Fund data:', existingOrder.fund);
    console.log('Employee signature:', existingOrder.employee_signature);
    console.log('Fund type:', typeof existingOrder.fund);
    console.log('Fund ID:', existingOrder.fund?.id);
    console.log('FundList available:', fundList.length > 0);
    
    // Determine the correct fund ID
    let fundId = '';
    if (existingOrder.fund) {
      if (typeof existingOrder.fund === 'object' && existingOrder.fund.id) {
        fundId = existingOrder.fund.id.toString();
      } else if (typeof existingOrder.fund === 'number' || typeof existingOrder.fund === 'string') {
        fundId = existingOrder.fund.toString();
      }
    }
    
    console.log('Resolved fund ID:', fundId);
    
    // Format dates to YYYY-MM-DD format
    const formatDate = (dateString) => {
      if (!dateString) return '';
      console.log('Formatting date:', dateString, 'Type:', typeof dateString);
      
      // Handle different date formats
      let date;
      if (typeof dateString === 'string') {
        // If it's already in YYYY-MM-DD format, return as is
        if (/^\d{4}-\d{2}-\d{2}$/.test(dateString)) {
          console.log('Date already in correct format:', dateString);
          return dateString;
        }
        date = new Date(dateString);
      } else {
        date = new Date(dateString);
      }
      
      if (isNaN(date.getTime())) {
        console.log('Invalid date, returning empty string');
        return '';
      }
      
      const formatted = date.toISOString().split('T')[0];
      console.log('Formatted date:', formatted);
      return formatted;
    };

    // Populate form data with all existing order fields
    const newFormData = {
      destination: existingOrder.destination || '',
      distance: existingOrder.distance || 1,
      purpose: existingOrder.purpose || '',
      specific_role: existingOrder.specific_role || '',
      date_travel_from: formatDate(existingOrder.date_travel_from),
      date_travel_to: formatDate(existingOrder.date_travel_to),
      official_station: existingOrder.official_station || '',
      mode_of_filing: existingOrder.mode_of_filing || '',
      fund: fundId,
      fund_cluster: existingOrder.fund_cluster || '',
      prepared_by: existingOrder.prepared_by?.toString() || '',
      approver_selection: existingOrder.approver_selection || {},
      approver_position: existingOrder.approver_position || {},
      evidence: existingOrder.evidence || null, // Include evidence file
    };
    
    console.log('Setting formData with:', newFormData);
    console.log('Date travel from formatted:', formatDate(existingOrder.date_travel_from));
    console.log('Date travel to formatted:', formatDate(existingOrder.date_travel_to));
    console.log('Fund ID to set:', fundId);
    
    setFormData((prev) => ({
      ...prev,
      ...newFormData,
    }));

    // Populate selected employees
    setSelectedEmployees(existingOrder.employees.map(String));
    setEmployeeSearch(existingOrder.employees.map((empId) => {
      const emp = employeeList.find(e => e.id.toString() === empId.toString());
      return emp ? emp.full_name : '';
    }));
    setShowDropdown(existingOrder.employees.map(() => false));

    // Populate itinerary - convert old format to new format
    const existingItinerary = existingOrder.itinerary || [];
    const convertedItinerary = existingItinerary.length > 0 ? existingItinerary.map(item => ({
      entries: [{
        ...item,
        destination: item.destination || '',
      }]
    })) : [{ entries: [{
      itinerary_date: '',
      destination: '',
      departure_time: '',
      arrival_time: '',
      transportation:'',
      transportation_allowance: '',
      per_diem: '',
      other_expense: '',
      total_amount: '',
    }]}];
    setItineraryList(convertedItinerary);

    // Set prepared by information
    if (existingOrder.prepared_by) {
      const preparedEmp = employeeList.find(e => e.id === existingOrder.prepared_by);
      if (preparedEmp) {
        setPreparedBySearch(preparedEmp.full_name);
        
        // Set position name with fallback logic
        const positionName = preparedEmp.employee_position_name || 
                           preparedEmp.position || 
                           preparedEmp.employee_position?.position_name || 
                           preparedEmp.position_name;
        setPreparedByPositionName(positionName || '');
        
        // Set user type
        setPreparedByUserType(preparedEmp.type_of_user || preparedEmp.user_level || '');
      }
    }

    // Populate approver positions based on selected approvers
    if (existingOrder.approver_selection && Object.keys(existingOrder.approver_selection).length > 0) {
      const approverPositions = {};
      Object.entries(existingOrder.approver_selection).forEach(([level, approverId]) => {
        if (approverId) {
          const approver = employeeList.find(emp => emp.id.toString() === approverId.toString());
          if (approver) {
            approverPositions[level] = approver.employee_position_name || approver.position || approver.employee_position?.position_name || approver.position_name || '';
          }
        }
      });
      
      setFormData(prev => ({
        ...prev,
        approver_position: approverPositions,
      }));
    }

    // Set signature data if it exists
    if (existingOrder.employee_signature?.signature_data) {
      console.log('Setting signature data:', existingOrder.employee_signature.signature_data);
      setSignatureData(existingOrder.employee_signature.signature_data);
    } else {
      console.log('No signature data found in existing order');
    }

    // Set minimum dates based on mode of filing
    if (existingOrder.mode_of_filing) {
      const updatedMinDateFrom = existingOrder.mode_of_filing === 'IMMEDIATE' 
        ? getFutureDate(0) 
        : existingOrder.mode_of_filing === 'NOT_IMMEDIATE' 
        ? getFutureDate(3) 
        : '';
      setMinDateFrom(updatedMinDateFrom);
      
      if (existingOrder.date_travel_from) {
        setMinDateTo(existingOrder.date_travel_from);
      }
    }
    
    console.log('FundList:', fundList);
    console.log('Final formData.fund value:', fundId);
    console.log('Final formData.date_travel_to:', existingOrder.date_travel_to);
    console.log('Final formData.date_travel_from:', existingOrder.date_travel_from);
    console.log('Signature data set:', existingOrder.employee_signature?.signature_data ? 'Yes' : 'No');
    
    // Add a timeout to check formData after state update
    setTimeout(() => {
      console.log('=== FORM DATA AFTER UPDATE ===');
      console.log('Current formData.fund:', formData.fund);
      console.log('Current formData.date_travel_from:', formData.date_travel_from);
      console.log('Current formData.date_travel_to:', formData.date_travel_to);
    }, 100);
  }
}, [existingOrder, employeeList, employeePositions, fundList]);

// Handle signature photo loading from existing order
useEffect(() => {
  if (existingOrder?.employee_signature?.signature_photo) {
    console.log('Loading signature photo from existing order...');
    // Note: For existing orders, we'll show the signature photo URL
    // The user can replace it by uploading a new photo
  }
}, [existingOrder]);

// Debug effect to monitor formData changes
useEffect(() => {
  console.log('=== FORM DATA CHANGED ===');
  console.log('formData.fund:', formData.fund);
  console.log('formData.date_travel_from:', formData.date_travel_from);
  console.log('formData.date_travel_to:', formData.date_travel_to);
  console.log('formData.fund_cluster:', formData.fund_cluster);
}, [formData.fund, formData.date_travel_from, formData.date_travel_to, formData.fund_cluster]);

// Update itinerary dates when travel from date changes
useEffect(() => {
  if (formData.date_travel_from) {
    setItineraryList((prev) => {
      const updated = [...prev];
      updated.forEach((itinerary) => {
        itinerary.entries.forEach((entry) => {
          if (!entry.itinerary_date) {
            entry.itinerary_date = formData.date_travel_from;
          }
        });
      });
      return updated;
    });
  }
}, [formData.date_travel_from]);

  useEffect(() => {
    // Only run this effect if we're not loading an existing order
    if (existingOrder) {
      console.log('Skipping mode_of_filing effect because existingOrder is present');
      return;
    }
    
    const updatedMinDateFrom =
      formData.mode_of_filing === 'IMMEDIATE'
        ? getFutureDate(0)
        : formData.mode_of_filing === 'NOT_IMMEDIATE'
        ? getFutureDate(3)
        : '';
    setMinDateFrom(updatedMinDateFrom);
    setFormData((prev) => ({
      ...prev,
      date_travel_from:
        prev.date_travel_from && prev.date_travel_from < updatedMinDateFrom
          ? ''
          : prev.date_travel_from,
      date_travel_to: '',
      // Clear evidence if switching from IMMEDIATE to NOT_IMMEDIATE
      evidence: formData.mode_of_filing === 'NOT_IMMEDIATE' ? null : prev.evidence,
    }));
    setMinDateTo('');
  }, [formData.mode_of_filing, existingOrder]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
    if (name === 'date_travel_from') {
      setMinDateTo(value);
    }
  };


  const handleEmployeeChange = (index, value) => {
    const updated = [...selectedEmployees];
    updated[index] = value;
    setSelectedEmployees(updated);
  };

  const handleAddEmployee = () => {
    setSelectedEmployees((prev) => [...prev, null]);
setEmployeeSearch((prev) => [...prev, '']);
setShowDropdown((prev) => [...prev, false]);

  };

  const handleRemoveEmployee = (index) => {
    setSelectedEmployees((prev) => prev.filter((_, i) => i !== index));
  };

const availableOptions = (index) => {
  return employeeList.filter((emp) => {
    const isAlreadySelected = selectedEmployees.includes(emp.id?.toString());
    const isCurrentSelection = emp.id?.toString() === selectedEmployees[index];
    const isPreparedBy = emp.id === currentUserId;

    return (!isAlreadySelected || isCurrentSelection) && emp.id !== currentUserId;
  });
};



  // Helper for filtering employees for autocomplete
  const filteredEmployeeOptions = (index, searchList, optionsList) => {
    const search = (searchList[index] || '').toLowerCase();
    return optionsList.filter(
      (opt) => opt.full_name.toLowerCase().includes(search)
    );
  };

  const handleItineraryChange = (itineraryIndex, entryIndex, e) => {
    const { name, value } = e.target;
    const updated = [...itineraryList];
    updated[itineraryIndex].entries[entryIndex][name] = value;

    if (
      ['transportation_allowance', 'per_diem', 'other_expense'].includes(name)
    ) {
      const { transportation_allowance, per_diem, other_expense } =
        updated[itineraryIndex].entries[entryIndex];
      updated[itineraryIndex].entries[entryIndex].total_amount =
        parseFloat(transportation_allowance || 0) +
        parseFloat(per_diem || 0) +
        parseFloat(other_expense || 0);
    }

    setItineraryList(updated);
  };

  const handleItineraryDateChange = (itineraryIndex, newDate) => {
    const updated = [...itineraryList];
    updated[itineraryIndex].date = newDate;
    
    // Update all entries in this itinerary with the new date
    updated[itineraryIndex].entries.forEach(entry => {
      entry.itinerary_date = newDate;
    });
    
    setItineraryList(updated);
  };

  const addItinerary = () => {
    setItineraryList((prev) => [
      ...prev,
      {
        entries: [{
          itinerary_date: formData.date_travel_from || '',
          destination: '',
          departure_time: '',
          arrival_time: '',
          transportation: '',
          transportation_allowance: '',
          per_diem: '',
          other_expense: '',
          total_amount: '',
        }]
      },
    ]);
  };

  const addItineraryEntry = (itineraryIndex) => {
    setItineraryList((prev) => {
      const updated = [...prev];
      updated[itineraryIndex].entries.push({
        itinerary_date: formData.date_travel_from || '',
        destination: '',
        departure_time: '',
        arrival_time: '',
        transportation: '',
        transportation_allowance: '',
        per_diem: '',
        other_expense: '',
        total_amount: '',
      });
      return updated;
    });
  };

  const removeItineraryEntry = (itineraryIndex, entryIndex) => {
    setItineraryList((prev) => {
      const updated = [...prev];
      updated[itineraryIndex].entries.splice(entryIndex, 1);
      return updated;
    });
  };

  const removeItinerary = (index) => {
    const updated = [...itineraryList];
    updated.splice(index, 1);
    setItineraryList(updated);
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

  // Handle signature photo upload

  const validEmployees = selectedEmployees.filter((id) => !!id);

  const formDataToSend = new FormData();
  formDataToSend.append("destination", formData.destination);
  formDataToSend.append("distance", formData.distance);
  formDataToSend.append("purpose", formData.purpose);
  formDataToSend.append("specific_role", formData.specific_role);
  formDataToSend.append("date_travel_from", formData.date_travel_from);
  formDataToSend.append("date_travel_to", formData.date_travel_to);
  formDataToSend.append("official_station", formData.official_station);
  formDataToSend.append("mode_of_filing", formData.mode_of_filing);
  formDataToSend.append("fund_cluster", formData.fund_cluster);
  formDataToSend.append("fund", formData.fund);
  formDataToSend.append("prepared_by", formData.prepared_by);
  
  formDataToSend.append("employees", JSON.stringify([currentUserId, ...validEmployees].map(Number)));
  // Flatten itinerary entries for backend
  const flattenedItinerary = itineraryList.flatMap(itinerary => itinerary.entries).map(entry => ({
    ...entry,
    transportation: entry.transportation && entry.transportation !== '' ? parseInt(entry.transportation) : null,
  }));
  formDataToSend.append("itinerary", JSON.stringify(flattenedItinerary));
  if (signaturePhoto) formDataToSend.append("signature_photo", signaturePhoto);

  // 👇 append evidence if exists
  if (formData.evidence) {
    formDataToSend.append("evidence", formData.evidence);
  }

  // 👇 append ValidationStep data
  if (preparedByPositionName) {
    formDataToSend.append("prepared_by_position_name", preparedByPositionName);
  }
  if (preparedByUserType) {
    formDataToSend.append("prepared_by_user_type", preparedByUserType);
  }
  if (formData.approver_selection) {
    formDataToSend.append("approver_selection", JSON.stringify(formData.approver_selection));
  }

  try {
    const response = mode === "edit"
      ? await axios.put(`/travel-orders/${existingOrder.id}/`, formDataToSend, {
          headers: { "Content-Type": "multipart/form-data" },
        })
      : await axios.post("travel-orders/", formDataToSend, {
          headers: { "Content-Type": "multipart/form-data" },
        });

    if ([200, 201].includes(response.status)) {
      const successMessage = mode === 'edit' 
        ? 'Travel request resubmitted!' 
        : mode === 'amend' 
        ? 'Travel request amended successfully!' 
        : 'Travel order submitted!';
      toast.success(successMessage);
      setSubmitted(true);
      if (fetchOrders) {
        await fetchOrders();
      }
      // Auto-close modal after successful submission
      onClose();
    } else {
      toast.error("Submission failed. Please try again.");
    }
  } catch (err) {
    console.error("Submission error:", err.response?.data || err.message);
    toast.error("Submission failed. Please check your form.");
  } finally {
    setLoading(false);
  }
};

const cancelSubmit = () => {
  setShowSubmitConfirm(false);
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
  if (activeTab === 'identification') {
    const hasFilingMode = !!formData.mode_of_filing;
    // If immediate filing is selected, evidence is required
    if (formData.mode_of_filing === 'IMMEDIATE') {
      return hasFilingMode && !!formData.evidence;
    }
    return hasFilingMode;
  }

  if (activeTab === 'employee') {
    const hasEmployees =
      selectedEmployees.length > 0 &&
      selectedEmployees.every((emp) => !!emp);
    const hasRequiredFields = [
      formData.destination,
      formData.distance,
      formData.purpose,
      formData.specific_role,
      formData.date_travel_from,
      formData.date_travel_to,
      formData.fund_cluster,
      formData.fund,
    ].every(Boolean);

    return hasEmployees && hasRequiredFields;
  }

  if (activeTab === 'itinerary') {
    return itineraryList.every((itinerary) =>
      itinerary.entries.every((entry) =>
        ['itinerary_date', 'destination', 'departure_time', 'arrival_time'].every(
          (field) => entry[field] && entry[field] !== ''
        )
      )
    );
  }

  if (activeTab === 'validation') {
    const hasPreparedBy = !!formData.prepared_by;
    const hasApproverSelection = formData.approver_selection && Object.keys(formData.approver_selection).length > 0;
    const hasSignaturePhoto = !!signaturePhoto;
    
    return hasPreparedBy && hasApproverSelection && hasSignaturePhoto;
  }

  return true;
};

const handleCloseClick = () => {
  setShowCloseConfirm(true);
};

const confirmClose = () => {
  setShowCloseConfirm(false);
  onClose();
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
        <h2 className="heading-3 mb-6 border-b pb-2 border-gray-200">
          {mode === 'amend' ? 'Amend Travel Request' : 'Travel Request Form'}
        </h2>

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
              <span className={`caption ${activeTab === tab ? 'text-blue-600 font-semibold' : 'text-gray-500'}`}>{tabLabels[tab]}</span>
              {idx < tabs.length - 1 && (
                <div className="w-full h-0.5 bg-gray-300 mt-1 mb-1" style={{ minWidth: 24 }}></div>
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
          {/* Identification Step */}
          {activeTab === 'identification' && (
            <IdentificationStep
              formData={formData}
              handleChange={handleChange}
              setFormData={setFormData}
            />
          )}

          {/* Employee Step */}
          {activeTab === 'employee' && (
            <EmployeeStep
              formData={formData}
              handleChange={handleChange}
              fundList={fundList}
              selectedEmployees={selectedEmployees}
              employeeList={employeeList}
              employeeSearch={employeeSearch}
              showDropdown={showDropdown}
              inputRefs={inputRefs}
              handleEmployeeChange={handleEmployeeChange}
              handleAddEmployee={handleAddEmployee}
              handleRemoveEmployee={handleRemoveEmployee}
              filteredEmployeeOptions={filteredEmployeeOptions}
              availableOptions={availableOptions}
              currentUserId={currentUserId}
              setEmployeeSearch={setEmployeeSearch}
              setShowDropdown={setShowDropdown}
              minDateFrom={minDateFrom}
              minDateTo={minDateTo}
              employeePositions={employeePositions}
            />
          )}

          {/* Itinerary Step */}
          {activeTab === 'itinerary' && (
            <ItineraryStep
              itineraryList={itineraryList}
              handleItineraryChange={handleItineraryChange}
              handleItineraryDateChange={handleItineraryDateChange}
              addItinerary={addItinerary}
              removeItinerary={removeItinerary}
              addItineraryEntry={addItineraryEntry}
              removeItineraryEntry={removeItineraryEntry}
              transportationList={transportationList}
              travelFromDate={formData.date_travel_to}
            />
          )}

          {/* Validation Step */}
          {activeTab === 'validation' && (
            <ValidationStep
              formData={formData}
              preparedByInputRef={preparedByInputRef}
              employeeList={employeeList}
              preparedBySearch={preparedBySearch}
              setPreparedBySearch={setPreparedBySearch}
              showPreparedByDropdown={showPreparedByDropdown}
              setShowPreparedByDropdown={setShowPreparedByDropdown}
              filteredEmployeeOptions={filteredEmployeeOptions}
              setFormData={setFormData}
              signaturePhoto={signaturePhoto}
              selectedEmployees={selectedEmployees}
              setSignaturePhoto={setSignaturePhoto}
              preparedByPositionName={preparedByPositionName}
              setPreparedByPositionName={setPreparedByPositionName}
              preparedByUserType={preparedByUserType}
              setPreparedByUserType={setPreparedByUserType}
              employeePositions={employeePositions}
              itineraries={(() => {
                const flatItineraries = itineraryList.flatMap(itinerary => itinerary.entries);
                console.log('Flat itineraries for PDF:', flatItineraries);
                if (flatItineraries.length > 0) {
                  console.log('First itinerary entry:', flatItineraries[0]);
                  console.log('First entry transportation:', flatItineraries[0].transportation);
                }
                return flatItineraries;
              })()}
              transportationMap={(() => {
                const map = transportationList.reduce((map, item) => {
                  map[item.id] = item; // Store the full transportation object
                  return map;
                }, {});
                console.log('Transportation Map created:', map);
                console.log('Transportation Map keys:', Object.keys(map));
                if (Object.keys(map).length > 0) {
                  const firstKey = Object.keys(map)[0];
                  console.log(`Transportation Map[${firstKey}]:`, map[firstKey]);
                  console.log(`Transportation Map[${firstKey}] type:`, typeof map[firstKey]);
                }
                return map;
              })()}
            />
          )}


          <div className="flex justify-between items-center pt-4 border-t">
            <div className="flex space-x-2">
              {activeTab !== 'identification' && (
                <button type="button" onClick={goToPreviousTab} className="bg-gray-200 hover:bg-gray-300 btn-small px-4 py-1 rounded">
                  Back
                </button>
              )}
            </div>
            <div className="flex space-x-2">
              {activeTab !== 'validation' && (
                <button
                  type="button"
                  onClick={goToNextTab}
                  disabled={!isCurrentTabValid()}
                  className={`text-white btn-small px-4 py-1 rounded ${
                    !isCurrentTabValid()
                      ? 'bg-gray-300 text-gray-500 cursor-not-allowed'
                      : 'bg-blue-800 hover:bg-blue-700'
                  }`}
                >
                  Next
                </button>
              )}
              {activeTab === 'validation' && (
                <button
                  type="submit"
                  ref={submitBtnRef}
                  onClick={() => setSubmitClicked(true)}
                  disabled={loading || submitted || !isCurrentTabValid()}
                  className={`text-white btn-small px-4 py-1 rounded ${
                    submitted
                      ? 'bg-green-100 text-green-700 cursor-not-allowed'
                      : !isCurrentTabValid()
                      ? 'bg-gray-300 text-gray-500 cursor-not-allowed'
                      : 'bg-blue-800 hover:bg-blue-700'
                  }`}
                >
                  {loading 
                    ? (mode === 'edit' ? 'Resubmitting...' : mode === 'amend' ? 'Amending...' : 'Submitting...') 
                    : submitted 
                      ? (mode === 'edit' ? 'Resubmitted ✓' : mode === 'amend' ? 'Amended ✓' : 'Submitted ✓') 
                      : (mode === 'edit' ? 'Resubmit Travel Request' : mode === 'amend' ? 'Amend Travel Request' : 'Submit Travel Request')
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
              Are you sure you want to {mode === 'edit' ? 'resubmit' : mode === 'amend' ? 'amend' : 'submit'} this travel request?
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
                disabled={loading}
                className={`px-4 py-2 rounded-md transition-colors ${
                  loading
                    ? 'bg-gray-400 text-gray-200 cursor-not-allowed'
                    : 'bg-blue-600 text-white hover:bg-blue-700'
                }`}
              >
                {loading 
                  ? (mode === 'edit' ? 'Resubmitting...' : mode === 'amend' ? 'Amending...' : 'Submitting...') 
                  : (mode === 'edit' ? 'Resubmit' : mode === 'amend' ? 'Amend' : 'Submit')
                }
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}