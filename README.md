# fitme-web

Tienda y panel de administración. React 19 + TypeScript + Vite + Tailwind 4.

Un solo despliegue sirve a todas las tiendas de la plataforma: la API
reconoce cuál es por el dominio y devuelve su nombre, sus textos y sus
colores, que la página aplica sobre las variables del tema.

## Arrancar

```bash
cp .env.example .env     # VITE_API_URL apunta a la API
npm install
npm run dev              # http://localhost:5173
```

En desarrollo Vite redirige `/api` a `http://localhost:5000` (cambialo con
`VITE_API_PROXY`), así que alcanza con tener la API corriendo. El proxy
reenvía el `Origin` del navegador, que es por donde la API reconoce la
tienda; para ver una segunda tienda, entrá por su dominio `*.localhost`.

## Pruebas

```bash
npm test
npm run coverage
```

## Cómo está armado

```
src/
  app/        layouts y rutas
  pages/
    store/    catálogo, prenda, carrito, pedido, seguimiento, nosotros
    admin/    pedidos, ventas, prendas, inventario, stock antiguo,
              descuentos, conjuntos, cupones, clientes, configuración
  features/   carrito, catálogo, checkout, sesión, API del panel
  shared/     cliente HTTP, tipos y piezas de interfaz
  styles/     tokens de marca
```

Los componentes no llaman `fetch`: usan los hooks de `features/*/api`, y esos
hooks hablan con `shared/api/client`. Así se puede cambiar el diseño sin tocar
la lógica.

## Temas

Una tienda no se distingue de otra sólo por el color: se distingue por cómo
está armada. Por eso hay temas, en `src/themes/`.

Un tema cambia cómo se ve la tienda, **nunca qué hace**. Las pantallas traen
los datos, guardan el estado y exponen las acciones; el tema recibe todo eso
y decide el maquetado. Son siete piezas —`Layout`, `Portada`, `Filtros`,
`Grilla`, `Tarjeta`, `Ficha`, `Estado`— y están descritas en
`src/themes/contract.ts`. El carrito, el checkout, el seguimiento y Nosotros
son comunes a todos: son pantallas de trámite.

| Tema | Qué es |
|---|---|
| `nordico` | Papel claro, foto grande de portada, grilla pareja. El de fábrica. |
| `catalogo` | Papel mantequilla, animal print y prendas sobre fondo oscuro. El original de FITMÉ. |

Se cargan a pedido, así que una tienda baja el suyo y nada más.

Para agregar uno: una carpeta que cumpla el contrato, una línea en
`src/themes/registry.ts`, su entrada en `CATALOGO_DE_TEMAS` para que aparezca
en el panel, y su slug en `TEMAS_DISPONIBLES` del backend.

`src/themes/conformidad.test.tsx` corre la misma prueba contra todos los
temas: precio visible, AGOTADO visible, no se agrega sin elegir variante,
talla agotada deshabilitada, errores anunciados. **El tema que no la pasa, no
se publica.**

## La marca

Los valores por defecto salen del catálogo FITMÉ 2026, medidos página por
página. Están en `src/styles/theme.css` y documentados en `docs/DISENO.md`.
Cada tema trae su paleta y cada tienda puede pisarla desde su panel: con
cuatro colores alcanza, porque los tonos de apoyo se derivan
(`src/themes/tokens.ts`). Un color vacío quiere decir "el que traiga el
tema".

De ahí sale también `--color-marca-sobre-foto`, que es el color de marca
cuando es claro y blanco cuando es oscuro: un tema no sabe con qué lo van a
pintar, y el logotipo encima de una fotografía tiene que leerse igual con el
rosa de una tienda que con el verde botella de otra.

| Token | Hex | Para qué |
|---|---|---|
| `butter` | `#FFF9C7` | el papel de la tienda |
| `pink` | `#FBBCD4` | la voz de la marca: una sola cosa rosa por pantalla |
| `cocoa` | `#46251B` | la tinta, y el lienzo de la grilla de productos |
| `sand` | `#FDE4CA` | el halo del animal print |
| `berry` | `#8C2F4D` | texto chico de énfasis y ahorros |

El panel de administración no hereda eso: es una herramienta de uso diario, con
fondo claro, densidad alta y sólo un acento de marca.

El filo de animal print es del tema `catalogo`, pero su SVG vive en el CSS
global con los colores escritos: no sigue a la paleta de la tienda.
