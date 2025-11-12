import { useLocation } from 'wouter';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form';
import { useAuth } from '@/context/AuthContext';
import { useToast } from '@/hooks/use-toast';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { useMutation } from '@tanstack/react-query';
import { login as apiLogin } from '@/lib/api';

const loginSchema = z.object({
  username: z.string().min(1, 'Username is required'),
  password: z.string().min(1, 'Password is required'),
});

type LoginFormData = z.infer<typeof loginSchema>;

export default function Login() {
  const [, setLocation] = useLocation();
  const { login } = useAuth();
  const { toast } = useToast();

  const form = useForm<LoginFormData>({
    resolver: zodResolver(loginSchema),
    defaultValues: {
      username: '',
      password: '',
    },
  });

  const loginMutation = useMutation({
    mutationFn: ({ username, password }: LoginFormData) => apiLogin(username, password),
    onSuccess: (data) => {
      login(data.user);
      
      toast({
        title: "Login successful",
        description: `Welcome back, ${data.user.displayName}!`,
      });

      // Redirect based on role
      if (data.user.role === 'business') {
        setLocation('/business');
      } else if (data.user.role === 'admin') {
        setLocation('/admin');
      } else {
        setLocation('/');
      }
    },
    onError: (error: Error) => {
      toast({
        title: "Login failed",
        description: error.message || "Please check your credentials and try again.",
        variant: "destructive",
      });
    },
  });

  const onSubmit = (data: LoginFormData) => {
    loginMutation.mutate(data);
  };

  return (
    <div className="min-h-screen flex items-center justify-center p-4 bg-gradient-to-br from-accent via-background to-muted">
      <div className="w-full max-w-md animate-scale-in">
        <Card className="shadow-2xl border-0 overflow-hidden">
          <div className="absolute inset-0 bg-gradient-to-br from-primary/5 to-secondary/5 pointer-events-none" />
          <CardHeader className="space-y-4 text-center relative pb-6">
            <div className="flex justify-center mb-2">
              <div className="w-20 h-20 bg-gradient-to-br from-primary to-primary/80 rounded-2xl flex items-center justify-center shadow-lg hover-elevate active-elevate-2">
                <span className="text-primary-foreground font-bold text-3xl">LP</span>
              </div>
            </div>
            <div className="space-y-2">
              <CardTitle className="text-3xl font-bold gradient-text">
                LendAPlate
              </CardTitle>
              <CardDescription className="text-base text-muted-foreground">
                Sign in to reduce food waste and help your community
              </CardDescription>
            </div>
          </CardHeader>
          <CardContent className="relative">
            <Form {...form}>
              <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-5">
                <FormField
                  control={form.control}
                  name="username"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel className="text-sm font-semibold">Username</FormLabel>
                      <FormControl>
                        <Input
                          placeholder="Enter your username/email"
                          {...field}
                          data-testid="input-username"
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={form.control}
                  name="password"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel className="text-sm font-semibold">Password</FormLabel>
                      <FormControl>
                        <Input
                          type="password"
                          placeholder="Enter your password"
                          {...field}
                          data-testid="input-password"
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <Button
                  type="submit"
                  size="lg"
                  className="w-full text-base font-semibold shadow-md bg-primary hover:bg-primary/90 text-primary-foreground"
                  disabled={loginMutation.isPending}
                  data-testid="button-login"
                >
                  {loginMutation.isPending ? 'Signing in...' : 'GO!'}
                </Button>
                <div className="text-center pt-2">
                  <button
                    type="button"
                    onClick={() => setLocation('/register')}
                    className="text-sm font-medium hover:underline transition-all duration-200 text-[hsl(var(--link))] hover:text-[hsl(var(--link-hover))]"
                    data-testid="link-register"
                  >
                    Don't have an account? Sign up
                  </button>
                </div>
              </form>
            </Form>
            <div className="mt-8 pt-6 border-t border-border/50">
              <p className="text-xs text-muted-foreground text-center mb-3 font-medium">
                Demo accounts (password: demo123):
              </p>
              <div className="flex flex-wrap justify-center gap-2">
                <span className="inline-block px-2.5 py-1 rounded-md bg-primary/10 text-primary text-xs font-medium">
                  customer_demo
                </span>
                <span className="inline-block px-2.5 py-1 rounded-md bg-success/10 text-success text-xs font-medium">
                  business_demo
                </span>
                <span className="inline-block px-2.5 py-1 rounded-md bg-secondary/20 text-secondary-foreground text-xs font-medium">
                  admin_demo
                </span>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
