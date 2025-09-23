
"use client";

import { useContext } from 'react';
import { 
  createUserWithEmailAndPassword, 
  signInWithEmailAndPassword, 
  signOut,
  updateProfile
} from 'firebase/auth';
import { auth } from '@/lib/firebase';
import { AuthContext } from '@/context/auth-context';

export const useAuth = () => {
  const context = useContext(AuthContext);

  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }

  const signup = async (email: string, password: string, firstName: string, lastName: string, age: number, gender: string) => {
    const userCredential = await createUserWithEmailAndPassword(auth, email, password);
    if (userCredential.user) {
      const displayName = `${firstName} ${lastName}`.trim();
      await updateProfile(userCredential.user, { displayName });
      // In a real app, you'd save age and gender to a database like Firestore
      console.log(`User ${userCredential.user.uid} signed up with age: ${age} and gender: ${gender}`);
    }
    return userCredential;
  };

  const login = (email: string, password: string) => {
    return signInWithEmailAndPassword(auth, email, password);
  };

  const logout = () => {
    return signOut(auth);
  };

  return { ...context, signup, login, logout };
};

