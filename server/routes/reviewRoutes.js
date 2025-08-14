const express = require('express');
const router = express.Router();
const Review = require('../models/Review');
const Company = require('../models/Company');
const mongoose = require('mongoose');

// Create a new review
router.post('/', async (req, res) => {
    try {
        console.log('Creating new review for company:', req.body.companyId);
        
        const { companyId, fullName, subject, reviewText, rating } = req.body;

        // Validate required fields
        if (!companyId || !fullName || !subject || !reviewText || !rating) {
            return res.status(400).json({
                success: false,
                message: 'All fields are required'
            });
        }

        // Validate company exists
        const company = await Company.findById(companyId);
        if (!company) {
            return res.status(404).json({
                success: false,
                message: 'Company not found'
            });
        }

        // Create review
        const review = await Review.create({
            companyId,
            fullName: fullName.trim(),
            subject: subject.trim(),
            reviewText: reviewText.trim(),
            rating: parseInt(rating)
        });

        console.log('Review created successfully for:', company.companyName);
        
        res.status(201).json({
            success: true,
            message: 'Review created successfully',
            data: review
        });

    } catch (error) {
        console.error('Error creating review:', error);
        res.status(500).json({
            success: false,
            message: 'Error creating review',
            error: error.message
        });
    }
});

// Get reviews for a specific company
router.get('/:companyId', async (req, res) => {
    try {
        const { companyId } = req.params;
        const { sortBy = 'createdAt', order = 'desc' } = req.query;

        console.log('Fetching reviews for company:', companyId);

        // Validate company exists
        const company = await Company.findById(companyId);
        if (!company) {
            return res.status(404).json({
                success: false,
                message: 'Company not found'
            });
        }

        // Create sort object
        const sortOrder = order === 'asc' ? 1 : -1;
        const sortObj = {};
        sortObj[sortBy] = sortOrder;

        // Get reviews
        const reviews = await Review.find({ companyId }).sort(sortObj);
        
        console.log('Found reviews:', reviews.length);

        res.json({
            success: true,
            data: reviews,
            count: reviews.length,
            companyInfo: {
                companyName: company.companyName,
                averageRating: company.averageRating,
                totalReviews: company.totalReviews
            }
        });

    } catch (error) {
        console.error('Error fetching reviews:', error);
        res.status(500).json({
            success: false,
            message: 'Error fetching reviews',
            error: error.message
        });
    }
});

// Like a review
router.patch('/:reviewId/like', async (req, res) => {
    try {
        const { reviewId } = req.params;

        const review = await Review.findByIdAndUpdate(
            reviewId,
            { $inc: { likes: 1 } },
            { new: true }
        );

        if (!review) {
            return res.status(404).json({
                success: false,
                message: 'Review not found'
            });
        }

        res.json({
            success: true,
            message: 'Review liked successfully',
            data: review
        });

    } catch (error) {
        console.error('Error liking review:', error);
        res.status(500).json({
            success: false,
            message: 'Error liking review',
            error: error.message
        });
    }
});

// Share a review
router.patch('/:reviewId/share', async (req, res) => {
    try {
        const { reviewId } = req.params;

        const review = await Review.findByIdAndUpdate(
            reviewId,
            { isShared: true },
            { new: true }
        );

        if (!review) {
            return res.status(404).json({
                success: false,
                message: 'Review not found'
            });
        }

        res.json({
            success: true,
            message: 'Review shared successfully',
            data: review
        });

    } catch (error) {
        console.error('Error sharing review:', error);
        res.status(500).json({
            success: false,
            message: 'Error sharing review',
            error: error.message
        });
    }
});

module.exports = router;
