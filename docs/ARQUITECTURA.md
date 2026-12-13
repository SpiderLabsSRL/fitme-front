# FITMÉ — Propuesta de arquitectura

> Tienda virtual de ropa deportiva. Cochabamba, Bolivia. Moneda: Bs.
> Dos repositorios independientes: `fitme-api` (Express + TS) y `fitme-web` (React + TS).

---

## 1. Panorama

```
                 ┌──────────────────────────────┐
  Cliente ──────▶│  fitme-web  (React + Vite)   │
  (celular)      │  · /            tienda       │
                 │  · /admin       panel        │
                 └───────────┬──────────────────┘
                             │ HTTPS  (JSON, JWT en cookie httpOnly para /admin)
                             ▼
                 ┌──────────────────────────────┐
                 │  fitme-api  (Express + TS)   │
                 │  routes → controllers →      │
                 │  services → repositories     │
                 └───┬───────────────────┬──────┘
                     │                   │ presigned PUT / GET
                     ▼                   ▼
            ┌────────────────┐   ┌─────────────────┐
            │  PostgreSQL    │   │  Cloudflare R2  │
            │  (Prisma)      │   │  imágenes       │
            └────────────────┘   └─────────────────┘
                     │
                     └── el pedido confirmado abre wa.me con el código FIT-XXXX
```

La web pública no habla con WhatsApp: crea el pedido en la API, recibe el **código**,
y recién entonces abre `wa.me/<numero>?text=...` con el resumen y el código. Así el
pedido existe aunque el cliente nunca envíe el mensaje.

---

## 2. Backend — `fitme-api`

### 2.1 Capas (y por qué)

| Capa | Responsabilidad | Depende de |
|---|---|---|
| `routes/` | mapea HTTP → controller, valida con Zod | controllers |
| `controllers/` | traduce request/response, sin lógica de negocio | interfaces de servicio |
| `services/` | **toda** la regla de negocio (precios, reservas, descuentos) | interfaces de repositorio |
| `repositories/` | acceso a datos; una interfaz por agregado | Prisma |
| `infrastructure/` | Prisma, R2, hashing, reloj, generador de códigos | — |

Los servicios **nunca** importan Prisma. Reciben `ProductRepository`, `Clock`,
`CodeGenerator` por constructor (DIP). Eso es lo que hace posible el TDD: los unit
tests usan repositorios en memoria y un reloj fijo, sin base de datos.

```
src/
  modules/
    catalog/      products, variants, colors, sizes, images
    inventory/    batches, stock movements, reservations
    pricing/      discounts, bundles, coupons   ← motor de precios puro
    orders/       pedidos web y manuales, estados
    customers/    clientes por teléfono, historial, frecuencia
    auth/         login, sesión, roles y permisos
  shared/         errors, result, money, zod helpers, middleware
  infrastructure/ prisma, r2, config, logger
```

### 2.2 Motor de precios (el corazón)

Es una **función pura**: `calculatePrice(input) → breakdown`. Sin I/O, sin fechas
implícitas (el `now` entra como parámetro). Es la pieza con más unit tests.

```
entrada:  carrito (variantes + cantidades + bundles)
          + descuentos vigentes + cupón + cliente (nº de compras previas)
          + now
salida:   por línea → precioBase, descuentoAplicado, origen del descuento,
                      precioFinal
          total → subtotal, ahorroTotal, total
```

Orden de resolución, de mayor a menor prioridad:

1. **Bundle** — si las líneas forman un conjunto definido, se cobra el precio del
   conjunto y se muestra *"Ahorras Bs 45"*.
2. **Descuento de variante** (el más específico gana).
3. **Descuento de producto**.
4. **Descuento de grupo** (categoría o lista manual de productos).
5. **Descuento por antigüedad de lote** (regla automática: lote con más de N días).
6. **Cupón** — se aplica al total, después de todo lo anterior.

Regla: **nunca se acumulan** descuentos de catálogo entre sí; gana el más
específico, y a igualdad de especificidad, el mayor ahorro para el cliente. El cupón
sí se suma encima. (Si prefieres acumular, es un cambio de una sola función.)

### 2.3 Inventario y reservas

El stock **no es un número editable**. Es la suma de movimientos, lo que da
trazabilidad y hace imposible perder una unidad:

```
inventory_batches   (lote: variante, cantidad recibida, fecha de ingreso)
stock_movements     (IN | RESERVE | RELEASE | OUT | ADJUST)

on_hand   = Σ IN − Σ OUT ± ADJUST
reserved  = Σ RESERVE − Σ RELEASE
available = on_hand − reserved     ← lo único que ve el cliente
```

Ciclo de un pedido:

```
  cliente hace pedido          admin marca "venta concreta"
         │                              │
         ▼                              ▼
   PENDIENTE ──────────────────────▶ COMPLETADO
   (RESERVE)                         (RELEASE + OUT)
         │
         ├──▶ CANCELADO     (RELEASE)   admin: "no se concretó"
         └──▶ EXPIRADO      (RELEASE)   pasó el plazo de reserva
```

La reserva se hace en una transacción con `SELECT … FOR UPDATE` sobre la variante:
dos clientes no pueden reservar la última unidad.

`available = 0` → la prenda aparece **AGOTADO**, no desaparece.
`is_visible = false` → no aparece en absoluto (por producto o por variante).

### 2.4 Clientes y fidelidad

No hay cuentas de cliente. La identidad es el **teléfono**. Al registrar un pedido
(web o manual) se hace *upsert* de `customers` por teléfono, y queda el historial:
cuántos pedidos completados, cuánto gastó, qué compró, desde cuándo. Eso alimenta
la vista de frecuencia y los descuentos "después de X compras".

### 2.5 Roles y permisos

Permisos granulares tipo `recurso:acción` (`products:write`, `orders:complete`,
`inventory:adjust`, `discounts:write`, `customers:read`, `sales:register`…).
Un rol es un conjunto de permisos. Un usuario tiene un rol.

Roles sembrados: **Administrador** (todos los permisos, incluidos los futuros),
**Ventas**, **Almacén**. El middleware `requirePermission('orders:complete')`
protege cada endpoint y el frontend oculta lo que el usuario no puede hacer.
La UI de crear usuarios / editar roles queda fuera por ahora, como pediste: el
admin inicial se crea con un comando de *seed*.

### 2.6 Modelo de datos (resumen)

```
roles ──< role_permissions >── permissions
users >── roles

categories ──< products ──< product_variants >── colors
                   │              │          >── sizes
                   │              └──< inventory_batches ──< stock_movements
                   └──< product_images            (fecha de ingreso del lote)

bundles ──< bundle_items >── product_variants
discounts ──< discount_targets  (variant | product | category | bundle)
coupons

customers ──< orders ──< order_items
                 └──< order_status_history
audit_log
```

`order_items` guarda **copia** del nombre, color, talla y precio al momento del
pedido. Si mañana sube el precio, el pedido viejo no cambia.

### 2.7 Stack

Express 5 · TypeScript estricto · Prisma · Zod · Pino · Vitest + Supertest ·
`@aws-sdk/client-s3` para R2 (presigned PUT: la imagen va del navegador a R2, no
pasa por la API) · Postgres en Docker para desarrollo.

---

## 3. Frontend — `fitme-web`

Una sola aplicación, dos áreas:

```
/                    tienda     (pública, sin sesión)
/producto/:slug
/carrito
/pedido/:codigo      estado del pedido por código
/nosotros
/admin/*             panel      (con sesión y permisos)
```

```
src/
  features/
    catalog/  cart/  checkout/  about/        ← tienda
    admin-products/  admin-inventory/
    admin-orders/    admin-discounts/
    admin-customers/ admin-sales/            ← panel
  shared/ ui/ (design system)  lib/  api/
```

React 19 · Vite · TypeScript · React Router · TanStack Query (servidor) ·
Zustand + localStorage (carrito) · Tailwind v4 con los tokens de marca ·
Vitest + Testing Library + MSW.

Regla: los componentes no llaman `fetch`. Llaman hooks de `api/`, y esos hooks se
testean con MSW. Así el diseño se puede cambiar sin tocar la lógica.

---

## 4. Decisiones que vale la pena anotar

- **El código de pedido es la llave pública.** `FIT-7K2M9` — corto, legible por
  teléfono, sin información secuencial (nadie puede adivinar cuántas ventas hay).
- **Los datos del cliente son opcionales pero no lo parecen**: el formulario los
  pide como campos normales, sin asterisco ni "(opcional)", y el botón de confirmar
  funciona igual si están vacíos. Nada bloquea el pedido.
- **El admin puede editar un pedido PENDIENTE** (el cliente cambió de opinión por
  WhatsApp): al guardar, se recalculan reservas y precios en una sola transacción.
- **Ventas manuales**: mismo modelo `orders` con `channel = MANUAL`, descuento
  libre en % o en monto total, y se completan al instante.
- **Auditoría**: cada cambio de stock, precio o estado queda con usuario y fecha.

---

## 5. Entorno de desarrollo

```
docker compose up -d        postgres 17
npm run db:migrate          prisma migrate dev
npm run db:seed             permisos, roles, admin, tallas, colores
npm run dev                 api :4000   ·   web :5173
npm test                    vitest (unit)
npm run test:integration    vitest + postgres de pruebas
```

---

## 6. Decisiones confirmadas con el cliente (2026-12-13)

**Precio.** El precio vive en el producto. Cada variante (color + talla) puede
tener un `price_override` opcional; si está vacío hereda el del producto. Así la
carga normal es un solo número, y la excepción es posible sin cambiar el modelo.

**Reservas.** Un pedido PENDIENTE que nadie toca durante **48 horas** pasa a
CANCELADO automáticamente y libera su reserva. Lo ejecuta un job que corre cada
15 minutos; el panel muestra cuánto le queda a cada pedido antes de vencer.

**Antigüedad de lote.** No hay descuento automático. El panel tiene una vista
"Stock antiguo" donde el administrador fija el umbral de días (configurable y
guardado como preferencia), ve los lotes que lo superan con su stock disponible,
selecciona los que quiere y aplica un porcentaje de descuento a esa selección.
El descuento resultante es un descuento normal de catálogo, editable y
revocable como cualquier otro.

**Imágenes.** El administrador sube el archivo a la API; el servidor lo
normaliza (reorienta, recorta el exceso de margen, redimensiona) y genera tres
tamaños en WebP — `thumb` 400px, `card` 800px, `full` 1600px — más un
placeholder borroso en base64 para que la grilla no salte mientras carga. Sólo
esos derivados se guardan en R2; el original no se conserva. Una imagen puede
asociarse opcionalmente a un color: si ese color tiene fotos propias, mandan al
seleccionarlo; si no, se muestra la galería de la prenda.
