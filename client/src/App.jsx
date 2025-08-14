import { useState, useEffect } from "react";
import {
  Search,
  MapPin,
  Star,
  Plus,
  ChevronDown,
  Heart,
  Share2,
  Filter,
} from "lucide-react";
import { companyAPI, reviewAPI } from "./services/api";
import StarRating from "./components/StarRating";
import AddCompanyModal from "./components/AddCompanyModal";
import AddReviewModal from "./components/AddReviewModal";
import "./index.css";

function App() {
  // Main application state
  const [currentView, setCurrentView] = useState("companies");
  const [companies, setCompanies] = useState([]);
  const [filteredCompanies, setFilteredCompanies] = useState([]);
  const [reviews, setReviews] = useState([]);
  const [selectedCompany, setSelectedCompany] = useState(null);

  // Filter and search state
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedCity, setSelectedCity] = useState("All Cities");
  const [sortBy, setSortBy] = useState("Name");

  // UI state
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [notification, setNotification] = useState("");

  // Modal visibility state
  const [showAddCompanyModal, setShowAddCompanyModal] = useState(false);
  const [showAddReviewModal, setShowAddReviewModal] = useState(false);

  // Load companies when component mounts
  useEffect(() => {
    fetchCompanies();
  }, []);

  // Apply filters when companies or filter options change
  useEffect(() => {
    applyFiltersAndSort();
  }, [companies, searchQuery, selectedCity, sortBy]);

  // Function to fetch all companies from API
  const fetchCompanies = async () => {
    try {
      setLoading(true);
      setError("");

      const response = await companyAPI.getAll();

      if (response.data && response.data.success) {
        const companiesData = response.data.data || [];
        setCompanies(companiesData);

        if (companiesData.length === 0) {
          setError("No companies found. Please add some companies first.");
        }
      } else {
        setError("Invalid response from server");
      }
    } catch (error) {
      console.error("Error fetching companies:", error);
      // Handle different types of network errors
      if (error.message.includes("Network")) {
        setError(
          "Cannot connect to server. Make sure backend is running on port 5000"
        );
      } else {
        setError("Error loading companies");
      }
    } finally {
      setLoading(false);
    }
  };

  // Function to fetch reviews for a specific company
  const fetchCompanyReviews = async (
    companyId,
    sort = "createdAt",
    order = "desc"
  ) => {
    try {
      setLoading(true);
      setError("");

      const response = await reviewAPI.getByCompany(companyId, sort, order);

      if (response.data && response.data.success) {
        setReviews(response.data.data || []);

        // Update company info if provided in response
        if (response.data.companyInfo) {
          setSelectedCompany((prev) => ({
            ...prev,
            averageRating: response.data.companyInfo.averageRating,
            totalReviews: response.data.companyInfo.totalReviews,
          }));
        }
      }
    } catch (error) {
      console.error("Error fetching reviews:", error);
      setError("Error loading reviews");
    } finally {
      setLoading(false);
    }
  };

  // Function to apply search filters and sorting
  const applyFiltersAndSort = () => {
    let filtered = [...companies];

    // Apply search filter to company name, location, and city
    if (searchQuery.trim()) {
      filtered = filtered.filter(
        (company) =>
          company.companyName
            .toLowerCase()
            .includes(searchQuery.toLowerCase()) ||
          company.location.toLowerCase().includes(searchQuery.toLowerCase()) ||
          company.city.toLowerCase().includes(searchQuery.toLowerCase())
      );
    }

    // Apply city filter
    if (selectedCity && selectedCity !== "All Cities") {
      filtered = filtered.filter(
        (company) =>
          company.location.toLowerCase().includes(selectedCity.toLowerCase()) ||
          company.city
            .toLowerCase()
            .includes(selectedCity.split(",")[0].toLowerCase())
      );
    }

    // Apply sorting based on selected criteria
    filtered.sort((a, b) => {
      switch (sortBy) {
        case "Name":
          return a.companyName.localeCompare(b.companyName);
        case "Rating":
          return (b.averageRating || 0) - (a.averageRating || 0);
        case "Reviews":
          return (b.totalReviews || 0) - (a.totalReviews || 0);
        case "Date":
          return new Date(b.foundedOn) - new Date(a.foundedOn);
        default:
          return 0;
      }
    });

    setFilteredCompanies(filtered);
  };

  // Handle clicking on "Detail Review" button
  const handleDetailReview = (company) => {
    setSelectedCompany(company);
    setCurrentView("reviews");
    fetchCompanyReviews(company._id);
  };

  // Handle going back to companies list
  const handleBackToCompanies = () => {
    setCurrentView("companies");
    setSelectedCompany(null);
    setReviews([]);
  };

  // Function to show notification messages
  const showNotification = (message) => {
    setNotification(message);
    setTimeout(() => setNotification(""), 3000);
  };

  // Handle successful company addition
  const handleCompanyAdded = () => {
    fetchCompanies(); // Refresh companies list
    showNotification("Company added successfully!");
  };

  // Handle successful review addition
  const handleReviewAdded = () => {
    if (selectedCompany) {
      fetchCompanyReviews(selectedCompany._id); // Refresh reviews
      // Refresh companies list to update stats after a delay
      setTimeout(() => fetchCompanies(), 1000);
    }
    showNotification("Review added successfully!");
  };

  // Handle liking a review
  const handleLikeReview = async (reviewId) => {
    try {
      await reviewAPI.like(reviewId);
      if (selectedCompany) {
        fetchCompanyReviews(selectedCompany._id); // Refresh reviews to show updated like count
      }
      showNotification("Review liked!");
    } catch (error) {
      console.error("Error liking review:", error);
    }
  };

  // Handle sharing a review
  const handleShareReview = async (reviewId) => {
    try {
      await reviewAPI.share(reviewId);
      showNotification("Review shared!");
    } catch (error) {
      console.error("Error sharing review:", error);
    }
  };

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Notification toast */}
      {notification && (
        <div className="fixed top-4 right-4 bg-purple-600 text-white px-6 py-3 rounded-lg shadow-lg z-50">
          {notification}
        </div>
      )}

      {/* Error banner */}
      {error && (
        <div className="bg-red-50 border border-red-200 text-red-600 px-4 py-3 text-center">
          <strong>Error:</strong> {error}
          <button
            onClick={() => {
              setError("");
              fetchCompanies();
            }}
            className="ml-4 text-purple-600 hover:underline"
          >
            Retry
          </button>
        </div>
      )}

      {/* Header section */}
      <header className="bg-white shadow-sm border-b">
        <div className="max-w-7xl mx-auto px-6 py-4">
          <div className="flex items-center justify-between">
            {/* Logo */}
            <div className="flex items-center gap-3">
              <div className="w-8 h-8 bg-purple-600 rounded-full flex items-center justify-center">
                <Star
                  className="text-white"
                  size={18}
                  style={{ fill: "white" }}
                />
              </div>
              <h1 className="text-xl font-bold text-gray-900">
                Review<span className="font-normal">&</span>
                <span className="font-bold">RATE</span>
              </h1>
            </div>

            {/* Search bar */}
            <div className="flex-1 flex justify-end px-40 pl-16">
              <div className="relative">
                <Search
                  className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400"
                  size={18}
                />
                <input
                  type="text"
                  placeholder="         Search..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="search-input pl-10"
                />
              </div>
            </div>

            {/* Authentication buttons */}
            <div className="flex items-center gap-4">
              <button className="text-gray-700 hover:text-gray-900 font-medium">
                SignUp
              </button>
              <button className="text-gray-700 hover:text-gray-900 font-medium">
                Login
              </button>
            </div>
          </div>
        </div>
      </header>

      {/* Filter section */}
      <div className="bg-white border-b">
        <div className="max-w-7xl mx-auto px-60 py-4">
          <div className="flex items-center justify-between">
            {/* Left side filters */}
            <div className="flex items-center gap-4">
              {/* City selector */}
              <div>
                <label className="block text-sm text-gray-600 mb-1">
                  Select City
                </label>
                <div className="relative">
                  <select
                    value={selectedCity}
                    onChange={(e) => setSelectedCity(e.target.value)}
                    className="select-input pr-10"
                    style={{ minWidth: "250px" }}
                  >
                    <option>All Cities</option>
                    <option>Bangalore, Karnataka, India</option>
                    <option>Mumbai, Maharashtra, India</option>
                    <option>Delhi, India</option>
                    <option>Pune, Maharashtra, India</option>
                    <option>Hyderabad, Telangana, India</option>
                    <option>Chennai, Tamil Nadu, India</option>
                    <option>Noida, Uttar Pradesh, India</option>
                    <option>Gurugram, Haryana, India</option>
                  </select>
                  <MapPin
                    className="absolute right-3 top-1/2 transform -translate-y-1/2 text-purple-600 pointer-events-none"
                    size={16}
                  />
                </div>
              </div>

              {/* Find company button */}
              <button className="btn-purple mt-6">Find Company</button>

              {/* Add company button */}
              <button
                onClick={() => setShowAddCompanyModal(true)}
                className="btn-purple mt-6 flex items-center gap-2"
              >
                <Plus size={16} />
                Add Company
              </button>
            </div>

            {/* Right side sort selector */}
            <div>
              <label className="block text-sm text-gray-600 mb-1">Sort:</label>
              <div className="relative">
                <select
                  value={sortBy}
                  onChange={(e) => setSortBy(e.target.value)}
                  className="select-input pr-10"
                >
                  <option>Name</option>
                  <option>Rating</option>
                  <option>Reviews</option>
                  <option>Date</option>
                </select>
                <ChevronDown
                  className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-400 pointer-events-none"
                  size={16}
                />
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Main content area */}
      <main className="max-w-6xl mx-auto px-48 py-12">
        {/* Companies list view */}
        {currentView === "companies" && (
          <>
            {/* Results summary */}
            <div className="mb-6 flex items-center justify-between">
              <p className="text-gray-500">
                Result Found: {filteredCompanies.length}
                {searchQuery && (
                  <span className="ml-2 text-purple-600">
                    for "{searchQuery}"
                  </span>
                )}
              </p>

              {/* Statistics display */}
              {companies.length > 0 && (
                <div className="flex items-center gap-6 text-sm text-gray-600">
                  <span>Total Companies: {companies.length}</span>
                  <span>
                    Avg Rating:{" "}
                    {companies.length > 0
                      ? (
                          companies.reduce(
                            (sum, c) => sum + (c.averageRating || 0),
                            0
                          ) / companies.length
                        ).toFixed(1)
                      : 0}
                  </span>
                  <span>
                    Total Reviews:{" "}
                    {companies.reduce(
                      (sum, c) => sum + (c.totalReviews || 0),
                      0
                    )}
                  </span>
                </div>
              )}
            </div>

            {/* Companies list */}
            <div className="space-y-4">
              {loading ? (
                // Loading state
                <div className="text-center py-12">
                  <div className="inline-block animate-spin rounded-full h-8 w-8 border-b-2 border-purple-600"></div>
                  <p className="mt-4 text-gray-600">Loading companies...</p>
                </div>
              ) : filteredCompanies.length === 0 ? (
                // Empty state
                <div className="text-center py-12">
                  <Filter size={48} className="mx-auto mb-4 text-gray-400" />
                  <p className="text-gray-500 text-lg">No companies found</p>
                  <p className="text-gray-400">
                    Try adjusting your search or filters
                  </p>
                </div>
              ) : (
                // Company cards
                filteredCompanies.map((company, index) => (
                  <div key={company._id} className="company-card">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-4">
                        {/* Company logo */}
                        <div
                          className={`w-16 h-16 rounded-lg flex items-center justify-center flex-shrink-0 ${
                            [
                              "bg-blue-600",
                              "bg-green-600",
                              "bg-orange-600",
                              "bg-purple-600",
                              "bg-red-600",
                              "bg-teal-600",
                            ][index % 6]
                          }`}
                        >
                          <span className="text-white font-bold text-xl">
                            {company.companyName.charAt(0)}
                          </span>
                        </div>

                        {/* Company details */}
                        <div className="flex-1">
                          <h3 className="text-lg font-semibold text-gray-900 mb-1">
                            {company.companyName}
                          </h3>
                          <div className="flex items-center text-gray-600 mb-2">
                            <MapPin size={14} className="mr-1" />
                            <span className="text-sm">{company.location}</span>
                          </div>
                          <div className="flex items-center gap-3">
                            <div className="flex items-center gap-2">
                              <span className="font-semibold text-lg">
                                {company.averageRating || 0}
                              </span>
                              <StarRating rating={company.averageRating || 0} />
                            </div>
                            <span className="text-gray-600 font-medium">
                              {company.totalReviews || 0} Reviews
                            </span>
                          </div>
                        </div>
                      </div>

                      {/* Company actions */}
                      <div className="text-right flex-shrink-0">
                        <p className="text-sm text-gray-500 mb-3">
                          Founded on{" "}
                          {new Date(company.foundedOn).toLocaleDateString(
                            "en-GB"
                          )}
                        </p>
                        <button
                          onClick={() => handleDetailReview(company)}
                          className="btn-dark hover:scale-105 transition-transform"
                        >
                          Detail Review
                        </button>
                      </div>
                    </div>
                  </div>
                ))
              )}
            </div>
          </>
        )}

        {/* Reviews view */}
        {currentView === "reviews" && selectedCompany && (
          <>
            {/* Company header */}
            <div className="company-card mb-6">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-4">
                  <div className="w-16 h-16 bg-blue-600 rounded-lg flex items-center justify-center">
                    <span className="text-white font-bold text-xl">
                      {selectedCompany.companyName.charAt(0)}
                    </span>
                  </div>
                  <div>
                    <h2 className="text-xl font-semibold text-gray-900 mb-1">
                      {selectedCompany.companyName}
                    </h2>
                    <div className="flex items-center text-gray-600 mb-2">
                      <MapPin size={14} className="mr-1" />
                      <span className="text-sm">
                        {selectedCompany.location}
                      </span>
                    </div>
                    <div className="flex items-center gap-3">
                      <div className="flex items-center gap-2">
                        <span className="font-semibold text-lg">
                          {selectedCompany.averageRating || 0}
                        </span>
                        <StarRating
                          rating={selectedCompany.averageRating || 0}
                        />
                      </div>
                      <span className="text-gray-600 font-medium">
                        {selectedCompany.totalReviews || 0} Reviews
                      </span>
                    </div>
                  </div>
                </div>
                <div className="text-right">
                  <p className="text-sm text-gray-500 mb-3">
                    Founded on{" "}
                    {new Date(selectedCompany.foundedOn).toLocaleDateString(
                      "en-GB"
                    )}
                  </p>
                  <button
                    onClick={() => setShowAddReviewModal(true)}
                    className="btn-purple flex items-center gap-2"
                  >
                    <Plus size={16} />
                    Add Review
                  </button>
                </div>
              </div>
            </div>

            {/* Reviews count */}
            <div className="mb-4">
              <p className="text-gray-500">Result Found: {reviews.length}</p>
            </div>

            {/* Reviews list */}
            <div className="space-y-6">
              {loading ? (
                // Loading state
                <div className="text-center py-8">
                  <div className="inline-block animate-spin rounded-full h-8 w-8 border-b-2 border-purple-600"></div>
                  <p className="mt-4 text-gray-600">Loading reviews...</p>
                </div>
              ) : reviews.length === 0 ? (
                // Empty state
                <div className="text-center py-12">
                  <Star size={48} className="mx-auto mb-4 text-gray-400" />
                  <p className="text-gray-500 text-lg">No reviews yet</p>
                  <p className="text-gray-400 mb-4">
                    Be the first to review this company!
                  </p>
                  <button
                    onClick={() => setShowAddReviewModal(true)}
                    className="btn-purple"
                  >
                    Write First Review
                  </button>
                </div>
              ) : (
                // Review cards
                reviews.map((review) => (
                  <div
                    key={review._id}
                    className="bg-white rounded-lg p-6 border border-gray-100 shadow-sm"
                  >
                    <div className="flex items-start justify-between mb-4">
                      <div className="flex items-center gap-3">
                        {/* Reviewer avatar */}
                        <div className="w-12 h-12 bg-purple-600 rounded-full flex items-center justify-center">
                          <span className="text-white font-medium">
                            {review.fullName.charAt(0).toUpperCase()}
                          </span>
                        </div>
                        {/* Reviewer info */}
                        <div>
                          <h4 className="font-semibold text-gray-900">
                            {review.fullName}
                          </h4>
                          <p className="text-sm text-gray-500">
                            {new Date(review.createdAt).toLocaleDateString(
                              "en-GB"
                            )}
                          </p>
                          {review.subject && (
                            <p className="text-sm font-medium text-gray-700 mt-1">
                              {review.subject}
                            </p>
                          )}
                        </div>
                      </div>
                      {/* Review rating */}
                      <StarRating rating={review.rating} />
                    </div>

                    {/* Review text */}
                    <p className="text-gray-700 leading-relaxed mb-4">
                      {review.reviewText}
                    </p>

                    {/* Review actions */}
                    <div className="flex items-center gap-4 pt-4 border-t border-gray-100">
                      <button
                        onClick={() => handleLikeReview(review._id)}
                        className="flex items-center gap-2 text-gray-600 hover:text-red-600 transition-colors"
                      >
                        <Heart size={16} />
                        <span className="text-sm">
                          {review.likes || 0} Likes
                        </span>
                      </button>

                      <button
                        onClick={() => handleShareReview(review._id)}
                        className="flex items-center gap-2 text-gray-600 hover:text-blue-600 transition-colors"
                      >
                        <Share2 size={16} />
                        <span className="text-sm">Share</span>
                      </button>
                    </div>
                  </div>
                ))
              )}
            </div>

            {/* Back button */}
            <div className="mt-8">
              <button
                onClick={handleBackToCompanies}
                className="btn-purple-outline"
              >
                ← Back to Companies
              </button>
            </div>
          </>
        )}
      </main>

      {/* Modal components */}
      <AddCompanyModal
        isOpen={showAddCompanyModal}
        onClose={() => setShowAddCompanyModal(false)}
        onCompanyAdded={handleCompanyAdded}
      />

      <AddReviewModal
        isOpen={showAddReviewModal}
        onClose={() => setShowAddReviewModal(false)}
        company={selectedCompany}
        onReviewAdded={handleReviewAdded}
      />
    </div>
  );
}

export default App;
