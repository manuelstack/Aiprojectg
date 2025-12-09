import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/contexts/AuthContext";
import { Navbar } from "@/components/Navbar";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { Users, FileCode, TrendingUp, Clock } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { format } from "date-fns";

interface UserStats {
  id: string;
  email: string;
  full_name: string | null;
  created_at: string;
  project_count: number;
  generation_count: number;
  last_generation: string | null;
}

interface AdminStats {
  total_users: number;
  total_projects: number;
  total_generations: number;
  active_users_today: number;
}

export default function Admin() {
  const { user } = useAuth();
  const [userStats, setUserStats] = useState<UserStats[]>([]);
  const [adminStats, setAdminStats] = useState<AdminStats | null>(null);
  const [loading, setLoading] = useState(true);
  const [isAdmin, setIsAdmin] = useState(false);
  const { toast } = useToast();

  useEffect(() => {
    const checkAdminStatus = async () => {
      if (user) {
        try {
          const { data: profile, error } = await supabase
            .from('profiles')
            .select('is_admin')
            .eq('user_id', user.id)
            .single();

          if (error) {
            console.error('Error fetching admin status:', error);
            setIsAdmin(false);
          } else {
            setIsAdmin(profile?.is_admin || false);
          }
        } catch (error) {
          console.error('Error checking admin status:', error);
          setIsAdmin(false);
        }
      }
    };

    checkAdminStatus();
  }, [user]);

  useEffect(() => {
    if (user && isAdmin) {
      fetchAdminData();
    }
  }, [user, isAdmin]);

  const fetchAdminData = async () => {
    try {
      // Fetch admin statistics
      const { data: statsData, error: statsError } = await supabase.rpc('get_admin_stats');

      if (statsError) {
        console.log('RPC not available, using fallback queries');
        // Fallback if RPC function doesn't exist
        const [usersResult, projectsResult, rateLimitsResult] = await Promise.all([
          supabase.from('profiles').select('id, email, full_name, created_at'),
          supabase.from('projects').select('user_id, created_at'),
          supabase.from('rate_limits').select('user_id, generation_count')
        ]);

        if (usersResult.error || projectsResult.error || rateLimitsResult.error) {
          throw usersResult.error || projectsResult.error || rateLimitsResult.error;
        }

        // Calculate stats manually
        const totalUsers = usersResult.data.length;
        const totalProjects = projectsResult.data.length;
        const totalGenerations = rateLimitsResult.data.reduce((sum, rl) => sum + rl.generation_count, 0);
        const today = new Date();
        today.setHours(0, 0, 0, 0);
        const activeUsersToday = projectsResult.data.filter(p => new Date(p.created_at) >= today).length;

        setAdminStats({
          total_users: totalUsers,
          total_projects: totalProjects,
          total_generations: totalGenerations,
          active_users_today: activeUsersToday
        });

        // Build user stats
        const userStatsMap = new Map();

        usersResult.data.forEach(user => {
          userStatsMap.set(user.id, {
            id: user.id,
            email: user.email,
            full_name: user.full_name,
            created_at: user.created_at,
            project_count: 0,
            generation_count: 0,
            last_generation: null
          });
        });

        projectsResult.data.forEach(project => {
          const userStat = userStatsMap.get(project.user_id);
          if (userStat) {
            userStat.project_count++;
            if (!userStat.last_generation || new Date(project.created_at) > new Date(userStat.last_generation)) {
              userStat.last_generation = project.created_at;
            }
          }
        });

        rateLimitsResult.data.forEach(rl => {
          const userStat = userStatsMap.get(rl.user_id);
          if (userStat) {
            userStat.generation_count = rl.generation_count;
          }
        });

        setUserStats(Array.from(userStatsMap.values()));
      } else {
        setAdminStats(statsData?.[0] || null);
      }

      // Fetch detailed user stats
      const { data: userStatsData, error: userStatsError } = await supabase
        .from('profiles')
        .select(`
          id,
          email,
          full_name,
          created_at,
          projects!inner(count),
          rate_limits!inner(generation_count)
        `)
        .order('created_at', { ascending: false });

      if (userStatsError) throw userStatsError;

      // Transform the data
      const transformedStats = userStatsData.map(user => ({
        id: user.id,
        email: user.email,
        full_name: user.full_name,
        created_at: user.created_at,
        project_count: user.projects?.length || 0,
        generation_count: user.rate_limits?.[0]?.generation_count || 0,
        last_generation: user.projects?.[0]?.created_at || null
      }));

      setUserStats(transformedStats);
    } catch (error) {
      console.error('Error fetching admin data:', error);
      toast({
        title: "Error",
        description: "Failed to load admin data. Please try again.",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  if (!isAdmin) {
    return (
      <div className="min-h-screen bg-soft-gray">
        <Navbar />
        <main className="container py-8">
          <div className="text-center">
            <h1 className="text-2xl font-bold text-destructive mb-4">Access Denied</h1>
            <p className="text-muted-foreground">You don't have permission to access this page.</p>
          </div>
        </main>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-soft-gray">
      <Navbar />

      <main className="container py-8">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-foreground">Admin Dashboard</h1>
          <p className="text-muted-foreground">Monitor user activity and generation statistics</p>
        </div>

        {loading ? (
          <div className="flex items-center justify-center py-20">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
          </div>
        ) : (
          <>
            {/* Stats Cards */}
            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4 mb-8">
              <Card>
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-medium">Total Users</CardTitle>
                  <Users className="h-4 w-4 text-muted-foreground" />
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold">{adminStats?.total_users || 0}</div>
                </CardContent>
              </Card>

              <Card>
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-medium">Total Projects</CardTitle>
                  <FileCode className="h-4 w-4 text-muted-foreground" />
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold">{adminStats?.total_projects || 0}</div>
                </CardContent>
              </Card>

              <Card>
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-medium">Total Generations</CardTitle>
                  <TrendingUp className="h-4 w-4 text-muted-foreground" />
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold">{adminStats?.total_generations || 0}</div>
                </CardContent>
              </Card>

              <Card>
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-medium">Active Today</CardTitle>
                  <Clock className="h-4 w-4 text-muted-foreground" />
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold">{adminStats?.active_users_today || 0}</div>
                </CardContent>
              </Card>
            </div>

            {/* Users Table */}
            <Card>
              <CardHeader>
                <CardTitle>User Statistics</CardTitle>
                <CardDescription>Detailed view of all users and their activity</CardDescription>
              </CardHeader>
              <CardContent>
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>User</TableHead>
                      <TableHead>Projects</TableHead>
                      <TableHead>Generations</TableHead>
                      <TableHead>Last Activity</TableHead>
                      <TableHead>Joined</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {userStats.map((user) => (
                      <TableRow key={user.id}>
                        <TableCell>
                          <div>
                            <div className="font-medium">{user.email}</div>
                            {user.full_name && (
                              <div className="text-sm text-muted-foreground">{user.full_name}</div>
                            )}
                          </div>
                        </TableCell>
                        <TableCell>
                          <Badge variant="secondary">{user.project_count}</Badge>
                        </TableCell>
                        <TableCell>
                          <Badge variant="outline">{user.generation_count}</Badge>
                        </TableCell>
                        <TableCell>
                          {user.last_generation ? (
                            format(new Date(user.last_generation), "MMM d, yyyy")
                          ) : (
                            <span className="text-muted-foreground">Never</span>
                          )}
                        </TableCell>
                        <TableCell>
                          {format(new Date(user.created_at), "MMM d, yyyy")}
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </CardContent>
            </Card>
          </>
        )}
      </main>
    </div>
  );
}
