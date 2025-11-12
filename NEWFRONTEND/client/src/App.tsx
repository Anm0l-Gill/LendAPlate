import { Switch, Route, Redirect } from "wouter";
import { queryClient } from "./lib/queryClient";
import { QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { AuthProvider, useAuth } from "@/context/AuthContext";
import Login from "@/pages/Login";
import Register from "@/pages/Register";
import Home from "@/pages/Home";
import Claims from "@/pages/Claims";
import Business from "@/pages/Business";
import Admin from "@/pages/Admin";
import Profile from "@/pages/Profile";
import NotFound from "@/pages/not-found";

function ProtectedRoute({ 
  component: Component, 
  allowedRoles 
}: { 
  component: React.ComponentType; 
  allowedRoles?: ('customer' | 'business' | 'admin')[];
}) {
  const { user, isAuthenticated } = useAuth();

  if (!isAuthenticated) {
    return <Redirect to="/login" />;
  }

  if (allowedRoles && user && !allowedRoles.includes(user.role)) {
    // Redirect to appropriate page based on user role
    if (user.role === 'business') {
      return <Redirect to="/business" />;
    } else if (user.role === 'admin') {
      return <Redirect to="/admin" />;
    } else {
      return <Redirect to="/" />;
    }
  }

  return <Component />;
}

function PublicRoute({ component: Component }: { component: React.ComponentType }) {
  const { user, isAuthenticated } = useAuth();

  if (isAuthenticated && user) {
    // Redirect authenticated users to their appropriate home page
    if (user.role === 'business') {
      return <Redirect to="/business" />;
    } else if (user.role === 'admin') {
      return <Redirect to="/admin" />;
    } else {
      return <Redirect to="/" />;
    }
  }

  return <Component />;
}

function Router() {
  return (
    <Switch>
      {/* Public routes */}
      <Route path="/login">
        <PublicRoute component={Login} />
      </Route>
      <Route path="/register">
        <PublicRoute component={Register} />
      </Route>

      {/* Protected routes - Customer */}
      <Route path="/">
        <ProtectedRoute component={Home} allowedRoles={['customer']} />
      </Route>
      <Route path="/claims">
        <ProtectedRoute component={Claims} allowedRoles={['customer']} />
      </Route>

      {/* Protected routes - Business */}
      <Route path="/business">
        <ProtectedRoute component={Business} allowedRoles={['business']} />
      </Route>

      {/* Protected routes - Admin */}
      <Route path="/admin">
        <ProtectedRoute component={Admin} allowedRoles={['admin']} />
      </Route>

      {/* Protected routes - All authenticated users */}
      <Route path="/profile">
        <ProtectedRoute component={Profile} />
      </Route>

      {/* 404 */}
      <Route component={NotFound} />
    </Switch>
  );
}

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        <AuthProvider>
          <Router />
        </AuthProvider>
        <Toaster />
      </TooltipProvider>
    </QueryClientProvider>
  );
}

export default App;
