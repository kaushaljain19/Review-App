import axios from 'axios';

// Base URL for API calls to backend server
const API_BASE_URL = 'http://localhost:5000/api';

// Create axios instance with default configuration
const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
  timeout: 15000, // 15 second timeout
});

// Request interceptor for logging and debugging
api.interceptors.request.use(
  (config) => {
    console.log('API Request:', config.method?.toUpperCase(), config.url);
    return config;
  },
  (error) => {
    console.error('API Request Error:', error);
    return Promise.reject(error);
  }
);

// Response interceptor for logging and error handling
api.interceptors.response.use(
  (response) => {
    console.log('API Response:', response.status, response.config.url);
    return response;
  },
  (error) => {
    console.error('API Response Error:', {
      status: error.response?.status,
      message: error.response?.data?.message || error.message
    });
    return Promise.reject(error);
  }
);

// Company API endpoints
export const companyAPI = {
  // Get all companies with optional filtering
  getAll: (params = {}) => {
    return api.get('/companies', { params });
  },
  
  // Get single company by ID
  getById: (id) => {
    return api.get(`/companies/${id}`);
  },
  
  // Create new company
  create: (companyData) => {
    return api.post('/companies', companyData);
  },
  
  // Search companies
  search: (query) => {
    return api.get('/companies', { params: { search: query } });
  }
};

// Review API endpoints
export const reviewAPI = {
  // Get reviews for a specific company
  getByCompany: (companyId, sortBy = 'createdAt', order = 'desc') => {
    return api.get(`/reviews/${companyId}`, { 
      params: { sortBy, order } 
    });
  },
  
  // Create new review
  create: (reviewData) => {
    return api.post('/reviews', reviewData);
  },
  
  // Like a review
  like: (reviewId) => {
    return api.patch(`/reviews/${reviewId}/like`);
  },
  
  // Share a review
  share: (reviewId) => {
    return api.patch(`/reviews/${reviewId}/share`);
  }
};

export default api;
