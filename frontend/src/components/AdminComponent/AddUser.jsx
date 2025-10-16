import React, { useState, useEffect } from "react";
import toast from "react-hot-toast";
import axios from "../../api/axios";

export default function AddUser({ isOpen, onClose, fetchUsers }) {
  if (!isOpen) return null;

  const [username, setUsername] = useState("");
  const [email, setEmail] = useState("");
  const [prefix, setPrefix] = useState("");
  const [firstname, setFirstname] = useState("");
  const [lastname, setLastname] = useState("");
  const [userlevel, setUserlevel] = useState("");
  const [employeetype, setEmployeetype] = useState("");
  const [positionId, setPositionId] = useState("");
  const [positions, setPositions] = useState([]);
  const [typeOfUser, setTypeOfUser] = useState("");
  const [showConfirm, setShowConfirm] = useState(false);

  const allEmployeeTypeOptions = {
    csc: [
      { value: "urdaneta_csc", label: "Urdaneta CSC" },
      { value: "sison_csc", label: "Sison CSC" },
      { value: "pugo_csc", label: "Pugo CSC" },
      { value: "sudipen_csc", label: "Sudipen CSC" },
      { value: "tagudin_csc", label: "Tagudin CSC" },
      { value: "banayoyo_csc", label: "Banayoyo CSC" },
      { value: "dingras_csc", label: "Dingras CSC" },
    ],
    po: [
      { value: "pangasinan_po", label: "Pangasinan PO" },
      { value: "launion_po", label: "La Union PO" },
      { value: "ilocossur_po", label: "Ilocos Sur PO" },
      { value: "ilocosnorte_po", label: "Ilocos Norte PO" },
    ],
    fixed: {
      tmsd: { value: "tmsd", label: "TMSD" },
      afsd: { value: "afsd", label: "AFSD" },
      regional: { value: "regional", label: "Regional" },
    },
  };

  const typeOfUserOptions = [
    { value: "Community Service Center Employee", label: "Community Service Center Employee" },
    { value: "Provincial Office Employee", label: "Provincial Office Employee" },
    { value: "Regional Office-TMSD Employee", label: "Regional Office - TMSD Employee" },
    { value: "Regional Office-AFSD Employee", label: "Regional Office - AFSD Employee" },
    { value: "Regional Office-LU Employee", label: "Regional Office - LU Employee" },
    { value: "CSC Head", label: "CSC Head" },
    { value: "PO Head", label: "PO Head" },
    { value: "TMSD Chief", label: "TMSD Chief" },
    { value: "AFSD Chief", label: "AFSD Chief" },
    { value: "Regional Director", label: "Regional Director" },
    { value: "Bookkeeper", label: "Bookkeeper" },
    { value: "Accountant", label: "Accountant" },
  ];

  // 🔹 Auto adjust fields when typeOfUser changes
  useEffect(() => {
    switch (typeOfUser) {
      case "Community Service Center Employee":
        setUserlevel("employee");
        setEmployeetype("");
        break;
      case "Provincial Office Employee":
        setUserlevel("employee");
        setEmployeetype("");
        break;
      case "Regional Office-TMSD Employee":
        setUserlevel("employee");
        setEmployeetype("tmsd");
        break;
      case "Regional Office-AFSD Employee":
        setUserlevel("employee");
        setEmployeetype("afsd");
        break;
      case "Regional Office-LU Employee":
        setUserlevel("employee");
        setEmployeetype("regional");
        break;
      case "CSC Head":
        setUserlevel("head");
        setEmployeetype("");
        break;
      case "PO Head":
        setUserlevel("head");
        setEmployeetype("");
        break;
      case "TMSD Chief":
        setUserlevel("head");
        setEmployeetype("tmsd");
        break;
      case "AFSD Chief":
        setUserlevel("head");
        setEmployeetype("afsd");
        break;
      case "Regional Director":
        setUserlevel("director");
        setEmployeetype("regional");
        break;
      case "Bookkeeper":
        setUserlevel("bookkeeper");
        setEmployeetype("");
        break;
      case "Accountant":
        setUserlevel("accountant");
        setEmployeetype("");
        break;
      default:
        setUserlevel("");
        setEmployeetype("");
        break;
    }
  }, [typeOfUser]);

  // Fetch employee positions
  useEffect(() => {
    const fetchPositions = async () => {
      try {
        const res = await axios.get("/employee-position/");
        setPositions(res.data);
      } catch (error) {
        console.error("Error fetching employee positions", error);
        toast.error("Failed to load employee positions");
      }
    };

    fetchPositions();
  }, []);

  const handleSubmit = (e) => {
    e.preventDefault();
    setShowConfirm(true);
  };

  const confirmSave = async () => {
    try {
      await axios.post("/employees/", {
        username,
        email,
        password: "ncipregion1", // Default password
        prefix,
        first_name: firstname,
        last_name: lastname,
        user_level: userlevel,
        employee_type: employeetype || null,
        type_of_user: typeOfUser || null,
        employee_position: positionId || null,
        must_change_password: true, // New users must change password on first login
      });

      toast.success("User added successfully!");
      onClose();
      fetchUsers();
    } catch (error) {
      console.error("Error adding user:", error);
      toast.error("Failed to add user");
    } finally {
      setShowConfirm(false);
    }
  };

  // 🔹 Filtered employee type options
  const getEmployeeTypeOptions = () => {
    if (typeOfUser === "Community Service Center Employee" || typeOfUser === "CSC Head")
      return allEmployeeTypeOptions.csc;
    if (typeOfUser === "Provincial Office Employee" || typeOfUser === "PO Head")
      return allEmployeeTypeOptions.po;
    if (typeOfUser === "Regional Office-TMSD Employee" || typeOfUser === "TMSD Chief")
      return [allEmployeeTypeOptions.fixed.tmsd];
    if (typeOfUser === "Regional Office-AFSD Employee" || typeOfUser === "AFSD Chief")
      return [allEmployeeTypeOptions.fixed.afsd];
    if (typeOfUser === "Regional Office-LU Employee" || typeOfUser === "Regional Director")
      return [allEmployeeTypeOptions.fixed.regional];
    if (typeOfUser === "Bookkeeper" || typeOfUser === "Accountant")
      return []; // Bookkeepers and Accountants don't need employee type
    return [];
  };

  return (
    <>
      {/* Main Add User Modal */}
      <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm p-4">
        <div className="bg-white rounded-lg shadow-xl w-full max-w-4xl max-h-[90vh] overflow-y-auto">
          {/* Header */}
          <div className="px-6 py-4 border-b border-gray-200">
            <div className="flex justify-between items-center">
              <h2 className="text-xl font-semibold text-gray-800">Add New User</h2>
              <button 
                onClick={onClose} 
                className="text-gray-400 hover:text-gray-600 text-2xl font-light transition-colors"
              >
                &times;
              </button>
            </div>
          </div>

          <div className="p-6">
            <form onSubmit={handleSubmit} className="space-y-6">
              {/* Personal Information Section */}
              <div className="border border-gray-200 rounded-lg p-6">
                <h3 className="text-lg font-semibold text-gray-800 mb-4">Personal Information</h3>
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                  <FormField
                    label="Username"
                    value={username}
                    onChange={setUsername}
                    required
                  />
                  <FormField
                    label="Email Address"
                    type="email"
                    value={email}
                    onChange={setEmail}
                    required
                  />
                  <FormField
                    label="Prefix"
                    value={prefix}
                    onChange={setPrefix}
                  />
                  <FormField
                    label="First Name"
                    value={firstname}
                    onChange={setFirstname}
                    required
                  />
                  <FormField
                    label="Last Name"
                    value={lastname}
                    onChange={setLastname}
                    required
                  />
                </div>
              </div>

              {/* Role & Position Section */}
              <div className="border border-gray-200 rounded-lg p-6">
                <h3 className="text-lg font-semibold text-gray-800 mb-4">Role & Position</h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <SelectField
                    label="Type of User"
                    value={typeOfUser}
                    onChange={setTypeOfUser}
                    required
                    options={[
                      { value: '', label: 'Select type of user' },
                      ...typeOfUserOptions
                    ]}
                  />
                  <SelectField
                    label="User Level"
                    value={userlevel}
                    onChange={setUserlevel}
                    required
                    disabled={[
                      "Community Service Center Employee",
                      "Provincial Office Employee",
                      "Regional Office-TMSD Employee",
                      "Regional Office-AFSD Employee",
                      "Regional Office-LU Employee",
                      "CSC Head",
                      "PO Head",
                      "TMSD Chief",
                      "AFSD Chief",
                      "Regional Director",
                      "Bookkeeper",
                      "Accountant",
                    ].includes(typeOfUser)}
                    options={[
                      { value: '', label: 'Select user level' },
                      { value: 'employee', label: 'Employee' },
                      { value: 'head', label: 'Head' },
                      { value: 'admin', label: 'Admin' },
                      { value: 'director', label: 'Director' },
                      { value: 'bookkeeper', label: 'Bookkeeper' },
                      { value: 'accountant', label: 'Accountant' }
                    ]}
                  />
                  <SelectField
                    label="Employee Type"
                    value={employeetype}
                    onChange={setEmployeetype}
                    required={typeOfUser !== "Bookkeeper" && typeOfUser !== "Accountant"}
                    disabled={["tmsd", "afsd", "regional"].includes(employeetype) || typeOfUser === "Bookkeeper" || typeOfUser === "Accountant"}
                    options={[
                      { value: '', label: 'Select employee type' },
                      ...getEmployeeTypeOptions()
                    ]}
                  />
                  <SelectField
                    label="Employee Position"
                    value={positionId}
                    onChange={setPositionId}
                    required
                    options={[
                      { value: '', label: 'Select position' },
                      ...positions.map(pos => ({
                        value: pos.id,
                        label: pos.position_name
                      }))
                    ]}
                  />
                </div>
              </div>

              {/* Action Buttons */}
              <div className="flex justify-end space-x-4 pt-4 border-t border-gray-200">
                <button
                  type="button"
                  onClick={onClose}
                  className="px-6 py-2 border border-gray-300 text-gray-700 rounded-md hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-gray-500 focus:ring-offset-2 transition-colors font-medium"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-6 py-2 bg-blue-800 text-white rounded-md hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 transition-colors font-medium"
                >
                  Create User
                </button>
              </div>
            </form>
          </div>
        </div>
      </div>

      {/* Confirmation Modal */}
      {showConfirm && (
        <div className="fixed inset-0 z-60 flex items-center justify-center bg-black/50 backdrop-blur-sm p-4">
          <div className="bg-white rounded-xl shadow-xl w-full max-w-sm p-6 text-center border border-gray-200">
            <h2 className="text-lg font-semibold text-gray-800 mb-4">Confirm Action</h2>
            <p className="text-gray-600 mb-6">Are you sure you want to add this user?</p>
            <div className="flex justify-center space-x-4">
              <button
                onClick={() => setShowConfirm(false)}
                className="px-4 py-2 rounded-md border border-gray-400 text-gray-700 hover:bg-gray-100 transition-colors"
              >
                Cancel
              </button>
              <button
                onClick={confirmSave}
                className="px-4 py-2 rounded-md bg-blue-800 text-white hover:bg-blue-700 transition-colors"
              >
                Save
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}

// Reusable form field component
const FormField = ({ label, value, onChange, type = "text", required = false, placeholder = "" }) => (
  <div className="space-y-1">
    <label className="block text-sm font-medium text-gray-700">
      {label}
      {required && <span className="text-red-500 ml-1">*</span>}
    </label>
    <input
      type={type}
      value={value}
      onChange={e => onChange(e.target.value)}
      placeholder={placeholder}
      className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-colors"
      required={required}
    />
  </div>
);

// Reusable select field component
const SelectField = ({ label, value, onChange, options, required = false, disabled = false }) => (
  <div className="space-y-1">
    <label className="block text-sm font-medium text-gray-700">
      {label}
      {required && <span className="text-red-500 ml-1">*</span>}
    </label>
    <select
      value={value}
      onChange={e => onChange(e.target.value)}
      className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-colors disabled:bg-gray-100 disabled:cursor-not-allowed"
      required={required}
      disabled={disabled}
    >
      {options.map(opt => (
        <option key={opt.value} value={opt.value}>{opt.label}</option>
      ))}
    </select>
  </div>
);
