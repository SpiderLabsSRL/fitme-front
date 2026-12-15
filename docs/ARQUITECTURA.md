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

## 7. Multi-tienda (SaaS)

La plataforma atiende a varias tiendas sobre una sola base y un solo
despliegue. Una tienda es el cliente: puede ser un local o una cadena, con un
catálogo, un stock, un WhatsApp y un panel.

### 7.1 Aislamiento

Todas las tiendas comparten las tablas, y cada fila que pertenece a una lleva
`tenant_id`. Es el modelo más barato de operar y el que menos ceremonia pide
para agregar un cliente: no hay esquemas ni bases que crear.

El riesgo de este modelo es olvidarse un filtro. Tres cosas lo contienen:

1. **Nadie recibe un `prisma` suelto.** La raíz de composición arma los
   servicios ya atados a una tienda (`container.forTenant(tenant)`), y un
   handler sólo puede pedir los de la visita que está atendiendo. No hay
   forma de nombrar otra tienda desde dentro de un servicio.
2. **Las claves únicas son por tienda.** `@@unique([tenantId, slug])`,
   `[tenantId, code]`, `[tenantId, phone]`. Dos tiendas pueden tener la misma
   categoría "Enterizos" y el mismo cupón "VERANO" sin pisarse, y el
   compilador obliga a nombrar la tienda en cada búsqueda por clave.
3. **Cambiar por id comprueba la tienda primero.** Un `update` por id a secas
   dejaría que un id ajeno modifique datos de otro cliente, así que cada
   cambio pasa por `findFirst({ id, tenantId })` o por `updateMany` con la
   tienda adentro. Un id de otra tienda responde "no existe".

Las pruebas de integración levantan dos tiendas en la misma base y comprueban
que una no alcanza a la otra: catálogo, stock, pedidos, clientes, cupones,
descuentos y configuración.

Lo que **no** lleva `tenant_id`: permisos y roles, que son el vocabulario de
la plataforma y es el mismo en todas; y las tablas hijas que sólo se llegan
por su padre (`order_items`, `bundle_items`, `discount_targets`), que quedan
cubiertas por él.

### 7.2 Cómo se sabe de qué tienda es una visita

Cada tienda tiene uno o más dominios en `tenant_domains`. De ahí sale tanto
la tienda de la visita como la lista de orígenes que acepta CORS.

| Entra | Decide |
|---|---|
| `Origin` | manda, y si no es de nadie, 404 |
| sin `Origin` | el `Host` por el que entró el pedido |
| `X-Tenant: slug` | sólo fuera de producción, para desarrollar en localhost |

Si vino `Origin`, no se mira el `Host`: el navegador está diciendo en qué
tienda está parado el cliente, y caer en el `Host` cuando ese dominio no es
de nadie serviría la tienda equivocada.

La búsqueda se guarda en memoria un minuto, también cuando el dominio no
existe: si no, golpear dominios al azar sería una consulta por intento.

### 7.3 Sesiones

El token lleva la tienda (`tid`). Una sesión abierta en una tienda no vale en
otra aunque la firma sea nuestra, y el repositorio de usuarios ya está atado
a la tienda, así que hacen falta las dos cosas para entrar.

### 7.4 Marca y tema

Los colores, el logo, las redes y los textos viven en `app_settings` de cada
tienda, y `/api/shop/store` los sirve junto con su nombre y su tema. Un solo
despliegue del front sirve a todas.

Son dos niveles distintos y conviene no confundirlos:

- **El tema** cambia la estructura: el armado de la cabecera, la portada, la
  grilla, la ficha. Dos tiendas con temas distintos no se parecen en nada.
- **Los colores** sólo pintan. Con cuatro alcanza: los tonos de apoyo se
  derivan. Un color vacío quiere decir "el que traiga el tema", así que una
  tienda que no eligió nada se ve como su tema la pensó.

De los cuatro sale algo más que tonos de apoyo. Un tema no sabe de antemano
con qué marca lo van a pintar, y el rosa de una tienda y el verde botella de
otra no se pueden tratar igual: `--color-marca-sobre-foto` es el color de
marca cuando es claro y blanco cuando es oscuro, para que el logotipo encima
de una fotografía se lea con cualquiera de los dos.

Una tienda puede nacer con su marca puesta: `provisionTenant` acepta un
`brand` y lo escribe sin pisar nada, así que volver a correr `tenant:create`
no le borra al cliente lo que ya cambió desde el panel. El seed se lo pasa a
FITMÉ; un cliente nuevo arranca con los colores de su tema.

#### El contrato de temas

Un tema cambia cómo se ve la tienda, nunca qué hace. Las pantallas traen los
datos, guardan el estado y exponen las acciones; el tema recibe todo eso y
decide el maquetado. Ningún slot agrega al carrito ni llama a la API: recibe
`onAgregar` y lo dispara. Si un tema pudiera reimplementar el carrito, en
seis meses tendríamos el mismo error arreglado en dos temas y sin arreglar en
el tercero.

Son siete piezas, las que llevan la identidad:

| Pieza | Qué decide |
|---|---|
| `Layout` | cabecera, navegación, pie |
| `Portada` | el primer golpe de vista |
| `Filtros` | categorías, búsqueda, sólo descuento |
| `Grilla` | el listado, su lienzo y sus estados |
| `Tarjeta` | cómo se presenta una prenda |
| `Ficha` | la pantalla de la prenda |
| `Estado` | cargando, vacío y error |

El carrito, el checkout, el seguimiento y Nosotros son comunes: son pantallas
de trámite, y duplicarlas sólo multiplicaría los errores. Se pintan con los
tokens y usan el `Estado` del tema.

Los temas se cargan a pedido (`React.lazy` detrás de `cargarTema`), así que
una tienda baja el suyo y nada más: cada tema pesa unos 12 kB aparte del
grueso de la aplicación.

#### La suite de conformidad

Una sola prueba parametrizada corre contra todos los temas y comprueba lo
mismo en cada uno: que la tarjeta muestre precio y lleve a la ficha, que
AGOTADO se vea, que no se pueda agregar sin elegir variante, que una talla
agotada esté deshabilitada, que el error tenga `role="alert"`, que el vacío
por filtro se distinga del vacío por tienda sin prendas. Un archivo, N temas.
**El tema que no la pasa, no se publica.**

#### Temas de la casa

| Tema | Qué es |
|---|---|
| `nordico` | Papel claro, foto grande de portada, grilla pareja. El de fábrica. |
| `catalogo` | Papel mantequilla, animal print y prendas sobre fondo oscuro. El original de FITMÉ. |

Agregar uno es una carpeta que cumpla el contrato, una línea en
`registry.ts`, su entrada en `CATALOGO_DE_TEMAS` y su slug en
`TEMAS_DISPONIBLES` del backend, que es lo que impide guardar un tema que no
existe. La conformidad comprueba que la lista del panel y el tema digan lo
mismo.

### 7.5 Alta de una tienda

Por consola, sin interfaz nueva:

```
TENANT_ADMIN_PASSWORD='…' npm run tenant:create -- \
  --slug lumen --name "Lumen Sport" --whatsapp 59171234567 \
  --domain lumen.tuapp.com --domain tienda.lumen.bo \
  --admin ana@lumen.bo
```

Crea la tienda, sus dominios, su vocabulario de catálogo de arranque y su
primer administrador. Es idempotente: volver a correrlo agrega lo que falte.

### 7.6 Lo que queda pendiente

- El filo de animal print vive en el CSS global, no en el tema `catalogo`
  que lo usa. Una tienda con ese tema y otra paleta se lleva el print en
  marrón, porque el SVG tiene los colores escritos. Para que siga a la
  tienda hay que generarlo con los tokens.
- La portada del tema `nordico` usa la primera prenda del catálogo. Lo que
  corresponde es que la tienda elija su foto de portada desde el panel.
- No hay panel de plataforma: suspender una tienda o cambiarle el plan es
  SQL o un comando. Fue una decisión, no un olvido.
- El job de reservas vencidas recorre tienda por tienda. Con muchas tiendas
  conviene pasarlo a una cola.
