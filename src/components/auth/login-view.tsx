'use client';

import { useState } from 'react';
import { useFirebase } from '@/context/firebase-context';
import { signInWithEmailAndPassword } from 'firebase/auth';
import { AuthForm } from './auth-form';
import { toast } from 'sonner';

interface LoginViewProps {
  onSignupClick: () => void;
}

export function LoginView({ onSignupClick }: LoginViewProps) {
  const { auth } = useFirebase();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [isLoading, setLoading] = useState(false);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!auth) {
      toast.error('Authentication service is not ready.');
      return;
    }
    setLoading(true);
    try {
      await signInWithEmailAndPassword(auth, email, password);
      toast.success('Logged in successfully!');
    } catch (error: any) {
      console.error("Login failed:", error);
      toast.error(error.message || 'Failed to log in.');
    } finally {
      setLoading(false);
    }
  };

  const fields = [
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
      placeholder: 'Your password',
      value: password,
      onChange: (e: React.ChangeEvent<HTMLInputElement>) => setPassword(e.target.value)
    }
  ];

  return (
    <AuthForm 
      title="Welcome Back!"
      subtitle="Enter your credentials to access your account"
      fields={fields}
      submitButtonText="Login"
      onSubmit={handleLogin}
      isLoading={isLoading}
      footerText="Don't have an account?"
      footerLinkText="Sign up"
      onFooterLinkClick={onSignupClick}
    />
  );
}
