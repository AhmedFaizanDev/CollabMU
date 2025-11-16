import { useState, useEffect } from 'react';
import { Navigation } from '@/components/Navigation';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { supabase } from '@/integrations/supabase/client';
import { useToast } from '@/hooks/use-toast';
import { Loader2, UserPlus, Sparkles } from 'lucide-react';

interface Profile {
  id: string;
  full_name: string;
  role: string;
  bio: string | null;
  skills: { skill: string }[];
  interests: { interest: string }[];
  status_message?: string; // Simulated status message
}

// Simulated status messages for personality - Study & Project focused
const statusMessages = [
  "Looking for study partners for Operating Systems exam preparation - let's study together!",
  "Need teammates for Database Management Systems group assignment due next week.",
  "Forming an Algorithms study group for midterm prep - anyone interested?",
  "Working on Data Structures assignment, looking for study buddies to collaborate.",
  "Need help with Computer Networks project - seeking study partners.",
  "Preparing for OS exam, looking for study group members to review together.",
];

export default function Discover() {
  const [profiles, setProfiles] = useState<Profile[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedRoles, setSelectedRoles] = useState<string[]>(['all']);
  const [selectedTeamTypes, setSelectedTeamTypes] = useState<string[]>(['all']);
  const { toast } = useToast();

  const roles = ['Developer', 'Backend Developer', 'Frontend Developer', 'Full Stack Developer', 'Data Scientist', 'Other'];
  const teamTypes = ['Study Group', 'Project Team', 'Assignment Group', 'Hackathon'];

  useEffect(() => {
    fetchProfiles();
  }, [selectedRoles, selectedTeamTypes]);

  const fetchProfiles = async () => {
    setLoading(true);
    try {
      let query = supabase
        .from('profiles')
        .select(`
          id,
          full_name,
          role,
          bio,
          skills (skill),
          interests (interest)
        `);

      // Apply role filter
      if (!selectedRoles.includes('all') && selectedRoles.length > 0) {
        query = query.in('role', selectedRoles as any);
      }

      const { data, error } = await query;

      if (error) throw error;
      
      // Add simulated status messages for personality
      const profilesWithStatus = (data || []).map((profile, index) => ({
        ...profile,
        status_message: statusMessages[index % statusMessages.length],
      }));
      
      setProfiles(profilesWithStatus);
    } catch (error: any) {
      toast({
        title: 'Error',
        description: error.message,
        variant: 'destructive',
      });
    } finally {
      setLoading(false);
    }
  };

  const toggleRole = (role: string) => {
    if (role === 'all') {
      setSelectedRoles(['all']);
    } else {
      setSelectedRoles(prev => {
        const newRoles = prev.includes(role)
          ? prev.filter(r => r !== role)
          : [...prev.filter(r => r !== 'all'), role];
        return newRoles.length === 0 ? ['all'] : newRoles;
      });
    }
  };

  const toggleTeamType = (type: string) => {
    if (type === 'all') {
      setSelectedTeamTypes(['all']);
    } else {
      setSelectedTeamTypes(prev => {
        const newTypes = prev.includes(type)
          ? prev.filter(t => t !== type)
          : [...prev.filter(t => t !== 'all'), type];
        return newTypes.length === 0 ? ['all'] : newTypes;
      });
    }
  };

  const handleConnect = (profile: Profile) => {
    toast({
      title: 'Study Partner Request Sent',
      description: `You've sent a request to study with ${profile.full_name}. They'll be notified!`,
    });
  };

  return (
    <div className="min-h-screen bg-background">
      <Navigation />
      <div className="container mx-auto px-4 sm:px-6 lg:px-8 py-8 md:py-12">
        <div className="flex flex-col lg:flex-row gap-8">
          {/* Filters Sidebar - Pill/Tag Design */}
          <aside className="lg:w-72 flex-shrink-0">
            <Card className="sticky top-24 shadow-md border-0">
              <CardHeader className="pb-4">
                <CardTitle className="text-xl font-display">Filters</CardTitle>
              </CardHeader>
              <CardContent className="space-y-6">
                {/* Role Filters as Pills */}
                <div className="space-y-3">
                  <label className="text-sm font-semibold text-foreground">Role</label>
                  <div className="flex flex-wrap gap-2">
                    <button
                      onClick={() => toggleRole('all')}
                      className={`px-4 py-2 rounded-full text-sm font-medium transition-all ${
                        selectedRoles.includes('all')
                          ? 'bg-primary text-primary-foreground shadow-md scale-105'
                          : 'bg-muted text-muted-foreground hover:bg-muted/80'
                      }`}
                    >
                      All
                    </button>
                    {roles.map((role) => (
                      <button
                        key={role}
                        onClick={() => toggleRole(role)}
                        className={`px-4 py-2 rounded-full text-sm font-medium transition-all ${
                          selectedRoles.includes(role)
                            ? 'bg-primary text-primary-foreground shadow-md scale-105'
                            : 'bg-muted text-muted-foreground hover:bg-muted/80 hover:scale-105'
                        }`}
                      >
                        {role}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Team Type Filters as Pills */}
                <div className="space-y-3">
                  <label className="text-sm font-semibold text-foreground">Team Type</label>
                  <div className="flex flex-wrap gap-2">
                    <button
                      onClick={() => toggleTeamType('all')}
                      className={`px-4 py-2 rounded-full text-sm font-medium transition-all ${
                        selectedTeamTypes.includes('all')
                          ? 'bg-secondary text-secondary-foreground shadow-md scale-105'
                          : 'bg-muted text-muted-foreground hover:bg-muted/80'
                      }`}
                    >
                      All
                    </button>
                    {teamTypes.map((type) => (
                      <button
                        key={type}
                        onClick={() => toggleTeamType(type)}
                        className={`px-4 py-2 rounded-full text-sm font-medium transition-all ${
                          selectedTeamTypes.includes(type)
                            ? 'bg-secondary text-secondary-foreground shadow-md scale-105'
                            : 'bg-muted text-muted-foreground hover:bg-muted/80 hover:scale-105'
                        }`}
                      >
                        {type}
                      </button>
                    ))}
                  </div>
                </div>
              </CardContent>
            </Card>
          </aside>

          {/* Student Profiles Grid - Premium Cards */}
          <main className="flex-1 min-w-0">
            <div className="mb-8">
              <h1 className="text-3xl md:text-4xl font-display font-bold mb-2 bg-gradient-to-r from-primary to-secondary bg-clip-text text-transparent">
                Discover Study Partners
              </h1>
              <p className="text-muted-foreground text-base">
                Find students to study with, work on assignments together, and form project groups for your courses
              </p>
            </div>

            {loading ? (
              <div className="flex justify-center items-center py-20">
                <Loader2 className="h-10 w-10 animate-spin text-primary" />
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
                {profiles.map((profile) => (
                  <Card 
                    key={profile.id} 
                    className="card-lift group overflow-hidden border-0 shadow-lg hover:shadow-2xl bg-card relative"
                  >
                    {/* Premium accent stripe with subtle slant */}
                    <div className="absolute top-0 left-0 right-0 h-1.5 bg-gradient-to-r from-primary via-secondary to-primary opacity-80"></div>
                    
                    {/* Subtle decorative corner element */}
                    <div className="absolute top-4 right-4 w-16 h-16 bg-gradient-to-br from-primary/5 to-secondary/5 rounded-full blur-2xl opacity-50 group-hover:opacity-75 transition-opacity"></div>
                    
                    <CardHeader className="pb-3 relative z-10">
                      <div className="flex items-start justify-between gap-3">
                        <div className="flex-1 min-w-0">
                          <CardTitle className="text-xl font-display font-bold mb-3 truncate text-foreground">
                            {profile.full_name}
                          </CardTitle>
                          <Badge 
                            variant="secondary" 
                            className="bg-primary/10 text-primary border-primary/20 hover:bg-primary/20 transition-all hover:scale-105 font-medium"
                          >
                            {profile.role}
                          </Badge>
                        </div>
                      </div>
                    </CardHeader>
                    <CardContent className="space-y-4 relative z-10">
                      {/* Status Message - Personalization with enhanced styling */}
                      {profile.status_message && (
                        <div className="flex items-start gap-2.5 p-3.5 rounded-xl bg-gradient-to-r from-primary/8 via-secondary/5 to-primary/8 border border-primary/15 shadow-sm group-hover:shadow-md transition-shadow">
                          <Sparkles className="h-4 w-4 text-primary mt-0.5 flex-shrink-0 animate-pulse" />
                          <p className="text-sm text-foreground/85 leading-relaxed font-medium">
                            {profile.status_message}
                          </p>
                        </div>
                      )}

                      {profile.bio && (
                        <p className="text-sm text-muted-foreground leading-relaxed line-clamp-2">
                          {profile.bio}
                        </p>
                      )}
                      
                      {profile.skills.length > 0 && (
                        <div>
                          <p className="text-xs font-semibold text-foreground/70 mb-2.5 uppercase tracking-wider">
                            Skills
                          </p>
                          <div className="flex flex-wrap gap-2">
                            {profile.skills.map((s, idx) => (
                              <Badge 
                                key={idx} 
                                variant="outline"
                                className="text-xs bg-primary/8 border-primary/25 text-primary hover:bg-primary/15 hover:scale-105 transition-all cursor-default font-medium"
                              >
                                {s.skill}
                              </Badge>
                            ))}
                          </div>
                        </div>
                      )}

                      {profile.interests.length > 0 && (
                        <div>
                          <p className="text-xs font-semibold text-foreground/70 mb-2.5 uppercase tracking-wider">
                            Interests
                          </p>
                          <div className="flex flex-wrap gap-2">
                            {profile.interests.map((i, idx) => (
                              <Badge 
                                key={idx} 
                                variant="outline"
                                className="text-xs bg-secondary/12 border-secondary/30 text-secondary hover:bg-secondary/20 hover:scale-105 transition-all cursor-default font-medium"
                              >
                                {i.interest}
                              </Badge>
                            ))}
                          </div>
                        </div>
                      )}

                      <Button
                        className="w-full mt-5 animate-ripple pulse-on-click shadow-md hover:shadow-xl hover:scale-[1.02] transition-all font-semibold"
                        onClick={() => handleConnect(profile)}
                      >
                        <UserPlus className="h-4 w-4 mr-2" />
                        Study Together
                      </Button>
                    </CardContent>
                  </Card>
                ))}
              </div>
            )}

            {!loading && profiles.length === 0 && (
              <Card className="p-12 text-center border-0 shadow-md">
                <p className="text-muted-foreground text-lg">
                  No profiles found matching your filters.
                </p>
              </Card>
            )}
          </main>
        </div>
      </div>
    </div>
  );
}