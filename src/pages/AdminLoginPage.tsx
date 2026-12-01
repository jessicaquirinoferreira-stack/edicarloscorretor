import React, { useEffect, useState } from 'react';
import { ArrowLeft, KeyRound, Lock, ShieldCheck } from 'lucide-react';
import { ArchitecturalButton, SafeImage } from '../components/MotionPrimitives';
import { useSite } from '../context/SiteContext';

export function AdminLoginPage() {
  const {
    settings,
    adminSession,
    isFirebaseAdmin,
    navigate,
    loginWithCredentials,
    completeFirstPasswordChange,
    loginWithGoogle,
  } = useSite();

  const [email, setEmail] = useState('admin@x.com');
  const [password, setPassword] = useState('');
  const [currentPasswordForChange, setCurrentPasswordForChange] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [mustChangeStep, setMustChangeStep] = useState(false);
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  useEffect(() => {
    if ((adminSession?.authenticated && !adminSession.mustChangePassword) || isFirebaseAdmin) {
      navigate('/admin');
    } else if (adminSession?.authenticated && adminSession.mustChangePassword) {
      setMustChangeStep(true);
    }
  }, [adminSession, isFirebaseAdmin, navigate]);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');
    setLoading(true);
    try {
      const res = await loginWithCredentials(email, password);
      if (!res.ok) {
        setErrorMsg(res.error || 'Falha na autenticação.');
        return;
      }
      if (res.mustChangePassword) {
        setCurrentPasswordForChange(password);
        setMustChangeStep(true);
      } else {
        navigate('/admin');
      }
    } finally {
      setLoading(false);
    }
  };

  const handleFirstPasswordChange = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');
    if (newPassword.length < 8) {
      setErrorMsg('A nova senha deve ter pelo menos 8 caracteres.');
      return;
    }
    if (newPassword !== confirmPassword) {
      setErrorMsg('A confirmação da nova senha não confere.');
      return;
    }
    setLoading(true);
    try {
      const res = await completeFirstPasswordChange(currentPasswordForChange, newPassword);
      if (!res.ok) {
        setErrorMsg(res.error || 'Não foi possível atualizar a senha.');
        return;
      }
      navigate('/admin');
    } finally {
      setLoading(false);
    }
  };

  const handleGoogleLogin = async () => {
    setErrorMsg('');
    setLoading(true);
    try {
      const res = await loginWithGoogle();
      if (!res.ok) {
        setErrorMsg(res.error || 'Não foi possível entrar com o Google.');
        return;
      }
      navigate('/admin');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#0C0D0F] text-white grid grid-cols-1 lg:grid-cols-12">
      {/* Left Architectural Showcase */}
      <div className="hidden lg:flex lg:col-span-6 relative overflow-hidden p-12 flex-col justify-between">
        <SafeImage
          src={settings.heroImageUrl}
          alt={settings.brokerName}
          className="absolute inset-0 w-full h-full object-cover opacity-55"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-[#0C0D0F] via-[#0C0D0F]/55 to-[#0C0D0F]/70" />
        <div className="relative z-10">
          <button
            type="button"
            onClick={() => navigate('/')}
            className="inline-flex items-center gap-2 text-xs text-white/75 hover:text-white cursor-pointer"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Voltar ao site público</span>
          </button>
        </div>
        <div className="relative z-10 space-y-3 max-w-md">
          {settings.logoUrl && (
            <img
              src={settings.logoUrl}
              alt={settings.brokerName}
              referrerPolicy="no-referrer"
              className="h-12 w-auto object-contain mb-2"
            />
          )}
          <p className="text-xs uppercase tracking-[0.22em] text-[#D7BE96] font-medium">
            Gestão Privada · {settings.creci}
          </p>
          <h1 className="font-display text-4xl font-semibold leading-tight">
            {settings.brokerName}
          </h1>
          <p className="text-sm text-white/70 leading-relaxed">
            Controle interno de imóveis, leads captados, landing pages exclusivas, identidade visual e armazenamento em nuvem.
          </p>
        </div>
      </div>

      {/* Right Login Form */}
      <div className="lg:col-span-6 flex items-center justify-center p-6 sm:p-12 bg-[#F7F6F3] text-[#14171C]">
        <div className="w-full max-w-md space-y-7">
          <div className="lg:hidden">
            <button
              type="button"
              onClick={() => navigate('/')}
              className="inline-flex items-center gap-2 text-xs text-[#4B5563] hover:text-[#14171C] cursor-pointer"
            >
              <ArrowLeft className="w-4 h-4" />
              <span>Voltar ao site</span>
            </button>
          </div>

          <div className="space-y-2">
            <p className="text-xs uppercase tracking-[0.2em] text-[#8C6D46] font-medium flex items-center gap-1.5">
              <ShieldCheck className="w-4 h-4" />
              <span>Área Administrativa</span>
            </p>
            <h2 className="font-display text-3xl sm:text-4xl font-semibold text-[#14171C]">
              {mustChangeStep ? 'Defina sua nova senha' : 'Acesso ao Painel'}
            </h2>
            <p className="text-sm text-[#4B5563]">
              {mustChangeStep
                ? 'Por segurança, altere a senha temporária no primeiro acesso antes de abrir o painel.'
                : 'Entre com suas credenciais administrativas ou com a conta Google autorizada do projeto.'}
            </p>
          </div>

          {!mustChangeStep ? (
            <div className="bg-white rounded-3xl border border-black/10 p-6 sm:p-8 shadow-sm space-y-6">
              <form onSubmit={handleLogin} className="space-y-4">
                <div>
                  <label className="block text-xs font-medium text-[#374151] mb-1.5">
                    E-mail administrativo
                  </label>
                  <input
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="admin@x.com"
                    className="w-full rounded-full bg-[#F7F6F3] border border-transparent focus:border-[#8C6D46] focus:bg-white px-4 py-3 text-sm outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-[#374151] mb-1.5">
                    Senha
                  </label>
                  <input
                    type="password"
                    required
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="••••••••"
                    className="w-full rounded-full bg-[#F7F6F3] border border-transparent focus:border-[#8C6D46] focus:bg-white px-4 py-3 text-sm outline-none"
                  />
                </div>

                {errorMsg && (
                  <p className="text-xs text-red-600 bg-red-50 border border-red-200 rounded-2xl px-4 py-2.5">
                    {errorMsg}
                  </p>
                )}

                <ArchitecturalButton type="submit" disabled={loading} variant="primary" className="w-full">
                  <Lock className="w-4 h-4" />
                  <span>{loading ? 'Validando...' : 'Entrar no Painel'}</span>
                </ArchitecturalButton>
              </form>

              <div className="relative flex items-center py-1">
                <div className="flex-grow border-t border-black/10" />
                <span className="shrink mx-3 text-[11px] uppercase tracking-wider text-[#6B7280]">
                  ou Firebase Auth
                </span>
                <div className="flex-grow border-t border-black/10" />
              </div>

              <ArchitecturalButton
                type="button"
                disabled={loading}
                onClick={handleGoogleLogin}
                variant="secondary"
                className="w-full"
              >
                <span>Entrar com Google (Conta Firebase)</span>
              </ArchitecturalButton>
            </div>
          ) : (
            <div className="bg-white rounded-3xl border border-black/10 p-6 sm:p-8 shadow-sm">
              <form onSubmit={handleFirstPasswordChange} className="space-y-4">
                <div>
                  <label className="block text-xs font-medium text-[#374151] mb-1.5">
                    Nova senha (mínimo 8 caracteres)
                  </label>
                  <input
                    type="password"
                    required
                    minLength={8}
                    value={newPassword}
                    onChange={(e) => setNewPassword(e.target.value)}
                    placeholder="Digite uma senha forte"
                    className="w-full rounded-full bg-[#F7F6F3] border border-transparent focus:border-[#8C6D46] focus:bg-white px-4 py-3 text-sm outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-[#374151] mb-1.5">
                    Confirmar nova senha
                  </label>
                  <input
                    type="password"
                    required
                    minLength={8}
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    placeholder="Repita a nova senha"
                    className="w-full rounded-full bg-[#F7F6F3] border border-transparent focus:border-[#8C6D46] focus:bg-white px-4 py-3 text-sm outline-none"
                  />
                </div>

                {errorMsg && (
                  <p className="text-xs text-red-600 bg-red-50 border border-red-200 rounded-2xl px-4 py-2.5">
                    {errorMsg}
                  </p>
                )}

                <ArchitecturalButton type="submit" disabled={loading} variant="accent" className="w-full">
                  <KeyRound className="w-4 h-4" />
                  <span>{loading ? 'Salvando...' : 'Atualizar Senha e Acessar Painel'}</span>
                </ArchitecturalButton>
              </form>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
