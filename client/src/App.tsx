import { Routes, Route } from 'react-router-dom'
import Header from './components/Header'
import Login from './components/Login'
import Register from './components/Register'
import CustomerHome from './components/CustomerHome'
import BusinessHome from './components/BusinessHome'
import AdminHome from './components/AdminHome'
import Settings from './components/Settings'
import Profile from './components/Profile'

function App() {
  return (
    <div className="min-h-screen bg-background text-foreground">
      <Header />

      <main className="pb-16 md:pb-0">
        <Routes>
            <Route path="/" element={<CustomerHome />} />
            <Route path="/login" element={<Login />} />
            <Route path="/register" element={<Register />} />
            <Route path="/business" element={<BusinessHome />} />
            <Route path="/admin" element={<AdminHome />} />
            <Route path="/settings" element={<Settings />} />
            <Route path="/profile" element={<Profile />} />
        </Routes>
      </main>
    </div>
  )
}

export default App