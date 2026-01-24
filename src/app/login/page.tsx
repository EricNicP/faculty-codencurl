
"use client";

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/hooks/use-auth';
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import Link from 'next/link';
import { University } from 'lucide-react';
import { useToast } from "@/hooks/use-toast";

const GoogleIcon = () => (
    <svg className="mr-2 h-4 w-4" viewBox="0 0 48 48" fill="none" xmlns="http://www.w3.org/2000/svg">
        <path d="M48 24C48 22.0427 47.8364 20.1273 47.5273 18.2727H24.5V28.8182H37.8182C37.2182 31.9636 35.5909 34.6364 33.1636 36.3636V42.1818H41.0909C45.3818 38.0727 48 31.6364 48 24Z" fill="#4285F4"/>
        <path d="M24.5 48C30.9545 48 36.4091 45.8182 40.0909 42.1818L33.1636 36.3636C31.0909 37.8182 28.1818 38.7273 24.5 38.7273C18.6818 38.7273 13.7273 35.0455 11.9545 29.8182H3.81818V35.7273C7.5 43.1455 15.3182 48 24.5 48Z" fill="#34A853"/>
        <path d="M11.9545 29.8182C11.5909 28.6818 11.3636 27.4545 11.3636 26.1818C11.3636 24.9091 11.5909 23.6818 11.9545 22.5455V16.6364H3.81818C1.86364 20.4545 0.772727 24.8182 0.772727 29.5455C0.772727 34.2727 1.86364 38.6364 3.81818 42.4545L11.9545 36.5455V29.8182Z" fill="#FBBC05"/>
        <path d="M24.5 11.6364C27.5909 11.6364 30.2182 12.7273 32.3182 14.7273L39.2727 7.77273C35.4091 4.36364 30.1818 2 24.5 2C15.3182 2 7.5 6.85455 3.81818 14.2727L11.9545 20.1818C13.7273 14.9545 18.6818 11.6364 24.5 11.6364Z" fill="#EA4335"/>
    </svg>
);


export default function LoginPage() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const { login, signInWithGoogle } = useAuth();
  const router = useRouter();
  const { toast } = useToast();


  const handleLogin = async () => {
    setIsLoading(true);
    try {
      await login(email, password);
      router.push('/');
    } catch (error: any) {
      let description = "An unexpected error occurred. Please try again.";
      if (error.code === 'auth/invalid-credential' || error.code === 'auth/user-not-found' || error.code === 'auth/wrong-password') {
          description = "Invalid email or password. Please double-check your credentials.";
      }
      toast({
        title: "Login Failed",
        description: description,
        variant: "destructive",
      });
    } finally {
      setIsLoading(false);
    }
  };

  const handleGoogleSignIn = async () => {
    setIsLoading(true);
    try {
      await signInWithGoogle();
      // Auth state change will handle redirect.
    } catch (error: any) {
       if (error.code !== 'auth/popup-closed-by-user' && error.code !== 'auth/cancelled-popup-request') {
        toast({
            title: "Sign-in Failed",
            description: error.message || "An unexpected error occurred with Google Sign-in.",
            variant: "destructive",
        });
      }
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-background px-4">
      <Card className="w-full max-w-md">
        <CardHeader className="space-y-1 text-center">
            <div className="flex justify-center items-center gap-2 mb-4">
               <University className="size-8 text-primary" />
               <CardTitle className="text-3xl">Faculty Hub</CardTitle>
            </div>
          <CardDescription>Enter your email below to login to your account</CardDescription>
        </CardHeader>
        <CardContent className="grid gap-4">
          <div className="grid gap-2">
            <Label htmlFor="email">Email</Label>
            <Input 
              id="email" 
              type="email" 
              placeholder="m@example.com" 
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              disabled={isLoading}
            />
          </div>
          <div className="grid gap-2">
            <Label htmlFor="password">Password</Label>
            <Input 
              id="password" 
              type="password" 
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              disabled={isLoading}
            />
          </div>
        </CardContent>
        <CardFooter className="flex flex-col gap-4">
          <Button className="w-full" onClick={handleLogin} disabled={isLoading}>
            {isLoading ? 'Logging in...' : 'Login'}
          </Button>

           <div className="relative w-full">
            <div className="absolute inset-0 flex items-center">
              <span className="w-full border-t" />
            </div>
            <div className="relative flex justify-center text-xs uppercase">
              <span className="bg-background px-2 text-muted-foreground">
                Or continue with
              </span>
            </div>
          </div>

          <Button variant="outline" className="w-full" onClick={handleGoogleSignIn} disabled={isLoading}>
            <GoogleIcon />
            Google
          </Button>
          
          <div className="text-center text-sm">
            Don&apos;t have an account?{' '}
            <Link href="/signup" className="underline">
              Sign up
            </Link>
          </div>
        </CardFooter>
      </Card>
    </div>
  );
}
