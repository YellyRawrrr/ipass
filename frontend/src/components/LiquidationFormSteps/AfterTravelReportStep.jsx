import { useState, useEffect, useRef } from "react";
import axios from "../../api/axios";

export default function AfterTravelReportStep({
  formData,
  setFormData,
  employees,
  setEmployees,
  fetchEmployees,
  isViewMode = false,
  isEditMode = false,
  loggedInUser = null
}) {
  const [afterTravelReportFormData, setAfterTravelReportFormData] = useState({
    pap: "",
    actual_output: "",
    cash_advance: "",
    period_of_implementation: "",
    date_of_submission: "",
    background: "",
    highlights_of_activity: "",
    ways_forward: "",
    photo_documentation: [],
    prepared_by: [],
    office_head: null
  });

  // Current user state
  const [currentUser, setCurrentUser] = useState(null);

  // Photo documentation is now handled in AfterTravelReportModal.jsx


  // Employee selection state for prepared by field
  const [allEmployees, setAllEmployees] = useState([]);
  const [selectedEmployees, setSelectedEmployees] = useState([""]);
  const [employeeSearch, setEmployeeSearch] = useState([""]);
  const [showEmployeeDropdown, setShowEmployeeDropdown] = useState([false]);
  const employeeInputRefs = useRef([]);

  // Office head selection state (now using all employees)
  const [selectedOfficeHead, setSelectedOfficeHead] = useState("");
  const [officeHeadSearch, setOfficeHeadSearch] = useState("");
  const [showOfficeHeadDropdown, setShowOfficeHeadDropdown] = useState(false);
  const officeHeadInputRef = useRef(null);
  const hasLoadedData = useRef(false);

  // Fetch all employees for prepared by dropdown
  const fetchAllEmployees = async () => {
    try {
      const response = await axios.get("/employees/");
      setAllEmployees(response.data);
    } catch (error) {
      console.error("Error fetching employees:", error);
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
    fetchAllEmployees();
    fetchCurrentUser();
  }, []);

  // Reset the loaded data flag when formData changes (new modal opening)
  useEffect(() => {
    hasLoadedData.current = false;
  }, [formData.after_travel_report]);

  // Auto-populate current user in prepared by field
  useEffect(() => {
    if (currentUser && !isViewMode) {
      setSelectedEmployees([currentUser.id.toString()]);
      setEmployeeSearch([currentUser.full_name]);
      setShowEmployeeDropdown([false]);
      
      // Update form data
      setAfterTravelReportFormData(prev => ({
        ...prev,
        prepared_by: [currentUser.id.toString()]
      }));
      
      setFormData(prevFormData => ({
        ...prevFormData,
        after_travel_report: {
          ...prevFormData.after_travel_report,
          prepared_by: [currentUser.id.toString()]
        }
      }));
    }
  }, [currentUser, isViewMode]);

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    const updatedData = { 
      ...afterTravelReportFormData, 
      [name]: value,
      // Ensure photo_documentation is always an array
      photo_documentation: afterTravelReportFormData.photo_documentation || []
    };
    setAfterTravelReportFormData(updatedData);
    
    // Update formData directly to prevent infinite loop
    setFormData(prev => ({
      ...prev,
      after_travel_report: updatedData
    }));
  };

  const handleFileChange = (e) => {
    const { name, files } = e.target;
    const updatedData = { 
      ...afterTravelReportFormData, 
      [name]: Array.from(files),
      // Ensure photo_documentation is always an array
      photo_documentation: afterTravelReportFormData.photo_documentation || []
    };
    setAfterTravelReportFormData(updatedData);
    
    // Update formData directly to prevent infinite loop
    setFormData(prev => ({
      ...prev,
      after_travel_report: updatedData
    }));
  };

  // Photo documentation handlers are now in AfterTravelReportModal.jsx



  // Employee selection functions for prepared by field
  const handleEmployeeChange = (index, employeeId) => {
    setSelectedEmployees(prev => {
      const arr = [...prev];
      arr[index] = employeeId;
      return arr;
    });
    
    // Update prepared_by array with all selected employees
    const newPreparedBy = selectedEmployees.map((emp, i) => i === index ? employeeId : emp).filter(Boolean);
    
    setAfterTravelReportFormData(prev => {
      const updatedData = {
        ...prev,
        prepared_by: newPreparedBy
      };
      
      // Update formData directly to prevent infinite loop
      setFormData(prevFormData => ({
        ...prevFormData,
        after_travel_report: updatedData
      }));
      
      return updatedData;
    });
  };

  const handleAddEmployee = () => {
    setSelectedEmployees(prev => [...prev, ""]);
    setEmployeeSearch(prev => [...prev, ""]);
    setShowEmployeeDropdown(prev => [...prev, false]);
  };

  const handleRemoveEmployee = (index) => {
    setSelectedEmployees(prev => prev.filter((_, i) => i !== index));
    setEmployeeSearch(prev => prev.filter((_, i) => i !== index));
    setShowEmployeeDropdown(prev => prev.filter((_, i) => i !== index));
    
    // Update prepared_by array
    const newPreparedBy = selectedEmployees.filter((_, i) => i !== index).filter(Boolean);
    setAfterTravelReportFormData(prev => {
      const updatedData = {
        ...prev,
        prepared_by: newPreparedBy
      };
      
      // Update formData directly to prevent infinite loop
      setFormData(prevFormData => ({
        ...prevFormData,
        after_travel_report: updatedData
      }));
      
      return updatedData;
    });
  };

  const filteredEmployeeOptions = (index, searchTerm, availableOptions) => {
    if (!searchTerm || typeof searchTerm !== 'string') return availableOptions;
    return availableOptions.filter(employee => 
      employee.full_name.toLowerCase().includes(searchTerm.toLowerCase())
    );
  };

  const availableOptions = (index) => {
    // Filter out already selected employees (except current index)
    return allEmployees.filter(emp => 
      !selectedEmployees.some((selected, i) => i !== index && selected === emp.id?.toString())
    );
  };

  // Office head selection functions
  const handleOfficeHeadChange = (headId) => {
    setSelectedOfficeHead(headId);
    
    setAfterTravelReportFormData(prev => {
      const updatedData = {
        ...prev,
        office_head: headId
      };
      
      // Update formData directly to prevent infinite loop
      setFormData(prevFormData => ({
        ...prevFormData,
        after_travel_report: updatedData
      }));
      
      return updatedData;
    });
  };

  const filteredOfficeHeadOptions = (searchTerm) => {
    if (!searchTerm || typeof searchTerm !== 'string') {
      // Filter out accountant, bookkeeper, admin, and logged-in user from all employees
      return allEmployees.filter(employee => 
        !['accountant', 'bookkeeper', 'admin'].includes(employee.user_level?.toLowerCase()) &&
        employee.id !== loggedInUser?.id
      );
    }
    return allEmployees.filter(employee => 
      !['accountant', 'bookkeeper', 'admin'].includes(employee.user_level?.toLowerCase()) &&
      employee.id !== loggedInUser?.id &&
      employee.full_name.toLowerCase().includes(searchTerm.toLowerCase())
    );
  };

  // Load existing data when formData.after_travel_report is provided (view mode)
  useEffect(() => {
    if (formData.after_travel_report && typeof formData.after_travel_report === 'object' && !hasLoadedData.current) {
      const existingData = formData.after_travel_report;
      
      // Update local form data
      setAfterTravelReportFormData(existingData);
      
      // Update employee selections for prepared by
      if (existingData.prepared_by && Array.isArray(existingData.prepared_by)) {
        const employeeIds = existingData.prepared_by.map(id => id.toString());
        setSelectedEmployees(employeeIds);
        setEmployeeSearch(employeeIds.map(id => {
          const employee = allEmployees.find(emp => emp.id?.toString() === id);
          return employee ? employee.full_name : '';
        }));
      }
      
      // Update office head selection
      if (existingData.office_head) {
        setSelectedOfficeHead(existingData.office_head.toString());
        const officeHead = allEmployees.find(emp => emp.id?.toString() === existingData.office_head.toString());
        if (officeHead) {
          setOfficeHeadSearch(officeHead.full_name);
        }
      }
      
      // Photo documentation is now handled in AfterTravelReportModal.jsx
      
      // Mark as loaded to prevent re-loading
      hasLoadedData.current = true;
    }
  }, [formData.after_travel_report, allEmployees]);

  // Update formData when afterTravelReportFormData changes - removed to prevent infinite loop
  // Instead, we'll update formData directly in the input handlers

  return (
    <div className="space-y-4">
      {/* PAP */}
      <div>
        <label className="block mb-1 text-sm font-medium text-gray-700">
          Program/Activity/Project (PAP) <span className="text-red-500 ml-1">*</span>
        </label>
        <input
          type="text"
          name="pap"
          value={afterTravelReportFormData.pap}
          onChange={handleInputChange}
          required
          disabled={isViewMode && !isEditMode}
          className={`w-full px-3 py-2 border border-gray-300 rounded ${isViewMode ? 'bg-gray-100 cursor-not-allowed' : ''}`}
        />
      </div>

      {/* Actual Output */}
      <div>
        <label className="block mb-1 text-sm font-medium text-gray-700">
          Actual Output <span className="text-red-500 ml-1">*</span>
        </label>
        <input
          type="text"
          name="actual_output"
          value={afterTravelReportFormData.actual_output}
          onChange={handleInputChange}
          required
          disabled={isViewMode && !isEditMode}
          className={`w-full px-3 py-2 border border-gray-300 rounded ${isViewMode ? 'bg-gray-100 cursor-not-allowed' : ''}`}
        />
      </div>

      {/* Date Fields */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div>
          <label className="block mb-1 text-sm font-medium text-gray-700">
            Cash Advance Date <span className="text-red-500 ml-1">*</span>
          </label>
          <input
            type="date"
            name="cash_advance"
            value={afterTravelReportFormData.cash_advance}
            onChange={handleInputChange}
            required
            disabled={isViewMode && !isEditMode}
            className={`w-full px-3 py-2 border border-gray-300 rounded ${isViewMode ? 'bg-gray-100 cursor-not-allowed' : ''}`}
          />
        </div>
        <div>
          <label className="block mb-1 text-sm font-medium text-gray-700">
            Period of Implementation <span className="text-red-500 ml-1">*</span>
          </label>
          <input
            type="date"
            name="period_of_implementation"
            value={afterTravelReportFormData.period_of_implementation}
            onChange={handleInputChange}
            required
            disabled={isViewMode && !isEditMode}
            className={`w-full px-3 py-2 border border-gray-300 rounded ${isViewMode ? 'bg-gray-100 cursor-not-allowed' : ''}`}
          />
        </div>
        <div>
          <label className="block mb-1 text-sm font-medium text-gray-700">
            Date of Submission <span className="text-red-500 ml-1">*</span>
          </label>
          <input
            type="date"
            name="date_of_submission"
            value={afterTravelReportFormData.date_of_submission}
            onChange={handleInputChange}
            required
            disabled={isViewMode && !isEditMode}
            className={`w-full px-3 py-2 border border-gray-300 rounded ${isViewMode ? 'bg-gray-100 cursor-not-allowed' : ''}`}
          />
        </div>
      </div>

      {/* Background */}
      <div>
        <label className="block mb-1 text-sm font-medium text-gray-700">
          Background <span className="text-red-500 ml-1">*</span>
        </label>
        <textarea
          name="background"
          value={afterTravelReportFormData.background}
          onChange={handleInputChange}
          required
          rows="3"
          disabled={isViewMode && !isEditMode}
          className={`w-full px-3 py-2 border border-gray-300 rounded ${isViewMode ? 'bg-gray-100 cursor-not-allowed' : ''}`}
        />
      </div>

      {/* Highlights of Activity */}
      <div>
        <label className="block mb-1 text-sm font-medium text-gray-700">
          Highlights of Activity <span className="text-red-500 ml-1">*</span>
        </label>
        <textarea
          name="highlights_of_activity"
          value={afterTravelReportFormData.highlights_of_activity}
          onChange={handleInputChange}
          required
          rows="3"
          disabled={isViewMode && !isEditMode}
          className={`w-full px-3 py-2 border border-gray-300 rounded ${isViewMode ? 'bg-gray-100 cursor-not-allowed' : ''}`}
        />
      </div>

      {/* Ways Forward */}
      <div>
        <label className="block mb-1 text-sm font-medium text-gray-700">
          Ways Forward <span className="text-red-500 ml-1">*</span>
        </label>
        <textarea
          name="ways_forward"
          value={afterTravelReportFormData.ways_forward}
          onChange={handleInputChange}
          required
          rows="3"
          disabled={isViewMode && !isEditMode}
          className={`w-full px-3 py-2 border border-gray-300 rounded ${isViewMode ? 'bg-gray-100 cursor-not-allowed' : ''}`}
        />
      </div>

      {/* Prepared By */}
      <div>
        <label className="block mb-1 text-sm font-medium text-gray-700">
          Prepared By <span className="text-red-500 ml-1">*</span>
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
                        const found = allEmployees.find(e => e.id?.toString() === emp);
                        return found ? found.full_name : '';
                      })()
                    : (employeeSearch[index] || '')
                }
                onChange={e => {
                  if (!isViewMode) {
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
                  }
                }}
                onFocus={() => {
                  if (!isViewMode) {
                    setShowEmployeeDropdown(prev => {
                      const arr = [...prev];
                      arr[index] = true;
                      return arr;
                    });
                  }
                }}
                onBlur={() => {
                  if (!isViewMode) {
                    setTimeout(() => setShowEmployeeDropdown(prev => {
                      const arr = [...prev];
                      arr[index] = false;
                      return arr;
                    }), 150);
                  }
                }}
                placeholder="-- Select Employee --"
                disabled={isViewMode && !isEditMode}
                className={`w-full px-3 py-2 border border-gray-300 rounded ${isViewMode ? 'bg-gray-100 cursor-not-allowed' : ''}`}
                required
              />
              {showEmployeeDropdown[index] && filteredEmployeeOptions(index, employeeSearch[index], availableOptions(index)).length > 0 && (
                <ul className="absolute z-10 bg-white border border-gray-300 rounded shadow w-full mt-1 max-h-40 overflow-y-auto">
                  {filteredEmployeeOptions(index, employeeSearch[index], availableOptions(index)).map(opt => (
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
            {!isViewMode && selectedEmployees.length > 1 && index !== 0 && (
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
        {!isViewMode && (
          <button
            type="button"
            onClick={handleAddEmployee}
            className="text-blue-600 hover:underline text-sm mt-1"
          >
            + Add another employee
          </button>
        )}
      </div>

      {/* Office Head */}
      <div>
        <label className="block mb-1 text-sm font-medium text-gray-700">
          Reviewed by <span className="text-red-500 ml-1">*</span>
        </label>
        <div className="relative">
          <input
            ref={officeHeadInputRef}
            type="text"
            value={
              selectedOfficeHead
                ? (() => {
                    const found = allEmployees.find(e => e.id?.toString() === selectedOfficeHead);
                    return found ? found.full_name : '';
                  })()
                : officeHeadSearch
            }
            onChange={e => {
              if (!isViewMode) {
                const val = e.target.value || '';
                setOfficeHeadSearch(val);
                setShowOfficeHeadDropdown(true);
                handleOfficeHeadChange('');
              }
            }}
            onFocus={() => {
              if (!isViewMode) {
                setShowOfficeHeadDropdown(true);
              }
            }}
            onBlur={() => {
              if (!isViewMode) {
                setTimeout(() => setShowOfficeHeadDropdown(false), 150);
              }
            }}
            placeholder="-- Select Office Head --"
            disabled={isViewMode && !isEditMode}
            className={`w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-colors ${isViewMode ? 'bg-gray-100 cursor-not-allowed' : ''}`}
            required
          />
          {showOfficeHeadDropdown && filteredOfficeHeadOptions(officeHeadSearch).length > 0 && (
            <ul className="absolute z-10 bg-white border border-gray-300 rounded shadow w-full mt-1 max-h-40 overflow-y-auto">
              {filteredOfficeHeadOptions(officeHeadSearch).map(opt => (
                <li
                  key={opt.id}
                  className="px-3 py-2 hover:bg-blue-100 cursor-pointer"
                  onMouseDown={() => {
                    handleOfficeHeadChange(opt.id.toString());
                    setOfficeHeadSearch(opt.full_name);
                    setShowOfficeHeadDropdown(false);
                  }}
                >
                  {opt.full_name}
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>

      {/* Photo Documentation - This section is now handled in AfterTravelReportModal.jsx */}

    </div>
  );
}
