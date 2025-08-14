const express = require('express');
const router = express.Router();
const Company = require('../models/Company');

// Get all companies with optional filtering
router.get('/', async (req, res) => {
    try {
        console.log('Fetching companies with filters:', req.query);
        
        const { search, location, city, sortBy = 'companyName', order = 'asc' } = req.query;

        // Build filter object
        let filter = {};
        
        if (search) {
            filter.$or = [
                { companyName: { $regex: search, $options: 'i' } },
                { location: { $regex: search, $options: 'i' } },
                { city: { $regex: search, $options: 'i' } }
            ];
        }

        if (location) {
            filter.location = { $regex: location, $options: 'i' };
        }

        if (city) {
            filter.city = { $regex: city, $options: 'i' };
        }

        // Create sort object
        const sortOrder = order === 'desc' ? -1 : 1;
        const sortObj = {};
        sortObj[sortBy] = sortOrder;

        const companies = await Company.find(filter).sort(sortObj);
        
        console.log('Found companies:', companies.length);

        res.json({
            success: true,
            data: companies,
            count: companies.length,
            message: 'Companies fetched successfully'
        });

    } catch (error) {
        console.error('Error fetching companies:', error);
        res.status(500).json({
            success: false,
            message: 'Error fetching companies',
            error: error.message
        });
    }
});

// Get single company by ID
router.get('/:id', async (req, res) => {
    try {
        const { id } = req.params;
        console.log('Fetching company by ID:', id);

        const company = await Company.findById(id);
        
        if (!company) {
            return res.status(404).json({
                success: false,
                message: 'Company not found'
            });
        }

        res.json({
            success: true,
            data: company,
            message: 'Company fetched successfully'
        });

    } catch (error) {
        console.error('Error fetching company:', error);
        res.status(500).json({
            success: false,
            message: 'Error fetching company',
            error: error.message
        });
    }
});

// Create a new company
router.post('/', async (req, res) => {
    try {
        console.log('Creating new company:', req.body.companyName);
        
        const { companyName, location, foundedOn, city, description } = req.body;

        // Validate required fields
        if (!companyName || !location || !foundedOn || !city) {
            return res.status(400).json({
                success: false,
                message: 'All required fields must be provided'
            });
        }

        // Check if company already exists
        const existingCompany = await Company.findOne({ 
            companyName: { $regex: new RegExp('^' + companyName + '$', 'i') } 
        });

        if (existingCompany) {
            return res.status(400).json({
                success: false,
                message: 'Company with this name already exists'
            });
        }

        // Create new company
        const company = await Company.create({
            companyName: companyName.trim(),
            location: location.trim(),
            foundedOn: new Date(foundedOn),
            city: city.trim(),
            description: description?.trim() || '',
            totalReviews: 0,
            averageRating: 0
        });

        console.log('Company created successfully:', company.companyName);

        res.status(201).json({
            success: true,
            data: company,
            message: 'Company created successfully'
        });

    } catch (error) {
        console.error('Error creating company:', error);
        res.status(500).json({
            success: false,
            message: 'Error creating company',
            error: error.message
        });
    }
});

module.exports = router;
