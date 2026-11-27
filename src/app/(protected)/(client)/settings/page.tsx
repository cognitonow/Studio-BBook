'use client';

import { useState, useEffect } from 'react';
import { useFirebase } from '@/context/firebase-context';
import { updateUser } from '@/app/actions/user';
import { getProviderByUserId, updateProvider } from '@/app/actions/providers';
import { useUserStore } from '@/hooks/use-user-store';
import { useProviderStore } from '@/hooks/use-provider-store';
import { User, Provider, UserRole } from '@/lib/types';

export default function SettingsPage() {
  const { user: authUser, loading } = useFirebase();
  const { user, setUser } = useUserStore();
  const { provider, setProvider } = useProviderStore();

  const isProvider = user?.role === UserRole.Provider;

  // State for form fields
  const [name, setName] = useState('');
  const [bio, setBio] = useState('');

  // Effect to sync form state with user data from store
  useEffect(() => {
    if (user) {
      setName(user.name || '');
    }
    if (isProvider && authUser) {
        const fetchProvider = async () => {
            const providerData = await getProviderByUserId(authUser.uid);
            setProvider(providerData);
            setBio(providerData?.bio || '');
        }
        fetchProvider();
    }
  }, [user, isProvider, authUser, setProvider]);

  const handleSave = async () => {
    if (!authUser || !user) return;

    try {
        const updatedUser = await updateUser(user.id, { name });
        if (updatedUser) {
            setUser(updatedUser);
        }

      if (isProvider && provider) {
        const updatedProvider = await updateProvider(provider.id, { bio });
        if (updatedProvider) {
            setProvider(updatedProvider);
        }
      }

      alert('Profile updated successfully');
    } catch (error) {
      console.error('Error updating profile:', error);
      alert('Failed to update profile.');
    }
  };

  if (loading) {
    return <p>Loading...</p>;
  }

  if (!user) {
    return <p>Please log in to manage your settings.</p>;
  }

  return (
    <div className="container mx-auto px-4 py-8">
      <h1 className="text-4xl font-bold mb-6">Settings</h1>
      <div className="space-y-4">
        <div>
          <label htmlFor="name" className="block mb-1">Name</label>
          <input id="name" type="text" value={name} onChange={(e) => setName(e.target.value)} className="p-2 border rounded w-full" />
        </div>
        {isProvider && (
          <div>
            <label htmlFor="bio" className="block mb-1">Bio</label>
            <textarea id="bio" value={bio} onChange={(e) => setBio(e.target.value)} className="p-2 border rounded w-full" />
          </div>
        )}
        <button onClick={handleSave} className="p-2 bg-blue-500 text-white rounded">Save Changes</button>
      </div>
    </div>
  );
}
