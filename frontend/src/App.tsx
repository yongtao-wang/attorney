import { BrowserRouter, Route, Routes } from 'react-router-dom'

import Auth from '@/pages/Auth'
import Consult from '@/pages/Consult'
import Dashboard from '@/pages/Dashboard'
import Home from '@/pages/Home'
import LawyerDetail from '@/pages/LawyerDetail'
import { Layout } from '@/components/layout/Layout'
import Search from '@/pages/Search'

function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route element={<Layout />}>
          <Route path="/" element={<Home />} />
          <Route path="/consult" element={<Consult />} />
          <Route path="/search" element={<Search />} />
          <Route path="/lawyer/:id" element={<LawyerDetail />} />
          <Route path="/auth" element={<Auth />} />
          <Route path="/dashboard" element={<Dashboard />} />
        </Route>
      </Routes>
    </BrowserRouter>
  )
}

export default App
