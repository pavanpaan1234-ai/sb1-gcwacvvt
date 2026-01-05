import { useState } from 'react';
import { Star, ThumbsUp, ThumbsDown, Eye, Trash2 } from 'lucide-react';

export function ReviewsManager() {
  const [filter, setFilter] = useState<'all' | 'pending' | 'approved' | 'rejected'>('all');

  const reviews = [
    {
      id: 1,
      product: 'Wireless Headphones',
      customer: 'John Doe',
      rating: 5,
      comment: 'Excellent sound quality and comfortable to wear for long periods.',
      status: 'approved',
      date: '2024-01-15',
      helpful: 12
    },
    {
      id: 2,
      product: 'Smart Watch',
      customer: 'Jane Smith',
      rating: 4,
      comment: 'Great features but battery life could be better.',
      status: 'pending',
      date: '2024-01-14',
      helpful: 3
    },
    {
      id: 3,
      product: 'Laptop Stand',
      customer: 'Mike Johnson',
      rating: 2,
      comment: 'Not very stable, wobbles when typing.',
      status: 'approved',
      date: '2024-01-13',
      helpful: 8
    },
    {
      id: 4,
      product: 'USB-C Cable',
      customer: 'Sarah Wilson',
      rating: 1,
      comment: 'Stopped working after just one week. Poor quality.',
      status: 'rejected',
      date: '2024-01-12',
      helpful: 0
    },
  ];

  const filteredReviews = reviews.filter(review => 
    filter === 'all' || review.status === filter
  );

  const updateReviewStatus = (reviewId: number, newStatus: string) => {
    // In a real app, this would update the database
    console.log(`Updating review ${reviewId} to ${newStatus}`);
  };

  const deleteReview = (reviewId: number) => {
    if (confirm('Are you sure you want to delete this review?')) {
      console.log(`Deleting review ${reviewId}`);
    }
  };

  const renderStars = (rating: number) => {
    return Array.from({ length: 5 }, (_, i) => (
      <Star
        key={i}
        size={16}
        className={i < rating ? 'text-yellow-400 fill-current' : 'text-gray-300'}
      />
    ));
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'approved':
        return 'bg-green-100 text-green-800';
      case 'pending':
        return 'bg-yellow-100 text-yellow-800';
      case 'rejected':
        return 'bg-red-100 text-red-800';
      default:
        return 'bg-gray-100 text-gray-800';
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold text-gray-900">Reviews & Ratings</h1>
        <p className="text-gray-600">Manage customer reviews and product ratings</p>
      </div>

      {/* Review Stats */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        <div className="bg-white rounded-xl shadow-sm border p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">Total Reviews</p>
              <p className="text-3xl font-bold text-gray-900 mt-2">{reviews.length}</p>
            </div>
            <div className="bg-blue-100 p-3 rounded-lg">
              <Star className="text-blue-600" size={24} />
            </div>
          </div>
        </div>
        
        <div className="bg-white rounded-xl shadow-sm border p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">Pending Reviews</p>
              <p className="text-3xl font-bold text-yellow-600 mt-2">
                {reviews.filter(r => r.status === 'pending').length}
              </p>
            </div>
            <div className="bg-yellow-100 p-3 rounded-lg">
              <Eye className="text-yellow-600" size={24} />
            </div>
          </div>
        </div>
        
        <div className="bg-white rounded-xl shadow-sm border p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">Average Rating</p>
              <p className="text-3xl font-bold text-green-600 mt-2">4.2</p>
            </div>
            <div className="bg-green-100 p-3 rounded-lg">
              <ThumbsUp className="text-green-600" size={24} />
            </div>
          </div>
        </div>
        
        <div className="bg-white rounded-xl shadow-sm border p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">Helpful Votes</p>
              <p className="text-3xl font-bold text-purple-600 mt-2">
                {reviews.reduce((sum, r) => sum + r.helpful, 0)}
              </p>
            </div>
            <div className="bg-purple-100 p-3 rounded-lg">
              <ThumbsUp className="text-purple-600" size={24} />
            </div>
          </div>
        </div>
      </div>

      {/* Filters */}
      <div className="bg-white rounded-xl shadow-sm border p-6">
        <div className="flex items-center space-x-4">
          <span className="text-sm font-medium text-gray-700">Filter by status:</span>
          <div className="flex space-x-2">
            {['all', 'pending', 'approved', 'rejected'].map((status) => (
              <button
                key={status}
                onClick={() => setFilter(status as any)}
                className={`px-4 py-2 rounded-lg text-sm font-medium transition ${
                  filter === status
                    ? 'bg-blue-600 text-white'
                    : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                }`}
              >
                {status.charAt(0).toUpperCase() + status.slice(1)}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Reviews List */}
      <div className="bg-white rounded-xl shadow-sm border overflow-hidden">
        <div className="divide-y">
          {filteredReviews.map((review) => (
            <div key={review.id} className="p-6 hover:bg-gray-50">
              <div className="flex items-start justify-between">
                <div className="flex-1">
                  <div className="flex items-center space-x-4 mb-3">
                    <h3 className="font-semibold text-gray-900">{review.product}</h3>
                    <div className="flex items-center space-x-1">
                      {renderStars(review.rating)}
                    </div>
                    <span className={`px-2 py-1 rounded-full text-xs font-medium ${getStatusColor(review.status)}`}>
                      {review.status.charAt(0).toUpperCase() + review.status.slice(1)}
                    </span>
                  </div>
                  
                  <div className="mb-3">
                    <p className="text-gray-700 mb-2">{review.comment}</p>
                    <div className="flex items-center space-x-4 text-sm text-gray-500">
                      <span>By {review.customer}</span>
                      <span>•</span>
                      <span>{review.date}</span>
                      <span>•</span>
                      <span className="flex items-center space-x-1">
                        <ThumbsUp size={14} />
                        <span>{review.helpful} helpful</span>
                      </span>
                    </div>
                  </div>
                </div>
                
                <div className="flex items-center space-x-2 ml-4">
                  {review.status === 'pending' && (
                    <>
                      <button
                        onClick={() => updateReviewStatus(review.id, 'approved')}
                        className="flex items-center space-x-1 px-3 py-1 bg-green-100 text-green-700 rounded-lg hover:bg-green-200 transition text-sm"
                      >
                        <ThumbsUp size={14} />
                        <span>Approve</span>
                      </button>
                      <button
                        onClick={() => updateReviewStatus(review.id, 'rejected')}
                        className="flex items-center space-x-1 px-3 py-1 bg-red-100 text-red-700 rounded-lg hover:bg-red-200 transition text-sm"
                      >
                        <ThumbsDown size={14} />
                        <span>Reject</span>
                      </button>
                    </>
                  )}
                  <button
                    onClick={() => deleteReview(review.id)}
                    className="p-2 text-red-600 hover:bg-red-50 rounded-lg transition"
                  >
                    <Trash2 size={16} />
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}