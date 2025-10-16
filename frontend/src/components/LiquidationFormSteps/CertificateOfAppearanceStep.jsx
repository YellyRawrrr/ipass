export default function CertificateOfAppearanceStep({
  formData,
  setFormData,
  isViewMode = false,
  isEditMode = false
}) {
  const handleFileChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      // Validate file type
      const allowedTypes = [
        'application/pdf',
        'image/jpeg',
        'image/jpg', 
        'image/png',
        'image/gif',
        'image/bmp',
        'image/tiff',
        'image/webp'
      ];
      
      if (!allowedTypes.includes(file.type)) {
        alert('Please select only PDF or image files (JPG, PNG, GIF, BMP, TIFF, WEBP)');
        e.target.value = ''; // Clear the input
        return;
      }
      
      // Check file size (optional - limit to 10MB)
      const maxSize = 10 * 1024 * 1024; // 10MB
      if (file.size > maxSize) {
        alert('File size must be less than 10MB');
        e.target.value = ''; // Clear the input
        return;
      }
    }
    
    setFormData({ ...formData, certificate_of_appearance: file });
  };

  // Use the isViewMode prop passed from the modal

  return (
    <div className="space-y-4">
      <div>
        <label className="block mb-1 text-sm font-medium text-gray-700">
          Certificate of Appearance <span className="text-red-500 ml-1">*</span>
        </label>
        
        {isViewMode ? (
          // View mode - show existing file
          <div className="border border-gray-300 rounded p-4 bg-gray-50">
            <div className="flex items-center gap-3">
              <svg className="w-8 h-8 text-purple-600" fill="currentColor" viewBox="0 0 20 20">
                <path fillRule="evenodd" d="M4 4a2 2 0 012-2h4.586A2 2 0 0112 2.586L15.414 6A2 2 0 0116 7.414V16a2 2 0 01-2 2H6a2 2 0 01-2-2V4zm2 6a1 1 0 011-1h6a1 1 0 110 2H7a1 1 0 01-1-1zm1 3a1 1 0 100 2h6a1 1 0 100-2H7z" clipRule="evenodd" />
              </svg>
              <div>
                <p className="text-sm font-medium text-gray-700">Certificate of Appearance Document</p>
                <p className="text-purple-600 text-sm">File already uploaded</p>
              </div>
            </div>
          </div>
        ) : (
          // Edit mode - show file input
          <>
            <input
              type="file"
              name="certificate_of_appearance"
              onChange={handleFileChange}
              required
              className="w-full px-3 py-2 border border-gray-300 rounded bg-white"
              accept=".pdf,.jpg,.jpeg,.png,.gif,.bmp,.tiff,.webp"
            />
            <p className="text-xs text-gray-500 mt-1">
              Allowed formats: PDF, JPG, PNG, GIF, BMP, TIFF, WEBP (Max 10MB)
            </p>
            {formData.certificate_of_appearance && (
              <p className="text-sm text-green-600 mt-1">
                ✓ File selected: {formData.certificate_of_appearance.name}
              </p>
            )}
          </>
        )}
      </div>
    </div>
  );
}
