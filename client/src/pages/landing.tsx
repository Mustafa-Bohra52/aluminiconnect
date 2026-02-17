import { Button } from "@/components/ui/button";
import { Link } from "wouter";
import { ArrowRight, GraduationCap, Users, ShieldCheck, Building2 } from "lucide-react";
import { motion } from "framer-motion";

export default function Landing() {
  return (
    <div className="min-h-screen bg-background">
      {/* Navigation */}
      <nav className="border-b bg-background/80 backdrop-blur-md sticky top-0 z-50">
        <div className="container mx-auto px-6 h-16 flex items-center justify-between">
          <div className="flex items-center gap-2 font-serif font-bold text-xl text-primary">
            <GraduationCap className="h-6 w-6" />
            <span>AlumniConnect</span>
          </div>
          <div className="flex items-center gap-4">
            <Link href="/auth">
              <Button variant="ghost">Sign In</Button>
            </Link>
            <Link href="/auth?mode=register">
              <Button>Get Started</Button>
            </Link>
          </div>
        </div>
      </nav>

      {/* Hero Section */}
      <section className="relative pt-20 pb-32 overflow-hidden">
        <div className="container mx-auto px-6 relative z-10">
          <div className="grid lg:grid-cols-2 gap-12 items-center">
            <motion.div 
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5 }}
              className="space-y-8"
            >
              <h1 className="text-5xl md:text-6xl font-serif font-bold leading-tight text-foreground">
                Bridge the Gap Between <span className="text-primary">Campus</span> and <span className="text-primary">Career</span>
              </h1>
              <p className="text-xl text-muted-foreground leading-relaxed max-w-xl">
                Connect with verified alumni from your college. Get mentorship, explore career paths, and build a network that lasts a lifetime.
              </p>
              <div className="flex flex-col sm:flex-row gap-4">
                <Link href="/auth?mode=register">
                  <Button size="lg" className="h-12 px-8 text-lg">
                    Join the Community <ArrowRight className="ml-2 h-5 w-5" />
                  </Button>
                </Link>
                <Link href="/auth">
                  <Button size="lg" variant="outline" className="h-12 px-8 text-lg">
                    Member Login
                  </Button>
                </Link>
              </div>
            </motion.div>
            
            <motion.div 
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.5, delay: 0.2 }}
              className="relative"
            >
              <div className="absolute inset-0 bg-gradient-to-tr from-primary/20 to-transparent rounded-2xl transform rotate-3 scale-105" />
              <img 
                src="/hero-image.png" 
                alt="Students networking" 
                className="relative rounded-2xl shadow-2xl border w-full object-cover aspect-[4/3]"
              />
            </motion.div>
          </div>
        </div>
      </section>

      {/* Features */}
      <section className="py-24 bg-muted/30">
        <div className="container mx-auto px-6">
          <div className="text-center max-w-3xl mx-auto mb-16">
            <h2 className="text-3xl font-serif font-bold mb-4">Why Join AlumniConnect?</h2>
            <p className="text-muted-foreground text-lg">
              We provide a verified, secure environment for students and alumni to interact meaningfully.
            </p>
          </div>

          <div className="grid md:grid-cols-3 gap-8">
            {[
              {
                icon: Users,
                title: "Verified Directory",
                description: "Access a comprehensive database of verified alumni filterable by batch, company, and location."
              },
              {
                icon: ShieldCheck,
                title: "Secure Platform",
                description: "Only verified students and alumni can access the platform, ensuring a safe networking environment."
              },
              {
                icon: Building2,
                title: "Career Opportunities",
                description: "Discover where your seniors are working and get insights into company cultures and roles."
              }
            ].map((feature, idx) => (
              <motion.div 
                key={idx}
                whileHover={{ y: -5 }}
                className="bg-card p-8 rounded-xl border shadow-sm"
              >
                <div className="h-12 w-12 bg-primary/10 rounded-lg flex items-center justify-center text-primary mb-6">
                  <feature.icon className="h-6 w-6" />
                </div>
                <h3 className="text-xl font-bold mb-3">{feature.title}</h3>
                <p className="text-muted-foreground leading-relaxed">
                  {feature.description}
                </p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-card border-t py-12">
        <div className="container mx-auto px-6 flex flex-col md:flex-row justify-between items-center gap-6">
          <div className="flex items-center gap-2 font-serif font-bold text-lg text-primary">
            <GraduationCap className="h-5 w-5" />
            <span>AlumniConnect</span>
          </div>
          <p className="text-sm text-muted-foreground">
            © 2024 College Alumni Portal. All rights reserved.
          </p>
        </div>
      </footer>
    </div>
  );
}
