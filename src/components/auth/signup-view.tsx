'use client';

import { useState } from 'react';
import { useFirebase } from '@/context/firebase-context';
import { createUserWithEmailAndPassword } from 'firebase/auth';
import { doc, setDoc } from 'firebase/firestore';
import { AuthForm } from './auth-form';
import { toast } from 'sonner';

interface SignupViewProps {
  onLoginClick: () => void;
}

export function SignupView({ onLoginClick }: SignupViewProps) {
  const { auth, db } = useFirebase();
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [isLoading, setLoading] = useState(false);

  const handleSignup = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!auth || !db) {
      toast.error('Authentication service is not ready.');
      return;
    }
    setLoading(true);
    try {
      const userCredential = await createUserWithEmailAndPassword(auth, email, password);
      const user = userCredential.user;
      
      await setDoc(doc(db, "users", user.uid), {
        uid: user.uid,
        name,
        email,
        role: 'client', // Default role
        createdAt: new Date(),
        onboardingCompleted: false,
      });

      toast.success('Account created successfully!');
    } catch (error: any) {
      console.error("Signup failed:", error);
      toast.error(error.message || 'Failed to create account.');
    } finally {
      setLoading(false);
    }
  };

  const fields = [
    {
      id: 'name',
      type: 'text',
      label: 'Name',
      placeholder: 'Your Name',
      value: name,
      onChange: (e: React.ChangeEvent<HTMLInputElement>) => setName(e.target.value)
    },
    {
      id: 'email',
      type: 'email',
      label: 'Email',
      placeholder: 'm@example.com',
      value: email,
      onChange: (e: React.ChangeEvent<HTMLInputElement>) => setEmail(e.target.value)
    },
    {
      id: 'password',
      type: 'password',
      label: 'Password',
      placeholder: 'Create a password',
      value: password,
      onChange: (e: React.ChangeEvent<HTMLInputElement>) => setPassword(e.target.value)
    }
  ];

  return (
    <AuthForm 
      title="Create an Account"
      subtitle="Start your journey with us today"
      fields={fields}
      submitButtonText="Sign Up"
      onSubmit={handleSignup}
      isLoading={isLoading}
      footerText="Already have an account?"
      footerLinkText="Log in"
      onFooterLinkClick={onLoginClick}
    />
  );
}
