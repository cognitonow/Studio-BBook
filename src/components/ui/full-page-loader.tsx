
'use client';

import {Loader2} from 'lucide-react';

export const FullPageLoader = () => {
  return (
    <div className="flex items-center justify-center h-screen w-screen">
      <Loader2 className="h-8 w-8 animate-spin text-primary" />
    </div>
  );
};
