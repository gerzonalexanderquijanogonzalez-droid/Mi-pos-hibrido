# LEEME — Fase 38.9: usuarios locales con PIN (la tablet la atiende otra persona)

## El problema que resuelve

La tablet se queda en el negocio y la va a atender la tía de Ale, la
prometida de Gerzon. Ella **no tiene correo** (ni Gmail ni otro), así
que no se le puede invitar como cajera por el flujo normal (que exige
correo), y la tablet no puede quedar abierta como dueña: quien la usa
podría tocar Configuración, planes, invitaciones, respaldos y la
consola de Firebase.

La solución es un **usuario local con PIN, solo en ese dispositivo**:
se crea en Configuración, sin correo ni cuenta de Google, y al
activar el bloqueo el POS pide usuario y PIN cada vez que se abre.
La cajera solo ve Ventas y su turno. El dueño entra con su propio PIN
y ve todo.

## La duda de Gerzon, respondida con el código

"¿Toda la venta que ella haga se registraría directamente en el POS
y se subiría a la nube igual?"

**Sí, igual que cualquier venta.** La sesión de nube de la tablet
sigue siendo la de la cuenta dueña, y la venta pasa por el mismo
camino de siempre: `sell()` (Fase 21) crea la venta con su `sale.id`
y la encola con `q('sale', sale.id, sale)`; en línea, la transacción
la escribe en `businesses/{businessId}/sales`; sin conexión, queda en
la cola y sube al sincronizar. El PIN solo cambia **quién atiende**
y **qué pantallas ve**, no cómo se registra la venta. La única
diferencia es que la venta lleva `soldBy` con su nombre, así que en
el teléfono Gerzon ve quién vendió qué (también en Inicio, en
"Ventas recientes").

## Cómo funciona

Tarjeta nueva en Configuración, **"Fase 38.9 · Usuarios locales
(PIN)"**, justo después de "Unirse a un negocio existente":

1. **PIN de dueño (4 a 6 dígitos).** Se escribe dos veces y se
   guarda. Es obligatorio antes de crear usuarias y antes de activar
   el bloqueo. Sin él no se puede activar nada.
2. **Crear usuaria cajera.** Nombre (ej. "Tía de Ale") + su PIN
   (4 a 6 dígitos). Rol fijo: Cajero.
3. **Activar bloqueo local.** Exige PIN de dueño guardado y al menos
   una usuaria. Al activarlo, el POS muestra la pantalla de bloqueo
   de inmediato.
4. **Bloquear ahora.** Vuelve a la pantalla de bloqueo sin
   desactivar nada.

La **pantalla de bloqueo** ("¿Quién atiende la caja?") aparece al
abrir el POS cuando el bloqueo está activo. Muestra botones para
Dueño y para cada usuaria; al elegir uno pide su PIN. Con el PIN
correcto:

- **Cajera** → abre directo en **Caja / POS**. Solo puede ver
  Inicio, Caja, Inventario (solo consulta, sin Editar ni Borrar y
  sin el botón "+ Producto"), Caja y movimientos (su turno) y Lubita.
  Configuración, Compras, Proveedores y clientes, y Reportes quedan
  ocultos en el menú y bloqueados si se intenta abrirlos (también
  `productForm()` y `delProduct()` rechazan a la cajera). En la
  parte de arriba se ve "Modo cajera · <nombre> — solo Ventas y su
  turno. [Cambiar usuario]".
- **Dueño** → abre en Inicio con acceso completo.

La sesión local vive **solo en memoria**: al cerrar y volver a abrir
el POS, pide el PIN otra vez. "Cambiar usuario" vuelve a la pantalla
de bloqueo.

## Seguridad: qué es y qué no es

- Los PIN **nunca se guardan en claro**: solo su huella SHA-256
  (implementación pura en el HTML, verificada contra Node crypto),
  con la sal del dispositivo (`workspace.id`). El mismo PIN en otro
  dispositivo da otra huella.
- Los usuarios locales y el bloqueo **no se sincronizan** (no están
  en `CLOUD_MAP`) y **no salen en los respaldos** (`BACKUP22` no los
  incluye): un archivo de respaldo compartido nunca lleva huellas
  de PIN. Al cambiar de negocio con "Unirse" (Fase 38.8) se
  conservan, porque son del dispositivo, no del negocio.
- **5 intentos fallidos seguidos bloquean 60 segundos.**
- **Si se olvida el PIN de dueño:** en la pantalla de bloqueo hay
  "Olvidé el PIN de dueño". Lo restablece solo si el dispositivo
  tiene la sesión de la cuenta dueña de Firebase; desactiva el
  bloqueo y borra el PIN guardado (las usuarias se conservan).
- **Límite honesto:** es un candado local de la pantalla, no una
  separación en el servidor. La sesión de nube sigue siendo la del
  dueño por debajo. Para la persona de confianza que atiende la
  tienda es el nivel adecuado; no protege contra alguien que abra
  las herramientas del navegador. Los documentos y las cosas
  personales del celular de Gerzon no están en la tablet (la tablet
  no tiene su cuenta personal, solo la de la tienda).

## Qué NO cambia

- Nada de Lubita (asistente, voz, chat, memoria, loro animado).
- Nada de las reglas v31 ni de las Cloud Functions (ya desplegadas).
- Nada de la configuración de Firebase ni de Gemini (38.8 intacta:
  `gemini-3.6-flash` 2×, `gemini-2.0-flash` 0×,
  `messagingSenderId "1060958531340"` 1×,
  número viejo `1969958531340` 0×, palabra prohibida 0×).
- Fase 38.8 intacta: `joinBusinessUI` sigue presente y la tablet
  sigue unida al negocio del teléfono (`biz_652dcf02a0dd4b2598c0`).
- El bloqueo es por dispositivo: en el teléfono no cambia nada
  (allí sigue desactivado hasta que Gerzon lo active si quiere).

## Archivos de instalación (9)

`POS_HIBRIDO_DESARROLLO_FASE38.html`, `manifest.webmanifest`, `sw.js`,
`lubita.png`, `icon-192.png`, `icon-512.png`, `firebase.json`,
`firestore.rules`, `LEEME-FASE38.9.md`. ZIP:
`POS-HIBRIDO-FASE38.9-INSTALACION.zip`.

HTML: 12,834 líneas, 794,650 bytes. SHA-256:
`e4a208a29a17713473c3d83b3d425cb0ff44af6758892f22d89f5cef1cc774e2`
(la 38.8 era `912b6ed2…`; el diff es únicamente esta fase).
Caché del service worker: `pos-hibrido-v38-9`.

## Pruebas

`npm test` con `TZ=America/Mexico_City`: **195 tests, 192 pass,
0 fail, 3 skipped (Emulator)**. 23 pruebas nuevas en
`tests/fase389.test.js`: las funciones extraídas del HTML se ejecutan
con dobles (mocks) y se comprueba que (a) el SHA-256 puro coincide
con Node crypto en vectores conocidos y en PIN con sal del
dispositivo, (b) el PIN solo vale con 4 a 6 dígitos, (c) la matriz de
permisos da a la cajera solo Inicio, Caja, Inventario (consulta),
Caja y movimientos y Lubita, y le niega Configuración, Compras,
Reportes, edición de inventario, respaldos y sincronización manual,
(d) 5 PIN incorrectos bloquean 60 segundos y al expirar el correcto
entra, (e) el PIN de cajera abre sesión cajera y va a Caja, el de
dueño abre sesión dueña y va a Inicio, (f) la venta queda marcada
con `soldBy` sin tocar el resto, y (g) estáticos: tarjeta, overlay,
banner, `soldBy` en `sell()`, huellas (nunca el PIN en claro),
`joinBusinessUI` conserva usuarios y bloqueo, y ni usuarios ni
bloqueo entran en respaldos ni en la nube. La suite anidada de
regresión (`regression384.test.js`) no se corrió en esta máquina por
lentitud del harness (igual que en la 38.6/38.7/38.8); no se afirma
que haya terminado.

## Pasos siguientes (para Gerzon)

1. Subir los 9 archivos al repo con el mensaje **"Fase 38.9"**
   (igual que siempre: descomprimir en Termux, copiar a la carpeta
   de subida, subir en GitHub).
2. En la **tablet**, abrir el POS → Configuración → tarjeta
   **"Fase 38.9 · Usuarios locales (PIN)"**:
   - Guardar el **PIN de dueño** (4 a 6 dígitos, dos veces). Es el
     PIN que solo Gerzon debe saber; no se le manda a nadie.
   - Crear la usuaria: nombre (ej. "Tía de Ale") + **su PIN**.
   - Tocar **"Activar bloqueo local"**. El POS pedirá usuario y PIN
     de inmediato.
3. Probar en la tablet: elegir a la usuaria, poner su PIN y vender
   algo de prueba. La venta debe aparecer en el teléfono con su
   nombre. Para salir del modo cajera: "Cambiar usuario" → Dueño →
   PIN de dueño.
4. Si se olvida el PIN de dueño, usar "Olvidé el PIN de dueño" en
   la pantalla de bloqueo (pide la sesión de dueña en ese
   dispositivo) y guardar uno nuevo.
