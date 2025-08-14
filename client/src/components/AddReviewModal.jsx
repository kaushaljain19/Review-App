import { useState } from 'react';
import { X, Star } from 'lucide-react';
import { reviewAPI } from '../services/api';

// Modal component for adding new reviews
const AddReviewModal = ({ isOpen, onClose, company, onReviewAdded }) => {
  // Form state management
  const [formData, setFormData] = useState({
    fullName: '',
    subject: '',
    reviewText: '',
    rating: 0
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [hoveredRating, setHoveredRating] = useState(0);

  // Handle input field changes
  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
  };

  // Handle star rating clicks
  const handleRatingClick = (rating) => {
    setFormData(prev => ({
      ...prev,
      rating: rating
    }));
  };

  // Get text description for rating values
  const getRatingText = (rating) => {
    const ratingTexts = {
      1: 'Poor',
      2: 'Fair', 
      3: 'Good',
      4: 'Satisfied',
      5: 'Excellent'
    };
    return ratingTexts[rating] || '';
  };

  // Handle form submission
  const handleSubmit = async (e) => {
    e.preventDefault();
    
    // Validate all required fields
    if (!formData.fullName || !formData.subject || !formData.reviewText || formData.rating === 0) {
      setError('Please fill all fields and select a rating');
      return;
    }

    try {
      setLoading(true);
      setError('');
      
      const reviewData = {
        companyId: company._id,
        fullName: formData.fullName,
        subject: formData.subject,
        reviewText: formData.reviewText,
        rating: formData.rating
      };

      const response = await reviewAPI.create(reviewData);
      
      if (response.data.success) {
        // Reset form after successful submission
        setFormData({
          fullName: '',
          subject: '',
          reviewText: '',
          rating: 0
        });
        
        // Notify parent component that review was added
        onReviewAdded();
        onClose();
      }
    } catch (error) {
      console.error('Error adding review:', error);
      setError(error.response?.data?.message || 'Failed to add review');
    } finally {
      setLoading(false);
    }
  };

  // Don't render if modal is closed or no company selected
  if (!isOpen || !company) return null;

  return (
    <div className="fixed inset-0 bg-gray-900 bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-2xl shadow-2xl max-w-md w-full max-h-screen overflow-y-auto relative">
        {/* Purple gradient decoration */}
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
            Add Review
          </h2>

          {/* Error message display */}
          {error && (
            <div className="mb-6 p-3 bg-red-50 border border-red-200 rounded-lg text-red-600 text-sm">
              {error}
            </div>
          )}

          {/* Review form */}
          <form onSubmit={handleSubmit} className="space-y-6">
            {/* Full name field */}
            <div>
              <label className="block text-sm font-medium text-gray-600 mb-2">
                Full Name
              </label>
              <input
                type="text"
                name="fullName"
                value={formData.fullName}
                onChange={handleInputChange}
                placeholder="Enter"
                className="modal-input"
                required
              />
            </div>

            {/* Subject field */}
            <div>
              <label className="block text-sm font-medium text-gray-600 mb-2">
                Subject
              </label>
              <input
                type="text"
                name="subject"
                value={formData.subject}
                onChange={handleInputChange}
                placeholder="Enter"
                className="modal-input"
                required
              />
            </div>

            {/* Review text field */}
            <div>
              <label className="block text-sm font-medium text-gray-600 mb-2">
                Enter your Review
              </label>
              <textarea
                name="reviewText"
                value={formData.reviewText}
                onChange={handleInputChange}
                placeholder="Description"
                rows={5}
                className="modal-textarea"
                required
              />
            </div>

            {/* Rating section */}
            <div className="space-y-4">
              <h3 className="text-lg font-bold text-gray-900">Rating</h3>
              
              <div className="flex items-center justify-between">
                {/* Star rating interface */}
                <div className="flex items-center gap-2">
                  {[1, 2, 3, 4, 5].map((star) => (
                    <button
                      key={star}
                      type="button"
                      onClick={() => handleRatingClick(star)}
                      onMouseEnter={() => setHoveredRating(star)}
                      onMouseLeave={() => setHoveredRating(0)}
                      className="transition-transform hover:scale-110 focus:outline-none"
                    >
                      <Star
                        size={32}
                        className={`${
                          star <= (hoveredRating || formData.rating)
                            ? 'text-yellow-400'
                            : 'text-gray-300'
                        } transition-colors`}
                        style={{
                          fill: star <= (hoveredRating || formData.rating) ? '#facc15' : 'transparent'
                        }}
                      />
                    </button>
                  ))}
                </div>

                {/* Rating text description */}
                <span className="text-gray-600 font-medium text-lg">
                  {getRatingText(hoveredRating || formData.rating)}
                </span>
              </div>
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

export default AddReviewModal;
