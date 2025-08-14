const mongoose = require('mongoose');

// Company schema definition
const companySchema = new mongoose.Schema({
    companyName: {
        type: String,
        required: true,
        trim: true,
        maxlength: 100,
        unique: true
    },
    location: {
        type: String,
        required: true,
        trim: true,
        maxlength: 200
    },
    foundedOn: {
        type: Date,
        required: true
    },
    city: {
        type: String,
        required: true,
        trim: true,
        maxlength: 50
    },
    description: {
        type: String,
        trim: true,
        maxlength: 500,
        default: ''
    },
    // These fields will be automatically calculated from reviews
    totalReviews: {
        type: Number,
        default: 0,
        min: 0
    },
    averageRating: {
        type: Number,
        default: 0,
        min: 0,
        max: 5
    }
}, {
    timestamps: true
});

// Create indexes for better search performance
companySchema.index({ companyName: 1 });
companySchema.index({ location: 1 });
companySchema.index({ city: 1 });

const Company = mongoose.model('Company', companySchema);

module.exports = Company;
