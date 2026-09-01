# Plan operacional y de arquitectura — Flujo Carrito + Checkout

Estado: **borrador vivo**. Se actualiza a medida que se completa cada etapa (ver sección "Progreso").

## Alcance acordado

1. Búsqueda de productos → selección de producto → **bottom sheet color/talla** (solo moda) → Agregar al carrito → **Mini carrito**.
2. Carrito (pantalla completa), con sub-flujos:
   - Productos con obsequios.
   - Productos en combos.
   - Cupones de descuento.
3. Checkout ya tiene cobertura parcial (`auth-modal`, `otp`, `tus-datos`, `delivery`) — no se toca en esta iteración salvo para desacoplar `flujo-compra-completo.spec.js` de la lógica que se vaya extrayendo de `HomePage`/`CartPage`.

## Diagnóstico del código actual

| Archivo | Problema | Impacto |
|---|---|---|
| `pages/home/home.page.js` | `selectFirstProduct` + `addToCart` viven en `HomePage`, no en un objeto de producto/PDP | No hay dónde colgar el bottom sheet de variante ni distinguir moda de no-moda |
| `pages/cart/cart.page.js` | Solo acciones de navegación, cero getters de estado | Imposible aseverar subtotal, ítems, cupón, obsequio en los sub-flujos |
| — | No existe `mini-cart`, `variant-selector`, `coupon`, `gift`, `combo` | Hay que crearlos desde cero |
| `data/users.json` | Solo datos de usuario | Falta `data/products.json` con productos moda/combo/obsequio y cupones válidos/inválidos |
| `tests/completo/flujo-compra-completo.spec.js` | Aserciones vía `console.log` en vez de `expect()` por paso | Sirve como humo, no como regresión fina |

## Arquitectura propuesta

Se mantiene POM + fixtures (ya establecido), con dos ajustes:

**1. Separar "Page" (pantalla) de "Component" (elemento reutilizable, ej. bottom sheet).**
Ya hay precedente con `pages/components/header.component.js`. Se extiende el patrón:

```
pages/
  search/
    search-results.page.js       (listado de resultados, quick search)
  product/
    product-detail.page.js       (PDP: precio, info, botón agregar, getGiftPreview())
    combo-selector.component.js  (opciones "Agregar combo" del PDP, N combos por producto)
  components/
    bottom-sheet.component.js    (base genérica: waitForOpen/close, común a variante/mini-cart)
    variant-selector.component.js (color + talla, específico moda, compone bottom-sheet)
    mini-cart.component.js       (bottom sheet post-agregar)
  cart/
    cart.page.js                 (ya existe — se le agregan getters de estado)
    gift-info.component.js       (lectura del obsequio dentro de la card del producto, sin interacción)
    coupon.component.js          (input + aplicar/quitar cupón)
```

`HomePage` queda reducida a: ir a la app, cerrar overlays, tap en barra de búsqueda. Todo lo de producto/carrito se mueve a los objetos nuevos (composición vía fixture, no herencia).

**Nota sobre obsequio y combo, tras confirmar las reglas de negocio (ver sección "Reglas de negocio confirmadas"):**
- El obsequio **no tiene componente interactivo propio** — es texto informativo dentro de la card del producto, tanto en PDP como en carrito. No amerita un objeto con acciones, solo un getter (`getGiftInfo()`).
- El combo **no vive en el carrito como sección aparte** — el carrito solo ve productos individuales (ya cubierto por los getters de `cart.page.js`). La lógica propia de combo (sincronización de cantidades entre botón combo / botón producto / carrito / otras opciones) vive en el PDP, de ahí que `combo-selector.component.js` se ubique en `pages/product/`, no en `pages/cart/`.

**2. `CartPage` gana capacidad de lectura**, no solo de acción — mínimo indispensable antes de poder escribir cualquier assert de obsequio/combo/cupón:
- `getItems()` (nombre, cantidad, precio unitario)
- `getSubtotal()` / `getTotal()`
- `getAppliedCoupon()` / `getDiscountAmount()`
- `hasGiftItem(name)`

**3. Datos de prueba externalizados.** Nuevo `data/products.json`, ya con PLU reales de QA (ver "Reglas de negocio confirmadas"):
```json
{
  "fashion": {
    "plu": ["1002286842", "1734592127"],
    "expectsVariantSheet": true
  },
  "combo": {
    "plu": ["1366900", "6450"]
  },
  "gift": {
    "plu": ["10567", "6450"],
    "note": "Escenario común: 1 solo obsequio. Casos de 2 obsequios solo si se logran configurar 2 PLU."
  },
  "coupons": {
    "fixedAmount": "dsctofijo30mil",
    "percentage": "30fijoplu",
    "invalid": "CUPON-FALSO-QA"
  }
}
```
El PLU `6450` aparece tanto en `combo` como en `gift` según la información entregada — confirmar si es intencional (mismo producto cumple ambos roles) al construir la data, o si es un dato a verificar en QA.
Evita hardcodear términos de búsqueda/PLU en los specs y permite ajustar por entorno QA sin tocar código.

**4. Fixtures**: extender `auth.fixture.js` (o nuevo `shopping.fixture.js`) agregando `searchResultsPage`, `productDetailPage`, `comboSelector`, `variantSelector`, `miniCart`, `giftInfo`, `couponComponent` — mismo patrón de inyección ya usado.

**5. Tests reflejan la carpeta de pages**, con tags para regresión selectiva (`@smoke`, `@regression`, `@moda`, `@cart`):
```
tests/
  search/
  product/            → bottom sheet color/talla
  cart/
    mini-cart.spec.js
    gifts.spec.js
    combos.spec.js
    coupons.spec.js
```
Con scripts `npm run test:cart`, `test:product`, etc. siguiendo la convención ya usada en `package.json`.

**6. Buenas prácticas a reforzar respecto al código actual:**
- Assert por paso (`expect`) en vez de solo `console.log`, replicar esto también al refactorizar `flujo-compra-completo.spec.js`.
- Tests independientes: cada spec de sub-flujo llega a su propio estado necesario (agrega su propio producto) en vez de depender del orden de ejecución.
- Mantener el patrón de estrategias múltiples de `FlutterHelpers` para resiliencia ante Flutter Web, pero agregar un helper de espera de animación (`waitForBottomSheet`) dado que los bottom sheets nuevos (variante, mini-cart, cupón) tienen transición de apertura/cierre — fuente probable de flakiness si no se espera explícitamente.

## Plan operacional por etapas

| Etapa | Contenido | Depende de |
|---|---|---|
| 0 | Este plan | — |
| 1 | Búsqueda + PDP moda + bottom sheet color/talla + agregar al carrito | 0 |
| 2 | Mini carrito | 1 |
| 3 | `CartPage` con getters de estado (fundamento de aserciones) | — (puede ir en paralelo a 1-2) |
| 4 | Sub-flujo: productos con obsequio | 3 |
| 5 | Sub-flujo: productos en combo | 3 |
| 6 | Sub-flujo: cupones de descuento | 3 |
| 7 | Consolidación: tags, scripts npm, README, refactor de `flujo-compra-completo.spec.js` para reusar los nuevos POMs | 1-6 |

El usuario define el ritmo/orden real de avance etapa por etapa.

## Reglas de negocio confirmadas (2026-08-14)

### Obsequio
- Es **puramente informativo**, sin interacción propia: no seleccionable, no editable.
- Aparece en PDP (sección antes del botón Agregar) solo si el producto tiene obsequio configurado **y** la activación está encendida en `Activaciones_PDP` (Strapi).
- Máximo **2 PLU de obsequio visibles**; si hay más de 2 configurados, se muestran los 2 más recientes. Caso más común: 1 solo obsequio.
- En el carrito, el obsequio se muestra dentro de la card del producto principal asociado.
- Reglas de estado a asertar:
  - Agregar más unidades del producto principal **no** incrementa la cantidad de obsequios mostrados.
  - Obsequio **no cuenta** en subtotal ni en unidades totales.
  - Eliminar el producto principal elimina también la info del obsequio.
  - Si el producto principal es MKP, la sección de obsequio **se oculta** (obsequio solo aplica a productos Éxito y VMI).
- PLU de prueba: `10567`, `6450`.

### Combo
- **No** es un renglón único en el carrito: se agregan como productos individuales que mantienen relación de combo entre sí.
- PDP muestra las opciones de combo unidas con `+`, cada una con su propio botón **Agregar combo**; agregar el combo agrega la cantidad correspondiente de cada producto que lo compone.
- Cantidades sincronizadas entre: botón de combo, botón de agregar por producto, carrito, y entre las distintas opciones de combo del mismo producto principal.
- Un combo se considera activo mientras exista **al menos una combinación completa**; el botón del combo solo se reinicia cuando ya no queda ninguna combinación completa (no basta con quitar una unidad de un solo producto).
- PLU de prueba: `1366900`, `6450`.

### Cupón
- **Un único campo** de cupón por carrito (no se apilan cupones).
- Campo acepta hasta 43 caracteres (letras, números, mayúsc/minúsc, especiales, espacios).
- Flujo: placeholder "Cupón de descuento" → botón **Aplicar** se habilita con el primer carácter → se puede editar/borrar/copiar/pegar → si se borra todo, el botón vuelve a inactivo → al aplicar se valida vigencia → inválido muestra alerta, válido refleja descuento en subtotal y, si aplica, en el precio de las cards → al eliminar el cupón, el carrito vuelve al precio previo.
- Descuentos porcentuales o de monto fijo; el monto fijo aplicado a varios productos se distribuye **proporcionalmente** según la participación de cada producto — punto clave a asertar (no basta con validar el total, hay que validar el reparto).
- Cupones de prueba: `dsctofijo30mil` (monto fijo), `30fijoplu` (porcentual).

### PLU/SKU de QA (ya definidos, no requieren exploración)
- Moda (bottom sheet color/talla): `1002286842`, `1734592127`
- Combo: `1366900`, `6450`
- Obsequio: `10567`, `6450`
- Cupones: `dsctofijo30mil`, `30fijoplu`

Nota: confirmar si el PLU `6450` compartido entre combo y obsequio es intencional antes de fijarlo en `data/products.json`.

## Progreso

- [x] Etapa 0 — plan creado (2026-08-14)
- [x] Reglas de negocio de obsequio/combo/cupón + PLU de QA confirmados (2026-08-14)
- [x] Etapa 1 — código implementado (2026-09-01): `SearchResultsPage`, `ProductDetailPage`, `VariantSelectorComponent`, `tests/search`, `tests/product`
- [x] Etapa 2 — código implementado (2026-09-01): `MiniCartComponent`, `tests/cart/mini-cart.spec.js`
- [x] Etapa 3 — código implementado (2026-09-01): getters de estado en `CartPage` (`getItems`, `getSubtotal`, `getTotal`, `getDiscountAmount`, `getAppliedCoupon`, `hasGiftItem`, `getGiftInfo`, manipulación de cantidades)
- [x] Etapa 4 — código implementado (2026-09-01): `GiftInfoComponent`, `tests/cart/gifts.spec.js`
- [x] Etapa 5 — código implementado (2026-09-01): `ComboSelectorComponent`, `tests/cart/combos.spec.js`
- [x] Etapa 6 — código implementado (2026-09-01): `CouponComponent`, `tests/cart/coupons.spec.js`, `FlutterHelpers.waitForBottomSheet`
- [x] Etapa 7 — código implementado (2026-09-01): `HomePage` reducida, `flujo-compra-completo.spec.js` refactorizado sobre los nuevos POMs, scripts npm (`test:search`, `test:product`, `test:cart`, `test:smoke`, `test:regression`)

**Pendiente (no ejecutable en esta sesión):** este entorno no tiene Node.js instalado, por lo que el código se validó con revisión manual y un chequeo heurístico de balanceo de sintaxis, pero **no se corrió contra la app QA real**. Antes de dar por cerrado el plan hay que:
- Instalar dependencias (`npm install`, `npx playwright install`) y correr `npm run test:search`, `test:product`, `test:cart`, `test:completo`.
- Ajustar selectores de `aria-label`/texto en los componentes nuevos según el árbol de semántica real de la app (mismo patrón iterativo que ya se ve en `home.page.js`/`cart.page.js` original — se escribieron con múltiples estrategias de fallback, pero es esperable afinar alguno).
- Confirmar el caso límite del PLU `6450` compartido entre combo y obsequio.
