const mongoose = require('mongoose');
const Company = require('./models/Company');
const Review = require('./models/Review');
require('dotenv').config();

// Function to update company statistics manually
const updateAllCompanyStats = async () => {
  try {
    console.log('Starting manual stats update...');
    
    await mongoose.connect(process.env.MONGODB_URI);
    console.log('Connected to MongoDB');

    const companies = await Company.find();
    console.log(`Found ${companies.length} companies to update`);

    for (const company of companies) {
      console.log(`Processing: ${company.companyName}`);
      
      // Get all reviews for this company
      const reviews = await Review.find({ companyId: company._id });
      const totalReviews = reviews.length;
      
      let averageRating = 0;
      if (totalReviews > 0) {
        const totalRating = reviews.reduce((sum, review) => sum + review.rating, 0);
        averageRating = Math.round((totalRating / totalReviews) * 10) / 10;
      }

      // Update company with correct stats
      await Company.findByIdAndUpdate(company._id, {
        totalReviews: totalReviews,
        averageRating: averageRating
      });

      console.log(`Updated: ${totalReviews} reviews, ${averageRating} avg rating`);
    }

    console.log('All company stats updated successfully!');
    process.exit(0);

  } catch (error) {
    console.error('Error updating stats:', error);
    process.exit(1);
  }
};

updateAllCompanyStats();
