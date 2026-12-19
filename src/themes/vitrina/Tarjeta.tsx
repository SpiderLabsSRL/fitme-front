import { Link } from 'react-router-dom';
import { formatBs } from '@/shared/ui/money.js';
import type { TarjetaProps } from '../contract.js';

/** Cuántas muestras de color entran antes de contar el resto. */
const MUESTRAS_VISIBLES = 4;

/**
 * La foto manda y el texto se achica: nombre en una línea, precio debajo.
 * Nada de caja ni de sombra, porque las tarjetas se tocan entre sí y
 * cualquier borde armaría una reja.
 *
 * Lo agotado se apaga y se rotula. Se sigue mostrando —no se esconde— porque
 * una prenda que vuelve conviene que se vea; pero tiene que leerse como
 * agotada de un vistazo, sin entrar.
 */
export function Tarjeta({ prenda }: TarjetaProps) {
  const portada = prenda.images[0];
  const rebajada = prenda.fromPriceCents < prenda.fromBasePriceCents;
  const muestras = prenda.colors.slice(0, MUESTRAS_VISIBLES);
  const restantes = prenda.colors.length - muestras.length;

  return (
    <Link to={`/prenda/${prenda.slug}`} className="group block">
      <div className="relative aspect-[3/4] overflow-hidden bg-butter-deep">
        {portada ? (
          <img
            src={portada.cardUrl}
            alt={portada.alt}
            loading="lazy"
            width={portada.width}
            height={portada.height}
            style={
              portada.placeholder
                ? { backgroundImage: `url(${portada.placeholder})`, backgroundSize: 'cover' }
                : undefined
            }
            className={`h-full w-full object-cover transition-transform duration-500 ${
              prenda.isSoldOut ? 'opacity-35' : 'group-hover:scale-[1.03]'
            }`}
          />
        ) : (
          <div className="flex h-full items-center justify-center text-[0.7rem] uppercase tracking-[0.14em] text-cocoa/35">
            Sin foto todavía
          </div>
        )}

        {prenda.isSoldOut ? (
          <span className="absolute inset-x-0 bottom-0 bg-cocoa py-1.5 text-center text-[0.65rem] font-semibold uppercase tracking-[0.2em] text-butter">
            AGOTADO
          </span>
        ) : rebajada ? (
          <span className="absolute left-0 top-0 bg-berry px-2.5 py-1 text-[0.65rem] font-semibold uppercase tracking-[0.16em] text-white">
            Rebaja
          </span>
        ) : null}
      </div>

      <div className="px-2.5 pb-7 pt-3">
        <h3 className="truncate text-[0.8rem] leading-snug text-cocoa">{prenda.name}</h3>

        <div className="mt-1 flex items-baseline gap-2">
          <span
            className={`text-[0.8rem] ${rebajada ? 'font-semibold text-berry' : 'text-cocoa/85'}`}
          >
            {formatBs(prenda.fromPriceCents)}
          </span>
          {rebajada ? (
            <span className="text-[0.7rem] text-cocoa/45 line-through">
              {formatBs(prenda.fromBasePriceCents)}
            </span>
          ) : null}
        </div>

        <div className="mt-2 flex items-center gap-1.5">
          {muestras.map((color) => (
            <span
              key={color.id}
              title={color.name}
              className={`h-2.5 w-2.5 rounded-full ring-1 ring-cocoa/20 ${
                color.available > 0 ? '' : 'opacity-30'
              }`}
              style={{ backgroundColor: color.hex }}
            />
          ))}
          {restantes > 0 ? <span className="text-[0.65rem] text-cocoa/55">+{restantes}</span> : null}
        </div>
      </div>
    </Link>
  );
}
