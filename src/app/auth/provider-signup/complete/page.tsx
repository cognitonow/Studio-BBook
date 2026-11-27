'use client';

import {useEffect, useState} from 'react';
import {Card, CardContent, CardDescription, CardHeader, CardTitle} from '@/components/ui/card';
import {Button} from '@/components/ui/button';
import {ArrowRight, CheckCircle, AlertTriangle, Loader2} from 'lucide-react';
import {useRouter} from 'next/navigation';
import {useProviderSignUpStore} from '@/hooks/use-provider-signup-store';
import {useUserStore} from '@/hooks/use-user-store';
import {createProviderProfile} from '@/app/actions/create-provider-profile';
import {Location, ServiceCategoryEnum, UserRole, Provider} from '@/lib/types';

function formatLocation(location: Location | string): string {
    if (typeof location === 'string') {
        return location;
    }
    if (!location) return '';
    return `${location.city}, ${location.state}`.trim();
}

export default function CompletionPage() {
  const router = useRouter();
  const {user} = useUserStore();
  const providerData = useProviderSignUpStore();
  const {reset: resetProviderData} = useProviderSignUpStore();

  const [status, setStatus] = useState('loading'); // loading, success, error
  const [errorMessage, setErrorMessage] = useState('');

  useEffect(() => {
    if (user?.uid && status === 'loading') {
      const saveProfile = async () => {
        try {
          if (!providerData.name || !providerData.location || !providerData.services.length || !providerData.bio) {
            setErrorMessage('It looks like some information is missing. Please go back and complete all required fields.');
            setStatus('error');
            return;
          }
          
          let location: Location;
          if (typeof providerData.location === 'string') {
            const parts = providerData.location.split(',').map(s => s.trim());
            if (parts.length < 2 || !parts[0] || !parts[1]) {
              setErrorMessage('Invalid location format. Please provide location as "city, state".');
              setStatus('error');
              return;
            }
            const [city, state] = parts;
            location = { id: 'temp-id', lat: 0, lng: 0, address: '', city, state };
          } else {
            location = providerData.location as Location;
          }

          const dataToSave: Omit<Provider, 'id' | 'userId'> = {
            name: providerData.name,
            bio: providerData.bio,
            email: user.email || '',
            profilePictureUrl: user.profilePictureUrl || '',
            rating: 0,
            reviewCount: 0,
            isPublic: true,
            isFeatured: false,
            specialties: [],
            locations: [location],
            services: providerData.services, 
            badges: [],
            portfolio: [],
            reviews: [],
          };

          const result = await createProviderProfile(user.uid, dataToSave);

          if (result) {
            setStatus('success');
            resetProviderData(); // Clear the store on success
          } else {
            setErrorMessage('An unexpected error occurred while creating your profile.');
            setStatus('error');
          }
        } catch (error: any) {
          console.error('Failed to save profile:', error);
          setErrorMessage(error.message || 'An unexpected error occurred.');
          setStatus('error');
        }
      };

      saveProfile();
    }
  }, [user, providerData, resetProviderData, status]);

  const handleGoToDashboard = () => {
    router.push('/dashboard');
  };

  const handleGoBack = () => {
    router.back();
  };

  return (
    <div className="container mx-auto flex flex-col items-center justify-center min-h-[calc(100vh-10rem)] py-12 px-4">
      <Card className="w-full max-w-lg text-center">
        <CardHeader>
          {status === 'loading' && <Loader2 className="w-12 h-12 text-primary animate-spin mx-auto mb-4" />}
          {status === 'success' && <CheckCircle className="w-12 h-12 text-green-600 mx-auto mb-4" />}
          {status === 'error' && <AlertTriangle className="w-12 h-12 text-red-600 mx-auto mb-4" />}

          <CardTitle className="text-2xl font-bold font-headline">
            {status === 'loading' && 'Finalizing your profile...'}
            {status === 'success' && 'You\'re All Set!'}
            {status === 'error' && 'Something Went Wrong'}
          </CardTitle>
          <CardDescription>
            {status === 'loading' && 'Please wait while we set up your provider account. This won\'t take long.'}
            {status === 'success' && 'Your profile has been successfully created. You can now manage your services and availability from your dashboard.'}
            {status === 'error' && (errorMessage || 'We couldn\'t save your profile. Please try again later or contact support.')}
          </CardDescription>
        </CardHeader>
        <CardContent>
          {status === 'success' && (
            <Button size="lg" className="w-full" onClick={handleGoToDashboard}>
              Go to My Dashboard
              <ArrowRight className="ml-2 h-4 w-4" />
            </Button>
          )}
          {status === 'error' && (
            <Button size="lg" className="w-full" onClick={handleGoBack}>
              Go Back and Correct
            </Button>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
