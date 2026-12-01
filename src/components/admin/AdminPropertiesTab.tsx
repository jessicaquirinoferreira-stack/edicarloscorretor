import React, { useState } from 'react';
import { Copy, ExternalLink, ImagePlus, Pencil, Plus, Trash2, Upload, X } from 'lucide-react';
import { useSite } from '../../context/SiteContext';
import { ASSET_IMAGES, formatCurrencyBRL, slugifyText } from '../../data/defaults';
import { createOrUpdateProperty, removeProperty } from '../../services/firestoreService';
import { uploadMediaToVercelBlob } from '../../services/uploadService';
import { propertyFormSchema, type PropertyItem, type PropertyPurpose, type PropertyStatus, type PropertyType } from '../../types/realEstate';
import { ArchitecturalButton, SafeImage } from '../MotionPrimitives';

const EMPTY_FORM = {
  slug: '',
  code: '',
  title: '',
  subtitle: '',
  description: '',
  price: 0,
  priceFormatted: '',
  type: 'Casa' as PropertyType,
  purpose: 'Venda' as PropertyPurpose,
  status: 'Disponível' as PropertyStatus,
  featured: true,
  city: 'Caçador',
  neighborhood: '',
  region: 'Caçador e região',
  areaTotal: 0,
  areaBuilt: 0,
  bedrooms: 0,
  suites: 0,
  bathrooms: 0,
  parkingSpaces: 0,
  featuresText: '',
  coverImage: '',
  gallery: [] as string[],
  floorPlans: [] as string[],
  videoUrl: '',
  yieldEstimate: '',
  deliveryDate: '',
  seoTitle: '',
  seoDescription: '',
};

export function AdminPropertiesTab({
  onSelectForLandingPage,
}: {
  onSelectForLandingPage: (property: PropertyItem) => void;
}) {
  const { properties, isFirebaseAdmin, getActiveUploadToken, navigate } = useSite();
  const [editingId, setEditingId] = useState<string | null>(null);
  const [formOpen, setFormOpen] = useState(false);
  const [form, setForm] = useState(EMPTY_FORM);
  const [saving, setSaving] = useState(false);
  const [uploadingField, setUploadingField] = useState<string | null>(null);
  const [feedback, setFeedback] = useState<{ type: 'ok' | 'err'; text: string } | null>(null);

  const openNew = () => {
    setEditingId(null);
    setForm(EMPTY_FORM);
    setFormOpen(true);
    setFeedback(null);
  };

  const openEdit = (prop: PropertyItem) => {
    setEditingId(prop.id);
    setForm({
      slug: prop.slug,
      code: prop.code || '',
      title: prop.title,
      subtitle: prop.subtitle || '',
      description: prop.description || '',
      price: prop.price || 0,
      priceFormatted: prop.priceFormatted || '',
      type: prop.type,
      purpose: prop.purpose,
      status: prop.status,
      featured: Boolean(prop.featured),
      city: prop.city,
      neighborhood: prop.neighborhood || '',
      region: prop.region || 'Caçador e região',
      areaTotal: prop.areaTotal || 0,
      areaBuilt: prop.areaBuilt || 0,
      bedrooms: prop.bedrooms || 0,
      suites: prop.suites || 0,
      bathrooms: prop.bathrooms || 0,
      parkingSpaces: prop.parkingSpaces || 0,
      featuresText: (prop.features || []).join(', '),
      coverImage: prop.coverImage || '',
      gallery: prop.gallery || [],
      floorPlans: prop.floorPlans || [],
      videoUrl: prop.videoUrl || '',
      yieldEstimate: prop.yieldEstimate || '',
      deliveryDate: prop.deliveryDate || '',
      seoTitle: prop.seoTitle || '',
      seoDescription: prop.seoDescription || '',
    });
    setFormOpen(true);
    setFeedback(null);
  };

  const handleUploadFiles = async (
    files: FileList | null,
    target: 'cover' | 'gallery' | 'floorplans' | 'video',
  ) => {
    if (!files || files.length === 0) return;
    const token = await getActiveUploadToken();
    if (!token) {
      setFeedback({ type: 'err', text: 'Sessão sem token válido para upload.' });
      return;
    }

    setUploadingField(target);
    setFeedback(null);
    try {
      const urls: string[] = [];
      for (const file of Array.from(files)) {
        const res = await uploadMediaToVercelBlob(
          file,
          target === 'floorplans' ? 'floorplans' : 'properties',
          token,
        );
        urls.push(res.url);
      }
      if (target === 'cover' && urls[0]) {
        setForm((prev) => ({ ...prev, coverImage: urls[0] }));
      } else if (target === 'gallery') {
        setForm((prev) => ({ ...prev, gallery: [...prev.gallery, ...urls].slice(0, 20) }));
      } else if (target === 'floorplans') {
        setForm((prev) => ({ ...prev, floorPlans: [...prev.floorPlans, ...urls].slice(0, 8) }));
      } else if (target === 'video' && urls[0]) {
        setForm((prev) => ({ ...prev, videoUrl: urls[0] }));
      }
      setFeedback({ type: 'ok', text: `${urls.length} arquivo(s) enviado(s) com sucesso.` });
    } catch (err) {
      setFeedback({
        type: 'err',
        text: err instanceof Error ? err.message : 'Erro no upload do arquivo.',
      });
    } finally {
      setUploadingField(null);
    }
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setFeedback(null);

    if (!isFirebaseAdmin) {
      setFeedback({
        type: 'err',
        text: 'Conecte sua conta Firebase (botão Google no topo do painel) para gravar imóveis no Cloud Firestore.',
      });
      return;
    }

    const computedSlug = form.slug.trim() || slugifyText(form.title);
    const features = form.featuresText
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean);

    const parsed = propertyFormSchema.safeParse({
      ...form,
      slug: computedSlug,
      price: Number(form.price) || 0,
      areaTotal: Number(form.areaTotal) || 0,
      areaBuilt: Number(form.areaBuilt) || 0,
      bedrooms: Number(form.bedrooms) || 0,
      suites: Number(form.suites) || 0,
      bathrooms: Number(form.bathrooms) || 0,
      parkingSpaces: Number(form.parkingSpaces) || 0,
      features,
    });

    if (!parsed.success) {
      setFeedback({
        type: 'err',
        text: parsed.error.issues[0]?.message || 'Revise os campos do imóvel.',
      });
      return;
    }

    setSaving(true);
    try {
      await createOrUpdateProperty(editingId, parsed.data);
      setFeedback({ type: 'ok', text: 'Imóvel salvo no Cloud Firestore com sucesso.' });
      setFormOpen(false);
    } catch (err) {
      setFeedback({
        type: 'err',
        text: err instanceof Error ? err.message : 'Erro ao salvar imóvel no Firestore.',
      });
    } finally {
      setSaving(false);
    }
  };

  const handleSeedDemoProperty = async () => {
    if (!isFirebaseAdmin) {
      setFeedback({
        type: 'err',
        text: 'Conecte sua sessão Firebase no topo do painel para publicar no Firestore.',
      });
      return;
    }
    setSaving(true);
    try {
      await createOrUpdateProperty(null, {
        slug: `residencia-contemporanea-berger-${Date.now().toString(36).slice(-4)}`,
        code: 'ECF-001',
        title: 'Residência Contemporânea — Bairro Berger (Modelo)',
        subtitle: 'Projeto autoral com amplo living integrado, suíte master e vista arborizada em Caçador.',
        description:
          'Imóvel de demonstração editável no painel administrativo para validação visual da vitrine e do gerador de landing pages. Substitua os dados e imagens pelas informações reais da carteira.',
        price: 1450000,
        priceFormatted: 'R$ 1.450.000',
        type: 'Casa',
        purpose: 'Venda',
        status: 'Disponível',
        featured: true,
        city: 'Caçador',
        neighborhood: 'Berger',
        region: 'Caçador e região',
        areaTotal: 520,
        areaBuilt: 310,
        bedrooms: 4,
        suites: 3,
        bathrooms: 5,
        parkingSpaces: 4,
        features: ['Piscina aquecida', 'Área gourmet integrada', 'Esquadrias termoacústicas', 'Energia solar'],
        coverImage: ASSET_IMAGES.heroResidence,
        gallery: [ASSET_IMAGES.penthouseLiving, ASSET_IMAGES.interiorSuite],
        floorPlans: [],
        videoUrl: '',
        yieldEstimate: '',
        deliveryDate: 'Pronto para morar',
        seoTitle: '',
        seoDescription: '',
      });
      setFeedback({ type: 'ok', text: 'Imóvel modelo publicado! Você pode editá-lo ou excluí-lo quando desejar.' });
    } catch (err) {
      setFeedback({ type: 'err', text: err instanceof Error ? err.message : 'Falha ao publicar modelo.' });
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="font-display text-3xl font-semibold text-[#14171C]">
            Vitrine de Imóveis
          </h2>
          <p className="text-sm text-[#4B5563]">
            Gerencie os imóveis publicados no Firestore com uploads diretos pelo Vercel Blob.
          </p>
        </div>
        <div className="flex flex-wrap gap-2.5">
          {properties.length === 0 && (
            <ArchitecturalButton variant="secondary" onClick={handleSeedDemoProperty} disabled={saving}>
              <span>Criar Imóvel Modelo (Teste)</span>
            </ArchitecturalButton>
          )}
          <ArchitecturalButton variant="primary" onClick={openNew}>
            <Plus className="w-4 h-4" />
            <span>Novo Imóvel</span>
          </ArchitecturalButton>
        </div>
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

      {formOpen && (
        <form
          onSubmit={handleSave}
          className="bg-white rounded-3xl border border-black/10 p-6 sm:p-8 space-y-6 shadow-sm"
        >
          <div className="flex items-center justify-between border-b border-black/8 pb-4">
            <h3 className="font-display text-2xl font-semibold text-[#14171C]">
              {editingId ? 'Editar Imóvel' : 'Cadastrar Novo Imóvel'}
            </h3>
            <button
              type="button"
              onClick={() => setFormOpen(false)}
              className="w-9 h-9 rounded-full hover:bg-black/5 flex items-center justify-center cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="md:col-span-2">
              <label className="block text-xs font-medium text-[#374151] mb-1">Título do Imóvel *</label>
              <input
                type="text"
                required
                value={form.title}
                onChange={(e) => {
                  const title = e.target.value;
                  setForm((prev) => ({
                    ...prev,
                    title,
                    slug: editingId ? prev.slug : slugifyText(title),
                  }));
                }}
                placeholder="Ex: Residência Alto Padrão no Bairro Berger"
                className="w-full rounded-full bg-[#F7F6F3] px-4 py-2.5 text-sm outline-none"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-[#374151] mb-1">Código Interno</label>
              <input
                type="text"
                value={form.code}
                onChange={(e) => setForm({ ...form, code: e.target.value })}
                placeholder="ECF-101"
                className="w-full rounded-full bg-[#F7F6F3] px-4 py-2.5 text-sm font-mono outline-none"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div>
              <label className="block text-xs font-medium text-[#374151] mb-1">Slug da URL (/imovel/slug) *</label>
              <input
                type="text"
                required
                value={form.slug}
                onChange={(e) => setForm({ ...form, slug: slugifyText(e.target.value) })}
                className="w-full rounded-full bg-[#F7F6F3] px-4 py-2.5 text-sm font-mono outline-none"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-[#374151] mb-1">Valor Numérico (R$)</label>
              <input
                type="number"
                min={0}
                value={form.price}
                onChange={(e) => {
                  const num = Number(e.target.value);
                  setForm({
                    ...form,
                    price: num,
                    priceFormatted: num > 0 ? formatCurrencyBRL(num) : '',
                  });
                }}
                className="w-full rounded-full bg-[#F7F6F3] px-4 py-2.5 text-sm font-mono outline-none"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-[#374151] mb-1">Texto de Valor (ex: Sob consulta)</label>
              <input
                type="text"
                value={form.priceFormatted}
                onChange={(e) => setForm({ ...form, priceFormatted: e.target.value })}
                placeholder="R$ 1.250.000 ou Sob consulta"
                className="w-full rounded-full bg-[#F7F6F3] px-4 py-2.5 text-sm outline-none"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <div>
              <label className="block text-xs font-medium text-[#374151] mb-1">Tipo</label>
              <select
                value={form.type}
                onChange={(e) => setForm({ ...form, type: e.target.value as PropertyType })}
                className="w-full rounded-full bg-[#F7F6F3] px-4 py-2.5 text-sm outline-none"
              >
                <option value="Casa">Casa</option>
                <option value="Apartamento">Apartamento</option>
                <option value="Cobertura">Cobertura</option>
                <option value="Terreno">Terreno</option>
                <option value="Comercial">Comercial</option>
                <option value="Chácara / Área Rural">Chácara / Área Rural</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-medium text-[#374151] mb-1">Finalidade</label>
              <select
                value={form.purpose}
                onChange={(e) => setForm({ ...form, purpose: e.target.value as PropertyPurpose })}
                className="w-full rounded-full bg-[#F7F6F3] px-4 py-2.5 text-sm outline-none"
              >
                <option value="Venda">Venda</option>
                <option value="Lançamento">Lançamento</option>
                <option value="Investimento">Investimento</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-medium text-[#374151] mb-1">Situação Comercial</label>
              <select
                value={form.status}
                onChange={(e) => setForm({ ...form, status: e.target.value as PropertyStatus })}
                className="w-full rounded-full bg-[#F7F6F3] px-4 py-2.5 text-sm outline-none"
              >
                <option value="Disponível">Disponível</option>
                <option value="Lançamento">Lançamento</option>
                <option value="Oportunidade">Oportunidade</option>
                <option value="Reservado">Reservado</option>
                <option value="Vendido">Vendido</option>
              </select>
            </div>
            <label className="flex items-center gap-2 pt-6 text-xs font-medium text-[#14171C] cursor-pointer">
              <input
                type="checkbox"
                checked={form.featured}
                onChange={(e) => setForm({ ...form, featured: e.target.checked })}
                className="accent-[#8C6D46]"
              />
              <span>Destacar na Home</span>
            </label>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div>
              <label className="block text-xs font-medium text-[#374151] mb-1">Cidade *</label>
              <input
                type="text"
                required
                value={form.city}
                onChange={(e) => setForm({ ...form, city: e.target.value })}
                className="w-full rounded-full bg-[#F7F6F3] px-4 py-2.5 text-sm outline-none"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-[#374151] mb-1">Bairro</label>
              <input
                type="text"
                value={form.neighborhood}
                onChange={(e) => setForm({ ...form, neighborhood: e.target.value })}
                placeholder="Ex: Centro, Berger, Gioppo"
                className="w-full rounded-full bg-[#F7F6F3] px-4 py-2.5 text-sm outline-none"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-[#374151] mb-1">Região</label>
              <input
                type="text"
                value={form.region}
                onChange={(e) => setForm({ ...form, region: e.target.value })}
                className="w-full rounded-full bg-[#F7F6F3] px-4 py-2.5 text-sm outline-none"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
            <div>
              <label className="block text-xs font-medium text-[#374151] mb-1">Área Total (m²)</label>
              <input type="number" min={0} value={form.areaTotal} onChange={(e) => setForm({ ...form, areaTotal: Number(e.target.value) })} className="w-full rounded-full bg-[#F7F6F3] px-4 py-2 text-sm font-mono outline-none" />
            </div>
            <div>
              <label className="block text-xs font-medium text-[#374151] mb-1">Área Const. (m²)</label>
              <input type="number" min={0} value={form.areaBuilt} onChange={(e) => setForm({ ...form, areaBuilt: Number(e.target.value) })} className="w-full rounded-full bg-[#F7F6F3] px-4 py-2 text-sm font-mono outline-none" />
            </div>
            <div>
              <label className="block text-xs font-medium text-[#374151] mb-1">Quartos</label>
              <input type="number" min={0} value={form.bedrooms} onChange={(e) => setForm({ ...form, bedrooms: Number(e.target.value) })} className="w-full rounded-full bg-[#F7F6F3] px-4 py-2 text-sm font-mono outline-none" />
            </div>
            <div>
              <label className="block text-xs font-medium text-[#374151] mb-1">Suítes</label>
              <input type="number" min={0} value={form.suites} onChange={(e) => setForm({ ...form, suites: Number(e.target.value) })} className="w-full rounded-full bg-[#F7F6F3] px-4 py-2 text-sm font-mono outline-none" />
            </div>
            <div>
              <label className="block text-xs font-medium text-[#374151] mb-1">Banheiros</label>
              <input type="number" min={0} value={form.bathrooms} onChange={(e) => setForm({ ...form, bathrooms: Number(e.target.value) })} className="w-full rounded-full bg-[#F7F6F3] px-4 py-2 text-sm font-mono outline-none" />
            </div>
            <div>
              <label className="block text-xs font-medium text-[#374151] mb-1">Vagas</label>
              <input type="number" min={0} value={form.parkingSpaces} onChange={(e) => setForm({ ...form, parkingSpaces: Number(e.target.value) })} className="w-full rounded-full bg-[#F7F6F3] px-4 py-2 text-sm font-mono outline-none" />
            </div>
          </div>

          <div className="space-y-3">
            <div>
              <label className="block text-xs font-medium text-[#374151] mb-1">Subtítulo Comercial</label>
              <input
                type="text"
                value={form.subtitle}
                onChange={(e) => setForm({ ...form, subtitle: e.target.value })}
                className="w-full rounded-full bg-[#F7F6F3] px-4 py-2.5 text-sm outline-none"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-[#374151] mb-1">Descrição Completa</label>
              <textarea
                rows={4}
                value={form.description}
                onChange={(e) => setForm({ ...form, description: e.target.value })}
                className="w-full rounded-2xl bg-[#F7F6F3] px-4 py-3 text-sm outline-none"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-[#374151] mb-1">Diferenciais (separados por vírgula)</label>
              <input
                type="text"
                value={form.featuresText}
                onChange={(e) => setForm({ ...form, featuresText: e.target.value })}
                placeholder="Piscina, Espaço gourmet, Energia solar, Elevador"
                className="w-full rounded-full bg-[#F7F6F3] px-4 py-2.5 text-sm outline-none"
              />
            </div>
          </div>

          {/* Media Uploads via Vercel Blob */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 pt-4 border-t border-black/8">
            <div className="space-y-3">
              <label className="block text-xs font-medium text-[#374151]">Foto de Capa (Vercel Blob)</label>
              <div className="flex items-center gap-3">
                <label className="inline-flex items-center gap-2 rounded-full bg-[#14171C] text-white px-4 py-2 text-xs font-medium cursor-pointer hover:bg-[#232833]">
                  <Upload className="w-3.5 h-3.5" />
                  <span>{uploadingField === 'cover' ? 'Enviando...' : 'Enviar Capa'}</span>
                  <input
                    type="file"
                    accept="image/*"
                    className="hidden"
                    onChange={(e) => handleUploadFiles(e.target.files, 'cover')}
                  />
                </label>
                <input
                  type="text"
                  value={form.coverImage}
                  onChange={(e) => setForm({ ...form, coverImage: e.target.value })}
                  placeholder="ou cole a URL da imagem"
                  className="flex-1 rounded-full bg-[#F7F6F3] px-3 py-2 text-xs outline-none"
                />
              </div>
              {form.coverImage && (
                <div className="aspect-[16/9] w-56 rounded-2xl overflow-hidden border border-black/10">
                  <SafeImage src={form.coverImage} alt="Capa" className="w-full h-full object-cover" />
                </div>
              )}
            </div>

            <div className="space-y-3">
              <label className="block text-xs font-medium text-[#374151]">Galeria de Fotos (Vercel Blob)</label>
              <label className="inline-flex items-center gap-2 rounded-full border border-black/15 px-4 py-2 text-xs font-medium cursor-pointer hover:bg-[#F7F6F3]">
                <ImagePlus className="w-3.5 h-3.5" />
                <span>{uploadingField === 'gallery' ? 'Enviando...' : 'Adicionar Fotos à Galeria'}</span>
                <input
                  type="file"
                  accept="image/*"
                  multiple
                  className="hidden"
                  onChange={(e) => handleUploadFiles(e.target.files, 'gallery')}
                />
              </label>
              {form.gallery.length > 0 && (
                <div className="flex flex-wrap gap-2">
                  {form.gallery.map((url, i) => (
                    <div key={`${url}-${i}`} className="relative w-20 h-16 rounded-xl overflow-hidden border border-black/10">
                      <SafeImage src={url} alt={`Galeria ${i + 1}`} className="w-full h-full object-cover" />
                      <button
                        type="button"
                        onClick={() =>
                          setForm((prev) => ({
                            ...prev,
                            gallery: prev.gallery.filter((_, idx) => idx !== i),
                          }))
                        }
                        className="absolute top-1 right-1 w-5 h-5 rounded-full bg-black/70 text-white flex items-center justify-center text-[10px] cursor-pointer"
                      >
                        ×
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="space-y-2">
              <label className="block text-xs font-medium text-[#374151]">Plantas (Vercel Blob)</label>
              <label className="inline-flex items-center gap-2 rounded-full border border-black/15 px-4 py-2 text-xs font-medium cursor-pointer hover:bg-[#F7F6F3]">
                <Upload className="w-3.5 h-3.5" />
                <span>{uploadingField === 'floorplans' ? 'Enviando...' : 'Enviar Plantas'}</span>
                <input
                  type="file"
                  accept="image/*"
                  multiple
                  className="hidden"
                  onChange={(e) => handleUploadFiles(e.target.files, 'floorplans')}
                />
              </label>
              {form.floorPlans.length > 0 && (
                <p className="text-xs text-[#6B7280]">{form.floorPlans.length} planta(s) anexada(s)</p>
              )}
            </div>
            <div className="space-y-2">
              <label className="block text-xs font-medium text-[#374151]">Vídeo (MP4 Vercel Blob ou Link YouTube)</label>
              <div className="flex items-center gap-2">
                <label className="inline-flex items-center gap-2 rounded-full border border-black/15 px-4 py-2 text-xs font-medium cursor-pointer hover:bg-[#F7F6F3] shrink-0">
                  <Upload className="w-3.5 h-3.5" />
                  <span>{uploadingField === 'video' ? 'Enviando...' : 'Enviar MP4'}</span>
                  <input
                    type="file"
                    accept="video/mp4"
                    className="hidden"
                    onChange={(e) => handleUploadFiles(e.target.files, 'video')}
                  />
                </label>
                <input
                  type="text"
                  value={form.videoUrl}
                  onChange={(e) => setForm({ ...form, videoUrl: e.target.value })}
                  placeholder="https://youtube.com/watch?v=..."
                  className="flex-1 rounded-full bg-[#F7F6F3] px-3 py-2 text-xs outline-none"
                />
              </div>
            </div>
          </div>

          <div className="flex justify-end gap-3 pt-4 border-t border-black/8">
            <ArchitecturalButton variant="secondary" onClick={() => setFormOpen(false)}>
              <span>Cancelar</span>
            </ArchitecturalButton>
            <ArchitecturalButton type="submit" variant="primary" disabled={saving}>
              <span>{saving ? 'Salvando...' : editingId ? 'Salvar Alterações' : 'Publicar Imóvel'}</span>
            </ArchitecturalButton>
          </div>
        </form>
      )}

      {/* Property Table / Cards */}
      {properties.length === 0 ? (
        <div className="bg-white rounded-3xl border border-black/8 p-10 text-center space-y-3">
          <p className="font-display text-2xl font-semibold text-[#14171C]">
            Nenhum imóvel cadastrado no Firestore ainda
          </p>
          <p className="text-sm text-[#6B7280] max-w-md mx-auto">
            Clique em "Novo Imóvel" para publicar o primeiro imóvel real ou use "Criar Imóvel Modelo (Teste)" para validar a vitrine.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-4">
          {properties.map((prop) => (
            <div
              key={prop.id}
              className="bg-white rounded-3xl border border-black/8 p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
            >
              <div className="flex items-center gap-4 min-w-0">
                <div className="w-24 h-18 rounded-2xl overflow-hidden bg-[#EAE6DF] shrink-0">
                  <SafeImage src={prop.coverImage} alt={prop.title} className="w-full h-full object-cover" />
                </div>
                <div className="min-w-0 space-y-1">
                  <p className="text-xs text-[#8C6D46] font-medium">
                    {prop.type} · {prop.status} · {prop.city}
                  </p>
                  <p className="font-display text-xl font-semibold text-[#14171C] truncate">
                    {prop.title}
                  </p>
                  <p className="font-mono text-xs text-[#4B5563] tabular-nums">
                    {prop.priceFormatted || formatCurrencyBRL(prop.price)} · /imovel/{prop.slug}
                  </p>
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-2 shrink-0">
                <button
                  type="button"
                  onClick={() => onSelectForLandingPage(prop)}
                  className="rounded-full bg-[#8C6D46]/12 text-[#8C6D46] hover:bg-[#8C6D46] hover:text-white px-4 py-2 text-xs font-medium transition-colors cursor-pointer"
                >
                  Gerar Landing Page
                </button>
                <button
                  type="button"
                  onClick={() => navigate(`/imovel/${prop.slug}`)}
                  className="w-9 h-9 rounded-full border border-black/10 flex items-center justify-center hover:bg-black/5 cursor-pointer"
                  title="Ver página pública"
                >
                  <ExternalLink className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={() => openEdit(prop)}
                  className="w-9 h-9 rounded-full border border-black/10 flex items-center justify-center hover:bg-black/5 cursor-pointer"
                  title="Editar"
                >
                  <Pencil className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={() => {
                    const copy = { ...prop, slug: `${prop.slug}-copia`, title: `${prop.title} (Cópia)` };
                    setEditingId(null);
                    openEdit(copy);
                    setEditingId(null);
                  }}
                  className="w-9 h-9 rounded-full border border-black/10 flex items-center justify-center hover:bg-black/5 cursor-pointer"
                  title="Duplicar"
                >
                  <Copy className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={async () => {
                    if (!isFirebaseAdmin) return;
                    await removeProperty(prop.id);
                  }}
                  className="w-9 h-9 rounded-full border border-red-200 text-red-600 flex items-center justify-center hover:bg-red-50 cursor-pointer"
                  title="Excluir"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
