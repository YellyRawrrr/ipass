import { useState, useEffect, useRef } from "react";
import axios from "../../api/axios";

export default function CertificateOfTravelStep({
  formData,
  setFormData,
  employees,
  setEmployees,
  fetchEmployees,
  travelOrder,
  isViewMode = false,
  isEditMode = false,
  loggedInUser = null
}) {
  const [certificateOfTravelFormData, setCertificateOfTravelFormData] = useState({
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
  });

  // Current user state
  const [currentUser, setCurrentUser] = useState(null);

  // Director selection state for agency head field
  const [directors, setDirectors] = useState([]);
  const [selectedAgencyHead, setSelectedAgencyHead] = useState("");
  const [agencyHeadSearch, setAgencyHeadSearch] = useState("");
  const [showAgencyHeadDropdown, setShowAgencyHeadDropdown] = useState(false);
  const agencyHeadInputRef = useRef(null);

  // Employee selection state for approved field
  const [selectedApproved, setSelectedApproved] = useState("");
  const [approvedSearch, setApprovedSearch] = useState("");
  const [showApprovedDropdown, setShowApprovedDropdown] = useState(false);
  const approvedInputRef = useRef(null);

  // Employee selection state for respectfully submitted field
  const [selectedEmployees, setSelectedEmployees] = useState([null]);
  const [employeeSearch, setEmployeeSearch] = useState([""]);
  const [showEmployeeDropdown, setShowEmployeeDropdown] = useState([false]);
  const employeeInputRefs = useRef([]);
  const hasLoadedData = useRef(false);


  // Fetch directors for agency head dropdown
  const fetchDirectors = async () => {
    try {
      const response = await axios.get("/directors/");
      setDirectors(response.data);
    } catch (error) {
      console.error("Error fetching directors:", error);
    }
  };

  // Fetch current user information
  const fetchCurrentUser = async () => {
    try {
      const response = await axios.get("/user-info/");
      setCurrentUser(response.data);
    } catch (error) {
      console.error("Error fetching current user:", error);
    }
  };

  useEffect(() => {
    fetchDirectors();
    fetchEmployees();
    fetchCurrentUser();
  }, []);

  // Reset the loaded data flag when formData changes (new modal opening)
  useEffect(() => {
    hasLoadedData.current = false;
  }, [formData.certificate_of_travel]);



  // Auto-populate travel order details
  useEffect(() => {
    if (travelOrder) {
      // Handle both pending orders and submitted liquidations
      const travelOrderData = travelOrder.travel_order || travelOrder;
      
      const updatedData = {
        travel_order_number: travelOrderData.travel_order_number || "",
        date_travel_from: travelOrderData.date_travel_from || "",
        date_travel_to: travelOrderData.date_travel_to || ""
      };
      
      setCertificateOfTravelFormData(prev => {
        const newData = {
          ...prev,
          ...updatedData
        };
        
        // Also update parent formData immediately
        setFormData(prevFormData => ({
          ...prevFormData,
          certificate_of_travel: {
            ...prevFormData.certificate_of_travel,
            ...updatedData
          }
        }));
        
        return newData;
      });
    }
  }, [travelOrder]);

  // Auto-populate current user in respectfully submitted
  useEffect(() => {
    if (currentUser && !isViewMode) {
      setSelectedEmployees([currentUser.id.toString()]);
      setEmployeeSearch([currentUser.full_name]);
      setShowEmployeeDropdown([false]);
      
      // Update form data
      setCertificateOfTravelFormData(prev => ({
        ...prev,
        respectfully_submitted: [currentUser.id.toString()]
      }));
      
      setFormData(prevFormData => ({
        ...prevFormData,
        certificate_of_travel: {
          ...prevFormData.certificate_of_travel,
          respectfully_submitted: [currentUser.id.toString()]
        }
      }));
    }
  }, [currentUser, isViewMode]);


  // Set default values for agency head (regional director)
  useEffect(() => {
    if (directors.length > 0) {
      const regionalDirector = directors.find(d => d.user_level === 'director');
      if (regionalDirector) {
        setSelectedAgencyHead(regionalDirector.id.toString());
        setCertificateOfTravelFormData(prev => ({
          ...prev,
          agency_head: regionalDirector.id
        }));
      }
    }
  }, [directors]);

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    const updatedData = { ...certificateOfTravelFormData, [name]: value };
    setCertificateOfTravelFormData(updatedData);
    
    // Update formData directly to prevent infinite loop
    setFormData(prev => ({
      ...prev,
      certificate_of_travel: updatedData
    }));
  };

  const handleDeviationTypeChange = (deviationType, isChecked) => {
    setCertificateOfTravelFormData(prev => {
      let updatedData;
      if (isChecked) {
        updatedData = {
          ...prev,
          deviation_types: [...prev.deviation_types, deviationType]
        };
      } else {
        updatedData = {
          ...prev,
          deviation_types: prev.deviation_types.filter(type => type !== deviationType)
        };
      }
      
      // Update formData directly to prevent infinite loop
      setFormData(prevFormData => ({
        ...prevFormData,
        certificate_of_travel: updatedData
      }));
      
      return updatedData;
    });
  };

  // Agency head selection functions
  const handleAgencyHeadChange = (headId) => {
    setSelectedAgencyHead(headId);
    setCertificateOfTravelFormData(prev => {
      const updatedData = {
        ...prev,
        agency_head: headId ? parseInt(headId) : null
      };
      
      // Update formData directly to prevent infinite loop
      setFormData(prevFormData => ({
        ...prevFormData,
        certificate_of_travel: updatedData
      }));
      
      return updatedData;
    });
  };

  const filteredAgencyHeadOptions = (searchTerm) => {
    if (!searchTerm || typeof searchTerm !== 'string') return directors;
    return directors.filter(director => 
      director.full_name.toLowerCase().includes(searchTerm.toLowerCase())
    );
  };

  // Approved selection functions
  const handleApprovedChange = (headId) => {
    setSelectedApproved(headId);
    setCertificateOfTravelFormData(prev => {
      const updatedData = {
        ...prev,
        approved: headId ? parseInt(headId) : null
      };
      
      // Update formData directly to prevent infinite loop
      setFormData(prevFormData => ({
        ...prevFormData,
        certificate_of_travel: updatedData
      }));
      
      return updatedData;
    });
  };

  const filteredApprovedOptions = (searchTerm) => {
    if (!searchTerm || typeof searchTerm !== 'string') {
      // Filter out accountant, bookkeeper, admin, and logged-in user from all employees
      return employees.filter(employee => 
        !['accountant', 'bookkeeper', 'admin'].includes(employee.user_level?.toLowerCase()) &&
        employee.id !== loggedInUser?.id
      );
    }
    return employees.filter(employee => 
      !['accountant', 'bookkeeper', 'admin'].includes(employee.user_level?.toLowerCase()) &&
      employee.id !== loggedInUser?.id &&
      employee.full_name.toLowerCase().includes(searchTerm.toLowerCase())
    );
  };

  // Employee selection functions for respectfully submitted field
  const handleEmployeeChange = (index, employeeId) => {
    const newSelectedEmployees = [...selectedEmployees];
    newSelectedEmployees[index] = employeeId;
    setSelectedEmployees(newSelectedEmployees);
    
    setCertificateOfTravelFormData(prev => {
      const updatedData = {
        ...prev,
        respectfully_submitted: newSelectedEmployees.filter(emp => !!emp).map(id => parseInt(id))
      };
      
      // Update formData directly to prevent infinite loop
      setFormData(prevFormData => ({
        ...prevFormData,
        certificate_of_travel: updatedData
      }));
      
      return updatedData;
    });
  };

  const handleAddEmployee = () => {
    setSelectedEmployees([...selectedEmployees, null]);
    setEmployeeSearch([...employeeSearch, ""]);
    setShowEmployeeDropdown([...showEmployeeDropdown, false]);
  };

  const handleRemoveEmployee = (index) => {
    // Don't remove if it's the only field
    if (selectedEmployees.length <= 1) return;
    
    const newSelectedEmployees = selectedEmployees.filter((_, i) => i !== index);
    const newEmployeeSearch = employeeSearch.filter((_, i) => i !== index);
    const newShowEmployeeDropdown = showEmployeeDropdown.filter((_, i) => i !== index);
    
    setSelectedEmployees(newSelectedEmployees);
    setEmployeeSearch(newEmployeeSearch);
    setShowEmployeeDropdown(newShowEmployeeDropdown);
    
    setCertificateOfTravelFormData(prev => {
      const updatedData = {
        ...prev,
        respectfully_submitted: newSelectedEmployees.filter(emp => !!emp).map(id => parseInt(id))
      };
      
      // Update formData directly to prevent infinite loop
      setFormData(prevFormData => ({
        ...prevFormData,
        certificate_of_travel: updatedData
      }));
      
      return updatedData;
    });
  };

  const filteredEmployeeOptions = (index, searchTerm, availableOptions) => {
    if (!searchTerm || typeof searchTerm !== 'string') return availableOptions;
    return availableOptions.filter(emp => 
      emp.full_name.toLowerCase().includes(searchTerm.toLowerCase())
    );
  };

  const availableOptions = (index) => {
    return employees.filter(emp => !selectedEmployees.includes(emp.id.toString()) || selectedEmployees[index] === emp.id.toString());
  };

  // Load existing data when formData.certificate_of_travel is provided (view mode)
  useEffect(() => {
    if (formData.certificate_of_travel && typeof formData.certificate_of_travel === 'object' && !hasLoadedData.current) {
      const existingData = formData.certificate_of_travel;
      
      // Update local form data
      setCertificateOfTravelFormData(existingData);
      
      // Update agency head selection
      if (existingData.agency_head) {
        setSelectedAgencyHead(existingData.agency_head.toString());
        const agencyHead = directors.find(d => d.id?.toString() === existingData.agency_head.toString());
        if (agencyHead) {
          setAgencyHeadSearch(agencyHead.full_name);
        }
      }
      
      // Update approved selection
      if (existingData.approved) {
        setSelectedApproved(existingData.approved.toString());
        const approved = employees.find(e => e.id?.toString() === existingData.approved.toString());
        if (approved) {
          setApprovedSearch(approved.full_name);
        }
      }
      
      // Update respectfully submitted selections
      if (existingData.respectfully_submitted && Array.isArray(existingData.respectfully_submitted)) {
        const employeeIds = existingData.respectfully_submitted.map(id => id.toString());
        setSelectedEmployees(employeeIds);
        setEmployeeSearch(employeeIds.map(id => {
          const employee = employees.find(emp => emp.id?.toString() === id);
          return employee ? employee.full_name : '';
        }));
      }
      
      // Mark as loaded to prevent re-loading
      hasLoadedData.current = true;
    }
  }, [formData.certificate_of_travel, directors, employees]);

  // Update formData when certificateOfTravelFormData changes - removed to prevent infinite loop
  // Instead, we'll update formData directly in the input handlers

  return (
    <div className="space-y-6">
      {/* Agency Head */}
      <div>
        <label className="block mb-1 text-sm font-medium text-gray-700">
          Agency Head <span className="text-red-500 ml-1">*</span>
        </label>
        <div className="relative">
        <input
            ref={agencyHeadInputRef}
            type="text"
            value={
              selectedAgencyHead
                ? (() => {
                    const found = directors.find(d => d.id?.toString() === selectedAgencyHead);
                    return found ? found.full_name : '';
                  })()
                : agencyHeadSearch
            }
            onChange={e => {
              const val = e.target.value || '';
              setAgencyHeadSearch(val);
              setShowAgencyHeadDropdown(true);
              handleAgencyHeadChange('');
            }}
            onFocus={() => setShowAgencyHeadDropdown(true)}
            onBlur={() => setTimeout(() => setShowAgencyHeadDropdown(false), 150)}
            placeholder="-- Select Agency Head --"
            className="w-full px-3 py-2 border border-gray-300 rounded"
          required
          />
          {showAgencyHeadDropdown && filteredAgencyHeadOptions(agencyHeadSearch).length > 0 && (
            <ul className="absolute z-10 bg-white border border-gray-300 rounded shadow w-full mt-1 max-h-40 overflow-y-auto">
              {filteredAgencyHeadOptions(agencyHeadSearch).map(opt => (
                <li
                  key={opt.id}
                  className="px-3 py-2 hover:bg-blue-100 cursor-pointer"
                  onMouseDown={() => {
                    handleAgencyHeadChange(opt.id.toString());
                    setAgencyHeadSearch(opt.full_name);
                    setShowAgencyHeadDropdown(false);
                  }}
                >
                  {opt.full_name}
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>

      {/* Fund Cluster */}
      <div>
        <label className="block mb-1 text-sm font-medium text-gray-700">
          Fund Cluster <span className="text-red-500 ml-1">*</span>
        </label>
        <div className="flex gap-3">
          {["01_RF", "07_TF"].map((cluster) => (
            <label key={cluster} className="flex-1">
              <input
                type="radio"
                name="fund_cluster"
                value={cluster}
                checked={certificateOfTravelFormData.fund_cluster === cluster}
                onChange={handleInputChange}
                className="hidden peer"
              />
              <div className="w-full text-center px-4 py-3 border rounded-md cursor-pointer bg-gray-50
                peer-checked:bg-blue-800 peer-checked:text-white peer-checked:border-blue-800
                transition duration-200"
              >
                {cluster}
              </div>
            </label>
          ))}
        </div>
      </div>

      {/* Station */}
      <div>
        <label className="block mb-1 text-sm font-medium text-gray-700">
          Station <span className="text-red-500 ml-1">*</span>
        </label>
        <select
          name="station"
          value={certificateOfTravelFormData.station}
          onChange={handleInputChange}
          className="w-full px-3 py-2 border border-gray-300 rounded"
          required
        >
          <option value="">-- Select Station --</option>
          <option value="urdaneta_csc">Urdaneta Community Service Center</option>
          <option value="sison_csc">Sison Community Service Center</option>
          <option value="pugo_csc">Pugo Community Service Center</option>
          <option value="sudipen_csc">Sudipen Community Service Center</option>
          <option value="tagudin_csc">Tagudin Community Service Center</option>
          <option value="banayoyo_csc">Banayoyo Community Service Center</option>
          <option value="dingras_csc">Dingras Community Service Center</option>
          <option value="pangasinan_po">Pangasinan Provincial Office</option>
          <option value="ilocossur_po">Ilocos Sur Provincial Office</option>
          <option value="ilocosnorte_po">Ilocos Norte Provincial Office</option>
          <option value="regional">Regional Office</option>
        </select>
      </div>

      {/* Travel Order Details - Auto-populated */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div>
          <label className="block mb-1 text-sm font-medium text-gray-700">
            Travel Order Number <span className="text-red-500 ml-1">*</span>
          </label>
          <input
            type="text"
            name="travel_order_number"
            value={certificateOfTravelFormData.travel_order_number}
            onChange={handleInputChange}
            className="w-full px-3 py-2 border border-gray-300 rounded bg-gray-50"
            placeholder="Auto-populated from travel order"
            required
            readOnly
          />
        </div>
        <div>
          <label className="block mb-1 text-sm font-medium text-gray-700">
            Date of Official Travel (From) <span className="text-red-500 ml-1">*</span>
          </label>
          <input
            type="date"
            name="date_travel_from"
            value={certificateOfTravelFormData.date_travel_from}
            onChange={handleInputChange}
            className="w-full px-3 py-2 border border-gray-300 rounded bg-gray-50"
            required
            readOnly
          />
        </div>
        <div>
          <label className="block mb-1 text-sm font-medium text-gray-700">
            Date of Official Travel (To) <span className="text-red-500 ml-1">*</span>
          </label>
          <input
            type="date"
            name="date_travel_to"
            value={certificateOfTravelFormData.date_travel_to}
            onChange={handleInputChange}
            className="w-full px-3 py-2 border border-gray-300 rounded bg-gray-50"
            required
            readOnly
          />
        </div>
      </div>

      {/* Divider */}
      <div className="border-t border-gray-200 my-6"></div>
      
      {/* Deviation Type Checkboxes */}
      <div className="bg-gray-50 p-4 rounded-md border border-gray-200">
        <label className="block mb-3 text-sm font-medium text-gray-700">
          Deviation Type <span className="text-red-500 ml-1">*</span>
        </label>
        <div className="space-y-3">
          {[
            {
              value: "strictly_accordance",
              label: "Strictly in accordance with the approved itinerary"
            },
            {
              value: "cut_short_excess",
              label: "Cut short as explained below. Excess payment in the amount of P____________"
            },
            {
              value: "cut_short_refunded",
              label: "was refunded under O.R. No. _____________ dated _____________"
            },
            {
              value: "extended",
              label: "Extended as explained below. Additional itinerary was submitted"
            },
            {
              value: "other_deviation",
              label: "Other deviation as explained below"
            }
          ].map((option) => (
            <div key={option.value}>
              <label className="flex items-start space-x-3 p-2 rounded hover:bg-white transition-colors cursor-pointer">
                <input
                  type="checkbox"
                  value={option.value}
                  checked={certificateOfTravelFormData.deviation_types.includes(option.value)}
                  onChange={(e) => handleDeviationTypeChange(option.value, e.target.checked)}
                  className="mt-1 h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300 rounded"
                />
                <span className="text-sm text-gray-700 leading-relaxed">{option.label}</span>
              </label>
              
              {/* Show Refund Amount field directly below the cut_short_excess option */}
              {option.value === "cut_short_excess" && certificateOfTravelFormData.deviation_types.includes("cut_short_excess") && (
                <div className="ml-7 mt-2">
                  <label className="block mb-1 text-sm font-medium text-gray-700">
                    Refund Amount (₱) <span className="text-red-500 ml-1">*</span>
                  </label>
                  <div className="relative">
                    <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                      <span className="text-gray-500 sm:text-sm">₱</span>
                    </div>
                    <input
                      type="number"
                      name="refund_amount"
                      value={certificateOfTravelFormData.refund_amount}
                      onChange={handleInputChange}
                      step="0.01"
                      min="0"
                      className="w-full pl-8 pr-3 py-2 border border-gray-300 rounded"
                      placeholder="0.00"
                      required
                    />
                  </div>
                </div>
              )}
              
              {/* Show O.R. Number and Date fields directly below the cut_short_refunded option */}
              {option.value === "cut_short_refunded" && certificateOfTravelFormData.deviation_types.includes("cut_short_refunded") && (
                <div className="ml-7 mt-2 grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block mb-1 text-sm font-medium text-gray-700">
                      O.R. Number <span className="text-red-500 ml-1">*</span>
                    </label>
                    <input
                      type="text"
                      name="or_number"
                      value={certificateOfTravelFormData.or_number}
                      onChange={handleInputChange}
                      className="w-full px-3 py-2 border border-gray-300 rounded"
                      placeholder="Enter O.R. Number"
                      required
                    />
                  </div>
                  
                  <div>
                    <label className="block mb-1 text-sm font-medium text-gray-700">
                      O.R. Date <span className="text-red-500 ml-1">*</span>
                    </label>
                    <input
                      type="date"
                      name="or_date"
                      value={certificateOfTravelFormData.or_date}
                      onChange={handleInputChange}
                      className="w-full px-3 py-2 border border-gray-300 rounded"
                      required
                    />
                  </div>
                </div>
              )}
            </div>
          ))}
        </div>
      </div>



      {/* Explanations or Justifications */}
      <div>
        <label className="block mb-1 text-sm font-medium text-gray-700">
          Explanations or Justifications <span className="text-red-500 ml-1">*</span>
        </label>
        <textarea
          name="explanations_justifications"
          value={certificateOfTravelFormData.explanations_justifications}
          onChange={handleInputChange}
          rows="3"
          className="w-full px-3 py-2 border border-gray-300 rounded"
          required
        />
      </div>

      {/* Divider */}
      <div className="border-t border-gray-200 my-6"></div>
      
      {/* Evidence of Travel */}
      <div className="bg-gray-50 p-4 rounded-md border border-gray-200">
        <label className="block mb-3 text-sm font-medium text-gray-700">
          Evidence of Travel <span className="text-red-500 ml-1">*</span>
        </label>
        <div className="space-y-3">
          {[
            { value: "certificate_of_appearance", label: "Certificate of Appearance" },
            { value: "others", label: "Others" }
          ].map((option) => (
            <label key={option.value} className="flex items-center space-x-3 p-2 rounded hover:bg-white transition-colors cursor-pointer">
              <input
                type="radio"
                name="evidence_type"
                value={option.value}
                checked={certificateOfTravelFormData.evidence_type === option.value}
                onChange={handleInputChange}
                className="h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300"
              />
              <span className="text-sm text-gray-700">{option.label}</span>
            </label>
          ))}
        </div>
      </div>


      {/* Respectfully Submitted */}
      <div>
        <label className="block mb-1 text-sm font-medium text-gray-700">
          Respectfully Submitted <span className="text-red-500 ml-1">*</span>
        </label>
        
        {selectedEmployees.map((emp, index) => (
          <div key={index} className="flex gap-2 mb-2 relative">
            <div className="flex-1">
              <input
                ref={el => employeeInputRefs.current[index] = el}
                type="text"
                value={
                  emp
                    ? (() => {
                        const found = employees.find(e => e.id?.toString() === emp);
                        return found ? found.full_name : '';
                      })()
                    : (employeeSearch[index] || '')
                }
                onChange={e => {
                  const val = e.target.value;
                  setEmployeeSearch(prev => {
                    const arr = [...prev];
                    arr[index] = val;
                    return arr;
                  });
                  setShowEmployeeDropdown(prev => {
                    const arr = [...prev];
                    arr[index] = true;
                    return arr;
                  });
                  handleEmployeeChange(index, '');
                }}
                onFocus={() => setShowEmployeeDropdown(prev => {
                  const arr = [...prev];
                  arr[index] = true;
                  return arr;
                })}
                onBlur={() => setTimeout(() => setShowEmployeeDropdown(prev => {
                  const arr = [...prev];
                  arr[index] = false;
                  return arr;
                }), 150)}
                placeholder="-- Select Employee --"
                className="w-full px-3 py-2 border border-gray-300 rounded"
              />
              {showEmployeeDropdown[index] && filteredEmployeeOptions(index, employeeSearch, availableOptions(index)).length > 0 && (
                <ul className="absolute z-10 bg-white border border-gray-300 rounded shadow w-full mt-1 max-h-40 overflow-y-auto">
                  {filteredEmployeeOptions(index, employeeSearch, availableOptions(index)).map(opt => (
                    <li
                      key={opt.id}
                      className="px-3 py-2 hover:bg-blue-100 cursor-pointer"
                      onMouseDown={() => {
                        handleEmployeeChange(index, opt.id.toString());
                        setEmployeeSearch(prev => {
                          const arr = [...prev];
                          arr[index] = opt.full_name;
                          return arr;
                        });
                        setShowEmployeeDropdown(prev => {
                          const arr = [...prev];
                          arr[index] = false;
                          return arr;
                        });
                        if (index === selectedEmployees.length - 1 && employeeInputRefs.current[index + 1]) {
                          employeeInputRefs.current[index + 1].focus();
                        }
                      }}
                    >
                      {opt.full_name}
                    </li>
                  ))}
                </ul>
              )}
            </div>
            {selectedEmployees.length > 1 && index !== 0 && (
              <button
                type="button"
                onClick={() => handleRemoveEmployee(index)}
                className="text-red-500 text-sm flex items-center gap-1 px-2 py-1 rounded hover:bg-red-100 transition"
                title="Remove employee"
              >
                <svg className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
                </svg>
                <span className="sr-only">Remove</span>
              </button>
            )}
          </div>
        ))}
        <button
          type="button"
          onClick={handleAddEmployee}
          className="text-blue-600 hover:underline text-sm mt-1"
        >
          + Add another employee
        </button>
      </div>

      {/* Approved */}
      <div>
        <label className="block mb-1 text-sm font-medium text-gray-700">
          Approved <span className="text-red-500 ml-1">*</span>
        </label>
        <div className="relative">
          <input
            ref={approvedInputRef}
            type="text"
            value={
              selectedApproved
                ? (() => {
                    const found = employees.find(e => e.id?.toString() === selectedApproved);
                    return found ? found.full_name : '';
                  })()
                : approvedSearch
            }
            onChange={e => {
              const val = e.target.value || '';
              setApprovedSearch(val);
              setShowApprovedDropdown(true);
              handleApprovedChange('');
            }}
            onFocus={() => setShowApprovedDropdown(true)}
            onBlur={() => setTimeout(() => setShowApprovedDropdown(false), 150)}
            placeholder="-- Select Employee --"
            className="w-full px-3 py-2 border border-gray-300 rounded"
            required
          />
          {showApprovedDropdown && filteredApprovedOptions(approvedSearch).length > 0 && (
            <ul className="absolute z-10 bg-white border border-gray-300 rounded shadow w-full mt-1 max-h-40 overflow-y-auto">
              {filteredApprovedOptions(approvedSearch).map(opt => (
                <li
                  key={opt.id}
                  className="px-3 py-2 hover:bg-blue-100 cursor-pointer"
                  onMouseDown={() => {
                    handleApprovedChange(opt.id.toString());
                    setApprovedSearch(`${opt.first_name} ${opt.last_name}`);
                    setShowApprovedDropdown(false);
                  }}
                >
                  {opt.full_name}
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>
    </div>
  );
}
