import React, { useEffect, useState } from 'react';
import { QRCodeSVG } from 'qrcode.react';
import { Check, Copy, ExternalLink, Pencil, Plus, Trash2 } from 'lucide-react';
import { useSite } from '../../context/SiteContext';
import { slugifyText } from '../../data/defaults';
import {
  fetchAllLandingPagesAdmin,
  removeLandingPage,
  saveLandingPage,
} from '../../services/firestoreService';
import {
  landingPageSchema,
  type LandingPageItem,
  type LandingTemplateId,
  type PropertyItem,
} from '../../types/realEstate';
import { ArchitecturalButton } from '../MotionPrimitives';

const TEMPLATES: { id: LandingTemplateId; name: string; desc: string }[] = [
  { id: 'luxo', name: 'Luxo Editorial', desc: 'Fundo obsidiana e tipografia de galeria internacional' },
  { id: 'moderno', name: 'Moderno Minimalista', desc: 'Superfície clara em alabastro e contraste limpo' },
  { id: 'lancamento', name: 'Lançamento Exclusivo', desc: 'Destaque para antecipação e entrega futura' },
  { id: 'familiar', name: 'Residencial Familiar', desc: 'Foco em conforto, bairros tranquilos e convivência' },
  { id: 'investimento', name: 'Tese de Investimento', desc: 'Narrativa patrimonial, liquidez e valorização' },
  { id: 'comercial', name: 'Corporativo & Comercial', desc: 'Apresentação objetiva para pontos estratégicos' },
];

export function AdminLandingPagesTab({
  preselectedProperty,
  onClearPreselected,
}: {
  preselectedProperty: PropertyItem | null;
  onClearPreselected: () => void;
}) {
  const { properties, isFirebaseAdmin, navigate } = useSite();
  const [items, setItems] = useState<LandingPageItem[]>([]);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editorOpen, setEditorOpen] = useState(false);
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [qrTarget, setQrTarget] = useState<LandingPageItem | null>(null);
  const [saving, setSaving] = useState(false);
  const [feedback, setFeedback] = useState<string>('');

  const [form, setForm] = useState({
    slug: '',
    propertyId: '',
    template: 'luxo' as LandingTemplateId,
    published: true,
    headline: '',
    subheadline: '',
    heroCtaText: 'Receber Apresentação no WhatsApp',
    storySectionTitle: '',
    storySectionBody: '',
    highlightsText: '',
    coverImage: '',
    ogTitle: '',
    ogDescription: '',
    whatsappMessage: '',
  });

  const loadPages = async () => {
    if (!isFirebaseAdmin) return;
    try {
      const list = await fetchAllLandingPagesAdmin();
      setItems(list);
    } catch {
      // handled
    }
  };

  useEffect(() => {
    loadPages();
  }, [isFirebaseAdmin]);

  useEffect(() => {
    if (preselectedProperty) {
      setEditingId(null);
      setForm({
        slug: `apresentacao-${preselectedProperty.slug}`.slice(0, 120),
        propertyId: preselectedProperty.id,
        template: preselectedProperty.purpose === 'Investimento' ? 'investimento' : preselectedProperty.purpose === 'Lançamento' ? 'lancamento' : 'luxo',
        published: true,
        headline: preselectedProperty.title,
        subheadline: preselectedProperty.subtitle || '',
        heroCtaText: 'Solicitar Dossiê Completo',
        storySectionTitle: 'Arquitetura, localização e valor patrimonial',
        storySectionBody: preselectedProperty.description || '',
        highlightsText: (preselectedProperty.features || []).join(', '),
        coverImage: preselectedProperty.coverImage || '',
        ogTitle: `${preselectedProperty.title} | Edi Carlos Fragoso`,
        ogDescription: preselectedProperty.subtitle || '',
        whatsappMessage: `Olá Edi Carlos, quero informações sobre "${preselectedProperty.title}".`,
      });
      setEditorOpen(true);
      onClearPreselected();
    }
  }, [preselectedProperty, onClearPreselected]);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setFeedback('');
    if (!isFirebaseAdmin) {
      setFeedback('Conecte sua sessão Firebase (Google) no topo do painel para salvar no Firestore.');
      return;
    }

    const parsed = landingPageSchema.safeParse({
      ...form,
      slug: slugifyText(form.slug),
      highlights: form.highlightsText
        .split(',')
        .map((s) => s.trim())
        .filter(Boolean),
      gallery: properties.find((p) => p.id === form.propertyId)?.gallery || [],
      ogImage: form.coverImage,
    });

    if (!parsed.success) {
      setFeedback(parsed.error.issues[0]?.message || 'Verifique os campos da landing page.');
      return;
    }

    setSaving(true);
    try {
      await saveLandingPage(editingId, parsed.data);
      setEditorOpen(false);
      await loadPages();
    } catch (err) {
      setFeedback(err instanceof Error ? err.message : 'Erro ao salvar landing page.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="font-display text-3xl font-semibold text-[#14171C]">
            Gerador de Landing Pages
          </h2>
          <p className="text-sm text-[#4B5563]">
            Crie páginas exclusivas de campanha com URL própria, Open Graph e QR Code.
          </p>
        </div>
        <ArchitecturalButton
          variant="primary"
          onClick={() => {
            setEditingId(null);
            const first = properties[0];
            setForm({
              slug: first ? `lp-${first.slug}` : '',
              propertyId: first?.id || '',
              template: 'luxo',
              published: true,
              headline: first?.title || '',
              subheadline: first?.subtitle || '',
              heroCtaText: 'Falar no WhatsApp',
              storySectionTitle: 'Apresentação Exclusiva',
              storySectionBody: first?.description || '',
              highlightsText: (first?.features || []).join(', '),
              coverImage: first?.coverImage || '',
              ogTitle: '',
              ogDescription: '',
              whatsappMessage: '',
            });
            setEditorOpen(true);
          }}
          disabled={properties.length === 0}
        >
          <Plus className="w-4 h-4" />
          <span>Nova Landing Page</span>
        </ArchitecturalButton>
      </div>

      {properties.length === 0 && (
        <div className="bg-white rounded-3xl border border-black/8 p-8 text-sm text-[#4B5563]">
          Cadastre pelo menos 1 imóvel na aba Imóveis para gerar uma Landing Page dedicada.
        </div>
      )}

      {feedback && (
        <div className="bg-red-50 border border-red-200 text-red-700 rounded-2xl px-4 py-3 text-xs">
          {feedback}
        </div>
      )}

      {editorOpen && (
        <form onSubmit={handleSave} className="bg-white rounded-3xl border border-black/10 p-6 sm:p-8 space-y-5">
          <h3 className="font-display text-2xl font-semibold text-[#14171C]">
            {editingId ? 'Editar Landing Page (preservando slug)' : 'Configurar Landing Page do Imóvel'}
          </h3>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-medium text-[#374151] mb-1">Imóvel Vinculado *</label>
              <select
                required
                disabled={Boolean(editingId)}
                value={form.propertyId}
                onChange={(e) => {
                  const prop = properties.find((p) => p.id === e.target.value);
                  setForm((prev) => ({
                    ...prev,
                    propertyId: e.target.value,
                    headline: prop?.title || prev.headline,
                    coverImage: prop?.coverImage || prev.coverImage,
                    slug: editingId ? prev.slug : `lp-${prop?.slug || ''}`,
                  }));
                }}
                className="w-full rounded-full bg-[#F7F6F3] px-4 py-2.5 text-sm outline-none"
              >
                <option value="">Selecione um imóvel</option>
                {properties.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.title}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-xs font-medium text-[#374151] mb-1">Slug Público (/lp/slug) *</label>
              <input
                type="text"
                required
                value={form.slug}
                onChange={(e) => setForm({ ...form, slug: slugifyText(e.target.value) })}
                className="w-full rounded-full bg-[#F7F6F3] px-4 py-2.5 text-sm font-mono outline-none"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-medium text-[#374151] mb-2">Modelo Arquitetônico</label>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5">
              {TEMPLATES.map((tpl) => (
                <button
                  key={tpl.id}
                  type="button"
                  onClick={() => setForm({ ...form, template: tpl.id })}
                  className={`rounded-2xl border p-3.5 text-left transition-all cursor-pointer ${
                    form.template === tpl.id
                      ? 'border-[#8C6D46] bg-[#8C6D46]/8'
                      : 'border-black/10 hover:border-black/25'
                  }`}
                >
                  <p className="text-xs font-semibold text-[#14171C]">{tpl.name}</p>
                  <p className="text-[11px] text-[#6B7280] mt-0.5">{tpl.desc}</p>
                </button>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-medium text-[#374151] mb-1">Título Principal (Hero) *</label>
              <input
                type="text"
                required
                value={form.headline}
                onChange={(e) => setForm({ ...form, headline: e.target.value })}
                className="w-full rounded-full bg-[#F7F6F3] px-4 py-2.5 text-sm outline-none"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-[#374151] mb-1">Texto do Botão CTA</label>
              <input
                type="text"
                value={form.heroCtaText}
                onChange={(e) => setForm({ ...form, heroCtaText: e.target.value })}
                className="w-full rounded-full bg-[#F7F6F3] px-4 py-2.5 text-sm outline-none"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-medium text-[#374151] mb-1">Subtítulo</label>
            <input
              type="text"
              value={form.subheadline}
              onChange={(e) => setForm({ ...form, subheadline: e.target.value })}
              className="w-full rounded-full bg-[#F7F6F3] px-4 py-2.5 text-sm outline-none"
            />
          </div>

          <div>
            <label className="block text-xs font-medium text-[#374151] mb-1">Narrativa / Apresentação</label>
            <textarea
              rows={3}
              value={form.storySectionBody}
              onChange={(e) => setForm({ ...form, storySectionBody: e.target.value })}
              className="w-full rounded-2xl bg-[#F7F6F3] px-4 py-3 text-sm outline-none"
            />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-medium text-[#374151] mb-1">Destaques (separados por vírgula)</label>
              <input
                type="text"
                value={form.highlightsText}
                onChange={(e) => setForm({ ...form, highlightsText: e.target.value })}
                className="w-full rounded-full bg-[#F7F6F3] px-4 py-2.5 text-sm outline-none"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-[#374151] mb-1">Título Open Graph (WhatsApp / Redes)</label>
              <input
                type="text"
                value={form.ogTitle}
                onChange={(e) => setForm({ ...form, ogTitle: e.target.value })}
                className="w-full rounded-full bg-[#F7F6F3] px-4 py-2.5 text-sm outline-none"
              />
            </div>
          </div>

          <label className="flex items-center gap-2 text-xs font-medium text-[#14171C] cursor-pointer">
            <input
              type="checkbox"
              checked={form.published}
              onChange={(e) => setForm({ ...form, published: e.target.checked })}
              className="accent-[#8C6D46]"
            />
            <span>Publicar imediatamente em /lp/{form.slug}</span>
          </label>

          <div className="flex justify-end gap-3 pt-2">
            <ArchitecturalButton variant="secondary" onClick={() => setEditorOpen(false)}>
              <span>Cancelar</span>
            </ArchitecturalButton>
            <ArchitecturalButton type="submit" variant="primary" disabled={saving}>
              <span>{saving ? 'Salvando...' : 'Publicar Landing Page'}</span>
            </ArchitecturalButton>
          </div>
        </form>
      )}

      {/* List of Landing Pages */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        {items.map((lp) => {
          const publicUrl = `${window.location.origin}/lp/${lp.slug}`;
          return (
            <div key={lp.id} className="bg-white rounded-3xl border border-black/8 p-6 space-y-4">
              <div className="flex items-start justify-between gap-3">
                <div>
                  <p className="text-xs text-[#8C6D46] font-medium">
                    Modelo {lp.template} · {lp.published ? 'Publicada' : 'Rascunho'}
                  </p>
                  <h3 className="font-display text-2xl font-semibold text-[#14171C] mt-1">
                    {lp.headline}
                  </h3>
                  <p className="font-mono text-xs text-[#6B7280] mt-1">/lp/{lp.slug}</p>
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-2 pt-2 border-t border-black/8">
                <button
                  type="button"
                  onClick={() => navigate(`/lp/${lp.slug}`)}
                  className="rounded-full bg-[#14171C] text-white px-4 py-1.5 text-xs font-medium inline-flex items-center gap-1.5 cursor-pointer"
                >
                  <ExternalLink className="w-3.5 h-3.5" />
                  <span>Abrir</span>
                </button>
                <button
                  type="button"
                  onClick={async () => {
                    await navigator.clipboard.writeText(publicUrl);
                    setCopiedId(lp.id);
                    setTimeout(() => setCopiedId(null), 2000);
                  }}
                  className="rounded-full border border-black/12 px-4 py-1.5 text-xs font-medium inline-flex items-center gap-1.5 cursor-pointer"
                >
                  {copiedId === lp.id ? <Check className="w-3.5 h-3.5 text-[#16A34A]" /> : <Copy className="w-3.5 h-3.5" />}
                  <span>{copiedId === lp.id ? 'Copiado' : 'Copiar Link'}</span>
                </button>
                <button
                  type="button"
                  onClick={() => setQrTarget(lp)}
                  className="rounded-full border border-black/12 px-4 py-1.5 text-xs font-medium cursor-pointer"
                >
                  QR Code
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setEditingId(lp.id);
                    setForm({
                      slug: lp.slug,
                      propertyId: lp.propertyId,
                      template: lp.template,
                      published: lp.published,
                      headline: lp.headline,
                      subheadline: lp.subheadline || '',
                      heroCtaText: lp.heroCtaText || '',
                      storySectionTitle: lp.storySectionTitle || '',
                      storySectionBody: lp.storySectionBody || '',
                      highlightsText: (lp.highlights || []).join(', '),
                      coverImage: lp.coverImage || '',
                      ogTitle: lp.ogTitle || '',
                      ogDescription: lp.ogDescription || '',
                      whatsappMessage: lp.whatsappMessage || '',
                    });
                    setEditorOpen(true);
                  }}
                  className="w-8 h-8 rounded-full border border-black/12 flex items-center justify-center cursor-pointer"
                >
                  <Pencil className="w-3.5 h-3.5" />
                </button>
                <button
                  type="button"
                  onClick={async () => {
                    await removeLandingPage(lp.id);
                    await loadPages();
                  }}
                  className="w-8 h-8 rounded-full border border-red-200 text-red-600 flex items-center justify-center cursor-pointer"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          );
        })}
      </div>

      {/* QR Code Modal */}
      {qrTarget && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl p-8 max-w-sm w-full text-center space-y-5">
            <h3 className="font-display text-2xl font-semibold text-[#14171C]">{qrTarget.headline}</h3>
            <div className="inline-block p-4 rounded-2xl bg-[#F7F6F3] border border-black/10">
              <QRCodeSVG value={`${window.location.origin}/lp/${qrTarget.slug}`} size={190} />
            </div>
            <p className="font-mono text-xs text-[#6B7280] break-all">
              {window.location.origin}/lp/{qrTarget.slug}
            </p>
            <ArchitecturalButton variant="primary" onClick={() => setQrTarget(null)} className="w-full">
              <span>Fechar</span>
            </ArchitecturalButton>
          </div>
        </div>
      )}
    </div>
  );
}
