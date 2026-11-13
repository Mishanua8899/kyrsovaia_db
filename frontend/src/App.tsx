import { Routes, Route } from 'react-router-dom'

import { Home } from './components/Home/Home'
import { About } from './components/About/About'
import Navbar from './components/NavBar/NavBar'
import { ModalProvider } from './components/Modals/ModalContext'
import './App.css'
import { ModalsManager } from './components/Modals/ModalManager'
import { Tournaments } from './components/Tournaments/Tournaments'
import { Tournament } from './components/Tournament/Tournament'
import { AuthProvider } from './context/AuthContext'
import { Profile } from './components/Profile/Profile'
import { Team } from './components/Team/Team'
import { Match } from './components/Match/Match'

function App() {

  return (
    <>

      <ModalProvider>
        <AuthProvider>
          <Navbar />
          <Routes>
            <Route path="/" element={<Home />} />
            <Route path="/about" element={<About />} />
            <Route path="/tournaments" element={<Tournaments />} />
            <Route path="/profile" element={<Profile />} />
            <Route path="/tournaments/:id" element={<Tournament />} />
            <Route path="/tournaments/team/:id" element={<Team />} />
            <Route path="/matches/:id" element={<Match />} />
          </Routes>
          <ModalsManager />
        </AuthProvider>
      </ModalProvider>

    </>
  )
}

export default App
