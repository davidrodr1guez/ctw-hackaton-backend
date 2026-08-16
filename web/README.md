# Producto web — trazo sobre el lenguaje kiosk

La UI de `web/` es el design system **kiosk** (monocromo, brutalista) conectado a la
API que ya vivía en `src/app/api`. No hay datos de adorno: cada cifra en pantalla sale
de un endpoint.

## Arrancar

```bash
npm install && npm run dev
```

Con eso basta para la demo completa: el store es en memoria y viene sembrado, la
inferencia usa el stub (`CTW_STUB_INFERENCE != 0`) y la cadena es simulada
(`CTW_MOCK_CHAIN != 0`). No hace falta Postgres, ni anvil, ni el servicio de inferencia.

Cuentas: `donante@demo.local` y `cruzroja@demo.local`, clave `demo123`.

### La foto en modo stub

El clasificador stub decide por **nombre de archivo**, no por píxeles
(`src/server/inference-client.ts`):

| Nombre contiene | Lectura |
|---|---|
| `lentejas` | `lentejas`, 91 % — sugerencia válida |
| `low_lentejas` | `lentejas`, 40 % — baja confianza |
| `jabon` | `jabon`, 90 % — sirve para ver «No coincide» si declaraste lentejas |
| `blur` / `unusable` | ilegible |
| cualquier otro | no reconocido |

Dos fotos con los mismos bytes no se pueden registrar dos veces: el backend rechaza la
huella repetida (`huella_duplicada`).

## Las pantallas

| Ruta | Rol | Qué muestra |
|---|---|---|
| `/login` | — | Entrada |
| `/` | donante | Donación activa, avance en sellos, dos accesos |
| `/` | entidad | Panel: comprometido vs. con prueba vs. techo |
| `/solicitudes` | donante | «Qué falta» — una `NeedEntry` por producto pedido |
| `/solicitudes` | entidad | Sus solicitudes, marcando lo que va sin foto |
| `/solicitudes/nueva` | entidad | Publicar necesidad y fijar el techo |
| `/donar/nueva?requestId=&productType=` | donante | Declarar tipo y cantidad |
| `/donar/[id]` | donante | **El núcleo**: foto → lectura → confirmar → sello |
| `/donaciones` | donante | Historial y avance |
| `/unidades/[id]` | ambos | Trazabilidad de una unidad + verificación on-chain |

## Cómo está armado

- `src/ds/` — kiosk vendorizado desde el repo `kiosk-ds` (20 primitivas + tokens).
  Se copiaron las primitivas, **no** las «screens» del DS: esas son composiciones con
  datos quemados, y aquí los datos son reales.
- `src/ui/api.ts` — el único módulo que conoce las rutas HTTP. Traduce además los
  códigos de error del backend a español.
- `src/ui/shell.tsx` — `Phone`: el suelo oscuro, el ancho de teléfono y el `TabBar`
  por rol. Toda página se monta ahí.
- `src/app/globals.css` — importa los tokens y solo agrega el pegamento de layout.

El DS no tiene clases de utilidad ni color de acento: la jerarquía se dibuja con tinta,
peso y regla. Si agregas pantallas, usa `var(--k-*)` y no inventes colores.

## Dos reglas del dominio que la UI respeta

1. **Las cifras no son de esta app.** Una `NeedEntry` siempre dice quién publicó la
   necesidad y hace cuánto (por eso `requestDto` expone `entity` y `createdAt`).
2. **El modelo sugiere, una persona confirma.** `/reconocer` devuelve `isFact: false`.
   La pantalla no ofrece «Confirmar» cuando el backend lo rechazaría —lectura ilegible
   o de otro producto—: muestra el desacuerdo y pide otra foto.

## Cambios al backend que exigió la UI

Cuatro, todos pequeños y con los tests existentes en verde:

- `GET /api/donaciones` — listar las donaciones propias (no existía; «Mis donaciones»
  no tenía de dónde leer).
- `GET /api/unidades/[id]/preview` — el DTO ya publicaba esa URL en
  `evidence.previewUrl` pero la ruta no existía. Descifra con `decryptEvidence` y solo
  la sirve al donante de la unidad o a la entidad dueña de la solicitud.
- `requestDto` ahora incluye `entity` y `createdAt` (regla 1 de arriba).
- `store` colgado de `globalThis`. En `next dev` cada ruta se compila por separado y
  recibía su propia copia del módulo: la inferencia creada en `/reconocer` no existía
  después en `/unidades` y el flujo moría con `inferencia_no_encontrada`. En producción
  no pasaba. Ahora todas las copias comparten estado.
