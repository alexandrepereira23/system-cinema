import { Navigate, Route, Routes } from 'react-router-dom';
import Layout from './components/Layout';
import ProtectedRoute from './components/ProtectedRoute';
import { useAuth } from './contexts/AuthContext';

// Public pages
import Login from './pages/Login';
import Registro from './pages/Registro';
import FilmesPublico from './pages/FilmesPublico';
import SessoesPublico from './pages/SessoesPublico';

// Admin (FUNCIONARIO) pages
import Generos from './pages/admin/Generos';
import Filmes from './pages/admin/Filmes';
import Salas from './pages/admin/Salas';
import Sessoes from './pages/admin/Sessoes';
import Lanches from './pages/admin/Lanches';
import IngressosAdmin from './pages/admin/Ingressos';
import PedidosAdmin from './pages/admin/Pedidos';

// Cliente pages
import MeusIngressos from './pages/cliente/MeusIngressos';
import MeusPedidos from './pages/cliente/MeusPedidos';

function HomeRedirect() {
  const { user, isAuthenticated } = useAuth();
  if (!isAuthenticated) return <Navigate to="/filmes" replace />;
  if (user?.role === 'FUNCIONARIO') return <Navigate to="/admin/generos" replace />;
  return <Navigate to="/filmes" replace />;
}

export default function App() {
  return (
    <Layout>
      <Routes>
        <Route path="/" element={<HomeRedirect />} />
        <Route path="/login" element={<Login />} />
        <Route path="/registro" element={<Registro />} />
        <Route path="/filmes" element={<FilmesPublico />} />
        <Route path="/sessoes" element={<SessoesPublico />} />

        {/* FUNCIONARIO routes */}
        <Route
          path="/admin/generos"
          element={<ProtectedRoute role="FUNCIONARIO"><Generos /></ProtectedRoute>}
        />
        <Route
          path="/admin/filmes"
          element={<ProtectedRoute role="FUNCIONARIO"><Filmes /></ProtectedRoute>}
        />
        <Route
          path="/admin/salas"
          element={<ProtectedRoute role="FUNCIONARIO"><Salas /></ProtectedRoute>}
        />
        <Route
          path="/admin/sessoes"
          element={<ProtectedRoute role="FUNCIONARIO"><Sessoes /></ProtectedRoute>}
        />
        <Route
          path="/admin/lanches"
          element={<ProtectedRoute role="FUNCIONARIO"><Lanches /></ProtectedRoute>}
        />
        <Route
          path="/admin/ingressos"
          element={<ProtectedRoute role="FUNCIONARIO"><IngressosAdmin /></ProtectedRoute>}
        />
        <Route
          path="/admin/pedidos"
          element={<ProtectedRoute role="FUNCIONARIO"><PedidosAdmin /></ProtectedRoute>}
        />

        {/* CLIENTE routes */}
        <Route
          path="/meus-ingressos"
          element={<ProtectedRoute role="CLIENTE"><MeusIngressos /></ProtectedRoute>}
        />
        <Route
          path="/meus-pedidos"
          element={<ProtectedRoute role="CLIENTE"><MeusPedidos /></ProtectedRoute>}
        />

        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </Layout>
  );
}
