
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
import { auth, rtdb } from '@/lib/firebase';
import { AuthContext } from '@/context/auth-context';
import { ref, set, serverTimestamp, update, get } from 'firebase/database';
import { useToast } from './use-toast';

interface UserProfileData {
  firstName: string;
  lastName: string;
  email: string;
}

export const useAuth = () => {
  const context = useContext(AuthContext);
  const { toast } = useToast();

  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  
  const { user, loading } = context;

  const signup = async (
    email: string, 
    password: string, 
    firstName: string, 
    lastName: string, 
  ) => {
    const userCredential = await createUserWithEmailAndPassword(auth, email, password);
    const user = userCredential.user;

    if (user) {
      const displayName = `${firstName || "New"} ${lastName || "User"}`.trim();
      await updateProfile(user, { displayName });

      const userRef = ref(rtdb, 'admins/' + user.uid);
      await set(userRef, {
        uid: user.uid,
        firstName: firstName || "New",
        lastName: lastName || "User",
        email: user.email || email || "no-email@unknown.com",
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
    try {
      const userCredential = await signInWithPopup(auth, provider);
      const user = userCredential.user;
      
      const userRef = ref(rtdb, 'admins/' + user.uid);
      const userSnapshot = await get(userRef);

      if (!userSnapshot.exists()) {
        const [firstName, ...lastNameParts] = (user.displayName || 'New User').split(' ');
        const lastName = lastNameParts.join(' ');
        
        await set(userRef, {
          uid: user.uid,
          firstName: firstName || 'New',
          lastName: lastName || 'User',
          email: user.email || 'no-email@unknown.com',
          createdAt: serverTimestamp(),
        });
      }

      toast({
        title: 'Sign-in Successful',
        description: 'You are now logged in.',
      });
    } catch (error: any) {
      if (
        error.code === 'auth/cancelled-popup-request' ||
        error.code === 'auth/popup-closed-by-user'
      ) {
        // User intentionally closed the popup, so we don't show an error.
        return;
      }
      
      let description = "An unexpected error occurred with Google Sign-in.";
      if (error.code === 'auth/unauthorized-domain') {
        description = "This app's domain is not authorized for sign-in. Please add it to the authorized domains in your Firebase project's authentication settings.";
      } else {
        description = error.message || description;
      }
      
      toast({
        title: "Sign-in Failed",
        description: description,
        variant: "destructive",
      });
    }
  };

  const logout = () => {
    return signOut(auth);
  };
  
  const updateUserProfile = async (data: Partial<UserProfileData>) => {
    if (!user) {
      throw new Error("Not authenticated");
    }

    const newDisplayName = `${data.firstName || ""} ${data.lastName || ""}`.trim();

    if (newDisplayName) {
      await updateProfile(user, { displayName: newDisplayName });
    }

    if (data.email && data.email !== user.email) {
      await updateEmail(user, data.email);
    }
    
    const userRef = ref(rtdb, 'admins/' + user.uid);
    const updates: { [key: string]: any } = {};
    if (data.firstName) updates.firstName = data.firstName;
    if (data.lastName) updates.lastName = data.lastName;
    if (data.email) updates.email = data.email;
    updates.updatedAt = serverTimestamp();
    
    await update(userRef, updates);
  };

  return { ...context, signup, login, logout, updateUserProfile, signInWithGoogle };
};
