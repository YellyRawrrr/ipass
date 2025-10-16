import { useEffect, useState } from 'react';
import { BlobProvider } from '@react-pdf/renderer';
import TravelOrderPDF from '../TravelOrderPDF';
// Removed locationFormatter - using direct destination field
import simpleAxios from '../../api/simple-axios';

const approvalMap = {
  urdaneta_csc: ['urdaneta_csc', 'pangasinan_po', 'tmsd', 'afsd', 'regional'],
  sison_csc: ['sison_csc', 'pangasinan_po', 'tmsd', 'afsd', 'regional'],
  pugo_csc: ['pugo_csc', 'launion_po', 'tmsd', 'afsd', 'regional'],
  sudipen_csc: ['sudipen_csc', 'launion_po', 'tmsd', 'afsd', 'regional'],
  tagudin_csc: ['tagudin_csc', 'ilocossur_po', 'tmsd', 'afsd', 'regional'],
  banayoyo_csc: ['banayoyo_csc', 'ilocossur_po', 'tmsd', 'afsd', 'regional'],
  dingras_csc: ['dingras_csc', 'ilocosnorte_po', 'tmsd', 'afsd', 'regional'],
  pangasinan_po: ['pangasinan_po', 'tmsd', 'afsd', 'regional'],
  ilocossur_po: ['ilocossur_po', 'tmsd', 'afsd', 'regional'],
  ilocosnorte_po: ['ilocosnorte_po', 'tmsd', 'afsd', 'regional'],
  launion_po: ['launion_po', 'tmsd', 'afsd', 'regional'],
  tmsd: ['tmsd', 'afsd', 'regional'],
  afsd: ['afsd', 'regional'],
  regional: ['regional'],
};

export default function ValidationStep({
  formData,
  preparedByInputRef,
  employeeList,
  preparedBySearch,
  setPreparedBySearch,
  showPreparedByDropdown,
  setShowPreparedByDropdown,
  filteredEmployeeOptions,
  setFormData,
  signaturePhoto,
  setSignaturePhoto,
  preparedByPositionName,
  setPreparedByPositionName,
  preparedByUserType,
  setPreparedByUserType,
  employeePositions = [],
  itineraries = [],
  transportationMap = {},
  selectedEmployees = [],
}) {
  const [approversByLevel, setApproversByLevel] = useState({});
  const [locationData, setLocationData] = useState({
    region: null,
    province: null,
    city: null,
    barangay: null
  });

  const handleSignaturePhotoChange = (event) => {
    const file = event.target.files[0];
    if (file) {
      setSignaturePhoto(file);
    }
  };

  // Function to fetch location data
  const fetchLocationData = async () => {
    try {
      const newLocationData = { region: null, province: null, city: null, barangay: null };
      
      if (formData.region_id) {
        const regionResponse = await simpleAxios.get(`/regions/`);
        const region = regionResponse.data.find(r => r.id === parseInt(formData.region_id));
        if (region) newLocationData.region = region;
      }
      
      if (formData.province_id) {
        const provinceResponse = await simpleAxios.get(`/provinces/?region_id=${formData.region_id}`);
        const province = provinceResponse.data.find(p => p.id === parseInt(formData.province_id));
        if (province) newLocationData.province = province;
      }
      
      if (formData.city_id) {
        const cityResponse = await simpleAxios.get(`/cities/?province_id=${formData.province_id}`);
        const city = cityResponse.data.find(c => c.id === parseInt(formData.city_id));
        if (city) newLocationData.city = city;
      }
      
      if (formData.barangay_id) {
        const barangayResponse = await simpleAxios.get(`/barangays/?city_id=${formData.city_id}`);
        const barangay = barangayResponse.data.find(b => b.id === parseInt(formData.barangay_id));
        if (barangay) newLocationData.barangay = barangay;
      }
      
      setLocationData(newLocationData);
    } catch (error) {
      console.error('Error fetching location data:', error);
    }
  };


  useEffect(() => {
    const found = employeeList.find(e => e.id?.toString() === formData.prepared_by);
    if (found) {
      // Enhanced position detection with multiple fallbacks
      let position = found.employee_position_name || found.position || found.employee_position?.position_name || found.position_name;
      
      // If position is still empty and we have employeePositions, try to find it
      if (!position && found.employee_position && employeePositions.length > 0) {
        const positionObj = employeePositions.find(pos => pos.id === found.employee_position);
        position = positionObj?.position_name || '';
      }
      
      const typeOfUser = found.type_of_user_display || found.type_of_user || '';

      setPreparedByPositionName(position);
      setPreparedByUserType(typeOfUser);

      const chain = approvalMap[found.employee_type] || [];
      const approvers = {};
      const autoSelect = {};

      chain.forEach(level => {
        const heads = employeeList.filter(emp => {
          if (level === 'regional') return emp.user_level === 'director';
          return emp.user_level === 'head' && emp.employee_type === level;
        });

        approvers[level] = heads;
        if (heads.length > 0) {
          autoSelect[level] = heads[0].id.toString(); // auto-select first available
        }
      });

      setApproversByLevel(approvers);
      
      // Auto-fill approver positions for auto-selected approvers
      const approverPositions = {};
      Object.entries(autoSelect).forEach(([level, approverId]) => {
        if (approverId) {
          const approver = approvers[level]?.find(a => a.id.toString() === approverId);
          if (approver) {
            const position = approver.employee_position_name || approver.position || approver.employee_position?.position_name || approver.position_name || '';
            approverPositions[level] = position;
            console.log(`Auto-filling position for ${level}:`, {
              approver: approver.full_name,
              position,
              availableFields: {
                employee_position_name: approver.employee_position_name,
                position: approver.position,
                employee_position: approver.employee_position,
                position_name: approver.position_name
              }
            });
          } else {
            console.log(`No approver found for ${level} with ID ${approverId}`);
          }
        }
      });
      
      console.log('Approvers data:', approvers);
      console.log('AutoSelect data:', autoSelect);
      console.log('ApproverPositions data:', approverPositions);
      
      setFormData(prev => ({
        ...prev,
        prepared_by_position_name: position,
        prepared_by_user_type: typeOfUser,
        approver_selection: { ...autoSelect, ...(prev.approver_selection || {}) },
        approver_position: { ...approverPositions, ...(prev.approver_position || {}) }
      }));
    } else {
      setPreparedByPositionName('');
      setPreparedByUserType('');
      setApproversByLevel({});
    }
  }, [formData.prepared_by, employeeList, employeePositions]);

  // Fetch location data when location IDs change
  useEffect(() => {
    if (formData.region_id || formData.province_id || formData.city_id || formData.barangay_id) {
      fetchLocationData();
    }
  }, [formData.region_id, formData.province_id, formData.city_id, formData.barangay_id]);

  return (
    <>
      {/* Prepared By Field */}
      <div className="mb-4 relative">
        <label className="block mb-1 text-sm font-medium text-gray-700">Prepared By<span className="text-red-500 ml-1">*</span></label>
        <input
          ref={preparedByInputRef}
          type="text"
          value={(() => {
            const found = employeeList.find(e => e.id?.toString() === formData.prepared_by);
            return found ? found.full_name : preparedBySearch;
          })()}
          onChange={e => {
            setPreparedBySearch(e.target.value);
            setShowPreparedByDropdown(true);
            setFormData(prev => ({ ...prev, prepared_by: '' }));
            setPreparedByPositionName('');
            setPreparedByUserType('');
            setApproversByLevel({});
          }}
          onFocus={() => setShowPreparedByDropdown(true)}
          onBlur={() => setTimeout(() => setShowPreparedByDropdown(false), 150)}
          onKeyDown={e => e.key === 'Enter' && e.preventDefault()}
          placeholder="-- Select Employee --"
          className="w-full px-3 py-2 border border-gray-300 rounded"
        />
        {showPreparedByDropdown &&
          filteredEmployeeOptions(0, [preparedBySearch], employeeList).length > 0 && (
            <ul className="absolute z-10 bg-white border border-gray-300 rounded shadow w-full mt-1 max-h-40 overflow-y-auto">
              {filteredEmployeeOptions(0, [preparedBySearch], employeeList).map(opt => (
                <li
                  key={opt.id}
                  className="px-3 py-2 hover:bg-blue-100 cursor-pointer"
                  onMouseDown={() => {
                    setFormData(prev => ({
                      ...prev,
                      prepared_by: opt.id.toString(),
                    }));
                    setPreparedBySearch(opt.full_name);
                    setPreparedByPositionName(opt.employee_position_name || opt.position || '');
                    setPreparedByUserType(opt.type_of_user_display || opt.type_of_user || '');
                    setShowPreparedByDropdown(false);
                  }}
                >
                  {opt.full_name}
                </li>
              ))}
            </ul>
          )}
      </div>

      {/* Position */}
      <div className="mb-4">
        <label className="block mb-1 text-sm font-medium text-gray-700">Employee Position<span className="text-red-500 ml-1">*</span></label>
        <input
          type="text"
          value={preparedByPositionName}
          readOnly
          className="w-full px-3 py-2 border border-gray-300 rounded bg-gray-100"
        />
      </div>

      {/* Type of User */}
      <div className="mb-4">
        <label className="block mb-1 text-sm font-medium text-gray-700">Type of User<span className="text-red-500 ml-1">*</span></label>
        <input
          type="text"
          value={preparedByUserType}
          readOnly
          className="w-full px-3 py-2 border border-gray-300 rounded bg-gray-100"
        />
      </div>

      {/* Approval Chain Dropdowns (Editable) */}
      {Object.entries(approversByLevel).map(([level, approvers]) => (
        <div className="mb-4" key={level}>
          <label className="block mb-1 text-sm font-medium text-gray-700">
            {level === 'regional' ? 'Regional Director' : `${level.replace(/_/g, ' ').toUpperCase()} Head`}<span className="text-red-500 ml-1">*</span>
          </label>
          <select
            className="w-full px-3 py-2 border border-gray-300 rounded bg-white"
            onChange={e => {
              const selectedApproverId = e.target.value;
              const selectedApprover = approvers.find(a => a.id.toString() === selectedApproverId);
              
              // Enhanced position detection with multiple fallbacks
              let position = '';
              if (selectedApprover) {
                position = selectedApprover.employee_position_name || 
                          selectedApprover.position || 
                          selectedApprover.employee_position?.position_name || 
                          selectedApprover.position_name || '';
                
                console.log(`Manual selection position for ${level}:`, {
                  approver: selectedApprover.full_name,
                  position,
                  availableFields: {
                    employee_position_name: selectedApprover.employee_position_name,
                    position: selectedApprover.position,
                    employee_position: selectedApprover.employee_position,
                    position_name: selectedApprover.position_name
                  }
                });
              }
              
              setFormData(prev => ({
                ...prev,
                approver_selection: {
                  ...(prev.approver_selection || {}),
                  [level]: selectedApproverId,
                },
                approver_position: {
                  ...(prev.approver_position || {}),
                  [level]: position,
                },
              }));
            }}
            value={formData.approver_selection?.[level] || ''}
          >
            <option value="">-- Select --</option>
            {approvers.length === 0 ? (
              <option disabled>No available head</option>
            ) : (
              approvers.map(a => (
                <option key={a.id} value={a.id}>
                  {a.full_name}
                </option>
              ))
            )}
          </select>
          
          {/* Position textbox for each head */}
          <div className="mt-2">
            <label className="block mb-1 text-sm font-medium text-gray-700">
              Position<span className="text-red-500 ml-1">*</span>
            </label>
            <input
              type="text"
              className="w-full px-3 py-2 border border-gray-300 rounded bg-gray-100"
              placeholder={`Position will be auto-filled when ${level === 'regional' ? 'Regional Director' : level.replace(/_/g, ' ').toUpperCase()} Head is selected`}
              value={formData.approver_position?.[level] || ''}
              readOnly
              required
            />
          </div>
        </div>
      ))}

      {/* Generate PDF Button */}
      <div className="mb-4">
        {console.log('ValidationStep - Transportation Map:', transportationMap)}
        {console.log('ValidationStep - Itineraries:', itineraries)}
        {itineraries.length > 0 && console.log('First itinerary transportation:', itineraries[0].transportation)}
        <BlobProvider document={<TravelOrderPDF data={{
          ...formData, 
          itineraries, 
          transportation: transportationMap,
          // Add location data for PDF
          region: locationData.region,
          province: locationData.province,
          city: locationData.city,
          barangay: locationData.barangay,
          // Add employee names for PDF
          employee_names: selectedEmployees ? selectedEmployees.filter(empId => empId).map(empId => {
            const emp = employeeList.find(e => e.id?.toString() === empId?.toString());
            return emp ? emp.full_name : 'Unknown';
          }) : [],
          // Add prepared by information for PDF
          prepared_by_name: (() => {
            const found = employeeList.find(e => e.id?.toString() === formData.prepared_by);
            return found ? found.full_name : 'N/A';
          })(),
          prepared_by_position: preparedByPositionName || 'N/A'
        }} />}>
          {({ url, loading, error }) => (
            <button
              type="button"
              onClick={() => {
                if (url) window.open(url, '_blank');
              }}
              className="w-full px-4 py-2 text-white bg-red-600 rounded hover:bg-red-700 transition-colors disabled:opacity-50"
              disabled={loading}
            >
              {loading ? 'Generating PDF...' : 'Download Travel PDF'}
            </button>
          )}
        </BlobProvider>
      </div>

      {/* Signature Photo Upload */}
      <div className="mb-4">
        <label className="block mb-1 text-sm font-medium text-gray-700">
          Signature<span className="text-red-500 ml-1">*</span>
        </label>
        <input
          type="file"
          accept=".pdf,image/*"
          onChange={handleSignaturePhotoChange}
          className="w-full px-3 py-2 border border-gray-300 rounded"
          required
        />
      </div>

    </>
  );
}