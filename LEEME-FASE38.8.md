# LEEME — Fase 38.8: unirse a un negocio existente (tablet al negocio del teléfono)

## El problema que resuelve

Cada dispositivo crea su propio negocio (`workspace.id` aleatorio,
`biz_…`) la primera vez que abre el POS. Al instalar el POS en la
tablet e iniciar sesión con la misma cuenta del negocio, la tablet
sincronizó bien (Fallidos: 0) pero en **otro negocio distinto**:

- Teléfono: `biz_652dcf02a0dd4b2598c0`
- Tablet: `biz_184a0dc92e5e4ae99c94`

Teléfono y tablet no se veían entre sí: son dos negocios separados
(los dos vacíos, así que no se perdió nada). Intentar unirlos con el
respaldo v2 del teléfono **no funciona por diseño**: la restauración
rechaza los respaldos de otro negocio para no mezclar tiendas:

`Restauración RECHAZADA (archivo local (respaldo-pos-v2-2026-12-09.json)):
negocio-distinto: El respaldo pertenece al negocio biz_652dcf02a0dd4b2598c0
y este dispositivo es biz_184a0dc92e5e4ae99c94. Restaurarlo aquí mezclaría
negocios. No se restauró nada.`

Y en la 38.7 no había ninguna otra vía: el identificador del negocio
se asigna una sola vez por dispositivo y la aceptación de invitaciones
también usa el negocio del propio dispositivo. Esta fase agrega la vía
que faltaba.

## La función nueva (solo este cambio)

En Configuración, justo después de la tarjeta **"Fase 21 ·
Sincronización multiempresa"**, hay una tarjeta nueva: **"Fase 21 ·
Unirse a un negocio existente"**.

1. En el **teléfono**, Configuración → Identidad del negocio y
   preparación multiempresa → botón **"Copiar identificador"**.
   El identificador es `biz_652dcf02a0dd4b2598c0`.
2. En la **tablet**, pegar ese identificador en el campo de la tarjeta
   nueva y tocar **"Unirse a este negocio"**.
3. La función `joinBusinessUI()`:
   - Valida el formato (`biz_` + 8 a 40 caracteres) y que no sea el
     negocio actual (`joinBusinessCheck388`, función pura y probada).
   - Pide confirmación humana con un aviso claro: si el dispositivo
     tiene datos locales del negocio actual, dice cuántos son y que
     se retiran (quedan en el respaldo de seguridad y, si ya
     sincronizaste, en la nube del negocio actual; NO se suben al
     negocio nuevo). Si el plan no permite nube, avisa que habrá que
     activar el Avanzado para descargar.
   - Guarda un **respaldo de seguridad** del estado actual con la
     misma rutina que se usa antes de restaurar
     (`persistSafetyBackup22` + rotación de copias locales) y
     descarga un respaldo v2. **Sin respaldo, no cambia nada.**
   - Limpia las colecciones, la cola, el perfil y la auditoría local
     del negocio anterior. Conserva la memoria de Lubita, el plan /
     suscripción, las sucursales registradas y los ajustes de
     pronóstico. El perfil se limpia para que la sincronización no
     sobrescriba el perfil del negocio nuevo con el viejo.
   - Cambia `workspace.id`, lo persiste en `localStorage`, guarda,
     vincula la membresía del propietario del negocio nuevo
     (`ensureOwnerMembershipUI`, que dirá "ya existía · rol owner")
     y sincroniza, descargando los datos del negocio nuevo.
4. Si no hay sesión, si el identificador es inválido, si es el mismo
   negocio, si se cancela la confirmación o si falla el respaldo de
   seguridad, **no se cambia nada** y el mensaje lo dice.

## Qué NO cambia

- Nada de Lubita (asistente, voz, chat, memoria, loro animado).
- Nada de las reglas v31 ni de las Cloud Functions (ya desplegadas).
- Nada de la configuración de Firebase ni de Gemini (38.6 intacta:
  `gemini-3.6-flash` 2×, `messagingSenderId "1060958531340"` 1×,
  número viejo `1969958531340` 0×, palabra prohibida 0×).
- La restauración sigue rechazando respaldos de otro negocio
  (`negocio-distinto`): esta función es la única vía para cambiar de
  negocio, y lo hace con respaldo previo y confirmación.
- El diff 38.7 → 38.8 del HTML es **solo aditivo** (98 líneas, 0
  líneas eliminadas): la tarjeta nueva y las dos funciones nuevas.
  Solo cambian además `sw.js` (caché `pos-hibrido-v38-8`),
  `package.json` (38.8.0) y los tests.

## Archivos de instalación (9)

`POS_HIBRIDO_DESARROLLO_FASE38.html`, `manifest.webmanifest`, `sw.js`,
`lubita.png`, `icon-192.png`, `icon-512.png`, `firebase.json`,
`firestore.rules`, `LEEME-FASE38.8.md`. ZIP:
`POS-HIBRIDO-FASE38.8-INSTALACION.zip`.

HTML: 12,515 líneas. SHA-256:
`912b6ed2c59c1c3253b0c632a0c5293c9b5f9d49081c59204580f56fa5ad20f4`
(la 38.7 era `96109f42…`; el diff es únicamente esta función).

## Pruebas

`npm test` con `TZ=America/Mexico_City`: **172 tests, 169 pass, 0 fail,
3 skipped (Emulator)**. 12 pruebas nuevas en `tests/fase388.test.js`:
las funciones extraídas del HTML se ejecutan con dobles (mocks) y se
comprueba que (a) el validador rechaza formato inválido, mismo negocio
y negocio sin verificar, y acepta el válido con y sin datos locales
(contando bien el total); (b) sin sesión no intenta nada; (c) con
identificador inválido o igual al actual no cambia nada; (d) válido sin
datos cambia el identificador, lo persiste en localStorage, guarda el
respaldo de seguridad del negocio anterior, descarga el v2, vincula la
membresía y sincroniza; (e) con datos locales la confirmación dice el
conteo, el respaldo lleva los datos viejos y el estado nuevo queda
limpio (sin productos, ventas ni cola; perfil vacío; Lubita y plan
conservados); (f) confirmación negada cancela sin tocar nada; (g) sin
respaldo de seguridad no se cambia nada; (h) si la membresía no se
vincula (no es propietario), igual sincroniza y lo dice; (i) con plan
sin nube, la confirmación avisa antes de cambiar.
La suite anidada de regresión (`regression384.test.js`) no se corrió en
esta máquina por lentitud del harness (igual que en la 38.6 y la 38.7);
no se afirma que haya terminado.

## Pasos siguientes (para Gerzon)

1. Subir los 9 archivos al repo con el mensaje **"Fase 38.8"** (igual que
   la 38.5, la 38.6 y la 38.7: descomprimir en Termux, copiar a la
   carpeta de subida, subir en GitHub). La tablet y el teléfono
   recibirán la versión nueva al abrir el POS.
2. En el **teléfono**, abrir el POS → Configuración → Identidad del
   negocio → tocar **"Copiar identificador"** (es
   `biz_652dcf02a0dd4b2598c0`).
3. En la **tablet**, abrir el POS → Configuración → tarjeta **"Fase 21 ·
   Unirse a un negocio existente"** → pegar el identificador → tocar
   **"Unirse a este negocio"** → confirmar en la ventana que aparece.
   Debe decir al final: "Listo: este dispositivo ahora usa el negocio
   biz_652dcf02a0dd4b2598c0. Membresía: ya existía."
4. En la misma tarjeta de arriba (Fase 21 · Sincronización
   multiempresa) debe decir: "Sincronización (negocio
   biz_652dcf02a0dd4b2598c0) finalizada · … · Fallidos: 0". Si dice otra
   cosa, mandar captura del mensaje exacto.
5. Después: reingresar la clave de Gemini en la tablet (no viaja en
   respaldos) y seguir con la invitación del otro administrador
   dentro del POS.
