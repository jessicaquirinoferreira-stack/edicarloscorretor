import React, { useEffect, useState } from 'react';
import { ArrowDown, ArrowUp, Eye, EyeOff, Plus, Trash2, Upload } from 'lucide-react';
import { useSite } from '../../context/SiteContext';
import { SECTION_LABELS } from '../../data/defaults';
import {
  fetchAllTestimonialsAdmin,
  removeRegion,
  removeTestimonial,
  saveRegion,
  saveSiteSettings,
  saveTestimonial,
} from '../../services/firestoreService';
import { uploadMediaToVercelBlob } from '../../services/uploadService';
import type { HomeSectionKey, SiteSettings, TestimonialItem } from '../../types/realEstate';
import { ArchitecturalButton } from '../MotionPrimitives';

export function AdminSettingsTab() {
  const { settings, regions, isFirebaseAdmin, getActiveUploadToken } = useSite();
  const [draft, setDraft] = useState<SiteSettings>(settings);
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState<string | null>(null);
  const [feedback, setFeedback] = useState<{ type: 'ok' | 'err'; text: string } | null>(null);

  const [testimonialsAdmin, setTestimonialsAdmin] = useState<TestimonialItem[]>([]);
  const [newTestimonial, setNewTestimonial] = useState({
    clientName: '',
    clientRole: '',
    neighborhoodOrCity: 'Caçador / SC',
    quote: '',
    outcomeMetric: '',
  });
  const [newRegion, setNewRegion] = useState({
    name: '',
    city: 'Caçador',
    tagline: '',
    description: '',
  });

  useEffect(() => {
    setDraft(settings);
  }, [settings]);

  useEffect(() => {
    if (isFirebaseAdmin) {
      fetchAllTestimonialsAdmin().then(setTestimonialsAdmin).catch(() => {});
    }
  }, [isFirebaseAdmin]);

  const handleImageUpload = async (
    file: File | undefined,
    field: 'logoUrl' | 'heroImageUrl' | 'brokerPhotoUrl' | 'assistantAvatarUrl',
  ) => {
    if (!file) return;
    const token = await getActiveUploadToken();
    if (!token) {
      setFeedback({ type: 'err', text: 'Sessão sem autorização para upload.' });
      return;
    }
    setUploading(field);
    try {
      const res = await uploadMediaToVercelBlob(file, 'site', token);
      setDraft((prev) => ({ ...prev, [field]: res.url }));
      setFeedback({ type: 'ok', text: 'Imagem enviada via Vercel Blob.' });
    } catch (err) {
      setFeedback({ type: 'err', text: err instanceof Error ? err.message : 'Erro no upload.' });
    } finally {
      setUploading(null);
    }
  };

  const moveSection = (idx: number, direction: -1 | 1) => {
    const nextIdx = idx + direction;
    if (nextIdx < 0 || nextIdx >= draft.sectionsOrder.length) return;
    const copy = [...draft.sectionsOrder];
    const [moved] = copy.splice(idx, 1);
    copy.splice(nextIdx, 0, moved);
    setDraft({ ...draft, sectionsOrder: copy });
  };

  const toggleSection = (key: HomeSectionKey) => {
    setDraft({
      ...draft,
      sectionsVisible: {
        ...draft.sectionsVisible,
        [key]: draft.sectionsVisible[key] === false,
      },
    });
  };

  const handleSaveSettings = async (e: React.FormEvent) => {
    e.preventDefault();
    setFeedback(null);
    if (!isFirebaseAdmin) {
      setFeedback({
        type: 'err',
        text: 'Conecte sua sessão Firebase (Google) no aviso superior para salvar alterações no Firestore.',
      });
      return;
    }
    setSaving(true);
    try {
      await saveSiteSettings(draft);
      setFeedback({ type: 'ok', text: 'Identidade e estrutura do site salvas no Firestore.' });
    } catch (err) {
      setFeedback({ type: 'err', text: err instanceof Error ? err.message : 'Erro ao salvar.' });
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-10">
      <form onSubmit={handleSaveSettings} className="space-y-8">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h2 className="font-display text-3xl font-semibold text-[#14171C]">
              Identidade, Conteúdo & Seções
            </h2>
            <p className="text-sm text-[#4B5563]">
              Edite textos, fotos, contatos, redes sociais, assistente virtual e ordem das seções da Home.
            </p>
          </div>
          <ArchitecturalButton type="submit" variant="primary" disabled={saving}>
            <span>{saving ? 'Salvando...' : 'Salvar Tudo no Firestore'}</span>
          </ArchitecturalButton>
        </div>

        {feedback && (
          <div
            className={`rounded-2xl px-4 py-3 text-xs font-medium border ${
              feedback.type === 'ok'
                ? 'bg-emerald-50 border-emerald-200 text-emerald-800'
                : 'bg-red-50 border-red-200 text-red-700'
            }`}
          >
            {feedback.text}
          </div>
        )}

        {/* Broker Identity */}
        <div className="bg-white rounded-3xl border border-black/8 p-6 sm:p-8 space-y-5">
          <h3 className="font-display text-2xl font-semibold text-[#14171C]">
            Dados do Corretor & Redes Sociais
          </h3>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div>
              <label className="block text-xs font-medium text-[#374151] mb-1">Nome Profissional *</label>
              <input
                type="text"
                required
                value={draft.brokerName}
                onChange={(e) => setDraft({ ...draft, brokerName: e.target.value })}
                className="w-full rounded-full bg-[#F7F6F3] px-4 py-2.5 text-sm outline-none"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-[#374151] mb-1">Username (@)</label>
              <input
                type="text"
                value={draft.username}
                onChange={(e) => setDraft({ ...draft, username: e.target.value })}
                className="w-full rounded-full bg-[#F7F6F3] px-4 py-2.5 text-sm outline-none"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-[#374151] mb-1">CRECI *</label>
              <input
                type="text"
                required
                value={draft.creci}
                onChange={(e) => setDraft({ ...draft, creci: e.target.value })}
                className="w-full rounded-full bg-[#F7F6F3] px-4 py-2.5 text-sm font-mono outline-none"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div>
              <label className="block text-xs font-medium text-[#374151] mb-1">WhatsApp (somente dígitos com 55) *</label>
              <input
                type="text"
                required
                value={draft.whatsappNumber}
                onChange={(e) => setDraft({ ...draft, whatsappNumber: e.target.value })}
                className="w-full rounded-full bg-[#F7F6F3] px-4 py-2.5 text-sm font-mono outline-none"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-[#374151] mb-1">WhatsApp Exibição</label>
              <input
                type="text"
                value={draft.whatsappDisplay}
                onChange={(e) => setDraft({ ...draft, whatsappDisplay: e.target.value })}
                className="w-full rounded-full bg-[#F7F6F3] px-4 py-2.5 text-sm outline-none"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-[#374151] mb-1">Região de Atuação</label>
              <input
                type="text"
                value={draft.regionLabel}
                onChange={(e) => setDraft({ ...draft, regionLabel: e.target.value })}
                className="w-full rounded-full bg-[#F7F6F3] px-4 py-2.5 text-sm outline-none"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div>
              <label className="block text-xs font-medium text-[#374151] mb-1">URL do Instagram</label>
              <input
                type="url"
                value={draft.instagramUrl}
                onChange={(e) => setDraft({ ...draft, instagramUrl: e.target.value })}
                className="w-full rounded-full bg-[#F7F6F3] px-4 py-2.5 text-sm outline-none"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-[#374151] mb-1">E-mail Público (opcional)</label>
              <input
                type="email"
                value={draft.emailPublic}
                onChange={(e) => setDraft({ ...draft, emailPublic: e.target.value })}
                placeholder="Deixe vazio se não desejar exibir"
                className="w-full rounded-full bg-[#F7F6F3] px-4 py-2.5 text-sm outline-none"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-[#374151] mb-1">Endereço Físico (opcional)</label>
              <input
                type="text"
                value={draft.addressPublic}
                onChange={(e) => setDraft({ ...draft, addressPublic: e.target.value })}
                placeholder="Deixe vazio se não desejar exibir"
                className="w-full rounded-full bg-[#F7F6F3] px-4 py-2.5 text-sm outline-none"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-medium text-[#374151] mb-1">Bio Institucional</label>
            <textarea
              rows={2}
              value={draft.bio}
              onChange={(e) => setDraft({ ...draft, bio: e.target.value })}
              className="w-full rounded-2xl bg-[#F7F6F3] px-4 py-3 text-sm outline-none"
            />
          </div>
        </div>

        {/* Hero & About & Photos */}
        <div className="bg-white rounded-3xl border border-black/8 p-6 sm:p-8 space-y-5">
          <h3 className="font-display text-2xl font-semibold text-[#14171C]">
            Hero, Apresentação & Imagens (Vercel Blob)
          </h3>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-medium text-[#374151] mb-1">Título Principal (Hero)</label>
              <input
                type="text"
                value={draft.headline}
                onChange={(e) => setDraft({ ...draft, headline: e.target.value })}
                className="w-full rounded-full bg-[#F7F6F3] px-4 py-2.5 text-sm outline-none"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-[#374151] mb-1">Subtítulo (Hero)</label>
              <input
                type="text"
                value={draft.subheadline}
                onChange={(e) => setDraft({ ...draft, subheadline: e.target.value })}
                className="w-full rounded-full bg-[#F7F6F3] px-4 py-2.5 text-sm outline-none"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-medium text-[#374151] mb-1">Texto Sobre o Corretor</label>
            <textarea
              rows={3}
              value={draft.aboutText}
              onChange={(e) => setDraft({ ...draft, aboutText: e.target.value })}
              className="w-full rounded-2xl bg-[#F7F6F3] px-4 py-3 text-sm outline-none"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5 pt-2">
            <div className="space-y-2">
              <label className="block text-xs font-medium text-[#374151]">Logo Transparente</label>
              {draft.logoUrl && (
                <div className="h-12 px-3 rounded-2xl bg-[#F7F6F3] border border-black/8 flex items-center">
                  <img src={draft.logoUrl} alt="Logo" className="h-8 w-auto object-contain" />
                </div>
              )}
              <label className="inline-flex items-center gap-2 rounded-full bg-[#14171C] text-white px-4 py-2 text-xs font-medium cursor-pointer">
                <Upload className="w-3.5 h-3.5" />
                <span>{uploading === 'logoUrl' ? 'Enviando...' : 'Trocar Logo (PNG)'}</span>
                <input
                  type="file"
                  accept="image/png,image/webp,image/svg+xml"
                  className="hidden"
                  onChange={(e) => handleImageUpload(e.target.files?.[0], 'logoUrl')}
                />
              </label>
            </div>

            <div>
              <label className="block text-xs font-medium text-[#374151] mb-1.5">Imagem Hero</label>
              <label className="inline-flex items-center gap-2 rounded-full bg-[#14171C] text-white px-4 py-2 text-xs font-medium cursor-pointer">
                <Upload className="w-3.5 h-3.5" />
                <span>{uploading === 'heroImageUrl' ? 'Enviando...' : 'Trocar Foto Hero'}</span>
                <input
                  type="file"
                  accept="image/*"
                  className="hidden"
                  onChange={(e) => handleImageUpload(e.target.files?.[0], 'heroImageUrl')}
                />
              </label>
            </div>

            <div>
              <label className="block text-xs font-medium text-[#374151] mb-1.5">Foto do Corretor</label>
              <label className="inline-flex items-center gap-2 rounded-full bg-[#14171C] text-white px-4 py-2 text-xs font-medium cursor-pointer">
                <Upload className="w-3.5 h-3.5" />
                <span>{uploading === 'brokerPhotoUrl' ? 'Enviando...' : 'Trocar Foto Corretor'}</span>
                <input
                  type="file"
                  accept="image/*"
                  className="hidden"
                  onChange={(e) => handleImageUpload(e.target.files?.[0], 'brokerPhotoUrl')}
                />
              </label>
            </div>

            <div>
              <label className="block text-xs font-medium text-[#374151] mb-1.5">Foto Assistente ({draft.assistantName})</label>
              <label className="inline-flex items-center gap-2 rounded-full bg-[#14171C] text-white px-4 py-2 text-xs font-medium cursor-pointer">
                <Upload className="w-3.5 h-3.5" />
                <span>{uploading === 'assistantAvatarUrl' ? 'Enviando...' : 'Trocar Foto Assistente'}</span>
                <input
                  type="file"
                  accept="image/*"
                  className="hidden"
                  onChange={(e) => handleImageUpload(e.target.files?.[0], 'assistantAvatarUrl')}
                />
              </label>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 pt-2">
            <div>
              <label className="block text-xs font-medium text-[#374151] mb-1">Nome da Assistente Virtual</label>
              <input
                type="text"
                value={draft.assistantName}
                onChange={(e) => setDraft({ ...draft, assistantName: e.target.value })}
                className="w-full rounded-full bg-[#F7F6F3] px-4 py-2.5 text-sm outline-none"
              />
            </div>
            <div className="md:col-span-2">
              <label className="block text-xs font-medium text-[#374151] mb-1">Saudação da Assistente</label>
              <input
                type="text"
                value={draft.assistantGreeting}
                onChange={(e) => setDraft({ ...draft, assistantGreeting: e.target.value })}
                className="w-full rounded-full bg-[#F7F6F3] px-4 py-2.5 text-sm outline-none"
              />
            </div>
          </div>
        </div>

        {/* Home Sections Ordering & Visibility */}
        <div className="bg-white rounded-3xl border border-black/8 p-6 sm:p-8 space-y-4">
          <h3 className="font-display text-2xl font-semibold text-[#14171C]">
            Ordem e Visibilidade das Seções da Home
          </h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {draft.sectionsOrder.map((key, idx) => {
              const visible = draft.sectionsVisible[key] !== false;
              return (
                <div
                  key={key}
                  className="flex items-center justify-between rounded-2xl bg-[#F7F6F3] px-4 py-3"
                >
                  <span className={`text-xs font-medium ${visible ? 'text-[#14171C]' : 'text-[#9CA3AF] line-through'}`}>
                    {idx + 1}. {SECTION_LABELS[key] || key}
                  </span>
                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => moveSection(idx, -1)}
                      className="w-7 h-7 rounded-full bg-white flex items-center justify-center cursor-pointer"
                    >
                      <ArrowUp className="w-3.5 h-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => moveSection(idx, 1)}
                      className="w-7 h-7 rounded-full bg-white flex items-center justify-center cursor-pointer"
                    >
                      <ArrowDown className="w-3.5 h-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => toggleSection(key)}
                      className="w-7 h-7 rounded-full bg-white flex items-center justify-center cursor-pointer"
                    >
                      {visible ? <Eye className="w-3.5 h-3.5 text-[#16A34A]" /> : <EyeOff className="w-3.5 h-3.5 text-[#9CA3AF]" />}
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </form>

      {/* Testimonials & Regions */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        <div className="bg-white rounded-3xl border border-black/8 p-6 sm:p-8 space-y-5">
          <h3 className="font-display text-2xl font-semibold text-[#14171C]">Depoimentos</h3>
          <div className="space-y-3">
            <input
              type="text"
              placeholder="Nome do cliente"
              value={newTestimonial.clientName}
              onChange={(e) => setNewTestimonial({ ...newTestimonial, clientName: e.target.value })}
              className="w-full rounded-full bg-[#F7F6F3] px-4 py-2 text-sm outline-none"
            />
            <input
              type="text"
              placeholder="Cidade / Perfil (ex: Comprador em Caçador)"
              value={newTestimonial.neighborhoodOrCity}
              onChange={(e) => setNewTestimonial({ ...newTestimonial, neighborhoodOrCity: e.target.value })}
              className="w-full rounded-full bg-[#F7F6F3] px-4 py-2 text-sm outline-none"
            />
            <textarea
              rows={2}
              placeholder="Depoimento real do cliente..."
              value={newTestimonial.quote}
              onChange={(e) => setNewTestimonial({ ...newTestimonial, quote: e.target.value })}
              className="w-full rounded-2xl bg-[#F7F6F3] px-4 py-2.5 text-sm outline-none"
            />
            <button
              type="button"
              onClick={async () => {
                if (!isFirebaseAdmin || !newTestimonial.clientName || newTestimonial.quote.length < 10) return;
                await saveTestimonial(null, { ...newTestimonial, active: true, order: testimonialsAdmin.length + 1 });
                setNewTestimonial({ clientName: '', clientRole: '', neighborhoodOrCity: 'Caçador / SC', quote: '', outcomeMetric: '' });
                setTestimonialsAdmin(await fetchAllTestimonialsAdmin());
              }}
              className="rounded-full bg-[#14171C] text-white px-5 py-2 text-xs font-medium inline-flex items-center gap-1.5 cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>Adicionar Depoimento</span>
            </button>
          </div>
          <div className="space-y-2.5 pt-2">
            {testimonialsAdmin.map((t) => (
              <div key={t.id} className="rounded-2xl bg-[#F7F6F3] p-4 flex items-start justify-between gap-3 text-xs">
                <div>
                  <p className="font-semibold text-[#14171C]">{t.clientName}</p>
                  <p className="text-[#4B5563] mt-1">{t.quote}</p>
                </div>
                <button
                  type="button"
                  onClick={async () => {
                    await removeTestimonial(t.id);
                    setTestimonialsAdmin(await fetchAllTestimonialsAdmin());
                  }}
                  className="text-red-600 cursor-pointer"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            ))}
          </div>
        </div>

        <div className="bg-white rounded-3xl border border-black/8 p-6 sm:p-8 space-y-5">
          <h3 className="font-display text-2xl font-semibold text-[#14171C]">Regiões de Atuação</h3>
          <div className="space-y-3">
            <input
              type="text"
              placeholder="Nome da região ou bairro"
              value={newRegion.name}
              onChange={(e) => setNewRegion({ ...newRegion, name: e.target.value })}
              className="w-full rounded-full bg-[#F7F6F3] px-4 py-2 text-sm outline-none"
            />
            <input
              type="text"
              placeholder="Cidade"
              value={newRegion.city}
              onChange={(e) => setNewRegion({ ...newRegion, city: e.target.value })}
              className="w-full rounded-full bg-[#F7F6F3] px-4 py-2 text-sm outline-none"
            />
            <textarea
              rows={2}
              placeholder="Descrição comercial da região..."
              value={newRegion.description}
              onChange={(e) => setNewRegion({ ...newRegion, description: e.target.value })}
              className="w-full rounded-2xl bg-[#F7F6F3] px-4 py-2.5 text-sm outline-none"
            />
            <button
              type="button"
              onClick={async () => {
                if (!isFirebaseAdmin || !newRegion.name) return;
                await saveRegion(null, { ...newRegion, highlights: [], active: true, order: regions.length + 1 });
                setNewRegion({ name: '', city: 'Caçador', tagline: '', description: '' });
              }}
              className="rounded-full bg-[#14171C] text-white px-5 py-2 text-xs font-medium inline-flex items-center gap-1.5 cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>Adicionar Região</span>
            </button>
          </div>
          <div className="space-y-2.5 pt-2">
            {regions.map((r) => (
              <div key={r.id} className="rounded-2xl bg-[#F7F6F3] p-4 flex items-start justify-between gap-3 text-xs">
                <div>
                  <p className="font-semibold text-[#14171C]">{r.name} · {r.city}</p>
                  <p className="text-[#4B5563] mt-1">{r.description}</p>
                </div>
                {!r.id.startsWith('cacador-') && !r.id.startsWith('meio-') && (
                  <button
                    type="button"
                    onClick={() => removeRegion(r.id)}
                    className="text-red-600 cursor-pointer"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                )}
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
