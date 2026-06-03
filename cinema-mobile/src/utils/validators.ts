// src/utils/validators.ts

export function validateEmail(email: string): string | null {
  if (!email.trim()) return 'E-mail é obrigatório.';
  const re = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  if (!re.test(email)) return 'Informe um e-mail válido.';
  return null;
}

export function validatePassword(senha: string): string | null {
  if (!senha) return 'Senha é obrigatória.';
  if (senha.length < 6) return 'A senha deve ter pelo menos 6 caracteres.';
  return null;
}

export function validatePasswordMatch(senha: string, confirmar: string): string | null {
  if (!confirmar) return 'Confirme sua senha.';
  if (senha !== confirmar) return 'As senhas não coincidem.';
  return null;
}

export function validateRequired(value: string, fieldName: string): string | null {
  if (!value.trim()) return `${fieldName} é obrigatório.`;
  return null;
}

export function validateCardNumber(num: string): string | null {
  const cleaned = num.replace(/\s/g, '');
  if (!cleaned) return 'Número do cartão é obrigatório.';
  if (!/^\d{16}$/.test(cleaned)) return 'Número do cartão deve ter 16 dígitos.';
  return null;
}

export function validateCardExpiry(expiry: string): string | null {
  if (!expiry) return 'Validade é obrigatória.';
  if (!/^\d{2}\/\d{2}$/.test(expiry)) return 'Use o formato MM/AA.';
  const [month, year] = expiry.split('/').map(Number);
  if (month < 1 || month > 12) return 'Mês inválido.';
  const now = new Date();
  const expDate = new Date(2000 + year, month - 1, 1);
  if (expDate < now) return 'Cartão expirado.';
  return null;
}

export function validateCVV(cvv: string): string | null {
  if (!cvv) return 'CVV é obrigatório.';
  if (!/^\d{3,4}$/.test(cvv)) return 'CVV inválido.';
  return null;
}
