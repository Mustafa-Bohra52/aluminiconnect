import { useState, useEffect } from "react";
import { useLocation } from "wouter";
import { useStore } from "@/lib/store";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useToast } from "@/hooks/use-toast";
import { GraduationCap, ArrowLeft, Loader2 } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";

export default function Auth() {
  const [location, setLocation] = useLocation();
  const { toast } = useToast();
  const { login, register, currentUser } = useStore();
  const [isLogin, setIsLogin] = useState(true);
  const [isLoading, setIsLoading] = useState(false);

  // Check URL params for mode
  useEffect(() => {
    if (window.location.search.includes('mode=register')) {
      setIsLogin(false);
    }
  }, []);

  // Redirect if already logged in
  useEffect(() => {
    if (currentUser) {
      setLocation(currentUser.role === 'admin' ? '/admin' : '/dashboard');
    }
  }, [currentUser, setLocation]);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    const form = e.target as HTMLFormElement;
    const email = (form.elements.namedItem('email') as HTMLInputElement).value;
    
    // Simulate network delay
    setTimeout(() => {
      const success = login(email);
      if (success) {
        toast({
          title: "Welcome back!",
          description: "Successfully logged in.",
        });
      } else {
        toast({
          variant: "destructive",
          title: "Login failed",
          description: "Invalid credentials or account not approved yet.",
        });
      }
      setIsLoading(false);
    }, 1000);
  };

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    const form = e.target as HTMLFormElement;
    const formData = new FormData(form);
    
    // Simulate network delay
    setTimeout(() => {
      register({
        name: formData.get('name') as string,
        email: formData.get('email') as string,
        enrollmentNumber: formData.get('enrollment') as string,
        course: formData.get('course') as string,
        graduationYear: formData.get('year') as string,
        password: formData.get('password') as string, // Mock only
      });
      
      toast({
        title: "Registration successful!",
        description: "Please wait for admin approval before logging in.",
      });
      setIsLogin(true);
      setIsLoading(false);
    }, 1500);
  };

  return (
    <div className="min-h-screen grid lg:grid-cols-2">
      {/* Left Panel - Visual */}
      <div className="hidden lg:flex flex-col bg-primary p-12 text-primary-foreground relative overflow-hidden">
        <div className="absolute inset-0 bg-[url('/hero-image.png')] bg-cover opacity-10 mix-blend-overlay" />
        <div className="relative z-10 flex-1 flex flex-col justify-between">
          <div className="flex items-center gap-2 font-serif font-bold text-2xl">
            <GraduationCap className="h-8 w-8" />
            <span>AlumniConnect</span>
          </div>
          <div>
            <h2 className="text-4xl font-serif font-bold mb-6">Join your growing network.</h2>
            <p className="text-xl opacity-90">
              Connect with thousands of alumni, find mentorship opportunities, and accelerate your career growth.
            </p>
          </div>
        </div>
      </div>

      {/* Right Panel - Form */}
      <div className="flex items-center justify-center p-6 bg-background">
        <Card className="w-full max-w-md border-none shadow-none">
          <CardHeader>
            <div className="flex items-center gap-2 mb-6 lg:hidden text-primary font-bold">
              <GraduationCap className="h-6 w-6" />
              <span>AlumniConnect</span>
            </div>
            <CardTitle className="text-3xl font-serif">
              {isLogin ? 'Welcome back' : 'Create an account'}
            </CardTitle>
            <CardDescription>
              {isLogin 
                ? 'Enter your email to access your account' 
                : 'Enter your details to register for access'}
            </CardDescription>
          </CardHeader>
          <CardContent>
            <AnimatePresence mode="wait">
              {isLogin ? (
                <motion.form
                  key="login"
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: 20 }}
                  onSubmit={handleLogin}
                  className="space-y-4"
                >
                  <div className="space-y-2">
                    <Label htmlFor="email">Email</Label>
                    <Input id="email" name="email" type="email" placeholder="student@college.edu" required />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="password">Password</Label>
                    <Input id="password" name="password" type="password" required />
                  </div>
                  <Button type="submit" className="w-full" disabled={isLoading}>
                    {isLoading ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : null}
                    Sign In
                  </Button>
                </motion.form>
              ) : (
                <motion.form
                  key="register"
                  initial={{ opacity: 0, x: 20 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -20 }}
                  onSubmit={handleRegister}
                  className="space-y-4"
                >
                  <div className="space-y-2">
                    <Label htmlFor="name">Full Name</Label>
                    <Input id="name" name="name" placeholder="John Doe" required />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="email">Email</Label>
                    <Input id="email" name="email" type="email" placeholder="student@college.edu" required />
                  </div>
                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <Label htmlFor="enrollment">Enrollment No.</Label>
                      <Input id="enrollment" name="enrollment" required />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="year">Graduation Year</Label>
                      <Select name="year" required>
                        <SelectTrigger>
                          <SelectValue placeholder="Year" />
                        </SelectTrigger>
                        <SelectContent>
                          {[...Array(6)].map((_, i) => {
                            const year = 2026 - i;
                            return <SelectItem key={year} value={year.toString()}>{year}</SelectItem>
                          })}
                        </SelectContent>
                      </Select>
                    </div>
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="course">Course</Label>
                    <Select name="course" required>
                      <SelectTrigger>
                        <SelectValue placeholder="Select Course" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="Computer Science">Computer Science</SelectItem>
                        <SelectItem value="Electronics">Electronics</SelectItem>
                        <SelectItem value="Mechanical">Mechanical</SelectItem>
                        <SelectItem value="Civil">Civil</SelectItem>
                        <SelectItem value="Business">Business</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="reg-password">Password</Label>
                    <Input id="reg-password" name="password" type="password" required />
                  </div>
                  <Button type="submit" className="w-full" disabled={isLoading}>
                    {isLoading ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : null}
                    Register
                  </Button>
                </motion.form>
              )}
            </AnimatePresence>

            <div className="mt-6 text-center text-sm">
              <span className="text-muted-foreground">
                {isLogin ? "Don't have an account? " : "Already have an account? "}
              </span>
              <button
                onClick={() => setIsLogin(!isLogin)}
                className="font-medium text-primary hover:underline"
              >
                {isLogin ? "Sign up" : "Sign in"}
              </button>
            </div>
            
            <div className="mt-8 pt-6 border-t text-center text-xs text-muted-foreground">
              <p>Demo Credentials:</p>
              <p>Admin: admin@college.edu / admin</p>
              <p>Student: student@college.edu / student</p>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
