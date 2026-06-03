import { useState } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';

interface NavItem {
  to: string;
  label: string;
  icon?: string;
}

export default function Layout({ children }: { children: React.ReactNode }) {
  const { user, logout, isAuthenticated } = useAuth();
  const navigate = useNavigate();
  const [mobileOpen, setMobileOpen] = useState(false);

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const publicLinks: NavItem[] = [
    { to: '/filmes', label: 'Filmes', icon: '🎬' },
    { to: '/sessoes', label: 'Sessões', icon: '🕐' },
  ];

  const funcionarioLinks: NavItem[] = [
    { to: '/admin/generos', label: 'Gêneros', icon: '🏷️' },
    { to: '/admin/filmes', label: 'Filmes', icon: '🎬' },
    { to: '/admin/salas', label: 'Salas', icon: '🏛️' },
    { to: '/admin/sessoes', label: 'Sessões', icon: '🕐' },
    { to: '/admin/lanches', label: 'Lanches', icon: '🍿' },
    { to: '/admin/ingressos', label: 'Ingressos', icon: '🎟️' },
    { to: '/admin/pedidos', label: 'Pedidos', icon: '🛒' },
  ];

  const clienteLinks: NavItem[] = [
    { to: '/filmes', label: 'Filmes', icon: '🎬' },
    { to: '/sessoes', label: 'Sessões', icon: '🕐' },
    { to: '/meus-ingressos', label: 'Ingressos', icon: '🎟️' },
    { to: '/meus-pedidos', label: 'Pedidos', icon: '🛒' },
  ];

  const navLinks: NavItem[] =
    !isAuthenticated
      ? publicLinks
      : user?.role === 'FUNCIONARIO'
      ? funcionarioLinks
      : clienteLinks;

  const navLinkClass = ({ isActive }: { isActive: boolean }) =>
    `relative text-sm font-medium transition-all duration-150 px-1 py-0.5
    ${isActive
      ? 'text-indigo-400'
      : 'text-slate-400 hover:text-slate-100'
    }`;

  const roleLabel = user?.role === 'FUNCIONARIO' ? 'Funcionário' : 'Cliente';
  const roleBadgeColor =
    user?.role === 'FUNCIONARIO'
      ? 'bg-violet-500/15 text-violet-400 border-violet-500/20'
      : 'bg-amber-500/15 text-amber-400 border-amber-500/20';

  return (
    <div className="min-h-screen" style={{ background: '#0c0c12' }}>
      {/* Header */}
      <header
        className="sticky top-0 z-30"
        style={{
          background: 'rgba(12, 12, 18, 0.85)',
          backdropFilter: 'blur(20px)',
          borderBottom: '1px solid rgba(255,255,255,0.06)',
        }}
      >
        <div className="mx-auto flex max-w-7xl items-center justify-between px-4 h-16">
          {/* Logo */}
          <Link to="/" className="flex items-center gap-2.5 shrink-0">
            <div
              className="flex h-8 w-8 items-center justify-center rounded-lg text-base"
              style={{ background: 'linear-gradient(135deg, #6366f1, #8b5cf6)' }}
            >
              🎬
            </div>
            <span
              className="text-base font-bold"
              style={{
                background: 'linear-gradient(135deg, #818cf8, #a78bfa)',
                WebkitBackgroundClip: 'text',
                WebkitTextFillColor: 'transparent',
              }}
            >
              CinemaApp
            </span>
          </Link>

          {/* Desktop Nav */}
          <nav className="hidden items-center gap-1 md:flex">
            {navLinks.map((link) => (
              <NavLink key={link.to} to={link.to} className={navLinkClass}>
                {({ isActive }) => (
                  <span
                    className={`flex items-center gap-1.5 rounded-lg px-3 py-1.5 transition-all duration-150 ${
                      isActive
                        ? 'bg-indigo-500/15 text-indigo-400'
                        : 'hover:bg-white/5 text-slate-400 hover:text-slate-100'
                    }`}
                  >
                    <span className="text-xs">{link.icon}</span>
                    {link.label}
                  </span>
                )}
              </NavLink>
            ))}
          </nav>

          {/* Right side */}
          <div className="flex items-center gap-3">
            {isAuthenticated ? (
              <>
                <div className="hidden flex-col items-end md:flex">
                  <span className="text-sm font-semibold text-slate-100">
                    {user?.nome ?? user?.email}
                  </span>
                  <span
                    className={`text-xs border rounded-full px-2 py-0.5 font-medium mt-0.5 ${roleBadgeColor}`}
                  >
                    {roleLabel}
                  </span>
                </div>
                <button
                  onClick={handleLogout}
                  className="flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-sm font-medium text-slate-400 hover:text-slate-100 transition-colors"
                  style={{ border: '1px solid rgba(255,255,255,0.08)' }}
                >
                  <svg className="h-3.5 w-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
                      d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1" />
                  </svg>
                  Sair
                </button>
              </>
            ) : (
              <div className="flex items-center gap-2">
                <Link
                  to="/login"
                  className="rounded-lg px-3 py-1.5 text-sm font-medium text-slate-400 hover:text-slate-100 transition-colors"
                >
                  Entrar
                </Link>
                <Link
                  to="/registro"
                  className="rounded-lg px-4 py-1.5 text-sm font-semibold text-white transition-all hover:opacity-90 active:scale-95"
                  style={{ background: 'linear-gradient(135deg, #6366f1, #8b5cf6)' }}
                >
                  Registrar
                </Link>
              </div>
            )}

            {/* Mobile menu toggle */}
            <button
              className="flex md:hidden items-center justify-center w-8 h-8 rounded-lg text-slate-400 hover:text-slate-100"
              onClick={() => setMobileOpen((v) => !v)}
            >
              <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                {mobileOpen
                  ? <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                  : <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
                }
              </svg>
            </button>
          </div>
        </div>

        {/* Mobile menu */}
        {mobileOpen && (
          <div
            className="md:hidden px-4 pb-4 flex flex-col gap-1"
            style={{ borderTop: '1px solid rgba(255,255,255,0.06)' }}
          >
            {navLinks.map((link) => (
              <NavLink
                key={link.to}
                to={link.to}
                onClick={() => setMobileOpen(false)}
                className={({ isActive }) =>
                  `flex items-center gap-2 rounded-lg px-3 py-2.5 text-sm font-medium transition-colors ${
                    isActive
                      ? 'bg-indigo-500/15 text-indigo-400'
                      : 'text-slate-400 hover:bg-white/5 hover:text-slate-100'
                  }`
                }
              >
                <span>{link.icon}</span>
                {link.label}
              </NavLink>
            ))}
          </div>
        )}
      </header>

      <main className="mx-auto max-w-7xl px-4 py-8">{children}</main>
    </div>
  );
}
