const mongoose = require('mongoose');
const Company = require('./models/Company');
const Review = require('./models/Review');
require('dotenv').config();

// Sample companies data
const demoCompanies = [
  {
    companyName: "Google India",
    location: "Bangalore, Karnataka, India", 
    foundedOn: "2004-01-15",
    city: "Bangalore",
    description: "Leading technology company focused on search and cloud computing"
  },
  {
    companyName: "Microsoft India",
    location: "Hyderabad, Telangana, India",
    foundedOn: "1998-03-20", 
    city: "Hyderabad",
    description: "Global technology company providing software and cloud services"
  },
  {
    companyName: "Amazon India",
    location: "Mumbai, Maharashtra, India",
    foundedOn: "2013-05-10",
    city: "Mumbai", 
    description: "E-commerce and cloud computing company"
  },
  {
    companyName: "Infosys Limited",
    location: "Bangalore, Karnataka, India",
    foundedOn: "1981-07-02",
    city: "Bangalore",
    description: "Multinational IT services and consulting company"
  },
  {
    companyName: "Tata Consultancy Services",
    location: "Mumbai, Maharashtra, India", 
    foundedOn: "1968-04-01",
    city: "Mumbai",
    description: "Leading IT services and consulting organization"
  }
];

// Function to generate realistic reviews for each company
function generateReviewsForCompany(companyId, companyName) {
  const reviewTemplates = [
    {
      fullName: "Priya Sharma",
      subject: "Great work environment",
      reviewText: `Working at ${companyName} has been an amazing experience. The company culture is very supportive and there are excellent growth opportunities.`,
      rating: 5
    },
    {
      fullName: "Rahul Kumar", 
      subject: "Good learning opportunities",
      reviewText: `${companyName} provides good learning opportunities and career development. The projects are challenging and help in skill enhancement.`,
      rating: 4
    },
    {
      fullName: "Anita Patel",
      subject: "Positive experience",
      reviewText: `Overall positive experience working at ${companyName}. Good team collaboration and work-life balance.`,
      rating: 4
    },
    {
      fullName: "Vikram Singh",
      subject: "Decent workplace",
      reviewText: `${companyName} is a decent place to work with job security. The management is supportive and the work environment is professional.`,
      rating: 3
    },
    {
      fullName: "Sneha Reddy",
      subject: "Excellent company culture",
      reviewText: `Fantastic company culture at ${companyName}. Great benefits, supportive management, and excellent work-life balance.`,
      rating: 5
    }
  ];

  // Randomly select 2-4 reviews for each company
  const numReviews = Math.floor(Math.random() * 3) + 2;
  const shuffled = reviewTemplates.sort(() => 0.5 - Math.random());
  
  return shuffled.slice(0, numReviews).map(review => ({
    ...review,
    companyId: companyId
  }));
}

// Function to manually recalculate all company stats
async function recalculateAllStats() {
    console.log('Recalculating stats for all companies...');
    
    const companies = await Company.find();
    
    for (const company of companies) {
        const reviews = await Review.find({ companyId: company._id });
        const totalReviews = reviews.length;
        
        let averageRating = 0;
        if (totalReviews > 0) {
            const totalRating = reviews.reduce((sum, review) => sum + review.rating, 0);
            averageRating = Math.round((totalRating / totalReviews) * 10) / 10;
        }
        
        await Company.findByIdAndUpdate(company._id, {
            totalReviews: totalReviews,
            averageRating: averageRating
        });
        
        console.log(`Updated ${company.companyName}: ${totalReviews} reviews, ${averageRating} avg rating`);
    }
}

// Main function to add demo data
const addDemoData = async () => {
  try {
    console.log('Starting demo data setup...');
    
    // Connect to database
    await mongoose.connect(process.env.MONGODB_URI);
    console.log('Connected to MongoDB');

    // Clear existing data
    console.log('Clearing existing data...');
    await Review.deleteMany({});
    await Company.deleteMany({});

    // Add companies
    console.log('Adding demo companies...');
    const companies = await Company.insertMany(demoCompanies);
    console.log(`Added ${companies.length} companies`);

    // Add reviews for each company
    console.log('Adding demo reviews...');
    let totalReviews = 0;
    
    for (const company of companies) {
      const reviews = generateReviewsForCompany(company._id, company.companyName);
      await Review.insertMany(reviews);
      totalReviews += reviews.length;
      console.log(`Added ${reviews.length} reviews for ${company.companyName}`);
    }

    // Important: Recalculate stats after all reviews are added
    await recalculateAllStats();

    console.log('Demo data setup completed successfully!');
    console.log(`Total: ${companies.length} companies, ${totalReviews} reviews`);

    process.exit(0);
  } catch (error) {
    console.error('Error adding demo data:', error);
    process.exit(1);
  }
};

// Run the demo data setup
addDemoData();
