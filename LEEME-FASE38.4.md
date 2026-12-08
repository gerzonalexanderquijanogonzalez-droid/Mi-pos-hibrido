# LEEME — Fase 38.4: lista para entregar

## Lo primero, Gerzon: Lubita NO se tocó

Lubita, tu asistente, queda **exactamente igual**: su voz, su chat, su memoria, sus respuestas de negocio, el clima, Gemini, el lorito animado dentro de la app y el icono "POS lubita" no se modificaron. El HTML se llama igual que antes (`POS_HIBRIDO_DESARROLLO_FASE38.html`) y la dirección de GitHub Pages **no cambia**. Tampoco cambiaron las reglas de Firestore (v31, sin cambios) ni el modelo de Gemini (`gemini-2.0-flash`).

## Qué cambió (7 cosas y nada más)

1. **Configuración despejada.** Toda la pantalla de Configuración estaba llena de diagnósticos y textos de desarrollo. Ahora se ven solo las tarjetas que se usan: **Cuenta Firebase**, **Lubita · Inteligencia**, **Lo que Lubita recuerda de ti**, **Datos locales** (Sincronizar ahora, Descargar respaldo, Respaldar en nube, Ver respaldos en nube, Restaurar), **Invitaciones y equipo** y **Respaldos Fase 22**. Todo lo demás —diagnósticos, estados, la guía de instalación PWA, la documentación de fases— sigue existiendo y funcionando, guardado detrás de un solo apartado cerrado que se llama **"Diagnóstico del sistema"**, al final de Configuración. Tócalo para abrirlo cuando lo necesites. Nada se borró, solo cambió de lugar.
   - **Ojo con el token de invitación:** cuando creas una invitación, el token se muestra una sola vez y ahora aparece dentro de "Diagnóstico del sistema". La tarjeta de invitaciones lo avisa con una nota. Abre ese apartado para copiar el token y enviarlo al empleado.
2. **La tarjeta "Tu plan" ya se ve.** Estaba escondida al fondo de Configuración, dentro del apartado colapsado "Información del sistema", y por eso no la encontrabas. Ahora está **arriba en Configuración**, con el título limpio **"Tu plan"** (sin el rótulo "Fase 28"), justo después de las tarjetas principales. El control es el mismo: eliges el plan, los días, tocas "Activar plan" y ves el estado y la estimación.
3. **Gemini dice por qué falla.** Antes, cuando Gemini no respondía, Lubita decía siempre lo mismo ("revisa tu conexión o tu clave") y nadie sabía el motivo real. Ahora dice el motivo exacto: **clave inválida o incompleta** (volver a copiarla completa desde AI Studio), **API de Gemini no habilitada en ese proyecto de Google** (crear la clave en un proyecto nuevo), **límite del nivel gratuito alcanzado** (esperar un rato) o **sin internet** (revisar la conexión). El modelo y la clave no cambian: la clave sigue viviendo solo en tu teléfono.
4. **La tarjeta "Lo que Lubita recuerda de ti" se actualiza siempre.** Antes solo se refrescaba al aprender algo, al borrar todo o al abrir la app; si la memoria cambiaba por otro camino (por ejemplo al restaurar un respaldo), la tarjeta podía quedar vieja hasta que hicieras algo en ella. Ahora se refresca cada vez que se muestra Configuración y en cada actualización de pantalla. Además se comprobó con pruebas que la memoria sobrevive a cerrar y volver a abrir la app.
5. **Mensaje de membresía corregido.** Al vincular la membresía de propietario, el mensaje siempre decía "ya existía" aunque se acabara de crear (leía un dato que el servidor nunca devuelve). Ahora dice **"creada ahora"** cuando se crea y **"ya existía"** cuando ya existía, con el rol.
6. **Arreglado un error al arrancar.** En tu captura de hoy a las 09:05 aparecía en la auditoría: "Error JavaScript — Uncaught TypeError: Cannot set properties of null (setting 'innerHTML')". Era real: al abrir la app, el primer dibujo de la pantalla intentaba escribir en un campo llamado `transferProduct` que **nunca existió** en la pantalla, y eso rompía el primer dibujo a la mitad. La versión corregida de esa función llegaba después, en un bloque posterior, así que la app se recuperaba sola, pero el error quedaba registrado y la primera pantalla quedaba incompleta. En esta fase ese acceso quedó protegido y el arranque ya no registra ese error (comprobado con una prueba que reproduce el arranque de un navegador real, y que falla contra la versión anterior con el mismo error exacto).

7. **La tarjeta "Pedidos a proveedores" ya se ve.** Estaba escondida al fondo de Configuración, dentro del apartado colapsado "Diagnóstico del sistema", igual que el plan. Ahora está en **Compras**, justo después del formulario de entradas y junto al botón "Escanear factura (OCR)", con el título limpio **"Pedidos a proveedores"** (sin el rótulo "Fase 24"). Ahí se ven los pedidos pendientes y enviados, los recordatorios de visita y la auditoría de avisos y códigos. Aclaración honesta: los botones "Escanear factura" de cada pedido enviado ya se veían en la pantalla principal ("Alertas y pedidos por reponer"); lo que estaba escondido era esta tarjeta con los recordatorios y la auditoría. El flujo completo sigue igual y se verificó con pruebas: escanear (texto de factura) → revisión → recepción prellenada → confirmar → inventario con costo promedio ponderado. La foto real con la cámara y la lectura de Tesseract no se pueden probar en esta máquina; eso se verifica en el teléfono.

## Sobre la clave de Gemini que se "perdió" (diagnóstico)

Tu clave **no se borra sola en el código**: se guarda en el almacenamiento local del navegador (`localStorage`, clave `lubita37.geminiKey`) y sobrevive a recargar la página y a restaurar respaldos; lo único que la quita es el botón "Quitar clave". Lo comprobamos leyendo el código completo y con pruebas (guardar → cerrar y reabrir simulado → la clave sigue y el estado dice "Clave configurada").

Lo que sí pasa: esa clave vive **solo en el origen desde donde abres el POS**. Si a las 08:32 abriste el POS desde GitHub Pages y a las 09:19 lo abriste desde otra dirección (la vista previa de Acode, un localhost de Termux u otro navegador), esa segunda copia no tiene tu clave y muestra "Sin clave". Dime por dónde lo abriste a las 09:19 y lo confirmamos; la clave de las 08:32 debe seguir en la primera dirección.

## Además: las funciones de invitaciones, listas para desplegar

Las 6 funciones del servidor que crean invitaciones y miembros (Fase 20) ya estaban escritas y probadas, pero nunca se habían empaquetado para desplegar. Esta fase las incluye, **sin cambiarles la lógica**, en la carpeta `functions/` con el proyecto real (`luba-pos-abarrotes`). Para ponerlas en marcha sigue el documento aparte: **`LEEME-DEPLOY-FUNCIONES.md`** (ZIP aparte `POS-HIBRIDO-FASE38.4-FUNCIONES.zip`, que **NO** se sube a GitHub Pages). Sin esas funciones desplegadas, los botones de invitaciones del POS seguirán dando error; todo lo demás del POS funciona igual sin ellas.

## Instalación (igual que antes)

Los mismos 9 archivos a GitHub Pages, misma URL. Sube a tu repositorio `Mi-pos-hibrido` estos archivos (carpeta `POS-HIBRIDO-FASE38.4/` dentro del ZIP `POS-HIBRIDO-FASE38.4-INSTALACION.zip`):

1. `POS_HIBRIDO_DESARROLLO_FASE38.html` (mismo nombre, misma URL)
2. `manifest.webmanifest`
3. `sw.js` (caché `pos-hibrido-v38-4`, para que el teléfono tome la versión nueva)
4. `lubita.png`
5. `icon-192.png`
6. `icon-512.png`
7. `firebase.json`
8. `firestore.rules` (v31, sin cambios)
9. `LEEME-FASE38.4.md` (este archivo)

URL: `https://gerzonalexanderquijanogonzalez-droid.github.io/Mi-pos-hibrido/POS_HIBRIDO_DESARROLLO_FASE38.html`

Si el teléfono sigue mostrando la versión vieja, cierra la app por completo y vuelve a abrirla; si persiste, desinstala la PWA y vuelve a instalarla desde la misma dirección.

## Pruebas (corridas de verdad en esta máquina, TZ=America/Mexico_City)

- **Nuevas Fase 38.4 (147 en total, todas pasan):** 12 (motivo del error de Gemini) + 32 (estáticos del HTML: limpieza, plan, pedidos, arranque, memoria, membresía, functions) + 22 (integración: render de memoria, persistencia tras cerrar y reabrir, persistencia de la clave de Gemini, errores Gemini en ambos respondedores, arranque estricto sin TypeError, tarjeta de pedidos y flujo OCR completo) + 27 (invitaciones: 25 adaptadas de Fase 20 + 2 nuevas de coincidencia cliente/servidor) + 46 (Fase 38) + 8 (Fase 38.1).
- **Regresión en serie (`npm test` completo del paquete 38.4, corrido el 2026-12-07, TZ=America/Mexico_City, ~111 minutos): 160 tests, 157 pass, 0 fail, 3 en skip (Emulator).** Las suites nuevas (147) pasaron todas; la regresión re-ejecutó las Fases 31 (42/42), 33 (98/98), 34 (108/108), 35 (74/74), 37 (84 pass), 38 (92 pass), 38.1 (102 pass), 38.2 (104 pass) y 38.3 (105 pass), cada una con su propio `npm test` en serie, no en paralelo.
- **Emulator:** sigue en skip (bloqueo HTTP/2 conocido en esta máquina; requiere PC con Java 21).

## Qué quedó pendiente (solo lo puedes hacer tú, Gerzon)

- **Desplegar las funciones** desde Termux con `firebase deploy --only functions` (pasos exactos en `LEEME-DEPLOY-FUNCIONES.md`). Ojo: las funciones son v2 y Firebase puede pedir el plan Blaze (pago por uso) para desplegarlas; el documento lo explica con honestidad, con los costos esperados y cómo poner una alerta de presupuesto. El uso de invitaciones de este negocio queda dentro de la cuota gratuita.
- **Pruebas en el teléfono T-13 a T-17** (ver `REGISTRO-PRUEBAS-T1-T17.md`): flujo completo de 13 pasos, venta en modo avión, corrección del nombre guardado como "jerson" a "Gerzon", y la prueba de la Fase 38.1 (venta después de las 18:00 contada esa misma noche).
- **Probar en el teléfono que el token de invitación se ve** al crear una invitación (ahora aparece dentro de "Diagnóstico del sistema").
- **Confirmar que el error de arranque ya no aparece** en la auditoría al abrir la app con esta versión, y **decirme por dónde abriste el POS a las 09:19** (cuando la clave aparecía como ausente) para cerrar el diagnóstico de la clave de Gemini.
- **Probar en el teléfono el flujo completo de recepción con una foto real de factura** (cámara → lectura OCR → revisión → confirmar → inventario): en esta máquina el texto de la factura se simuló; la cámara y Tesseract solo se pueden verificar en tu teléfono.

## Datos del paquete

- HTML: `POS_HIBRIDO_DESARROLLO_FASE38.html`, SHA-256 `ac696f3ae9e1824722a9a1589abc1ac658b40a9574e8fadc26b1d81213b17375`, 765.983 bytes, 12.392 líneas.
- Las reglas de Firestore v31 no cambian. La clave de Gemini sigue solo en localStorage. Lubita es tu asistente — nunca se le llama de la otra forma.
