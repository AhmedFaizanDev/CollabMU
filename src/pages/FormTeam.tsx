import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Navigation } from '@/components/Navigation';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Badge } from '@/components/ui/badge';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/contexts/AuthContext';
import { useToast } from '@/hooks/use-toast';
import { X, Plus } from 'lucide-react';

export default function FormTeam() {
  const [teamName, setTeamName] = useState('');
  const [projectGoal, setProjectGoal] = useState('');
  const [skillInput, setSkillInput] = useState('');
  const [requiredSkills, setRequiredSkills] = useState<string[]>([]);
  const [loading, setLoading] = useState(false);
  const { user } = useAuth();
  const navigate = useNavigate();
  const { toast } = useToast();

  const addSkill = () => {
    if (skillInput.trim() && !requiredSkills.includes(skillInput.trim())) {
      setRequiredSkills([...requiredSkills, skillInput.trim()]);
      setSkillInput('');
    }
  };

  const removeSkill = (skill: string) => {
    setRequiredSkills(requiredSkills.filter(s => s !== skill));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) return;

    setLoading(true);
    try {
      // Create team
      const { data: team, error: teamError } = await supabase
        .from('teams')
        .insert({
          name: teamName,
          project_goal: projectGoal,
          created_by: user.id,
        })
        .select()
        .single();

      if (teamError) throw teamError;

      // Add creator as team member
      const { error: memberError } = await supabase
        .from('team_members')
        .insert({
          team_id: team.id,
          user_id: user.id,
        });

      if (memberError) throw memberError;

      // Add required skills
      if (requiredSkills.length > 0) {
        const { error: skillsError } = await supabase
          .from('team_required_skills')
          .insert(
            requiredSkills.map(skill => ({
              team_id: team.id,
              skill,
            }))
          );

        if (skillsError) throw skillsError;
      }

      toast({
        title: 'Success',
        description: 'Team created successfully!',
      });

      navigate('/dashboard');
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

  return (
    <div className="min-h-screen bg-background">
      <Navigation />
      <div className="container mx-auto px-4 sm:px-6 lg:px-8 py-8 md:py-12">
        <div className="max-w-2xl mx-auto">
          <div className="mb-8">
            <h1 className="text-3xl md:text-4xl font-display font-bold mb-2 bg-gradient-to-r from-primary to-secondary bg-clip-text text-transparent">
              Create Study Group or Project Team
            </h1>
            <p className="text-muted-foreground text-base">
              Form a study group for exam prep, create an assignment team, or start a collaborative project
            </p>
          </div>
          
          <Card className="border-0 shadow-lg overflow-hidden">
            {/* Premium accent stripe */}
            <div className="absolute top-0 left-0 right-0 h-1.5 bg-gradient-to-r from-primary via-secondary to-primary"></div>
            
            <CardHeader className="pb-6">
              <CardTitle className="text-2xl font-display">Group Details</CardTitle>
              <CardDescription className="text-base">
                Set up your study group or project team - define goals, assignments, and what you're looking for
              </CardDescription>
            </CardHeader>
            <CardContent>
              <form onSubmit={handleSubmit} className="space-y-6">
                <div className="space-y-2.5">
                  <Label htmlFor="teamName" className="text-sm font-semibold text-foreground">
                    Study Group / Team Name
                  </Label>
                  <Input
                    id="teamName"
                    placeholder="e.g., OS Midterm Study Group, DBMS Assignment Team, Algorithms Project Group"
                    value={teamName}
                    onChange={(e) => setTeamName(e.target.value)}
                    required
                    className="transition-all focus:ring-2 focus:ring-primary/20"
                  />
                </div>

                <div className="space-y-2.5">
                  <Label htmlFor="projectGoal" className="text-sm font-semibold text-foreground">
                    Study Goals / Project Objectives
                  </Label>
                  <Textarea
                    id="projectGoal"
                    placeholder="What are you studying or working on? (e.g., Preparing for OS midterm exam together, Working on DBMS assignment due next week, Building a group project for Algorithms course...)"
                    value={projectGoal}
                    onChange={(e) => setProjectGoal(e.target.value)}
                    required
                    rows={4}
                    className="transition-all focus:ring-2 focus:ring-primary/20"
                  />
                </div>

                <div className="space-y-2.5">
                  <Label htmlFor="skills" className="text-sm font-semibold text-foreground">
                    Subjects / Skills Needed
                  </Label>
                  <div className="flex gap-2">
                    <Input
                      id="skills"
                      placeholder="e.g., Operating Systems, Database, Algorithms, Java, C++"
                      value={skillInput}
                      onChange={(e) => setSkillInput(e.target.value)}
                      onKeyPress={(e) => {
                        if (e.key === 'Enter') {
                          e.preventDefault();
                          addSkill();
                        }
                      }}
                      className="transition-all focus:ring-2 focus:ring-primary/20"
                    />
                    <Button 
                      type="button" 
                      onClick={addSkill} 
                      size="icon"
                      className="hover:scale-105 transition-transform shadow-md hover:shadow-lg"
                    >
                      <Plus className="h-4 w-4" />
                    </Button>
                  </div>
                  <div className="flex flex-wrap gap-2 mt-3">
                    {requiredSkills.map((skill, idx) => (
                      <Badge 
                        key={idx} 
                        variant="secondary" 
                        className="gap-1.5 px-3 py-1.5 bg-primary/10 text-primary border-primary/20 hover:bg-primary/20 hover:scale-105 transition-all cursor-default"
                      >
                        {skill}
                        <X
                          className="h-3 w-3 cursor-pointer hover:text-destructive transition-colors"
                          onClick={() => removeSkill(skill)}
                        />
                      </Badge>
                    ))}
                  </div>
                </div>

                <Button 
                  type="submit" 
                  className="w-full mt-8 animate-ripple pulse-on-click shadow-md hover:shadow-xl hover:scale-[1.02] transition-all font-semibold text-base py-6" 
                  disabled={loading}
                >
                  {loading ? 'Creating Team...' : 'Launch Team'}
                </Button>
              </form>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}