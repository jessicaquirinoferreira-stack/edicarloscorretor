import React, { useEffect, useMemo, useState } from 'react';
import {
  Bar,
  BarChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import {
  Building2,
  ExternalLink,
  FileText,
  LayoutDashboard,
  LogOut,
  Settings,
  ShieldCheck,
  Users,
} from 'lucide-react';
import { AdminLandingPagesTab } from '../components/admin/AdminLandingPagesTab';
import { AdminLeadsTab } from '../components/admin/AdminLeadsTab';
import { AdminPropertiesTab } from '../components/admin/AdminPropertiesTab';
import { AdminSettingsTab } from '../components/admin/AdminSettingsTab';
import { ArchitecturalButton } from '../components/MotionPrimitives';
import { useSite } from '../context/SiteContext';
import { FIREBASE_DATABASE_ID, FIREBASE_PROJECT_ID } from '../lib/firebase';
import { subscribeLeadsAdmin } from '../services/firestoreService';
import type { LeadItem, PropertyItem } from '../types/realEstate';
import { AdminLoginPage } from './AdminLoginPage';

type AdminTab = 'overview' | 'properties' | 'landing-pages' | 'leads' | 'settings';

export function AdminDashboardPage() {
  const {
    settings,
    properties,
    landingPages,
    adminSession,
    isFirebaseAdmin,
    storageStatus,
    loginWithGoogle,
    logoutAdmin,
    navigate,
  } = useSite();

  const [activeTab, setActiveTab] = useState<AdminTab>('overview');
  const [leads, setLeads] = useState<LeadItem[]>([]);
  const [preselectedPropForLp, setPreselectedPropForLp] = useState<PropertyItem | null>(null);
  const [linkingMsg, setLinkingMsg] = useState('');

  const isAuthorized =
    (adminSession?.authenticated && !adminSession.mustChangePassword) || isFirebaseAdmin;

  useEffect(() => {
    if (!isFirebaseAdmin) {
      setLeads([]);
      return;
    }
    const unsub = subscribeLeadsAdmin(setLeads);
    return () => unsub();
  }, [isFirebaseAdmin]);

  const propertyTypeStats = useMemo(() => {
    const counts = new Map<string, number>();
    for (const p of properties) {
      counts.set(p.type, (counts.get(p.type) || 0) + 1);
    }
    return Array.from(counts.entries()).map(([name, total]) => ({ name, total }));
  }, [properties]);

  const leadStatusStats = useMemo(() => {
    const counts = new Map<string, number>();
    for (const l of leads) {
      counts.set(l.status, (counts.get(l.status) || 0) + 1);
    }
    return Array.from(counts.entries()).map(([name, total]) => ({ name, total }));
  }, [leads]);

  if (!isAuthorized) {
    return <AdminLoginPage />;
  }

  return (
    <div className="min-h-screen bg-[#F7F6F3] text-[#14171C]">
      {/* Top Admin Bar */}
      <header className="bg-[#0C0D0F] text-white border-b border-white/10">
        <div className="max-w-[1380px] mx-auto px-5 sm:px-8 h-16 flex items-center justify-between gap-6">
          <div className="flex items-center gap-3.5 min-w-0">
            {settings.logoUrl && (
              <img
                src={settings.logoUrl}
                alt=""
                referrerPolicy="no-referrer"
                className="h-7 w-auto object-contain shrink-0"
              />
            )}
            <span className="font-display text-xl font-semibold whitespace-nowrap">
              {settings.brokerName}
            </span>
            <span className="hidden sm:inline text-xs text-white/55 whitespace-nowrap">
              Administração Interna
            </span>
          </div>

          <div className="flex items-center gap-3 shrink-0">
            <button
              type="button"
              onClick={() => navigate('/')}
              className="rounded-full border border-white/20 px-4 py-1.5 text-xs font-medium text-white/85 hover:text-white hover:bg-white/10 inline-flex items-center gap-1.5 cursor-pointer"
            >
              <ExternalLink className="w-3.5 h-3.5" />
              <span>Ver Site Público</span>
            </button>
            <button
              type="button"
              onClick={logoutAdmin}
              className="rounded-full bg-white/10 hover:bg-white/20 px-4 py-1.5 text-xs font-medium text-white inline-flex items-center gap-1.5 cursor-pointer"
            >
              <LogOut className="w-3.5 h-3.5" />
              <span>Sair</span>
            </button>
          </div>
        </div>
      </header>

      <div className="max-w-[1380px] mx-auto px-5 sm:px-8 py-8 space-y-8">
        {/* Firebase Connection / Auth Helper Banner when signed in via temporary email/password before Firebase Email/Password or Google link */}
        {!isFirebaseAdmin && (
          <div className="bg-white rounded-3xl border border-[#8C6D46]/35 p-6 flex flex-col lg:flex-row lg:items-center justify-between gap-5 shadow-sm">
            <div className="space-y-1.5 max-w-3xl">
              <p className="text-xs uppercase tracking-[0.18em] text-[#8C6D46] font-semibold flex items-center gap-1.5">
                <ShieldCheck className="w-4 h-4" />
                <span>Sincronizar Permissão Cloud Firestore</span>
              </p>
              <p className="text-sm text-[#14171C] font-medium">
                Você acessou o painel com seu login administrativo. Para gravar imóveis, leads e alterações diretamente no Firestore ({FIREBASE_PROJECT_ID}), conecte sua conta Google autorizada com 1 clique ou ative E-mail/Senha no Console Firebase.
              </p>
              {linkingMsg && <p className="text-xs text-red-600">{linkingMsg}</p>}
            </div>
            <ArchitecturalButton
              variant="primary"
              onClick={async () => {
                setLinkingMsg('');
                const res = await loginWithGoogle();
                if (!res.ok && res.error) setLinkingMsg(res.error);
              }}
            >
              <span>Conectar Sessão Firebase (Google)</span>
            </ArchitecturalButton>
          </div>
        )}

        {/* Navigation Tabs */}
        <nav className="flex flex-wrap items-center gap-2 bg-white p-1.5 rounded-full border border-black/8 w-fit">
          {(
            [
              { id: 'overview', label: 'Visão Geral', icon: LayoutDashboard },
              { id: 'properties', label: `Imóveis (${properties.length})`, icon: Building2 },
              { id: 'landing-pages', label: 'Landing Pages', icon: FileText },
              { id: 'leads', label: `Leads (${leads.length})`, icon: Users },
              { id: 'settings', label: 'Identidade & Conteúdo', icon: Settings },
            ] as const
          ).map((tab) => {
            const Icon = tab.icon;
            const active = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveTab(tab.id)}
                className={`inline-flex items-center gap-2 rounded-full px-4 py-2 text-xs font-medium transition-all cursor-pointer whitespace-nowrap ${
                  active
                    ? 'bg-[#14171C] text-white shadow-sm'
                    : 'text-[#4B5563] hover:text-[#14171C]'
                }`}
              >
                <Icon className="w-3.5 h-3.5" />
                <span>{tab.label}</span>
              </button>
            );
          })}
        </nav>

        {/* Tab Views */}
        {activeTab === 'overview' && (
          <div className="space-y-8">
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
              <div className="bg-white rounded-3xl border border-black/8 p-6 space-y-1">
                <p className="text-xs text-[#6B7280]">Imóveis Publicados</p>
                <p className="font-mono text-4xl font-semibold text-[#14171C] tabular-nums">
                  {properties.length}
                </p>
              </div>
              <div className="bg-white rounded-3xl border border-black/8 p-6 space-y-1">
                <p className="text-xs text-[#6B7280]">Lançamentos</p>
                <p className="font-mono text-4xl font-semibold text-[#14171C] tabular-nums">
                  {properties.filter((p) => p.status === 'Lançamento' || p.purpose === 'Lançamento').length}
                </p>
              </div>
              <div className="bg-white rounded-3xl border border-black/8 p-6 space-y-1">
                <p className="text-xs text-[#6B7280]">Leads Captados</p>
                <p className="font-mono text-4xl font-semibold text-[#14171C] tabular-nums">
                  {leads.length}
                </p>
              </div>
              <div className="bg-white rounded-3xl border border-black/8 p-6 space-y-1">
                <p className="text-xs text-[#6B7280]">Landing Pages Ativas</p>
                <p className="font-mono text-4xl font-semibold text-[#14171C] tabular-nums">
                  {landingPages.length}
                </p>
              </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <div className="bg-white rounded-3xl border border-black/8 p-6 space-y-4">
                <h3 className="font-display text-2xl font-semibold text-[#14171C]">
                  Distribuição da Carteira por Tipo
                </h3>
                {propertyTypeStats.length > 0 ? (
                  <div className="h-64">
                    <ResponsiveContainer width="100%" height="100%">
                      <BarChart data={propertyTypeStats}>
                        <XAxis dataKey="name" tick={{ fontSize: 12 }} />
                        <YAxis allowDecimals={false} tick={{ fontSize: 12 }} />
                        <Tooltip />
                        <Bar dataKey="total" fill="#8C6D46" radius={[8, 8, 0, 0]} />
                      </BarChart>
                    </ResponsiveContainer>
                  </div>
                ) : (
                  <p className="text-sm text-[#6B7280] py-16 text-center">
                    Cadastre imóveis para visualizar os gráficos da carteira.
                  </p>
                )}
              </div>

              <div className="bg-white rounded-3xl border border-black/8 p-6 space-y-4">
                <h3 className="font-display text-2xl font-semibold text-[#14171C]">
                  Funil de Leads por Status
                </h3>
                {leadStatusStats.length > 0 ? (
                  <div className="h-64">
                    <ResponsiveContainer width="100%" height="100%">
                      <BarChart data={leadStatusStats}>
                        <XAxis dataKey="name" tick={{ fontSize: 12 }} />
                        <YAxis allowDecimals={false} tick={{ fontSize: 12 }} />
                        <Tooltip />
                        <Bar dataKey="total" fill="#14171C" radius={[8, 8, 0, 0]} />
                      </BarChart>
                    </ResponsiveContainer>
                  </div>
                ) : (
                  <p className="text-sm text-[#6B7280] py-16 text-center">
                    Os leads captados pelos formulários do site aparecerão aqui.
                  </p>
                )}
              </div>
            </div>

            {/* Infrastructure Status */}
            <div className="bg-white rounded-3xl border border-black/8 p-6 grid grid-cols-1 md:grid-cols-3 gap-4 text-xs">
              <div>
                <p className="text-[#6B7280]">Projeto Firebase</p>
                <p className="font-mono font-medium text-[#14171C] mt-1">{FIREBASE_PROJECT_ID}</p>
              </div>
              <div>
                <p className="text-[#6B7280]">Banco Cloud Firestore</p>
                <p className="font-mono font-medium text-[#14171C] mt-1">{FIREBASE_DATABASE_ID}</p>
              </div>
              <div>
                <p className="text-[#6B7280]">Storage de Mídia</p>
                <p className="font-medium text-[#14171C] mt-1">
                  {storageStatus.vercelBlobConfigured
                    ? 'Vercel Blob Ativo (BLOB_READ_WRITE_TOKEN)'
                    : 'Modo Preview (Ative BLOB_READ_WRITE_TOKEN na Vercel)'}
                </p>
              </div>
            </div>
          </div>
        )}

        {activeTab === 'properties' && (
          <AdminPropertiesTab
            onSelectForLandingPage={(prop) => {
              setPreselectedPropForLp(prop);
              setActiveTab('landing-pages');
            }}
          />
        )}

        {activeTab === 'landing-pages' && (
          <AdminLandingPagesTab
            preselectedProperty={preselectedPropForLp}
            onClearPreselected={() => setPreselectedPropForLp(null)}
          />
        )}

        {activeTab === 'leads' && <AdminLeadsTab leads={leads} />}

        {activeTab === 'settings' && <AdminSettingsTab />}
      </div>
    </div>
  );
}
