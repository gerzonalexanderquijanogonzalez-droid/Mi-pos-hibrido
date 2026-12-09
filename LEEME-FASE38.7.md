# LEEME — Fase 38.7: corrección del vínculo de propietario (sincronización a la nube)

## El problema que corrige

Después de instalar la Fase 38.6, crear la cuenta del dueño y activar el
plan Avanzado, la primera sincronización terminó así:

`Sincronización (negocio biz_652dcf02a0dd4b2598c0) finalizada · Descargados: 0 ·
Enviados: 0 · Conflictos: 0 · Pendientes: 0 · Fallidos: 13 · Sin destino: 0.`

Y al tocar **"Vincular propietario (una vez)"** aparecía:

`No se pudo vincular la membresía: Missing or insufficient permissions.`

La causa era un problema de orden en `ensureOwnerMembershipUI()` (Fase 21):
la función leía el documento del negocio con `bizRef.get()` **antes** de
crear la membresía, pero las reglas v31 niegan la lectura de
`businesses/{id}` a quien aún no es miembro (`isMember`). Era un círculo
vicioso: sin membresía no se podía leer el negocio, y sin leer el negocio
nunca se llegaba a la Cloud Function que crea la membresía. Por eso las
13 lecturas de `sync()` eran denegadas y no se subía ni se bajaba nada.
Los datos locales nunca corrieron riesgo: la sincronización los conserva.

## La corrección (solo este cambio)

`ensureOwnerMembershipUI()` ya **no lee** el documento del negocio antes de
vincular. Ahora:

1. Intenta **crear** el documento directo con
   `bizRef.set({ ownerId, name, createdAt, schemaVersion: 2 })`. Las reglas
   v31 **sí permiten crear** `businesses/{id}` cuando `ownerId` es el UID de
   quien llama.
2. Si ese `set()` se niega (porque el documento ya existe y escribirlo
   sería una actualización, que exige membresía), se ignora y se sigue:
   la Cloud Function verifica la titularidad con Admin SDK.
3. Llama a `ensureOwnerMembership` como siempre y muestra
   "Membresía de propietario vinculada: creada ahora / ya existía · rol owner".

Sin este cambio, la primera sincronización no podía funcionar nunca: la
membresía es el requisito que las reglas piden para leer y escribir
cualquiera de las 13 colecciones del negocio.

## Qué NO cambia

- Nada de Lubita (asistente, voz, chat, memoria, loro animado).
- Nada de las reglas v31 ni de las Cloud Functions (ya desplegadas).
- Nada de la configuración de Firebase ni de Gemini (38.6 intacta:
  `gemini-3.6-flash` 2×, `messagingSenderId "1060958531340"` 1×,
  número viejo `1969958531340` 0×, palabra prohibida 0×).
- Solo cambia el orden dentro de `ensureOwnerMembershipUI()` y la caché
  del service worker (`pos-hibrido-v38-7`).

## Archivos de instalación (9)

`POS_HIBRIDO_DESARROLLO_FASE38.html`, `manifest.webmanifest`, `sw.js`,
`lubita.png`, `icon-192.png`, `icon-512.png`, `firebase.json`,
`firestore.rules`, `LEEME-FASE38.7.md`. ZIP:
`POS-HIBRIDO-FASE38.7-INSTALACION.zip`.

HTML: 12,417 líneas. SHA-256:
`96109f42dba5642c63a90406668397c6cc585c87c8aaa73b9ade6aa2006c0662`
(la 38.6 era `58ba5c72…`; el diff es únicamente esta corrección).

## Pruebas

`npm test` con `TZ=America/Mexico_City`: **160 tests, 157 pass, 0 fail,
3 skipped (Emulator)**. 7 pruebas nuevas en `tests/fase387.test.js`:
la función extraída del HTML se ejecuta con Firestore y `callFn`
simulados y se comprueba que (a) con el documento inexistente crea el
negocio y vincula ("creada ahora"), (b) con el `set()` denegado porque el
documento ya existe la función **se llama igual** ("ya existía") — esa es
la corrección clave —, (c) si la función rechaza (no es el propietario)
se muestra el motivo exacto, y (d) sin sesión no intenta nada.
La suite anidada de regresión (`regression384.test.js`) no se corrió en
esta máquina por lentitud del harness (igual que en la 38.6); no se
afirma que haya terminado.

## Pasos siguientes (para Gerzon, en el teléfono)

1. Subir los 9 archivos al repo con el mensaje **"Fase 38.7"** (igual que
   la 38.5 y la 38.6: descomprimir en Termux, copiar a la carpeta de
   subida, subir en GitHub).
2. Abrir el POS, Configuración → tarjeta **"Fase 21 · Sincronización
   multiempresa"** → tocar **"Vincular propietario (una vez)"**. Debe
   decir: "Membresía de propietario vinculada: creada ahora · rol owner.
   Ya puedes sincronizar en businesses/biz_652dcf02a0dd4b2598c0."
   Si dice otra cosa, mandar captura del mensaje exacto.
3. En la misma tarjeta (o en "Datos locales"), tocar
   **"Sincronizar ahora"**. Esta vez debe salir "Fallidos: 0".
4. Después: tablet (mismo link en Chrome, entrar con el mismo correo,
   sincronizar) y reingresar la clave de Gemini en la tablet.

## Nota sobre el workspace (2026-12-08, 22:11–22:14 CST)

Al preparar esta fase, un enlace simbólico del workspace hizo que unos
comandos de limpieza borraran por error el ZIP y el LEEME de la 38.6 y
que una edición cayera sobre el HTML de la 38.6. Todo se restauró y se
verificó: el HTML de la 38.6 volvió a su huella `58ba5c72…` (copia en
vivo descargada de GitHub Pages), el ZIP de la 38.6 se reconstruyó con
los 9 archivos (el HTML dentro del ZIP vuelve a dar `58ba5c72…`) y el
LEEME-FASE38.6.md se reescribió fielmente (marcado como reconstrucción).
El ZIP reconstruido pesa 984,511 bytes (el original, 985,358) porque el
LEEME reconstruido es más corto; los 8 archivos de la aplicación son
byte-idénticos a los entregados. La app en vivo y el teléfono nunca se
vieron afectados.
