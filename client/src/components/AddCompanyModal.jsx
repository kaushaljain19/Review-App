import { useState } from 'react';
import { X, MapPin, Calendar } from 'lucide-react';
import { companyAPI } from '../services/api';

// Modal component for adding new companies
const AddCompanyModal = ({ isOpen, onClose, onCompanyAdded }) => {
  // Form state management
  const [formData, setFormData] = useState({
    companyName: '',
    location: '',
    foundedOn: '',
    city: '',
    description: ''
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  // Handle input field changes
  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
  };

  // Handle form submission
  const handleSubmit = async (e) => {
    e.preventDefault();
    
    // Basic validation
    if (!formData.companyName || !formData.location || !formData.foundedOn || !formData.city) {
      setError('Please fill all required fields');
      return;
    }

    try {
      setLoading(true);
      setError('');
      
      const response = await companyAPI.create(formData);
      
      if (response.data.success) {
        // Reset form after successful submission
        setFormData({
          companyName: '',
          location: '',
          foundedOn: '',
          city: '',
          description: ''
        });
        
        // Notify parent component that company was added
        onCompanyAdded();
        onClose();
      }
    } catch (error) {
      console.error('Error adding company:', error);
      setError(error.response?.data?.message || 'Failed to add company');
    } finally {
      setLoading(false);
    }
  };

  // Don't render if modal is closed
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-gray-900 bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-2xl shadow-2xl max-w-md w-full max-h-screen overflow-y-auto relative">
        {/* Purple gradient decoration matching design */}
        <div className="absolute top-0 left-0 w-32 h-32 opacity-80 overflow-hidden rounded-tl-2xl">
          <div className="w-20 h-20 bg-purple-600 rounded-full absolute -top-2 -left-2"></div>
          <div className="w-16 h-16 bg-purple-300 rounded-full absolute top-0 left-8 opacity-70"></div>
        </div>
        
        {/* Close button */}
        <button
          onClick={onClose}
          className="absolute top-4 right-4 p-2 hover:bg-gray-100 rounded-full transition-colors z-10"
          type="button"
        >
          <X size={20} className="text-gray-600" />
        </button>

        <div className="p-8 pt-12">
          {/* Modal title */}
          <h2 className="text-2xl font-bold text-gray-900 mb-8 relative z-10">
            Add Company
          </h2>

          {/* Error message display */}
          {error && (
            <div className="mb-6 p-3 bg-red-50 border border-red-200 rounded-lg text-red-600 text-sm">
              {error}
            </div>
          )}

          {/* Company form */}
          <form onSubmit={handleSubmit} className="space-y-6">
            {/* Company name field */}
            <div>
              <label className="block text-sm font-medium text-gray-600 mb-2">
                Company name
              </label>
              <input
                type="text"
                name="companyName"
                value={formData.companyName}
                onChange={handleInputChange}
                placeholder="Enter..."
                className="modal-input"
                required
              />
            </div>

            {/* Location dropdown */}
            <div>
              <label className="block text-sm font-medium text-gray-600 mb-2">
                Location
              </label>
              <div className="relative">
                <select
                  name="location"
                  value={formData.location}
                  onChange={handleInputChange}
                  className="modal-input appearance-none pr-10"
                  required
                >
                  <option value="">Select Location</option>
                  <option value="Mumbai, Maharashtra, India">Mumbai, Maharashtra, India</option>
                  <option value="Delhi, India">Delhi, India</option>
                  <option value="Bangalore, Karnataka, India">Bangalore, Karnataka, India</option>
                  <option value="Hyderabad, Telangana, India">Hyderabad, Telangana, India</option>
                  <option value="Chennai, Tamil Nadu, India">Chennai, Tamil Nadu, India</option>
                  <option value="Pune, Maharashtra, India">Pune, Maharashtra, India</option>
                  <option value="Noida, Uttar Pradesh, India">Noida, Uttar Pradesh, India</option>
                  <option value="Gurugram, Haryana, India">Gurugram, Haryana, India</option>
                  <option value="Indore, Madhya Pradesh, India">Indore, Madhya Pradesh, India</option>
                </select>
                <MapPin 
                  className="absolute right-3 top-1/2 transform -translate-y-1/2 text-purple-600 pointer-events-none" 
                  size={18} 
                />
              </div>
            </div>

            {/* Founded date field */}
            <div>
              <label className="block text-sm font-medium text-gray-600 mb-2">
                Founded on
              </label>
              <div className="relative">
                <input
                  type="date"
                  name="foundedOn"
                  value={formData.foundedOn}
                  onChange={handleInputChange}
                  className="modal-input pr-10"
                  required
                />
                <Calendar 
                  className="absolute right-3 top-1/2 transform -translate-y-1/2 text-purple-600 pointer-events-none" 
                  size={18} 
                />
              </div>
            </div>

            {/* City field */}
            <div>
              <label className="block text-sm font-medium text-gray-600 mb-2">
                City
              </label>
              <input
                type="text"
                name="city"
                value={formData.city}
                onChange={handleInputChange}
                placeholder="Enter city name"
                className="modal-input"
                required
              />
            </div>

            {/* Description field (optional) */}
            <div>
              <label className="block text-sm font-medium text-gray-600 mb-2">
                Description <span className="text-gray-400">(Optional)</span>
              </label>
              <textarea
                name="description"
                value={formData.description}
                onChange={handleInputChange}
                placeholder="Brief company description..."
                rows={3}
                className="modal-textarea"
              />
            </div>

            {/* Submit button */}
            <div className="pt-4">
              <button
                type="submit"
                disabled={loading}
                className="w-full bg-purple-600 hover:bg-purple-700 disabled:bg-purple-400 text-white font-semibold py-3 px-6 rounded-xl transition-colors text-lg"
              >
                {loading ? 'Saving...' : 'Save'}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
};

export default AddCompanyModal;
