import { useStoreInfo } from '@/features/catalog/catalog.api.js';
import { ButtonLink } from '@/shared/ui/Button.js';

const STEPS = [
  {
    title: 'Elegí tu favorito',
    body: 'Buscá tu prenda en la talla y el color que quieras. Lo que está agotado se ve tachado.',
  },
  {
    title: 'Hacé el pedido',
    body: 'Al confirmar te damos un código y abrimos WhatsApp con el detalle listo para enviar.',
  },
  {
    title: 'Coordinamos',
    body: 'Te confirmamos la reserva y acordamos prueba, entrega en Cochabamba o envío nacional.',
  },
  {
    title: 'Recibís tu pedido',
    body: 'Te pasamos los datos de pago y coordinamos la entrega o el envío.',
  },
];

export function AboutPage() {
  const { data: store } = useStoreInfo();

  return (
    <div className="mx-auto max-w-4xl px-5 py-12 sm:px-12 sm:py-20">
      <h1 className="type-title">Nosotros</h1>

      <p className="prose-fitme mt-6 text-base leading-relaxed text-cocoa/80">
        {/*
          El texto por defecto no puede nombrar una tienda: lo ve cualquiera
          que todavía no escribió el suyo. Dice lo único cierto para todas,
          e invita a reemplazarlo desde el panel.
        */}
        {store?.aboutText ||
          `Trabajamos con lotes chicos, así que cada color y cada talla son contados. Escribinos por WhatsApp y coordinamos la entrega.`}
      </p>

      {/* Los pasos sí son una secuencia, por eso van numerados. */}
      <ol className="mt-14 space-y-8">
        {STEPS.map((step, index) => (
          <li key={step.title} className="flex gap-5">
            <span className="w-8 shrink-0 text-2xl font-extrabold text-pink-deep">
              {index + 1}
            </span>
            <div>
              <h2 className="font-semibold text-cocoa">{step.title}</h2>
              <p className="mt-1 max-w-xl text-sm leading-relaxed text-cocoa/70">{step.body}</p>
            </div>
          </li>
        ))}
      </ol>

      <section className="mt-14 grid gap-8 border-t border-cocoa/15 pt-14 sm:grid-cols-2">
        <div>
          <h2 className="font-semibold text-cocoa">Dónde estamos</h2>
          <p className="mt-2 text-sm leading-relaxed text-cocoa/70">
            {store?.addressText || 'Cochabamba, Bolivia'}
          </p>
          <p className="mt-4 text-sm leading-relaxed text-cocoa/70">
            {store?.shippingNote ||
              'Envíos a todo el país. Entregas en Cochabamba coordinadas por WhatsApp.'}
          </p>
        </div>

        <div>
          <h2 className="font-semibold text-cocoa">Escribinos</h2>
          <ul className="mt-2 space-y-2 text-sm">
            {store?.whatsapp ? (
              <li>
                <a
                  className="text-cocoa/70 underline underline-offset-4 hover:text-berry"
                  href={`https://wa.me/${store.whatsapp.replace(/\D/g, '')}`}
                >
                  WhatsApp
                </a>
              </li>
            ) : null}
            {store?.instagram ? (
              <li>
                <a
                  className="text-cocoa/70 underline underline-offset-4 hover:text-berry"
                  href={store.instagram}
                >
                  Instagram
                </a>
              </li>
            ) : null}
            {store?.tiktok ? (
              <li>
                <a
                  className="text-cocoa/70 underline underline-offset-4 hover:text-berry"
                  href={store.tiktok}
                >
                  TikTok
                </a>
              </li>
            ) : null}
            {store?.facebook ? (
              <li>
                <a
                  className="text-cocoa/70 underline underline-offset-4 hover:text-berry"
                  href={store.facebook}
                >
                  Facebook
                </a>
              </li>
            ) : null}
          </ul>
        </div>
      </section>

      <div className="mt-14">
        <ButtonLink to="/">Ver el catálogo</ButtonLink>
      </div>
    </div>
  );
}
