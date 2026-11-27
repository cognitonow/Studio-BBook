
'use client';

import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from '@/components/ui/alert-dialog';


interface CancelBookingDialogProps {
    children: React.ReactNode;
    onConfirm: () => void;
}

export function CancelBookingDialog({children, onConfirm}: CancelBookingDialogProps) {
  const handleConfirm = () => {
    console.log('CancelBookingDialog: Confirmed cancellation.');
    onConfirm();
  };

  return (
    <AlertDialog>
      <AlertDialogTrigger asChild>
        {children}
      </AlertDialogTrigger>
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>Are you absolutely sure?</AlertDialogTitle>
          <AlertDialogDescription>
            This action cannot be undone. This will permanently cancel your appointment
            and you may be subject to a cancellation fee according to the provider&apos;s policy.
          </AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogCancel onClick={() => console.log('CancelBookingDialog: Clicked Go Back')}>Go Back</AlertDialogCancel>
          <AlertDialogAction onClick={handleConfirm}>
            Yes, Cancel Booking
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}
