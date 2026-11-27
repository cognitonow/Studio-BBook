
'use client';

import {useState} from 'react';
import {Button} from '@/components/ui/button';
import {Textarea} from '@/components/ui/textarea';
import {createReview} from '@/app/actions/mutations';
import {Review} from '@/lib/types';
import {Label} from '../ui/label';
import { useUserStore } from '@/hooks/use-user-store';

interface ReviewFormProps {
    bookingId: string;
    providerId: string;
    onReviewSubmitted: (review: Review) => void;
}

type ReviewData = Omit<Review, 'id' | 'createdAt'>;

export function ReviewForm({bookingId, providerId, onReviewSubmitted}: ReviewFormProps) {
  const [rating, setRating] = useState(0);
  const [comment, setComment] = useState('');
  const { user } = useUserStore();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!user) {
        // Handle the case where the user is not logged in
        return;
    }

    const reviewData: ReviewData = {
      bookingId,
      providerId,
      rating,
      comment,
      clientId: user.id,
      author: user.name,
    };

    try {
      const newReview = await createReview(reviewData);
      onReviewSubmitted(newReview);
      setRating(0);
      setComment('');
    } catch (error) {
      console.error('Failed to submit review:', error);
      // Handle error state in UI
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div>
        <Label id="rating-label">Rating</Label>
        <div role="group" aria-labelledby="rating-label">
          {[1, 2, 3, 4, 5].map((star) => (
            <button key={star} type="button" onClick={() => setRating(star)} className={`text-2xl ${star <= rating ? 'text-yellow-400' : 'text-gray-300'}`}>
                            ★
            </button>
          ))}
        </div>
      </div>
      <div className="space-y-2">
        <Label htmlFor="comment">Comment</Label>
        <Textarea id="comment" value={comment} onChange={(e) => setComment(e.target.value)} />
      </div>
      <Button type="submit">Submit Review</Button>
    </form>
  );
}
