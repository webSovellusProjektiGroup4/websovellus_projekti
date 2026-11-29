import './App.css'
import { Routes, Route, useLocation } from 'react-router-dom'
import Navbar from './components/Etusivu/Navbar.jsx'

import Homepage from './pages/Homepage.jsx'
import LoginPage from './pages/Auth/LoginPage.jsx'
import RegisterPage from './pages/Auth/RegisterPage.jsx'
import CreateGroupPage from './pages/Group/CreateGroupPage.jsx'
import GroupsPage from './pages/Group/GroupsPage.jsx'
import GroupDetailPage from './pages/Group/GroupDetailPage.jsx'
import JoinToGroupPage from './pages/Group/JoinToGroupPage.jsx'
import MovieDetailPage from './pages/Movie/MovieDetailPage.jsx'

import MovieListsPage from './pages/Movie/MovieListsPage.jsx'
import SharedMovieListPage from './pages/Movie/SharedMovieListPage.jsx'

function App() {
  const location = useLocation()
  // Kun elokuva avataan kortista, sivu jonka päältä se avattiin (background) jää näkyviin taustalle
  const background = location.state?.background

  return (
    <>
      <Navbar />
      <div className="page-content">
        <Routes location={background || location}>
          <Route path="/" element={<Homepage />} />
          <Route path="/login" element={<LoginPage />} />
          <Route path="/register" element={<RegisterPage />} />

          <Route path="/groups/new" element={<CreateGroupPage />} />
          <Route path="/groups" element={<GroupsPage />} />
          <Route path="/groups/:id" element={<GroupDetailPage />} />
          <Route path="/join/:token" element={<JoinToGroupPage />} />

          <Route path="/lists" element={<MovieListsPage />} />
          <Route path="/shared/lists/:listId" element={<SharedMovieListPage />} />

          {/* Suoraan avattu elokuvalinkki (ei taustasivua) */}
          <Route path="/movies/:id" element={<MovieDetailPage />} />
        </Routes>
      </div>

      {/* Kortista avattu elokuva: kerros taustasivun päälle */}
      {background && (
        <Routes>
          <Route path="/movies/:id" element={<MovieDetailPage />} />
        </Routes>
      )}
    </>
  )
}

export default App
