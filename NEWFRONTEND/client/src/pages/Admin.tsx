import { Users, FileText, TrendingUp } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Badge } from '@/components/ui/badge';
import { Switch } from '@/components/ui/switch';
import { Skeleton } from '@/components/ui/skeleton';
import { DesktopNavigation } from '@/components/Navigation';
import { useToast } from '@/hooks/use-toast';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { getAdminUsers, updateUserStatus, getAdminOverview } from '@/lib/api';

export default function Admin() {
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const { data: usersData, isLoading: usersLoading } = useQuery({
    queryKey: ['/api/admin/users'],
    queryFn: getAdminUsers,
  });

  const { data: statsData } = useQuery({
    queryKey: ['/api/admin/overview'],
    queryFn: getAdminOverview,
  });

  const updateStatusMutation = useMutation({
    mutationFn: ({ userId, isActive }: { userId: string; isActive: boolean }) => 
      updateUserStatus(userId, isActive),
    onSuccess: () => {
      toast({
        title: "User status updated",
        description: "Account status has been changed successfully.",
      });
      queryClient.invalidateQueries({ queryKey: ['/api/admin/users'] });
    },
    onError: (error: Error) => {
      toast({
        title: "Failed to update status",
        description: error.message,
        variant: "destructive",
      });
    },
  });

  const toggleUserStatus = (userId: string, currentStatus: number) => {
    updateStatusMutation.mutate({ userId, isActive: currentStatus === 0 });
  };

  const getRoleBadge = (role: string) => {
    const colors: Record<string, string> = {
      business: 'hsl(var(--secondary))',
      customer: '#10B981',
      charity: '#F59E0B',
      admin: '#6B7280',
    };
    return (
      <Badge style={{ backgroundColor: colors[role] || '#6B7280' }} className="text-white capitalize">
        {role}
      </Badge>
    );
  };

  const users = usersData?.users || [];
  const stats = statsData?.stats || { totalUsers: 0, totalMeals: 0, totalBusinesses: 0, activeClaims: 0 };

  return (
    <div className="min-h-screen bg-background">
      <DesktopNavigation />
      
      <main className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
        <div className="rounded-lg p-6 mb-6 bg-primary text-primary-foreground">
          <h1 className="text-2xl font-bold text-white mb-1">Admin Dashboard</h1>
          <p className="text-white/80">Platform management</p>
        </div>

        <Tabs defaultValue="users" className="space-y-6">
          <TabsList className="grid w-full md:w-auto md:inline-grid grid-cols-3 gap-4">
            <TabsTrigger value="users" className="flex items-center gap-2" data-testid="tab-users">
              <Users className="w-4 h-4" />
              Users
            </TabsTrigger>
            <TabsTrigger value="reports" className="flex items-center gap-2" data-testid="tab-reports">
              <FileText className="w-4 h-4" />
              Reports
            </TabsTrigger>
            <TabsTrigger value="analytics" className="flex items-center gap-2" data-testid="tab-analytics">
              <TrendingUp className="w-4 h-4" />
              Analytics
            </TabsTrigger>
          </TabsList>

          <TabsContent value="users">
            <div className="space-y-4">
              <h2 className="text-xl font-semibold mb-4">Manage User Accounts</h2>
              
              {usersLoading && (
                <>
                  {[1, 2, 3].map((i) => (
                    <Card key={i}>
                      <CardContent className="p-6">
                        <Skeleton className="h-6 w-3/4 mb-2" />
                        <Skeleton className="h-4 w-1/2" />
                      </CardContent>
                    </Card>
                  ))}
                </>
              )}

              {!usersLoading && users.map((user: any) => (
                <Card key={user.id} data-testid={`card-user-${user.id}`}>
                  <CardContent className="p-6">
                    <div className="flex items-center justify-between gap-4">
                      <div className="flex-1">
                        <div className="flex items-center gap-3 mb-2">
                          <h3 className="font-semibold text-lg">{user.username}</h3>
                          {getRoleBadge(user.role)}
                        </div>
                        <p className="text-sm text-muted-foreground">
                          Account ID: {user.id}
                        </p>
                      </div>
                      <div className="flex items-center gap-3">
                        {user.isActive ? (
                          <Badge style={{ backgroundColor: '#10B981' }} className="text-white">
                            Active
                          </Badge>
                        ) : (
                          <Badge variant="secondary">Inactive</Badge>
                        )}
                        <Switch
                          checked={user.isActive === 1}
                          onCheckedChange={() => toggleUserStatus(user.id, user.isActive)}
                          data-testid={`switch-status-${user.id}`}
                          disabled={updateStatusMutation.isPending}
                        />
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          </TabsContent>

          <TabsContent value="reports">
            <Card>
              <CardHeader>
                <CardTitle>Flagged Listings & Reports</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="text-center py-12">
                  <FileText className="w-12 h-12 mx-auto mb-4 text-muted-foreground" />
                  <p className="text-muted-foreground">No flagged content at this time</p>
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="analytics">
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
              <Card>
                <CardHeader>
                  <CardTitle className="text-sm font-medium text-muted-foreground">Total Users</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="text-3xl font-bold">{stats.totalUsers}</div>
                  <p className="text-sm text-muted-foreground mt-1">Registered accounts</p>
                </CardContent>
              </Card>
              <Card>
                <CardHeader>
                  <CardTitle className="text-sm font-medium text-muted-foreground">Total Meals</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="text-3xl font-bold">{stats.totalMeals}</div>
                  <p className="text-sm text-muted-foreground mt-1">Available now</p>
                </CardContent>
              </Card>
              <Card>
                <CardHeader>
                  <CardTitle className="text-sm font-medium text-muted-foreground">Active Businesses</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="text-3xl font-bold">{stats.totalBusinesses}</div>
                  <p className="text-sm text-muted-foreground mt-1">Contributing partners</p>
                </CardContent>
              </Card>
              <Card>
                <CardHeader>
                  <CardTitle className="text-sm font-medium text-muted-foreground">Active Claims</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="text-3xl font-bold">{stats.activeClaims}</div>
                  <p className="text-sm text-muted-foreground mt-1">In progress</p>
                </CardContent>
              </Card>
            </div>
          </TabsContent>
        </Tabs>
      </main>
    </div>
  );
}
