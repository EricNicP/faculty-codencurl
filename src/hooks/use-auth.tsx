
"use client";

import { useContext, useEffect } from 'react';
import { 
  createUserWithEmailAndPassword, 
  signInWithEmailAndPassword, 
  signOut,
  updateProfile,
  updateEmail,
  GoogleAuthProvider,
  signInWithPopup,
  signInWithRedirect,
  getRedirectResult,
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

  // Handle the result of the redirect sign-in
  useEffect(() => {
    getRedirectResult(auth)
      .then(async (userCredential) => {
        if (userCredential?.user) {
          const user = userCredential.user;
          const userRef = ref(rtdb, 'admins/' + user.uid);
          const userSnapshot = await get(userRef);

          if (!userSnapshot.exists()) {
            const [firstName, ...lastNameParts] = (user.displayName || "New User").split(" ");
            const lastName = lastNameParts.join(" ");

            await set(userRef, {
              uid: user.uid,
              firstName: firstName || "New",
              lastName: lastName || "User",
              email: user.email || "no-email@unknown.com",
              createdAt: serverTimestamp(),
            });
          }

          toast({
            title: "Sign-in Successful",
            description: "You are now logged in.",
          });
        }
      })
      .catch((error) => {
        if (
          error.code !== 'auth/cancelled-popup-request' &&
          error.code !== 'auth/popup-closed-by-user'
        ) {
          console.error("Google Sign-In Redirect Error:", error);
          toast({
            title: "Sign-in Failed",
            description: `Could not complete sign-in. ${error.message}`,
            variant: "destructive",
          });
        }
      });
  }, [toast]);


  const signup = async (
    email: string, 
    password: string, 
    firstName: string, 
    lastName: string, 
    age?: number, 
    gender?: string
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
        age: age ?? null,
        gender: gender ?? "Not Specified",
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
      // First try with redirect, as it's more reliable in iframes
      await signInWithRedirect(auth, provider);
    } catch (error: any) {
      console.error("Google Sign-In Redirect Initiation Error:", error);
      // Fallback to popup if redirect fails to initiate
      try {
        await signInWithPopup(auth, provider);
      } catch (popupError: any) {
         console.error("Google Sign-In Popup Error:", popupError);
         toast({
            title: "Sign-in Failed",
            description: popupError.message,
            variant: "destructive",
          });
      }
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
