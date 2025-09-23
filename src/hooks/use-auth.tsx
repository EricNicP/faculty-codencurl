
"use client";

import { useContext } from 'react';
import { 
  createUserWithEmailAndPassword, 
  signInWithEmailAndPassword, 
  signOut,
  updateProfile
} from 'firebase/auth';
import { auth, db } from '@/lib/firebase';
import { AuthContext } from '@/context/auth-context';
import { doc, setDoc, serverTimestamp } from 'firebase/firestore';

export const useAuth = () => {
  const context = useContext(AuthContext);

  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }

  const signup = async (email: string, password: string, firstName: string, lastName: string, age: number, gender: string) => {
    const userCredential = await createUserWithEmailAndPassword(auth, email, password);
    const user = userCredential.user;
    if (user) {
      const displayName = `${firstName} ${lastName}`.trim();
      await updateProfile(user, { displayName });
      
      // Store additional user info in Firestore
      await setDoc(doc(db, "admins", user.uid), {
        uid: user.uid,
        firstName,
        lastName,
        email: user.email,
        age,
        gender,
        createdAt: serverTimestamp(),
      });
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
