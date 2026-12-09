# LEEME — Fase 38.6: la configuración de Firebase no era la del proyecto real

## Lo primero, Gerzon: no era tu correo ni tu contraseña

Cuando intentaste crear la cuenta del negocio en el POS, salió este error: "Firebase: Error (auth/api-key-not-valid. Please pass a valid API key.)". Ese error **no es tu correo ni tu contraseña**. Significa que la aplicación estaba usando una clave de Firebase que Google no reconoce, así que Firebase rechazaba todo antes de siquiera revisar tu correo. La cuenta no se creó.

## Qué estaba mal

La configuración de Firebase que traía el código **no coincidía con tu proyecto real** `luba-pos-abarrotes`. Estaba mal desde la Fase 18 y nunca se había probado en vivo crear una cuenta, por eso el error apareció apenas ahora. Dos cosas estaban mal:

1. **La clave API (apiKey) era inválida.** Comprobado directo con Google: para la clave que traía el código, Google responde "API key not valid". La clave correcta es la que muestra tu consola de Firebase.
2. **El número de proyecto era otro.** El código traía `1969958531340`, pero el número real de tu proyecto, confirmado en la consola, es `1060958531340`. El `appId` también traía ese número viejo.

## Qué cambió (2 cosas y nada más)

1. **El bloque `firebaseConfig` del HTML.** Se copió tal cual de tu consola de Firebase (Configuración del proyecto → Tus apps → Luba-POS → Config), con la clave correcta, el número de proyecto real `1060958531340`, el `appId` real y el `storageBucket` actual. Tú mismo lo copiaste de la consola y lo pegaste en el archivo con Termux; aquí solo se verificó que quedó bien. La clave nueva ya es reconocida por Google (al probarla, Google ya no dice "API key not valid").
2. **La caché del service worker.** `sw.js` pasó de `pos-hibrido-v38-5` a `pos-hibrido-v38-6`, para que el teléfono tome la versión nueva y no se quede con la vieja en caché.

## Qué NO cambió

Nada más. Lubita queda exactamente igual: su voz, su chat, su memoria, sus respuestas de negocio, el clima, el modelo de Gemini (`gemini-3.6-flash`, el de la Fase 38.5), el icono "POS lubita" y el loro animado no se modificaron. Tampoco cambiaron las reglas de Firestore (v31), las funciones del servidor (ya desplegadas), el plan, ni la clave de Gemini (sigue viviendo solo en tu teléfono, en localStorage). El HTML se llama igual que antes (`POS_HIBRIDO_DESARROLLO_FASE38.html`) y la dirección de GitHub Pages **no cambia**.

## Instalación (igual que antes)

Los mismos 9 archivos a GitHub Pages, misma URL. Sube a tu repositorio `Mi-pos-híbrido` estos archivos (carpeta `POS-HIBRIDO-FASE38.6/` dentro del ZIP `POS-HIBRIDO-FASE38.6-INSTALACION.zip`):

1. `POS_HIBRIDO_DESARROLLO_FASE38.html` (mismo nombre, misma URL)
2. `manifest.webmanifest`
3. `sw.js` (caché `pos-hibrido-v38-6`, para que el teléfono tome la versión nueva)
4. `lubita.png`
5. `icon-192.png`
6. `icon-512.png`
7. `firebase.json`
8. `firestore.rules` (v31, sin cambios)
9. `LEEME-FASE38.6.md` (este archivo)

URL: `https://gerzonalexanderquijanogonzalez-droid.github.io/Mi-pos-hibrido/POS_HIBRIDO_DESARROLLO_FASE38.html`

Si el teléfono sigue mostrando la versión vieja, cierra la app por completo y vuelve a abrirla; si persiste, desinstala la PWA y vuelve a instalarla desde la misma dirección.

## Después de instalar: vuelve a crear la cuenta

Con la configuración ya corregida, la creación de la cuenta debe funcionar. Vuelve a intentarlo con el **mismo correo del negocio y la misma contraseña** que pusiste: en el POS, Configuración → tarjeta "Cuenta Firebase" → botón **"Crear cuenta"**. Si sale algún mensaje, mándame captura con lo que dice.

## Pruebas (corridas de verdad en esta máquina, TZ=America/Mexico_City)

- **Nueva Fase 38.6:** test estático en `tests/html-static384.test.js` que comprueba que `messagingSenderId` es `1060958531340` (una sola vez), que el número viejo `1969958531340` ya no aparece en el HTML, que la `apiKey` vieja ya no aparece, y que el `appId` y el `projectId` son los reales. La clave nueva nunca se escribe en ningún test (solo se comprueba por su huella, fuera del código). También se actualizó el conteo de líneas (12.408) y la caché del SW a `pos-hibrido-v38-6`.
- **Regresión en serie (`npm test` completo del paquete 38.6, corrido el 2026-12-08, TZ=America/Mexico_City): suites directas 150 pass, 0 fail, 3 en skip (Emulator).** Las 7 suites directas (`fase384`, `html-static384` con el test nuevo de 38.6, `integration384`, `membership384`, `fase38`, `fase381`, `emulator-fase384`) se corrieron en dos tandas y dieron 150/150 con 0 fallos. La octava suite, `regression384.test.js`, no es un test normal: re-ejecuta los `npm test` completos de 9 paquetes vecinos y tarda más de 30 minutos; en la corrida completa quedó cancelada a los ~32 minutos sin ningún fallo registrado (150 pass, 0 fail en ese momento) y se volvió a lanzar aparte. No se afirma que la regresión anidada completa haya terminado. Log parcial `~/workspace/full386.log` y log de la corrida interrumpida `~/workspace/full386-interrupted.log`.
- **Emulator:** sigue en skip (bloqueo HTTP/2 conocido en esta máquina; requiere PC con Java 21).

## Qué quedó pendiente (solo lo puedes hacer tú, Gerzon)

- **Crear la cuenta de dueño con el correo del negocio** (reintento después de instalar 38.6), activar el plan Avanzado y hacer la primera sincronización, para después pasar el negocio a la tablet con esa misma cuenta.
- **Probar en el teléfono que la cuenta se crea** y que la sincronización funciona con datos de prueba.

## Datos del paquete

- HTML: `POS_HIBRIDO_DESARROLLO_FASE38.html`, SHA-256 `58ba5c72cdd12f6b8517714e7869f6e8dce6647795053162633770f32001163c`, 766,561 bytes, 12,407 líneas (wc -l; 12,408 contando el salto final).
- La configuración de Firebase es ahora la real del proyecto `luba-pos-abarrotes` (número de proyecto `1060958531340`). Las reglas de Firestore v31 no cambian. La clave de Gemini sigue solo en localStorage. Lubita es tu asistente — nunca se le llama de la otra forma.
