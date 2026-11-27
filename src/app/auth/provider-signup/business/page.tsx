
'use client';

import {useState} from 'react';
import {Card, CardContent, CardDescription, CardHeader, CardTitle} from '@/components/ui/card';
import {Button} from '@/components/ui/button';
import {Input} from '@/components/ui/input';
import {Label} from '@/components/ui/label';
import {ArrowRight} from 'lucide-react';
import {useRouter} from 'next/navigation';
import {useProviderSignUpStore} from '@/hooks/use-provider-signup-store';
import {Progress} from '@/components/ui/progress';

export default function BusinessProfilePage() {
  const router = useRouter();
  const {name, location, setBusinessInfo} = useProviderSignUpStore();
  const [formName, setFormName] = useState(name);
  const [loc, setLoc] = useState(location);
  const [error, setError] = useState('');

  const handleNext = () => {
    if (!formName.trim() || !loc.trim()) {
      setError('Both fields are required.');
      return;
    }
    setBusinessInfo({name: formName, location: loc});
    router.push('/auth/provider-signup/services');
  };

  return (
    <div className="container mx-auto flex flex-col items-center justify-center min-h-[calc(100vh-10rem)] py-12 px-4">
      <div className="w-full max-w-lg">
        <Progress value={25} className="mb-4" />
        <Card>
          <CardHeader>
            <CardTitle className="text-2xl font-bold font-headline">Tell us about your business</CardTitle>
            <CardDescription>This information will help build your public profile.</CardDescription>
          </CardHeader>
          <CardContent className="space-y-6">
            <div className="space-y-2">
              <Label htmlFor="business-name">Business Name</Label>
              <Input id="business-name" placeholder="e.g., Chloe's Hair Haven" value={formName} onChange={(e) => setFormName(e.target.value)} />
            </div>
            <div className="space-y-2">
              <Label htmlFor="location">Location</Label>
              <Input id="location" placeholder="e.g., Dublin 8" value={loc} onChange={(e) => setLoc(e.target.value)} />
            </div>
            {error && <p className="text-red-500 text-sm">{error}</p>}
            <Button size="lg" className="w-full" onClick={handleNext}>
              Next
              <ArrowRight className="ml-2 h-4 w-4" />
            </Button>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
