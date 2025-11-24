import { Routes, Route } from 'react-router-dom'
import Header from './components/Header'
import Nav from './components/Nav'
// import Login from './routes/Login'
// import Register from './routes/Register'
import CustomerHome from './routes/CustomerHome'
// import BusinessHome from './routes/BusinessHome'
// import AdminHome from './routes/AdminHome'
// import Settings from './routes/Settings'

function App() {
  return (
    <div className="min-h-screen bg-background text-foreground">
      <Header />
      <Nav />

      <main className="pb-16 md:pb-0">
        <Routes>
            <Route path="/" element={<CustomerHome />} />
            {/* <Route path="/login" element={<Login />} />
            <Route path="/register" element={<Register />} /> */}
            {/* <Route path="/business" element={<BusinessHome />} /> */}
            {/* <Route path="/admin" element={<AdminHome />} />
            <Route path="/settings" element={<Settings />} /> */}
        </Routes>
      </main>
    </div>
  )
}

export default App