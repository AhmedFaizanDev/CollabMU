import { useNavigate } from 'react-router-dom';
import { useAuth } from '@/contexts/AuthContext';
import { Button } from '@/components/ui/button';
import { useEffect } from 'react';
import { Users, Target, Rocket } from 'lucide-react';

const Index = () => {
  const navigate = useNavigate();
  const { user, loading } = useAuth();

  useEffect(() => {
    if (user && !loading) {
      navigate('/discover');
    }
  }, [user, loading, navigate]);

  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-gradient-to-br from-background via-background to-muted/20">
      <div className="container px-4 sm:px-6 lg:px-8 text-center">
        {/* Logo/Branding Section */}
        <div className="mb-8 flex items-center justify-center gap-4">
          <div className="relative">
            <div className="absolute inset-0 bg-primary/20 rounded-xl blur-md"></div>
            <div className="relative bg-gradient-to-br from-primary to-primary/80 p-3 rounded-xl shadow-lg">
              <Users className="h-8 w-8 text-primary-foreground" strokeWidth={2.5} />
            </div>
          </div>
          <h1 className="text-5xl md:text-6xl font-display font-bold bg-gradient-to-r from-primary via-secondary to-primary bg-clip-text text-transparent">
            Hackmate
          </h1>
        </div>
        
        <p className="mb-12 text-xl md:text-2xl text-muted-foreground max-w-2xl mx-auto leading-relaxed">
          Connect with fellow students to form study groups, work on assignments, and collaborate on academic projects
        </p>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 md:gap-8 mb-12 max-w-4xl mx-auto">
          <div className="p-6 md:p-8 rounded-xl border-0 shadow-lg bg-card hover:shadow-xl hover:scale-105 transition-all card-lift group">
            <div className="relative mb-4">
              <div className="absolute inset-0 bg-primary/10 rounded-lg blur-lg group-hover:blur-xl transition-all"></div>
              <Users className="h-12 w-12 mx-auto relative text-primary" />
            </div>
            <h3 className="font-display font-bold text-lg mb-2 text-foreground">Discover Study Partners</h3>
            <p className="text-sm text-muted-foreground leading-relaxed">
              Find students to study with, work on assignments together, and form project groups
            </p>
          </div>
          <div className="p-6 md:p-8 rounded-xl border-0 shadow-lg bg-card hover:shadow-xl hover:scale-105 transition-all card-lift group">
            <div className="relative mb-4">
              <div className="absolute inset-0 bg-secondary/10 rounded-lg blur-lg group-hover:blur-xl transition-all"></div>
              <Target className="h-12 w-12 mx-auto relative text-secondary" />
            </div>
            <h3 className="font-display font-bold text-lg mb-2 text-foreground">Form Study Groups</h3>
            <p className="text-sm text-muted-foreground leading-relaxed">
              Create study groups for exam prep, assignment teams, and collaborative project groups
            </p>
          </div>
          <div className="p-6 md:p-8 rounded-xl border-0 shadow-lg bg-card hover:shadow-xl hover:scale-105 transition-all card-lift group">
            <div className="relative mb-4">
              <div className="absolute inset-0 bg-primary/10 rounded-lg blur-lg group-hover:blur-xl transition-all"></div>
              <Rocket className="h-12 w-12 mx-auto relative text-primary" />
            </div>
            <h3 className="font-display font-bold text-lg mb-2 text-foreground">Study Together</h3>
            <p className="text-sm text-muted-foreground leading-relaxed">
              Manage assignments, track study progress, share notes, and help each other succeed
            </p>
          </div>
        </div>

        <div className="flex gap-4 justify-center">
          <Button 
            size="lg" 
            onClick={() => navigate('/auth')}
            className="animate-ripple pulse-on-click shadow-lg hover:shadow-xl hover:scale-105 transition-all font-semibold text-base px-8 py-6"
          >
            Get Started
          </Button>
        </div>
      </div>
    </div>
  );
};

export default Index;
