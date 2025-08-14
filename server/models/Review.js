const mongoose = require('mongoose');

// Review schema definition
const reviewSchema = new mongoose.Schema({
    companyId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Company',
        required: true,
        index: true
    },
    fullName: {
        type: String,
        required: true,
        trim: true,
        maxlength: 100
    },
    subject: {
        type: String,
        required: true,
        trim: true,
        maxlength: 200
    },
    reviewText: {
        type: String,
        required: true,
        trim: true,
        maxlength: 1000
    },
    rating: {
        type: Number,
        required: true,
        min: 1,
        max: 5
    },
    likes: {
        type: Number,
        default: 0,
        min: 0
    },
    isShared: {
        type: Boolean,
        default: false
    }
}, {
    timestamps: true
});

// Function to recalculate company statistics
async function recalculateCompanyStats(companyId) {
    try {
        console.log('Recalculating stats for company:', companyId);
        
        const Company = mongoose.model('Company');
        const Review = mongoose.model('Review');
        
        // Find all reviews for this company
        const reviews = await Review.find({ companyId });
        const totalReviews = reviews.length;
        
        let averageRating = 0;
        if (totalReviews > 0) {
            const totalRating = reviews.reduce((sum, review) => sum + review.rating, 0);
            averageRating = Math.round((totalRating / totalReviews) * 10) / 10;
        }
        
        console.log('Calculated stats - Reviews:', totalReviews, 'Average:', averageRating);
        
        // Update the company document with new stats
        await Company.findByIdAndUpdate(
            companyId,
            { 
                totalReviews: totalReviews,
                averageRating: averageRating 
            },
            { new: true }
        );
        
        console.log('Company stats updated successfully');
        
    } catch (error) {
        console.error('Error recalculating company stats:', error);
    }
}

// Middleware to update company stats after review is saved
reviewSchema.post('save', async function(doc) {
    console.log('Review saved, updating company stats');
    await recalculateCompanyStats(doc.companyId);
});

// Middleware to update company stats after review is deleted
reviewSchema.post('remove', async function(doc) {
    console.log('Review removed, updating company stats');
    await recalculateCompanyStats(doc.companyId);
});

const Review = mongoose.model('Review', reviewSchema);

module.exports = Review;
