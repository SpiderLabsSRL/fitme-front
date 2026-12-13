# fitme-web

Tienda y panel de administración de FITMÉ. React 19 + TypeScript + Vite + Tailwind 4.

## Arrancar

```bash
cp .env.example .env     # VITE_API_URL apunta a la API
npm install
npm run dev              # http://localhost:5173
```

En desarrollo Vite redirige `/api` a `http://localhost:4000`, así que alcanza con
tener la API corriendo.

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

## La marca

Los colores y la tipografía salen del catálogo FITMÉ 2026, medidos página por
página. Están en `src/styles/theme.css` y documentados en `docs/DISENO.md`.

| Token | Hex | Para qué |
|---|---|---|
| `butter` | `#FFF9C7` | el papel de la tienda |
| `pink` | `#FBBCD4` | la voz de la marca: una sola cosa rosa por pantalla |
| `cocoa` | `#46251B` | la tinta, y el lienzo de la grilla de productos |
| `sand` | `#FDE4CA` | el halo del animal print |
| `berry` | `#8C2F4D` | texto chico de énfasis y ahorros |

El panel de administración no hereda eso: es una herramienta de uso diario, con
fondo claro, densidad alta y sólo un acento de marca.
