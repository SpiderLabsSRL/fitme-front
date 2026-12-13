# FITMÉ — Dirección de diseño

Todo lo que sigue sale del catálogo 2026, no de una paleta inventada.

## Lo que encontré en el PDF

**Tipografías incrustadas:** Poppins (Light, Regular, Medium, SemiBold, Bold,
ExtraBold), Beaumaris Regular, Glacial Indifference. Poppins hace prácticamente
todo el trabajo: títulos en ExtraBold muy apretados, cuerpo en Regular/Light,
y el tracking abierto en las líneas pequeñas ("CATÁLOGO 2026", "COCHABAMBA • BOLIVIA").

**Colores dominantes, medidos página por página:**

| Token | Hex | De dónde sale | Uso |
|---|---|---|---|
| `mantequilla` | `#FFF9C7` | fondo de la portada (88% del pixel) | fondo de la tienda |
| `rosa` | `#FBBCD4` | logo y páginas de guía | superficies, precios, acciones |
| `cacao` | `#46251B` | fondo de las páginas de producto | tinta y lienzo del catálogo |
| `leche` | `#FFF5E7` | texto sobre cacao | tinta sobre cacao |
| `arena` | `#FDE4CA` | halo de las manchas de leopardo | el print |
| `baya` | `#8C2F4D` | derivado del rosa, oscurecido | texto pequeño de énfasis y ahorros |

El animal print existe en el catálogo como **borde**, no como relleno: manchas
cacao con halo arena sobre mantequilla, recortadas por el filo de la página.

## Las decisiones

**Color.** Mantequilla es el papel, cacao es la tinta. Los dos fondos se alternan
por sección completa, como en el catálogo: la portada y el contenido en
mantequilla, la grilla de productos en cacao. El rosa es la voz de la marca y se
reserva para una sola cosa por pantalla: el precio, o la acción. `baya` cubre el
texto chico donde el rosa no tendría contraste suficiente.

**Tipografía.** Una sola familia, Poppins, con un rango de pesos muy amplio:
ExtraBold a 200 con tracking negativo para los títulos, Light para el cuerpo,
Medium con tracking abierto para las líneas de servicio. Beaumaris queda como
marca de agua del logo únicamente. Dos familias no hacen falta cuando una tiene
este rango; usar un serif de display acá sería un gesto prestado.

**Layout.** La grilla de productos es un lienzo cacao continuo, sin tarjetas:
las prendas flotan recortadas, igual que en el catálogo. Sin `box-shadow`, sin
borde, sin esquinas redondeadas en la foto. Lo que separa un producto del otro
es el aire y la línea de nombre, no una caja.

```
┌─ mantequilla ──────────────────────────────┐
│▚│  FITMÉ                                   │   ▚ = selvedge de leopardo,
│▚│  Enterizos · Conjuntos · Jackets · Pants │       6px, borde izquierdo vivo
│▚│                                          │
├─ cacao ────────────────────────────────────┤
│                                            │
│    ▞▞▞         ▞▞▞         ▞▞▞             │   prendas recortadas,
│   ▞▞▞▞▞       ▞▞▞▞▞       ▞▞▞▞▞            │   sin tarjeta
│                                            │
│   Enterizo manga cero                      │
│   S · M        ●●●●○○                      │   ● = colores disponibles
│   Bs 270                                   │
│                                            │
└────────────────────────────────────────────┘
```

Alineación a la izquierda en todo el contenido. Centrado sólo en la portada y en
el estado vacío del carrito, donde no hay nada que escanear.

**Principios.**
1. Una sola cosa rosa por pantalla.
2. El leopardo aparece una vez por página, siempre cortado por un filo. Nunca
   como fondo de un bloque de texto.
3. El agotado no se esconde: la variante se muestra apagada y tachada, porque
   saber qué existe también vende.
4. El ahorro se escribe en bolivianos, no en porcentaje: *"Ahorras Bs 45"* dice
   más que *"-15%"* a quien está decidiendo.

## Revisión contra el brief

El riesgo acá era el default de catálogo e-commerce: tarjetas blancas
redondeadas con sombra suave sobre fondo gris, precio en negrita y un badge rojo
de descuento. Eso no tiene nada que ver con este catálogo. Lo cambié por el
lienzo cacao sin tarjetas, que es literalmente cómo la marca ya presenta su
ropa. También descarté usar el animal print como textura de fondo general
—sería la lectura obvia de "animal print"— y lo dejé como filo, que es el uso
que le da el catálogo y el que no cansa a la segunda pantalla.

El panel de administración **no** hereda esto. Es una herramienta de trabajo
diario: fondo claro neutro, densidad alta, tablas legibles, Poppins en pesos
bajos. Toma de la marca sólo el acento rosa y el cacao de los títulos. Un panel
de inventario sobre fondo cacao sería bonito una vez y molesto todos los días.
