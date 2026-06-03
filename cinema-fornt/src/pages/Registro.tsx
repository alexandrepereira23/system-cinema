import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { authService } from '../services/authService';
import { useToast } from '../components/Toast';
import Button from '../components/Button';
import FormField from '../components/FormField';
import type { Role } from '../types/auth';
import axios from 'axios';

export default function Registro() {
  const { toast } = useToast();
  const navigate = useNavigate();

  const [form, setForm] = useState({ nome: '', email: '', senha: '', role: 'CLIENTE' as Role });
  const [loading, setLoading] = useState(false);

  const set = (field: string, value: string) =>
    setForm((prev) => ({ ...prev, [field]: value }));

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      await authService.register(form);
      toast('Conta criada! Faça login para continuar.', 'success');
      navigate('/login');
    } catch (err) {
      const msg = axios.isAxiosError(err)
        ? err.response?.data?.message ?? 'Erro ao registrar.'
        : 'Erro ao registrar.';
      toast(msg, 'error');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div
      className="flex min-h-[calc(100vh-64px)] items-center justify-center py-12"
      style={{
        background:
          'radial-gradient(ellipse 80% 60% at 50% -10%, rgba(99,102,241,0.15) 0%, transparent 70%)',
      }}
    >
      <div className="w-full max-w-md px-4">
        <div className="mb-8 flex flex-col items-center gap-3">
          <div
            className="flex h-14 w-14 items-center justify-center rounded-2xl text-2xl shadow-glow"
            style={{ background: 'linear-gradient(135deg, #6366f1, #8b5cf6)' }}
          >
            🎟️
          </div>
          <div className="text-center">
            <h1 className="text-2xl font-bold text-slate-100">Criar sua conta</h1>
            <p className="mt-1 text-sm text-slate-500">Junte-se ao CinemaApp agora</p>
          </div>
        </div>

        <div
          className="rounded-2xl p-8"
          style={{
            background: '#13131a',
            border: '1px solid rgba(255,255,255,0.08)',
            boxShadow: '0 20px 60px rgba(0,0,0,0.5)',
          }}
        >
          <form onSubmit={handleSubmit} className="flex flex-col gap-5">
            <FormField
              label="Nome completo"
              type="text"
              value={form.nome}
              onChange={(e) => set('nome', e.target.value)}
              placeholder="Maria Silva"
              required
            />
            <FormField
              label="Email"
              type="email"
              value={form.email}
              onChange={(e) => set('email', e.target.value)}
              placeholder="seu@email.com"
              required
              autoComplete="email"
            />
            <FormField
              label="Senha"
              type="password"
              value={form.senha}
              onChange={(e) => set('senha', e.target.value)}
              placeholder="Mínimo 6 caracteres"
              required
              minLength={6}
              autoComplete="new-password"
            />

            {/* Role selector */}
            <div className="flex flex-col gap-1.5">
              <label className="text-xs font-semibold uppercase tracking-wide text-slate-500">
                Perfil de acesso <span className="text-red-400">*</span>
              </label>
              <div className="grid grid-cols-2 gap-3">
                {(['CLIENTE', 'FUNCIONARIO'] as Role[]).map((r) => (
                  <button
                    key={r}
                    type="button"
                    onClick={() => set('role', r)}
                    className="flex flex-col items-start gap-1 rounded-xl p-3.5 text-left transition-all"
                    style={{
                      border: form.role === r
                        ? '1px solid rgba(99,102,241,0.5)'
                        : '1px solid rgba(255,255,255,0.07)',
                      background: form.role === r
                        ? 'rgba(99,102,241,0.12)'
                        : 'rgba(255,255,255,0.03)',
                    }}
                  >
                    <span className="text-lg">{r === 'CLIENTE' ? '🎬' : '🏛️'}</span>
                    <span className="text-sm font-semibold text-slate-200">
                      {r === 'CLIENTE' ? 'Cliente' : 'Funcionário'}
                    </span>
                    <span className="text-xs text-slate-500 leading-tight">
                      {r === 'CLIENTE' ? 'Compra ingressos e pedidos' : 'Gerencia o catálogo'}
                    </span>
                  </button>
                ))}
              </div>
            </div>

            <Button type="submit" loading={loading} size="lg" className="mt-1 w-full">
              Criar conta
            </Button>
          </form>

          <div
            className="mt-6 pt-6 text-center"
            style={{ borderTop: '1px solid rgba(255,255,255,0.07)' }}
          >
            <p className="text-sm text-slate-500">
              Já tem conta?{' '}
              <Link
                to="/login"
                className="font-semibold text-indigo-400 hover:text-indigo-300 transition-colors"
              >
                Entrar
              </Link>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
