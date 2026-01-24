// This is an illustrative example for a hypothetical Student Panel app.
// It shows the key functions for connecting to the shared Firebase Realtime Database.
'use client';

import { initializeApp, getApps, getApp } from "firebase/app";
import { getAuth, createUserWithEmailAndPassword, onAuthStateChanged, User } from "firebase/auth";
import { getDatabase, ref, set, push } from "firebase/database";
import { getStorage, ref as storageRef, uploadBytes, getDownloadURL } from "firebase/storage";
import { useState, useEffect } from "react";

// 1. Use the EXACT SAME Firebase config from your Faculty Hub
const firebaseConfig = {
  apiKey: "AIzaSyDu6EjTMcY4w34MdB-0ZAd8UY0g2Enn2Xg",
  authDomain: "studio-4085586342-b0a88.firebaseapp.com",
  projectId: "studio-4085586342-b0a88",
  storageBucket: "studio-4085586342-b0a88.appspot.com",
  messagingSenderId: "82115685177",
  appId: "1:82115685177:web:b56dd5c96c9f52276d56e8",
  databaseURL: "https://studio-4085586342-b0a88-default-rtdb.firebaseio.com"
};

// Initialize Firebase
const app = !getApps().length ? initializeApp(firebaseConfig) : getApp();
const auth = getAuth(app);
const rtdb = getDatabase(app);
const storage = getStorage(app);

// 2. Handle Student Registration and Profile Creation
async function handleStudentRegistration(email, password, fullName, interests, phone) {
    try {
        const userCredential = await createUserWithEmailAndPassword(auth, email, password);
        const user = userCredential.user;

        if (user) {
            // This is where the student's profile is saved to the `/users` path
            const userRef = ref(rtdb, `users/${user.uid}`);
            await set(userRef, {
                email: user.email,
                fullName: fullName,
                interests: interests, // e.g., ["AI", "Web Dev"]
                phone: phone,
            });
            console.log("Student registered and profile created!");
            return user;
        }
    } catch (error) {
        console.error("Student registration failed:", error);
    }
}


// 3. Handle Activity/Certificate Submission (without proof)
async function handleActivitySubmission(user, activityData) {
    if (!user) {
        console.error("You must be logged in to submit an activity.");
        return;
    }

    try {
        // This creates a new entry in `/participated_events`
        const participatedEventsRef = ref(rtdb, 'participated_events');
        const newEventRef = push(participatedEventsRef);

        await set(newEventRef, {
            uid: user.uid, // CRITICAL: Include the student's ID
            title: activityData.title,
            type: activityData.type,
            date: new Date().toISOString().split('T')[0], // Use current date
            description: activityData.description,
            status: "Not-Verified", // CRITICAL: Always starts as Not-Verified
            // ... any other fields like 'keywords', 'image', etc.
        });

        console.log("Activity submitted for verification!");
        // This submission will now automatically appear in the Faculty Hub
    } catch (error) {
        console.error("Failed to submit activity:", error);
    }
}

// 4. Handle Activity with Proof Upload
async function handleActivitySubmissionWithProof(user, activityData, proofFile) {
    if (!user) {
        console.error("You must be logged in to submit an activity.");
        return;
    }
    if (!proofFile) {
        console.error("A proof file is required for this submission.");
        return;
    }

    try {
        // A. Upload the proof file to Firebase Storage
        // We create a unique path for each student's uploads to keep things organized.
        const proofPath = `proofs/${user.uid}/${Date.now()}_${proofFile.name}`;
        const fileRef = storageRef(storage, proofPath);
        const uploadResult = await uploadBytes(fileRef, proofFile);
        
        // B. Get the public download URL for the uploaded file
        const downloadURL = await getDownloadURL(uploadResult.ref);

        // C. Save the activity data, including the new proof URL, to the Realtime Database
        const participatedEventsRef = ref(rtdb, 'participated_events');
        const newEventRef = push(participatedEventsRef);

        await set(newEventRef, {
            uid: user.uid,
            title: activityData.title,
            type: activityData.type,
            date: new Date().toISOString().split('T')[0],
            description: activityData.description,
            status: "Not-Verified",
            proofUrl: downloadURL, // CRITICAL: Store the file URL
        });

        console.log("Activity with proof submitted! URL:", downloadURL);
    } catch (error) {
        console.error("Failed to submit activity with proof:", error);
    }
}


// Example React Component for a Student Panel
export default function StudentPanelExample() {
    const [currentUser, setCurrentUser] = useState<User | null>(null);

    useEffect(() => {
        const unsubscribe = onAuthStateChanged(auth, (user) => {
            setCurrentUser(user);
        });
        return () => unsubscribe();
    }, []);

    // Dummy functions to simulate student actions
    const registerExample = () => {
        handleStudentRegistration(
            "student@example.com",
            "password123",
            "Jane Doe",
            ["Data Science", "Photography"],
            "555-123-4567"
        );
    };

    const submitExample = () => {
        if (currentUser) {
            handleActivitySubmission(currentUser, {
                title: "Advanced React Workshop",
                type: "Conferences and workshops attended",
                description: "A deep dive into modern React patterns and performance."
            });
        } else {
            alert("Please register and log in first!");
        }
    };
    
    const submitWithProofExample = () => {
        if (currentUser) {
            // This is a dummy file object. In a real app,
            // this would come from an <input type="file" />
            const dummyFile = new File(["dummy content"], "certificate.pdf", { type: "application/pdf" });
            
            handleActivitySubmissionWithProof(currentUser, {
                title: "Advanced Firebase Workshop",
                type: "Conferences and workshops attended",
                description: "A workshop on integrating Firebase Storage for file uploads."
            }, dummyFile);
        } else {
            alert("Please register and log in first!");
        }
    };

    return (
        <div>
            <h1>Student Panel Logic Example</h1>
            <p>This component demonstrates the core functions for a student panel.</p>
            <p>Open your browser console to see log messages.</p>
            <button onClick={registerExample}>Simulate Student Registration</button>
            <button onClick={submitExample}>Simulate Activity Submission</button>
            <button onClick={submitWithProofExample}>Simulate Submission with Proof</button>
        </div>
    );
}
