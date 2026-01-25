
"use client";

import { useState } from "react";
import { rtdb } from "@/lib/firebase";
import { ref, set } from "firebase/database";
import { Button } from "@/components/ui/button";
import { useAuth } from "@/hooks/use-auth";
import { useToast } from "@/hooks/use-toast";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Loader2 } from "lucide-react";

// New data structure provided by user
const dbData = {
  "events": {
    "-O_qtY4J148vLP32fr5P": {
      "date": "2025-09-24",
      "description": "A workshop on AI and Machine Learning.",
      "image": "",
      "keywords": [ "AI", "ML" ],
      "noOfAttendees": 3,
      "title": "AI Workshop 2025",
      "type": "Conferences and workshops attended"
    }
  },
  "participated_events": {
    "-O_quwOqHMZo4lwVUQn_": {
      "date": "2025-09-24",
      "description": "A workshop on AI and Machine Learning.",
      "image": "",
      "keywords": [ "AI", "ML" ],
      "status": "Verified",
      "title": "AI Workshop 2025",
      "type": "Conferences and workshops attended",
      "uid": "NUxHmVwkAghPP9nGKBbqYDJUD6k1",
      "proofUrl": "https://www.w3.org/WAI/ER/tests/xhtml/testfiles/resources/pdf/dummy.pdf"
    },
    "-O_rqO8XD-EygP05V3EM": {
      "date": "2025-09-09",
      "description": "cds",
      "image": "",
      "keywords": [ "csd" ],
      "status": "Not-Verified",
      "title": "xyz",
      "type": "Conferences and workshops attended",
      "uid": "NUxHmVwkAghPP9nGKBbqYDJUD6k1"
    }
  },
  "users": {
    "DILh67zpVAbhChmohSB9zD83mNW2": {
      "email": "xyz@gmail.com",
      "fullName": "xyz",
      "interests": [ "AI Ml" ],
      "phone": "1234567899"
    },
    "NUxHmVwkAghPP9nGKBbqYDJUD6k1": {
      "email": "abc@gmail.com",
      "fullName": "abc",
      "interests": [ "AI", "ML", "Web Tech" ],
      "phone": "1234567899"
    },
    "bfTp6HMoOddlFvmrGhEUxaADdG02": {
      "email": "raj@gmail.com",
      "fullName": "raj",
      "interests": [ "AIML", "Web3", "Blockchain" ],
      "phone": "1234567899"
    }
  },
 "attendance":{
		"s1":{
        "name": "abc",
        "email": "abc@gmail.com",
        "sub1": 85,
        "sub2": 87,
        "sub3": 52,
        "sub4": 96,
        "sub5": 81,
        "avg_percentage": 80.2
    },
    "s2":{
        "name": "xyz",
        "email": "xyz@gmail.com",
        "sub1": 84,
        "sub2": 72,
        "sub3": 97,
        "sub4": 99,
        "sub5": 96,
        "avg_percentage": 89.6
    }
	},
  "gpa":{
    "s1": {
      "sem-1": 8.2, "sem-2": 7.8, "sem-3": 8.5, "sem-4": 8.0, "sem-5": 8.8, "sem-6": 9.0, "sem-7": 8.7, "sem-8": 9.1,
      "gpa": 8.5,
      "email": "abc@gmail.com"
    },
    "s2": {
      "sem-1": 7.5, "sem-2": 7.2, "sem-3": 7.9, "sem-4": 7.7, "sem-5": 8.1, "sem-6": 8.5, "sem-7": 8.3, "sem-8": 8.8,
      "gpa": 7.9,
      "email": "xyz@gmail.com"
    }
  },
  "student_notifications": {
    "NUxHmVwkAghPP9nGKBbqYDJUD6k1": {
      "-O_dummyNotificationId": {
        "type": "badge_awarded",
        "message": "Congratulations! You've been awarded the \\"Star Student\\" badge.",
        "timestamp": 1672531200000,
        "read": false,
        "badgeName": "Star Student",
        "badgeIcon": "Star"
      }
    }
  }
};


export default function SeedDatabase() {
  const { user } = useAuth();
  const { toast } = useToast();
  const [isSeeding, setIsSeeding] = useState(false);

  const handleSeed = async () => {
    if (!user) {
      toast({
        title: "Authentication Error",
        description: "You must be logged in to seed the database.",
        variant: "destructive",
      });
      return;
    }
    setIsSeeding(true);

    try {
      const dbRef = ref(rtdb);
      
      // Create a deep copy to avoid modifying the original dbData object
      const dataToSeed = JSON.parse(JSON.stringify(dbData));

      // Ensure the 'admins' node exists
      if (!dataToSeed.admins) {
        dataToSeed.admins = {};
      }

      // Add the current logged-in user as an admin to the data being seeded
      const [firstName, ...lastNameParts] = (user.displayName || 'Admin User').split(' ');
      const lastName = lastNameParts.join(' ');
      
      dataToSeed.admins[user.uid] = {
        uid: user.uid,
        email: user.email,
        firstName: firstName,
        lastName: lastName,
      };

      await set(dbRef, dataToSeed);

      toast({
        title: "Database Seeded",
        description: "Sample data has been added and your admin permissions are preserved.",
      });
    } catch (error) {
      console.error("Error seeding database:", error);
      toast({
        title: "Seeding Failed",
        description: "Could not add sample data to the database. Check the console for errors.",
        variant: "destructive",
      });
    } finally {
      setIsSeeding(false);
    }
  };

  return (
    <Card className="max-w-2xl rounded-2xl border shadow-lg transition-all duration-300 ease-in-out hover:shadow-2xl hover:ring-2 hover:ring-primary/50">
        <CardHeader>
          <CardTitle>Developer Actions</CardTitle>
          <CardDescription>Use these actions to set up your environment for testing.</CardDescription>
        </CardHeader>
        <CardContent>
          <p className="text-sm text-muted-foreground mb-4">
            Click the button below to populate your Realtime Database with the new sample data structure. This will overwrite all existing data.
          </p>
          <Button onClick={handleSeed} disabled={isSeeding}>
            {isSeeding ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : null}
            {isSeeding ? "Seeding..." : "Seed Database"}
          </Button>
        </CardContent>
      </Card>
  );
}
