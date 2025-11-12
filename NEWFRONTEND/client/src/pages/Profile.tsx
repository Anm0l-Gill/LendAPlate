import { useState } from 'react';
import { useLocation } from 'wouter';
import { ArrowLeft, User, Lock, Bell, LogOut } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import { Switch } from '@/components/ui/switch';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form';
import { DesktopNavigation, MobileNavigation } from '@/components/Navigation';
import { useAuth } from '@/context/AuthContext';
import { useToast } from '@/hooks/use-toast';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { updateUserProfile, updatePassword } from '@/lib/api';

const editProfileSchema = z.object({
  username: z.string().min(3, 'Username must be at least 3 characters'),
  displayName: z.string().min(1, 'Name is required'),
  email: z.string().email('Invalid email address'),
  businessName: z.string().optional(),
});

const changePasswordSchema = z.object({
  currentPassword: z.string().min(1, 'Current password is required'),
  newPassword: z.string().min(6, 'Password must be at least 6 characters'),
  confirmPassword: z.string().min(1, 'Please confirm your password'),
}).refine((data) => data.newPassword === data.confirmPassword, {
  message: "Passwords don't match",
  path: ['confirmPassword'],
});

type EditProfileData = z.infer<typeof editProfileSchema>;
type ChangePasswordData = z.infer<typeof changePasswordSchema>;

export default function Profile() {
  const [, setLocation] = useLocation();
  const { user, logout, login } = useAuth();
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const [notificationsEnabled, setNotificationsEnabled] = useState(true);
  const [editProfileOpen, setEditProfileOpen] = useState(false);
  const [changePasswordOpen, setChangePasswordOpen] = useState(false);

  const editProfileForm = useForm<EditProfileData>({
    resolver: zodResolver(editProfileSchema),
    defaultValues: {
      username: user?.username || '',
      displayName: user?.displayName || '',
      email: user?.email || '',
      businessName: user?.businessName || '',
    },
  });

  const changePasswordForm = useForm<ChangePasswordData>({
    resolver: zodResolver(changePasswordSchema),
    defaultValues: {
      currentPassword: '',
      newPassword: '',
      confirmPassword: '',
    },
  });

  const updateProfileMutation = useMutation({
    mutationFn: (data: EditProfileData) => updateUserProfile(user!.id, data),
    onSuccess: (response) => {
      login(response.user);
      toast({
        title: 'Profile updated',
        description: 'Your profile has been successfully updated.',
      });
      setEditProfileOpen(false);
      queryClient.invalidateQueries({ queryKey: ['/api/user'] });
    },
    onError: (error: Error) => {
      toast({
        title: 'Update failed',
        description: error.message || 'Failed to update profile',
        variant: 'destructive',
      });
    },
  });

  const updatePasswordMutation = useMutation({
    mutationFn: ({ currentPassword, newPassword }: ChangePasswordData) =>
      updatePassword(user!.id, currentPassword, newPassword),
    onSuccess: () => {
      toast({
        title: 'Password changed',
        description: 'Your password has been successfully updated.',
      });
      setChangePasswordOpen(false);
      changePasswordForm.reset();
    },
    onError: (error: Error) => {
      toast({
        title: 'Password change failed',
        description: error.message || 'Failed to change password',
        variant: 'destructive',
      });
    },
  });

  if (!user) {
    setLocation('/login');
    return null;
  }

  const handleLogout = () => {
    logout();
    setLocation('/login');
  };

  const onEditProfileSubmit = (data: EditProfileData) => {
    updateProfileMutation.mutate(data);
  };

  const onChangePasswordSubmit = (data: ChangePasswordData) => {
    updatePasswordMutation.mutate(data);
  };

  return (
    <div className="min-h-screen bg-background pb-20 md:pb-0">
      <DesktopNavigation />
      
      <main className="max-w-2xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
        <button
          onClick={() => setLocation('/')}
          className="flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground mb-6 md:hidden"
          data-testid="link-back-to-home"
        >
          <ArrowLeft className="w-4 h-4" />
          Back to Home
        </button>

        <div className="text-center mb-8">
          <Avatar className="w-24 h-24 mx-auto mb-4 bg-accent">
            <AvatarFallback className="text-2xl text-foreground">
              {user.displayName.charAt(0).toUpperCase()}
            </AvatarFallback>
          </Avatar>
          <h1 className="text-2xl font-bold mb-1" data-testid="text-display-name">{user.displayName}</h1>
          <p className="text-muted-foreground" data-testid="text-email">{user.email}</p>
          {user.role === 'business' && user.businessName && (
            <p className="text-sm text-muted-foreground mt-1">{user.businessName}</p>
          )}
        </div>

        <Card className="mb-6">
          <CardHeader>
            <CardTitle>Account Settings</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <button
              onClick={() => setEditProfileOpen(true)}
              className="w-full flex items-start gap-4 p-4 rounded-lg hover-elevate transition-colors text-left"
              data-testid="button-edit-profile"
            >
              <User className="w-5 h-5 mt-0.5 text-muted-foreground" />
              <div className="flex-1">
                <div className="font-medium">Edit Profile</div>
                <div className="text-sm text-muted-foreground">Update your information</div>
              </div>
            </button>
            
            <button
              onClick={() => setChangePasswordOpen(true)}
              className="w-full flex items-start gap-4 p-4 rounded-lg hover-elevate transition-colors text-left"
              data-testid="button-change-password"
            >
              <Lock className="w-5 h-5 mt-0.5 text-muted-foreground" />
              <div className="flex-1">
                <div className="font-medium">Change Password</div>
                <div className="text-sm text-muted-foreground">Update security settings</div>
              </div>
            </button>
            
            <div className="flex items-start gap-4 p-4 rounded-lg">
              <Bell className="w-5 h-5 mt-0.5 text-muted-foreground" />
              <div className="flex-1">
                <div className="font-medium">Notifications</div>
                <div className="text-sm text-muted-foreground">Enable push notifications</div>
              </div>
              <Switch
                checked={notificationsEnabled}
                onCheckedChange={setNotificationsEnabled}
                data-testid="switch-notifications"
              />
            </div>
          </CardContent>
        </Card>

        {user.role === 'customer' && (
          <Card className="mb-6">
            <CardHeader>
              <CardTitle>Your Impact</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-2 gap-4 text-center">
                <div>
                  <div className="text-3xl font-bold text-primary">12</div>
                  <div className="text-sm text-muted-foreground">Meals Claimed</div>
                </div>
                <div>
                  <div className="text-3xl font-bold text-success">8 kg</div>
                  <div className="text-sm text-muted-foreground">Waste Prevented</div>
                </div>
              </div>
            </CardContent>
          </Card>
        )}

        <Button
          variant="destructive"
          className="w-full"
          onClick={handleLogout}
          data-testid="button-logout"
        >
          <LogOut className="w-4 h-4 mr-2" />
          Logout
        </Button>
      </main>

      {/* Edit Profile Dialog */}
      <Dialog open={editProfileOpen} onOpenChange={setEditProfileOpen}>
        <DialogContent data-testid="dialog-edit-profile">
          <DialogHeader>
            <DialogTitle>Edit Profile</DialogTitle>
            <DialogDescription>
              Update your profile information
            </DialogDescription>
          </DialogHeader>
          <Form {...editProfileForm}>
            <form onSubmit={editProfileForm.handleSubmit(onEditProfileSubmit)} className="space-y-4">
              <FormField
                control={editProfileForm.control}
                name="username"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Username</FormLabel>
                    <FormControl>
                      <Input {...field} data-testid="input-edit-username" />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={editProfileForm.control}
                name="displayName"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Full Name</FormLabel>
                    <FormControl>
                      <Input {...field} data-testid="input-edit-displayname" />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={editProfileForm.control}
                name="email"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Email</FormLabel>
                    <FormControl>
                      <Input type="email" {...field} data-testid="input-edit-email" />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              {user.role === 'business' && (
                <FormField
                  control={editProfileForm.control}
                  name="businessName"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Business Name</FormLabel>
                      <FormControl>
                        <Input {...field} data-testid="input-edit-businessname" />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              )}
              <div className="flex gap-3 pt-2">
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => setEditProfileOpen(false)}
                  className="flex-1"
                  data-testid="button-cancel-edit"
                >
                  Cancel
                </Button>
                <Button
                  type="submit"
                  className="flex-1 bg-primary hover:bg-primary/90 text-primary-foreground"
                  disabled={updateProfileMutation.isPending}
                  data-testid="button-save-profile"
                >
                  {updateProfileMutation.isPending ? 'Saving...' : 'Save Changes'}
                </Button>
              </div>
            </form>
          </Form>
        </DialogContent>
      </Dialog>

      {/* Change Password Dialog */}
      <Dialog open={changePasswordOpen} onOpenChange={setChangePasswordOpen}>
        <DialogContent data-testid="dialog-change-password">
          <DialogHeader>
            <DialogTitle>Change Password</DialogTitle>
            <DialogDescription>
              Enter your current password and choose a new one
            </DialogDescription>
          </DialogHeader>
          <Form {...changePasswordForm}>
            <form onSubmit={changePasswordForm.handleSubmit(onChangePasswordSubmit)} className="space-y-4">
              <FormField
                control={changePasswordForm.control}
                name="currentPassword"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Current Password</FormLabel>
                    <FormControl>
                      <Input type="password" {...field} data-testid="input-current-password" />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={changePasswordForm.control}
                name="newPassword"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>New Password</FormLabel>
                    <FormControl>
                      <Input type="password" {...field} data-testid="input-new-password" />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={changePasswordForm.control}
                name="confirmPassword"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Confirm New Password</FormLabel>
                    <FormControl>
                      <Input type="password" {...field} data-testid="input-confirm-password" />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <div className="flex gap-3 pt-2">
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => setChangePasswordOpen(false)}
                  className="flex-1"
                  data-testid="button-cancel-password"
                >
                  Cancel
                </Button>
                <Button
                  type="submit"
                  className="flex-1 bg-primary hover:bg-primary/90 text-primary-foreground"
                  disabled={updatePasswordMutation.isPending}
                  data-testid="button-save-password"
                >
                  {updatePasswordMutation.isPending ? 'Changing...' : 'Change Password'}
                </Button>
              </div>
            </form>
          </Form>
        </DialogContent>
      </Dialog>

      <MobileNavigation />
    </div>
  );
}
