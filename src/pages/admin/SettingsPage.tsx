import { useEffect, useState } from 'react';
import {
  useAdminCategories,
  useColors,
  useCreateCategory,
  useCreateColor,
  useCreateSize,
  useSaveSetting,
  useSettings,
  useSizes,
} from '@/features/admin/admin.api.js';
import { ApiError } from '@/shared/api/client.js';
import { Button } from '@/shared/ui/Button.js';
import { ErrorNote, Spinner } from '@/shared/ui/Feedback.js';
import { CATALOGO_DE_TEMAS } from '@/themes/registry.js';
import { Card, inputClass, Labeled, PageHeader } from './ui.js';

const TEXT_FIELDS: { key: string; label: string; hint?: string; long?: boolean }[] = [
  { key: 'store.whatsapp', label: 'WhatsApp de la tienda', hint: 'Con código de país: 59170012345' },
  { key: 'store.aboutText', label: 'Texto de "Nosotros"', long: true },
  { key: 'store.addressText', label: 'Dónde estamos' },
  { key: 'store.shippingNote', label: 'Nota sobre envíos', long: true },
  { key: 'store.instagram', label: 'Instagram' },
  { key: 'store.tiktok', label: 'TikTok' },
  { key: 'store.facebook', label: 'Facebook' },
];

/** Los cuatro colores con los que una tienda puede pisar la paleta del tema. */
const BRAND_COLORS: { key: string; label: string; hint: string }[] = [
  { key: 'brand.primaryColor', label: 'Color de marca', hint: 'El acento fuerte: el logo, el carrito.' },
  { key: 'brand.surfaceColor', label: 'Color de papel', hint: 'El fondo sobre el que se apoya todo.' },
  { key: 'brand.inkColor', label: 'Color de tinta', hint: 'Los textos y los botones llenos.' },
  { key: 'brand.accentColor', label: 'Color de ahorro', hint: 'Lo que marca descuentos y rebajas.' },
];

export function SettingsPage() {
  const settings = useSettings();
  const save = useSaveSetting();
  const [draft, setDraft] = useState<Record<string, string>>({});
  const [agingDays, setAgingDays] = useState('90');
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    if (!settings.data) return;
    const next: Record<string, string> = {};
    for (const field of TEXT_FIELDS) next[field.key] = String(settings.data[field.key] ?? '');
    for (const color of BRAND_COLORS) next[color.key] = String(settings.data[color.key] ?? '');
    next['brand.theme'] = String(settings.data['brand.theme'] ?? 'nordico');
    setDraft(next);
    setAgingDays(String(settings.data['inventory.agingThresholdDays'] ?? 90));
  }, [settings.data]);

  if (settings.isPending) return <Spinner label="Cargando la configuración" />;

  const saveAll = async () => {
    for (const field of TEXT_FIELDS) {
      await save.mutateAsync({ key: field.key, value: draft[field.key] ?? '' });
    }
    for (const color of BRAND_COLORS) {
      await save.mutateAsync({ key: color.key, value: draft[color.key] ?? '' });
    }
    await save.mutateAsync({ key: 'brand.theme', value: draft['brand.theme'] ?? 'nordico' });
    await save.mutateAsync({
      key: 'inventory.agingThresholdDays',
      value: Number(agingDays) || 90,
    });
    setSaved(true);
  };

  return (
    <>
      <PageHeader
        title="Configuración"
        description="Lo que ve el cliente en la tienda y los valores por defecto del panel."
      />

      <div className="grid gap-5 lg:grid-cols-2">
        <Card className="space-y-4">
          <h2 className="text-sm font-semibold">Tienda</h2>
          {TEXT_FIELDS.map((field) => (
            <Labeled key={field.key} label={field.label} hint={field.hint}>
              {field.long ? (
                <textarea
                  className={inputClass}
                  rows={3}
                  value={draft[field.key] ?? ''}
                  onChange={(event) =>
                    setDraft((current) => ({ ...current, [field.key]: event.target.value }))
                  }
                />
              ) : (
                <input
                  className={inputClass}
                  value={draft[field.key] ?? ''}
                  onChange={(event) =>
                    setDraft((current) => ({ ...current, [field.key]: event.target.value }))
                  }
                />
              )}
            </Labeled>
          ))}

          <Labeled
            label="Umbral de stock antiguo (días)"
            hint="El valor que aparece por defecto en la vista de stock antiguo."
          >
            <input
              className={inputClass}
              type="number"
              min={1}
              value={agingDays}
              onChange={(event) => setAgingDays(event.target.value)}
            />
          </Labeled>

          {save.isError ? (
            <ErrorNote
              message={
                save.error instanceof ApiError
                  ? save.error.message
                  : 'No pudimos guardar la configuración.'
              }
            />
          ) : null}

          {saved ? (
            <p className="border border-emerald-200 bg-emerald-50 px-3 py-2 text-sm text-emerald-900">
              Configuración guardada.
            </p>
          ) : null}

          <Button onClick={saveAll} disabled={save.isPending}>
            {save.isPending ? 'Guardando…' : 'Guardar cambios'}
          </Button>
        </Card>

        <div className="space-y-5">
          <AppearanceCard draft={draft} setDraft={setDraft} />
          <TaxonomyCard />
        </div>
      </div>
    </>
  );
}

/**
 * El tema cambia la estructura de la tienda; los colores sólo la pintan. Por
 * eso van juntos: quien elige uno suele querer mirar el otro.
 */
function AppearanceCard({
  draft,
  setDraft,
}: {
  draft: Record<string, string>;
  setDraft: (actualizar: (actual: Record<string, string>) => Record<string, string>) => void;
}) {
  const set = (key: string, value: string) =>
    setDraft((actual) => ({ ...actual, [key]: value }));
  const tema = draft['brand.theme'] ?? 'nordico';

  return (
    <Card className="space-y-6">
      <div>
        <h2 className="mb-1 text-sm font-semibold">Diseño de la tienda</h2>
        <p className="mb-3 text-xs text-panel-muted">
          Se aplica al guardar. Los cambios se ven al recargar la tienda.
        </p>
        <div className="space-y-2">
          {CATALOGO_DE_TEMAS.map((opcion) => (
            <label
              key={opcion.slug}
              className={`flex cursor-pointer gap-3 border p-3 ${
                tema === opcion.slug ? 'border-panel-ink' : 'border-panel-line'
              }`}
            >
              <input
                type="radio"
                name="tema"
                className="mt-1"
                checked={tema === opcion.slug}
                onChange={() => set('brand.theme', opcion.slug)}
              />
              <span>
                <span className="block text-sm font-semibold">{opcion.nombre}</span>
                <span className="block text-xs text-panel-muted">{opcion.descripcion}</span>
              </span>
            </label>
          ))}
        </div>
      </div>

      <div className="space-y-4">
        <h2 className="text-sm font-semibold">Colores</h2>
        <p className="-mt-2 text-xs text-panel-muted">
          Vacío quiere decir que manda el color del tema.
        </p>
        {BRAND_COLORS.map((color) => (
          <Labeled key={color.key} label={color.label} hint={color.hint}>
            <div className="flex gap-2">
              <input
                className={inputClass}
                value={draft[color.key] ?? ''}
                placeholder="Del tema"
                onChange={(event) => set(color.key, event.target.value.trim())}
              />
              <input
                type="color"
                className="h-9 w-12 shrink-0 border border-panel-line"
                value={draft[color.key] || '#000000'}
                onChange={(event) => set(color.key, event.target.value.toUpperCase())}
                aria-label={`Elegir ${color.label.toLowerCase()}`}
              />
              <Button size="sm" tone="ghost" onClick={() => set(color.key, '')}>
                Del tema
              </Button>
            </div>
          </Labeled>
        ))}
      </div>
    </Card>
  );
}

function TaxonomyCard() {
  const colors = useColors();
  const sizes = useSizes();
  const categories = useAdminCategories();
  const createColor = useCreateColor();
  const createSize = useCreateSize();
  const createCategory = useCreateCategory();

  const [colorName, setColorName] = useState('');
  const [colorHex, setColorHex] = useState('#FBBCD4');
  const [sizeName, setSizeName] = useState('');
  const [categoryName, setCategoryName] = useState('');

  return (
    <Card className="space-y-6">
      <div>
        <h2 className="mb-2 text-sm font-semibold">Colores</h2>
        <div className="mb-3 flex flex-wrap gap-2">
          {colors.data?.items.map((color) => (
            <span
              key={color.id}
              className="flex items-center gap-2 border border-panel-line px-2 py-1 text-xs"
            >
              <span
                className="h-3 w-3 rounded-full ring-1 ring-black/15"
                style={{ backgroundColor: color.hex }}
              />
              {color.name}
            </span>
          ))}
        </div>
        <div className="flex gap-2">
          <input
            className={inputClass}
            value={colorName}
            onChange={(event) => setColorName(event.target.value)}
            placeholder="Rosa pastel"
          />
          <input
            type="color"
            className="h-9 w-12 border border-panel-line"
            value={colorHex}
            onChange={(event) => setColorHex(event.target.value)}
            aria-label="Elegir el color"
          />
          <Button
            size="sm"
            disabled={!colorName}
            onClick={() => {
              createColor.mutate({ name: colorName, hex: colorHex });
              setColorName('');
            }}
          >
            Agregar
          </Button>
        </div>
      </div>

      <div>
        <h2 className="mb-2 text-sm font-semibold">Tallas</h2>
        <div className="mb-3 flex flex-wrap gap-2">
          {sizes.data?.items.map((size) => (
            <span key={size.id} className="border border-panel-line px-2 py-1 text-xs">
              {size.name}
            </span>
          ))}
        </div>
        <div className="flex gap-2">
          <input
            className={inputClass}
            value={sizeName}
            onChange={(event) => setSizeName(event.target.value)}
            placeholder="XL"
          />
          <Button
            size="sm"
            disabled={!sizeName}
            onClick={() => {
              createSize.mutate({ name: sizeName, position: sizes.data?.items.length ?? 0 });
              setSizeName('');
            }}
          >
            Agregar
          </Button>
        </div>
      </div>

      <div>
        <h2 className="mb-2 text-sm font-semibold">Categorías</h2>
        <div className="mb-3 flex flex-wrap gap-2">
          {categories.data?.items.map((category) => (
            <span key={category.id} className="border border-panel-line px-2 py-1 text-xs">
              {category.name}
            </span>
          ))}
        </div>
        <div className="flex gap-2">
          <input
            className={inputClass}
            value={categoryName}
            onChange={(event) => setCategoryName(event.target.value)}
            placeholder="Jackets"
          />
          <Button
            size="sm"
            disabled={!categoryName}
            onClick={() => {
              createCategory.mutate({
                name: categoryName,
                position: categories.data?.items.length ?? 0,
              });
              setCategoryName('');
            }}
          >
            Agregar
          </Button>
        </div>
      </div>
    </Card>
  );
}
