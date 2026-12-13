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
    setDraft(next);
    setAgingDays(String(settings.data['inventory.agingThresholdDays'] ?? 90));
  }, [settings.data]);

  if (settings.isPending) return <Spinner label="Cargando la configuración" />;

  const saveAll = async () => {
    for (const field of TEXT_FIELDS) {
      await save.mutateAsync({ key: field.key, value: draft[field.key] ?? '' });
    }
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

        <TaxonomyCard />
      </div>
    </>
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
