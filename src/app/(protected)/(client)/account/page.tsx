'use client';

import {useState, useEffect, ChangeEvent} from 'react';
import {useUserStore} from '@/hooks/use-user-store';
import {Button} from '@/components/ui/button';
import {Input} from '@/components/ui/input';
import {Label} from '@/components/ui/label';
import {doc, setDoc} from 'firebase/firestore';
import {db, auth} from '@/lib/firebase';
import {updateProfile} from 'firebase/auth';

export default function AccountPage() {
  const {user, setUser} = useUserStore();
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [isSaving, setIsSaving] = useState(false);

  useEffect(() => {
    if (user) {
      setName(user.name || '');
      setEmail(user.email || '');
    }
  }, [user]);

  const handleSave = async () => {
    if (user && auth.currentUser) {
      setIsSaving(true);
      try {
        // Update the profile in Firebase Authentication
        await updateProfile(auth.currentUser, {displayName: name});

        // Update the user document in Firestore
        const userRef = doc(db, 'users', user.uid);
        await setDoc(userRef, {name: name}, {merge: true});

        // Update the local user store to reflect the changes immediately
        const updatedUser = {...user, name};
        setUser(updatedUser);

        alert('Profile saved!');
      } catch (error) {
        console.error('Error saving profile:', error);
        alert('Failed to save profile.');
      } finally {
        setIsSaving(false);
      }
    }
  };

  if (!user) {
    return <div>Please log in to view your account details.</div>;
  }

  return (
    <div className="container mx-auto px-4 py-8">
      <h1 className="text-4xl font-bold mb-6">My Account</h1>
      <div className="space-y-4 max-w-md">
        <div>
          <Label htmlFor="name">Name</Label>
          <Input id="name" type="text" value={name} onChange={(e: ChangeEvent<HTMLInputElement>) => setName(e.target.value)} />
        </div>
        <div>
          <Label htmlFor="email">Email</Label>
          <Input id="email" type="email" value={email} disabled />
        </div>
        <Button onClick={handleSave} disabled={isSaving}>
          {isSaving ? 'Saving...' : 'Save Changes'}
        </Button>
      </div>
    </div>
  );
}
