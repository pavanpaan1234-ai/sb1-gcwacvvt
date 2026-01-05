import { useState, useEffect } from 'react';
import { supabase } from '../../lib/supabase';
import { Star, Check, X, AlertTriangle } from 'lucide-react';

interface ReviewsProps {
  activeTab: string;
}

export function Reviews({ activeTab }: ReviewsProps) {
  const [reviews, setReviews] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    loadReviews();
  }, [activeTab]);

  const loadReviews = async () => {
    setLoading(true);
    let query = supabase
      .from('reviews')
      .select('*, products(name, image_url), profiles(full_name, email)');

    if (activeTab === 'pending-reviews') {
      query = query.eq('status', 'pending');
    }

    const { data } = await query.order('created_at', { ascending: false });
    if (data) setReviews(data);
    setLoading(false);
  };

  const updateStatus = async (reviewId: string, status: string) => {
    await supabase
      .from('reviews')
      .update({ status })
      .eq('id', reviewId);
    loadReviews();
  };

  const renderStars = (rating: number) => {
    return (
      <div className="flex space-x-1">
        {[1, 2, 3, 4, 5].map((star) => (
          <Star
            key={star}
            size={16}
            className={star <= rating ? 'fill-yellow-400 text-yellow-400' : 'text-gray-300'}
          />
        ))}
      </div>
    );
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-96">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  return (
    <div className="p-6">
      <div className="space-y-4">
        {reviews.map((review) => (
          <div key={review.id} className="bg-white rounded-xl p-6 shadow-sm border border-gray-100">
            <div className="flex items-start justify-between mb-4">
              <div className="flex items-start space-x-4">
                {review.products?.image_url && (
                  <img
                    src={review.products.image_url}
                    alt={review.products.name}
                    className="w-16 h-16 object-cover rounded"
                  />
                )}
                <div>
                  <h3 className="font-bold text-gray-900">{review.title}</h3>
                  <p className="text-sm text-gray-600">{review.products?.name}</p>
                  <div className="flex items-center space-x-3 mt-2">
                    {renderStars(review.rating)}
                    <span className="text-sm text-gray-500">
                      by {review.profiles?.full_name || 'Anonymous'}
                    </span>
                  </div>
                </div>
              </div>
              <span className={`px-3 py-1 rounded-full text-xs font-medium ${
                review.status === 'approved' ? 'bg-green-100 text-green-800' :
                review.status === 'rejected' ? 'bg-red-100 text-red-800' :
                review.status === 'spam' ? 'bg-orange-100 text-orange-800' :
                'bg-yellow-100 text-yellow-800'
              }`}>
                {review.status}
              </span>
            </div>

            <p className="text-gray-700 mb-4">{review.comment}</p>

            <div className="flex items-center justify-between pt-4 border-t">
              <p className="text-sm text-gray-500">
                {new Date(review.created_at).toLocaleDateString()}
              </p>
              <div className="flex space-x-2">
                {review.status !== 'approved' && (
                  <button
                    onClick={() => updateStatus(review.id, 'approved')}
                    className="flex items-center space-x-1 px-3 py-2 bg-green-50 text-green-600 rounded-lg hover:bg-green-100 transition"
                  >
                    <Check size={16} />
                    <span>Approve</span>
                  </button>
                )}
                {review.status !== 'rejected' && (
                  <button
                    onClick={() => updateStatus(review.id, 'rejected')}
                    className="flex items-center space-x-1 px-3 py-2 bg-red-50 text-red-600 rounded-lg hover:bg-red-100 transition"
                  >
                    <X size={16} />
                    <span>Reject</span>
                  </button>
                )}
                {review.status !== 'spam' && (
                  <button
                    onClick={() => updateStatus(review.id, 'spam')}
                    className="flex items-center space-x-1 px-3 py-2 bg-orange-50 text-orange-600 rounded-lg hover:bg-orange-100 transition"
                  >
                    <AlertTriangle size={16} />
                    <span>Mark Spam</span>
                  </button>
                )}
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
