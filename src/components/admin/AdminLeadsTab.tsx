import React, { useState } from 'react';
import { Download, Trash2 } from 'lucide-react';
import { useSite } from '../../context/SiteContext';
import { formatWhatsAppUrl } from '../../data/defaults';
import { removeLeadAdmin, updateLeadAdmin } from '../../services/firestoreService';
import type { LeadItem, LeadStatus } from '../../types/realEstate';
import { WhatsAppOfficialIcon } from '../OfficialIcons';

const STATUS_OPTIONS: LeadStatus[] = [
  'Novo',
  'Em Atendimento',
  'Visita Agendada',
  'Proposta',
  'Concluído',
  'Arquivado',
];

export function AdminLeadsTab({ leads }: { leads: LeadItem[] }) {
  const { isFirebaseAdmin } = useSite();
  const [filterStatus, setFilterStatus] = useState<string>('Todos');
  const [editingNotesId, setEditingNotesId] = useState<string | null>(null);
  const [notesDraft, setNotesDraft] = useState('');

  const filtered = leads.filter((l) => filterStatus === 'Todos' || l.status === filterStatus);

  const exportCsv = () => {
    const header = ['Nome', 'WhatsApp', 'Email', 'Imovel', 'Faixa', 'Origem', 'Status', 'LGPD'];
    const rows = filtered.map((l) => [
      l.name,
      l.whatsapp,
      l.email || '',
      l.propertyTitle || '',
      l.investmentRange || '',
      l.source,
      l.status,
      l.lgpdConsent ? 'Sim' : 'Nao',
    ]);
    const csv = [header, ...rows]
      .map((r) => r.map((c) => `"${String(c).replace(/"/g, '""')}"`).join(','))
      .join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `leads-edicarlos-${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="font-display text-3xl font-semibold text-[#14171C]">
            Leads & Contatos Captados
          </h2>
          <p className="text-sm text-[#4B5563]">
            Registros protegidos com consentimento LGPD e origem rastreada.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <select
            value={filterStatus}
            onChange={(e) => setFilterStatus(e.target.value)}
            className="rounded-full bg-white border border-black/12 px-4 py-2 text-xs font-medium outline-none"
          >
            <option value="Todos">Todos os status ({leads.length})</option>
            {STATUS_OPTIONS.map((st) => (
              <option key={st} value={st}>
                {st}
              </option>
            ))}
          </select>
          <button
            type="button"
            onClick={exportCsv}
            disabled={filtered.length === 0}
            className="rounded-full bg-[#14171C] text-white px-4 py-2 text-xs font-medium inline-flex items-center gap-2 disabled:opacity-40 cursor-pointer"
          >
            <Download className="w-3.5 h-3.5" />
            <span>Exportar CSV</span>
          </button>
        </div>
      </div>

      {!isFirebaseAdmin ? (
        <div className="bg-white rounded-3xl border border-black/8 p-8 text-sm text-[#4B5563]">
          Conecte sua conta Firebase (Google) no aviso superior para visualizar e gerenciar os leads privados no Cloud Firestore.
        </div>
      ) : filtered.length === 0 ? (
        <div className="bg-white rounded-3xl border border-black/8 p-10 text-center space-y-2">
          <p className="font-display text-2xl font-semibold text-[#14171C]">
            Nenhum lead registrado nesta visualização
          </p>
          <p className="text-sm text-[#6B7280]">
            Todas as solicitações enviadas pelos formulários públicos aparecem aqui em tempo real.
          </p>
        </div>
      ) : (
        <div className="space-y-4">
          {filtered.map((lead) => (
            <div key={lead.id} className="bg-white rounded-3xl border border-black/8 p-6 space-y-4">
              <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div className="space-y-1">
                  <p className="text-xs text-[#8C6D46] font-medium">
                    {lead.source} · LGPD Confirmado
                  </p>
                  <h3 className="font-display text-2xl font-semibold text-[#14171C]">
                    {lead.name}
                  </h3>
                  <p className="text-xs text-[#4B5563] font-mono tabular-nums">
                    {lead.whatsapp} {lead.email ? `· ${lead.email}` : ''} {lead.investmentRange ? `· ${lead.investmentRange}` : ''}
                  </p>
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  <select
                    value={lead.status}
                    onChange={(e) =>
                      updateLeadAdmin(lead.id, e.target.value as LeadStatus, lead.notes || '')
                    }
                    className="rounded-full bg-[#F7F6F3] border border-black/10 px-4 py-2 text-xs font-medium outline-none"
                  >
                    {STATUS_OPTIONS.map((st) => (
                      <option key={st} value={st}>
                        {st}
                      </option>
                    ))}
                  </select>
                  <a
                    href={formatWhatsAppUrl(
                      lead.whatsapp,
                      `Olá ${lead.name}, aqui é Edi Carlos Fragoso (CRECI-SC 69137-F). Recebi seu contato pelo site.`,
                    )}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="rounded-full bg-[#16A34A] text-white px-4 py-2 text-xs font-medium inline-flex items-center gap-1.5"
                  >
                    <WhatsAppOfficialIcon className="w-3.5 h-3.5" />
                    <span>Chamar</span>
                  </a>
                  <button
                    type="button"
                    onClick={() => removeLeadAdmin(lead.id)}
                    className="w-9 h-9 rounded-full border border-red-200 text-red-600 flex items-center justify-center hover:bg-red-50 cursor-pointer"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>

              {lead.message && (
                <p className="text-sm text-[#374151] bg-[#F7F6F3] rounded-2xl p-4 leading-relaxed">
                  {lead.message}
                </p>
              )}

              <div className="pt-2 flex flex-wrap items-center gap-2">
                {editingNotesId === lead.id ? (
                  <>
                    <input
                      type="text"
                      value={notesDraft}
                      onChange={(e) => setNotesDraft(e.target.value)}
                      placeholder="Observação interna de atendimento..."
                      className="flex-1 rounded-full bg-[#F7F6F3] px-4 py-2 text-xs outline-none"
                    />
                    <button
                      type="button"
                      onClick={async () => {
                        await updateLeadAdmin(lead.id, lead.status, notesDraft);
                        setEditingNotesId(null);
                      }}
                      className="rounded-full bg-[#14171C] text-white px-4 py-2 text-xs font-medium cursor-pointer"
                    >
                      Salvar Nota
                    </button>
                  </>
                ) : (
                  <button
                    type="button"
                    onClick={() => {
                      setEditingNotesId(lead.id);
                      setNotesDraft(lead.notes || '');
                    }}
                    className="text-xs text-[#8C6D46] hover:underline cursor-pointer"
                  >
                    {lead.notes ? `Nota: ${lead.notes} (editar)` : '+ Adicionar observação interna'}
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
