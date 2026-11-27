
'use client';

import {Card, CardContent, CardHeader, CardTitle, CardDescription} from '@/components/ui/card';
import {Button} from '@/components/ui/button';
import {ArrowRight} from 'lucide-react';
import {useRouter} from 'next/navigation';

export default function AuthSelectionPage() {
  const router = useRouter();

  const handleSelection = (role: 'client' | 'provider') => {
    console.log(`AuthSelectionPage: Role selected - ${role}. Navigating to form.`);
    router.push(`/auth/form?role=${role}`);
  };

  return (
    <div className="container mx-auto flex flex-col items-center justify-center min-h-[calc(100vh-10rem)] py-12 px-4">
      <div className="text-center mb-12">
        <h1 className="text-4xl font-bold font-headline tracking-tighter sm:text-5xl md:text-6xl">
          What are you looking for?
        </h1>
      </div>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-8 w-full max-w-4xl">
        <Card className="flex flex-col text-center shadow-lg hover:shadow-primary/20 transition-shadow duration-300">
          <CardHeader>
            <CardTitle className="text-3xl font-bold">I&apos;m a Beauty Pro</CardTitle>
            <CardDescription className="text-lg">
              A place to list my services and grow my business.
            </CardDescription>
          </CardHeader>
          <CardContent className="flex-grow flex flex-col justify-end">
            <Button size="lg" onClick={() => handleSelection('provider')}>
              Start Offering Services
              <ArrowRight className="ml-2 h-5 w-5" />
            </Button>
          </CardContent>
        </Card>
        <Card className="flex flex-col text-center shadow-lg hover:shadow-primary/20 transition-shadow duration-300">
          <CardHeader>
            <CardTitle className="text-3xl font-bold">I&apos;m a Beauty Booker</CardTitle>
            <CardDescription className="text-lg">
              A talented Beauty Pro for my next appointment.
            </CardDescription>
          </CardHeader>
          <CardContent className="flex-grow flex flex-col justify-end">
            <Button size="lg" onClick={() => handleSelection('client')}>
              Start Booking
              <ArrowRight className="ml-2 h-5 w-5" />
            </Button>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
