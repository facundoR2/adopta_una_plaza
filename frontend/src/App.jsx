import { useEffect, useState } from 'react'
import { Routes, Route, Navigate } from 'react-router-dom'
import './login.css'
import './App.css'

//-------servicios-----//
import { fetchPlazas } from './services/plazaService.js'
//----auth------//
import { useAuth } from './context/AuthContext.jsx'
//-------estructura--------//
import Layout from './components/Layout.jsx'
import ProtectedRoute from './components/ProtectedRoute.jsx'
//-------paginas------//
import HomePage from './pages/HomePage.jsx'
import LoginPage from './pages/LoginPage.jsx'
import RegisterPage from './pages/RegisterPage.jsx'
import PlazasPage from './pages/PlazasPage.jsx'
import PlazaDetailPage from './pages/PlazaDetailPage.jsx'
import RequiereRegistroPage from './pages/RequiereRegistroPage.jsx'
import BasesPage from './pages/BasesPage.jsx'
import AdoptarPlazaPage from './pages/AdoptarPlazaPage.jsx'
import CoordinatorDashboard from './pages/CoordinatorDashboard.jsx'
import DashBoardVecino  from './pages/DashBoardVecino.jsx'
import AdminDashboard from "./pages/AdminDashboard.jsx";


function App() {
  const { user } = useAuth();
  const [plazas, setPlazas] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  const [intento, setIntento] = useState(0)

  useEffect(() => {
    let cancelado = false //si desmonto el fetchplazas se ignora la respuesta.
  

    async function loadPlazas() {
      setLoading(true)
      setError(null)
      try {
        const data = await fetchPlazas()
        if (!cancelado) setPlazas(data)
      } catch (fetchError) {
        if (!cancelado) {
          setError('Erro cargando plazas. Revisa la conexión')
          console.error(fetchError)
        }
      } finally {
        if (!cancelado) setLoading(false)
      }
    }
    
    loadPlazas()
    return () => { cancelado = true }
  }, [intento])
  
  return (
    <Routes>
      <Route path="/login" element={<LoginPage />} />

      <Route element={<Layout />}>
        <Route path="/" element={<HomePage  />} />
        <Route path="/registro" element={<RegisterPage />} />
        <Route path="/plazas" element={<PlazasPage plazas={plazas} loading={loading} error={error} onRetry={() => setIntento((n) => n + 1)}  />} />
        <Route path="/plazas/:id" element={<PlazaDetailPage plazas={plazas}  />} />
        <Route path='/votar/requiere-registro' element={<RequiereRegistroPage />} />
        <Route path="/bases" element={<BasesPage />} />

        <Route element={<ProtectedRoute roles={['vecino']} />}>
          <Route path="/mis-plazas" element={<DashBoardVecino user={user}  />} />
        </Route>

        <Route element={<ProtectedRoute roles={['vecino', 'coordinador']} />}>
          <Route path="/adoptar-plaza" element={<AdoptarPlazaPage />} />
        </Route>


        <Route element={<ProtectedRoute roles={['coordinador']} />}>
          <Route path="/dashboard-coordinador" element={<CoordinatorDashboard element={<CoordinatorDashboard user={user} />} />} />
        </Route>
        <Route element={<ProtectedRoute roles={['administrador']} />}>
          <Route path="/dashboard-admin" element={<AdminDashboard user={user}  />} />
        </Route>
    </Route>

  <Route path="*" element={<Navigate to="/" replace />} />
</Routes>
  )
}

export default App
