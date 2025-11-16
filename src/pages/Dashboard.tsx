import { useState, useEffect } from 'react';
import { Navigation } from '@/components/Navigation';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { Checkbox } from '@/components/ui/checkbox';
import { Progress } from '@/components/ui/progress';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/contexts/AuthContext';
import { useToast } from '@/hooks/use-toast';
import { Loader2, Plus, CheckCircle2, Clock, Circle } from 'lucide-react';

interface Team {
  id: string;
  name: string;
  project_goal: string;
  status: string;
  team_members: { profiles: { full_name: string } }[];
  team_required_skills: { skill: string }[];
}

interface Task {
  id: string;
  title: string;
  status: string;
  created_at: string;
}

export default function Dashboard() {
  const [teams, setTeams] = useState<Team[]>([]);
  const [selectedTeam, setSelectedTeam] = useState<Team | null>(null);
  const [tasks, setTasks] = useState<Task[]>([]);
  const [newTaskTitle, setNewTaskTitle] = useState('');
  const [loading, setLoading] = useState(true);
  const { user } = useAuth();
  const { toast } = useToast();

  useEffect(() => {
    fetchTeams();
  }, [user]);

  useEffect(() => {
    if (selectedTeam) {
      fetchTasks(selectedTeam.id);
    }
  }, [selectedTeam]);

  const fetchTeams = async () => {
    if (!user) return;

    setLoading(true);
    try {
      const { data, error } = await supabase
        .from('team_members')
        .select(`
          team_id,
          teams (
            id,
            name,
            project_goal,
            status,
            team_members (
              profiles (full_name)
            ),
            team_required_skills (skill)
          )
        `)
        .eq('user_id', user.id);

      if (error) throw error;

      const teamsData = data?.map(tm => tm.teams).filter(Boolean) as Team[];
      setTeams(teamsData);
      if (teamsData.length > 0 && !selectedTeam) {
        setSelectedTeam(teamsData[0]);
      }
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

  const fetchTasks = async (teamId: string) => {
    try {
      const { data, error } = await supabase
        .from('tasks')
        .select('*')
        .eq('team_id', teamId)
        .order('created_at', { ascending: false });

      if (error) throw error;
      setTasks(data || []);
    } catch (error: any) {
      toast({
        title: 'Error',
        description: error.message,
        variant: 'destructive',
      });
    }
  };

  const addTask = async () => {
    if (!selectedTeam || !user || !newTaskTitle.trim()) return;

    try {
      const { error } = await supabase
        .from('tasks')
        .insert({
          team_id: selectedTeam.id,
          title: newTaskTitle,
          created_by: user.id,
        });

      if (error) throw error;

      setNewTaskTitle('');
      fetchTasks(selectedTeam.id);
      toast({
        title: 'Success',
        description: 'Task added successfully',
      });
    } catch (error: any) {
      toast({
        title: 'Error',
        description: error.message,
        variant: 'destructive',
      });
    }
  };

  const toggleTaskStatus = async (task: Task) => {
    const newStatus = task.status === 'Completed' ? 'To Do' : 'Completed';
    
    try {
      const { error } = await supabase
        .from('tasks')
        .update({ status: newStatus })
        .eq('id', task.id);

      if (error) throw error;

      if (selectedTeam) {
        fetchTasks(selectedTeam.id);
      }
    } catch (error: any) {
      toast({
        title: 'Error',
        description: error.message,
        variant: 'destructive',
      });
    }
  };

  const calculateProgress = () => {
    if (tasks.length === 0) return 0;
    const completed = tasks.filter(t => t.status === 'Completed').length;
    return Math.round((completed / tasks.length) * 100);
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'Completed':
        return <CheckCircle2 className="h-4 w-4 text-green-500" />;
      case 'In Progress':
        return <Clock className="h-4 w-4 text-yellow-500" />;
      default:
        return <Circle className="h-4 w-4 text-gray-400" />;
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  if (teams.length === 0) {
    return (
      <div className="min-h-screen bg-background">
        <Navigation />
        <div className="container mx-auto px-4 py-8">
          <Card className="text-center py-12">
            <CardContent>
              <h2 className="text-2xl font-bold mb-4">No Study Groups Yet</h2>
              <p className="text-muted-foreground mb-6">
                Create a study group or project team to start collaborating on assignments and studying together
              </p>
              <Button onClick={() => window.location.href = '/form-team'}>
                Create Your First Study Group
              </Button>
            </CardContent>
          </Card>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      <Navigation />
      <div className="container mx-auto px-4 sm:px-6 lg:px-8 py-8 md:py-12">
        <div className="space-y-8">
          {/* Team Selector */}
          {teams.length > 1 && (
            <div className="flex flex-wrap gap-3">
              {teams.map((team) => (
                <Button
                  key={team.id}
                  variant={selectedTeam?.id === team.id ? 'default' : 'outline'}
                  onClick={() => setSelectedTeam(team)}
                  className={`font-semibold transition-all ${
                    selectedTeam?.id === team.id 
                      ? 'shadow-lg hover:shadow-xl scale-105' 
                      : 'hover:scale-105 hover:shadow-md'
                  }`}
                >
                  {team.name}
                </Button>
              ))}
            </div>
          )}

          {selectedTeam && (
            <>
              {/* Project Overview - Enhanced */}
              <Card className="border-0 shadow-lg overflow-hidden">
                <CardHeader className="bg-gradient-to-r from-primary/5 to-secondary/5 pb-4">
                  <CardTitle className="text-3xl md:text-4xl font-display bg-gradient-to-r from-primary to-secondary bg-clip-text text-transparent">
                    {selectedTeam.name}
                  </CardTitle>
                  <p className="text-muted-foreground text-base mt-2">{selectedTeam.project_goal}</p>
                </CardHeader>
                <CardContent className="space-y-8 pt-6">
                  {/* Enhanced Progress Bar - More Dominant */}
                  <div className="space-y-4 p-6 rounded-xl bg-gradient-to-br from-primary/5 via-secondary/3 to-primary/5 border border-primary/10 shadow-md">
                    <div className="flex items-center justify-between">
                      <span className="text-base md:text-lg font-display font-bold text-foreground uppercase tracking-wider">
                        Overall Progress
                      </span>
                      <span className="text-3xl md:text-4xl font-display font-extrabold bg-gradient-to-r from-primary to-secondary bg-clip-text text-transparent">
                        {calculateProgress()}%
                      </span>
                    </div>
                    <div className="relative h-6 md:h-8">
                      {/* Background track */}
                      <div className="absolute inset-0 h-full bg-muted/80 rounded-full shadow-inner"></div>
                      
                      {/* Progress fill */}
                      <div 
                        className="absolute top-0 left-0 h-full bg-gradient-to-r from-primary via-secondary to-primary rounded-full transition-all duration-1000 ease-out shadow-lg flex items-center justify-end pr-3"
                        style={{ width: `${calculateProgress()}%` }}
                      >
                        {calculateProgress() > 15 && (
                          <span className="text-xs font-bold text-primary-foreground opacity-90">
                            {calculateProgress()}%
                          </span>
                        )}
                      </div>
                      
                      {/* Animated shimmer effect */}
                      {calculateProgress() > 0 && (
                        <div 
                          className="absolute top-0 left-0 h-full bg-gradient-to-r from-transparent via-white/20 to-transparent rounded-full"
                          style={{ 
                            width: `${calculateProgress()}%`,
                            animation: 'shimmer 2s infinite'
                          }}
                        />
                      )}
                    </div>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div>
                      <h3 className="font-medium mb-2">Team Members</h3>
                      <div className="space-y-1">
                        {selectedTeam.team_members.map((member, idx) => (
                          <p key={idx} className="text-sm text-muted-foreground">
                            {member.profiles.full_name}
                          </p>
                        ))}
                      </div>
                    </div>

                    <div>
                      <h3 className="font-medium mb-2">Required Skills</h3>
                      <div className="flex flex-wrap gap-2">
                        {selectedTeam.team_required_skills.map((skill, idx) => (
                          <Badge key={idx} variant="outline">
                            {skill.skill}
                          </Badge>
                        ))}
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>

              {/* Tasks Section */}
              <Card className="border-0 shadow-lg">
                <CardHeader className="bg-gradient-to-r from-primary/5 to-secondary/5 pb-4">
                  <CardTitle className="text-2xl font-display">Assignments & Tasks</CardTitle>
                </CardHeader>
                <CardContent className="space-y-4 pt-6">
                  <div className="flex gap-2">
                    <Input
                      placeholder="Add assignment, study task, or project milestone..."
                      value={newTaskTitle}
                      onChange={(e) => setNewTaskTitle(e.target.value)}
                      onKeyPress={(e) => {
                        if (e.key === 'Enter') {
                          addTask();
                        }
                      }}
                      className="transition-all focus:ring-2 focus:ring-primary/20"
                    />
                    <Button 
                      onClick={addTask} 
                      size="icon"
                      className="hover:scale-105 transition-transform shadow-md hover:shadow-lg"
                    >
                      <Plus className="h-4 w-4" />
                    </Button>
                  </div>

                  <div className="space-y-2">
                    {tasks.map((task) => (
                      <div
                        key={task.id}
                        className="flex items-center gap-3 p-4 border rounded-lg hover:bg-muted/50 hover:shadow-md hover:scale-[1.01] transition-all card-lift bg-card"
                      >
                        <Checkbox
                          checked={task.status === 'Completed'}
                          onCheckedChange={() => toggleTaskStatus(task)}
                          className="hover:scale-110 transition-transform"
                        />
                        <span
                          className={`flex-1 font-medium ${
                            task.status === 'Completed' ? 'line-through text-muted-foreground' : 'text-foreground'
                          }`}
                        >
                          {task.title}
                        </span>
                        <div className="flex items-center gap-2">
                          {getStatusIcon(task.status)}
                          <Badge 
                            variant="outline"
                            className={task.status === 'Completed' ? 'bg-green-50 border-green-200 text-green-700' : ''}
                          >
                            {task.status}
                          </Badge>
                        </div>
                      </div>
                    ))}
                  </div>

                  {tasks.length === 0 && (
                    <p className="text-center text-muted-foreground py-8">
                      No assignments or tasks yet. Add your first study task or assignment above!
                    </p>
                  )}
                </CardContent>
              </Card>
            </>
          )}
        </div>
      </div>
    </div>
  );
}