import { Routes, Route } from 'react-router-dom'
import Header from './components/Header'
import Login from './components/Login'
import Register from './components/Register'
import CustomerHome from './components/CustomerHome'
import BusinessHome from './components/BusinessHome'
import AdminHome from './components/AdminHome'
import Settings from './components/Settings'
import Profile from './components/Profile'
import ProtectedRoute from './components/ProtectedRoute'
import NotAuthorized from './components/NotAuthorized'

function App() {
  return (
    <div className="min-h-screen bg-background text-foreground">
      <Header />

      <main className="pb-16 md:pb-0">
        <Routes>
    
          <Route path="/" element={<CustomerHome />} />
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />
          <Route path="/not-authorized" element={<NotAuthorized />} />
          
          <Route 
            path="/profile" 
            element={
              <ProtectedRoute requireAuth>
                <Profile />
              </ProtectedRoute>
            } 
          />
          
          <Route 
            path="/settings" 
            element={
              <ProtectedRoute requireAuth>
                <Settings />
              </ProtectedRoute>
            } 
          />
          
          <Route 
            path="/business" 
            element={
              <ProtectedRoute requireAuth requiredRole="business">
                <BusinessHome />
              </ProtectedRoute>
            } 
          />
          
          <Route 
            path="/admin" 
            element={
              <ProtectedRoute requireAuth requiredRole="admin">
                <AdminHome />
              </ProtectedRoute>
            } 
          />
        </Routes>
      </main>
    </div>
  )
}

export default App