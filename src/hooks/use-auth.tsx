
"use client";

import { useContext } from 'react';
import { 
  createUserWithEmailAndPassword, 
  signInWithEmailAndPassword, 
  signOut,
  updateProfile,
  updateEmail,
  GoogleAuthProvider,
  signInWithPopup,
} from 'firebase/auth';
import { auth, db } from '@/lib/firebase';
import { AuthContext } from '@/context/auth-context';
import { doc, setDoc, serverTimestamp, updateDoc, getDoc } from 'firebase/firestore';

interface UserProfileData {
  firstName: string;
  lastName: string;
  email: string;
}

export const useAuth = () => {
  const context = useContext(AuthContext);

  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  
  const { user } = context;

  const signup = async (email: string, password: string, firstName: string, lastName: string, age: number, gender: string) => {
    const userCredential = await createUserWithEmailAndPassword(auth, email, password);
    const user = userCredential.user;
    if (user) {
      const displayName = `${firstName} ${lastName}`.trim();
      await updateProfile(user, { displayName });
      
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
  
  const signInWithGoogle = async () => {
    const provider = new GoogleAuthProvider();
    // Explicitly setting the auth domain for the provider.
    // This can help resolve issues in specific hosting environments.
    provider.setCustomParameters({
      'auth_domain': 'studio-4085586342-b0a88.firebaseapp.com'
    });
    
    const userCredential = await signInWithPopup(auth, provider);
    const user = userCredential.user;

    // Check if user already exists in Firestore
    const userDocRef = doc(db, 'admins', user.uid);
    const userDoc = await getDoc(userDocRef);

    if (!userDoc.exists()) {
      // New user, create a document in 'admins'
      const [firstName, ...lastNameParts] = user.displayName?.split(' ') || ['', ''];
      const lastName = lastNameParts.join(' ');
      
      await setDoc(userDocRef, {
        uid: user.uid,
        firstName,
        lastName,
        email: user.email,
        createdAt: serverTimestamp(),
      });
    }
    return userCredential;
  };

  const logout = () => {
    return signOut(auth);
  };
  
  const updateUserProfile = async (data: Partial<UserProfileData>) => {
    if (!user) {
      throw new Error("Not authenticated");
    }

    const newDisplayName = `${data.firstName} ${data.lastName}`.trim();

    // Update Firebase Auth profile
    await updateProfile(user, {
      displayName: newDisplayName,
    });
    
    if (data.email && data.email !== user.email) {
        await updateEmail(user, data.email);
    }

    // Update Firestore document
    const userDocRef = doc(db, 'admins', user.uid);
    await updateDoc(userDocRef, {
      firstName: data.firstName,
      lastName: data.lastName,
      email: data.email,
    });
  };

  return { ...context, signup, login, logout, updateUserProfile, signInWithGoogle };
};
