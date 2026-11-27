'use client';

import {Card, CardContent, CardHeader, CardTitle} from '@/components/ui/card';
import {Review} from '@/lib/types';
import {Star} from 'lucide-react';

interface ReviewCardProps {
    review: Review;
}

export function ReviewCard({review}: ReviewCardProps) {
  return (
    <Card>
      <CardHeader className="flex flex-row items-center justify-between">
        <CardTitle className="text-lg">{review.author}</CardTitle>
        <div className="flex items-center">
          {[1, 2, 3, 4, 5].map((star) => (
            <Star key={star} size={16} className={star <= review.rating ? 'text-yellow-400 fill-yellow-400' : 'text-gray-300'} />
          ))}
        </div>
      </CardHeader>
      <CardContent>
        <p className="text-gray-600">{review.comment}</p>
        <p className="text-sm text-gray-400 mt-2">{new Date(review.createdAt).toLocaleDateString()}</p>
      </CardContent>
    </Card>
  );
}
