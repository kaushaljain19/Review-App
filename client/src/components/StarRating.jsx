import { Star } from 'lucide-react';

// Component to display star ratings
const StarRating = ({ rating, size = 16, showRating = false }) => {
  const stars = [];
  const fullStars = Math.floor(rating || 0);

  // Generate 5 stars with appropriate fill based on rating
  for (let i = 1; i <= 5; i++) {
    stars.push(
      <Star
        key={i}
        size={size}
        className={i <= fullStars ? "text-yellow-400" : "text-gray-300"}
        style={{
          fill: i <= fullStars ? '#facc15' : 'transparent'
        }}
      />
    );
  }

  return (
    <div className="flex items-center gap-1">
      <div className="flex items-center">
        {stars}
      </div>
      {showRating && (
        <span className="ml-1 text-sm text-gray-600">({rating || 0})</span>
      )}
    </div>
  );
};

export default StarRating;
