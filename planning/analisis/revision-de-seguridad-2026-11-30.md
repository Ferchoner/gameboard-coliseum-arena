# Revisión de seguridad

| Campo | Valor |
|---|---|
| **Fecha** | 2026-11-30 |
| **Código revisado** | `Ferchoner/gameboard-coliseum-arena`, rama `main` en `062668a` (Hitos 1 a 6, Batalla naval, Dominó, Cinco a ciegas y Mareas, y las pruebas en navegador en Firefox, WebKit y HTTPS) |
| **Método** | Tres revisiones independientes, solo de lectura, una por área: cuentas y capa HTTP; tiempo real, salas y partidas; frontend, service worker, CI y dependencias. Cada revisión leyó antes los ADR de su área. Los hallazgos de gravedad media y los del puerto de control se comprobaron después en el código |
| **Estado de este documento** | **Guardado el 2026-11-30 a petición de quien decide**, que autorizó en la misma fecha el arreglo de los hallazgos 2 y 3 y el del hash de una cuenta inexistente que va en la misma pull request que este documento. Los demás quedan anotados como pendientes del Hito 7 en [`decisiones-y-pendientes.md`](../decisiones-y-pendientes.md) |

---

## 1. Conclusión

No hay hallazgos de gravedad alta. Lo más serio es de gravedad media: la falta de límites de frecuencia, ya prevista para el Hito 7, permite usos concretos que conviene tener en cuenta al diseñarlos. Hay además un tope de longitud que el contrato pedía y que faltaba en dos peticiones. Lo demás es de gravedad baja o depende de cómo se aloje la aplicación.

Lo que más importaba de un juego con información oculta está bien: ninguna vista, evento ni respuesta REST deja ver los barcos del rival, las fichas ajenas del dominó, los atriles de Cinco a ciegas ni la semilla del azar, y cada orden se autoriza con el jugador de la sesión, nunca con lo que diga el mensaje.

---

## 2. Hallazgos

### Gravedad media

**1. Sin límites de frecuencia en las peticiones de cuentas.** Conocido y pendiente del Hito 7 (ADR-012, ADR-013 y ADR-017). Lo que permite hoy:

- Probar contraseñas sin freno en `POST /auth/login` y en `PUT /me/password`.
- Saturar el servidor sin sesión: cada intento calcula un Argon2id de 19 MiB, también cuando la cuenta no existe. Unas decenas de peticiones por segundo bastan para ocupar el grupo de hilos de Node, que comparten los archivos y las consultas de DNS.
- Inutilizar la recuperación de otra persona: pedir un enlace nuevo borra el anterior sin usar (`password-reset.service.ts`, `deleteUnusedOf`). Quien repita la petición con el correo de la víctima le llena el buzón y deja sin efecto cada enlace antes de que lo use.
- Acumular trabajo: la petición de recuperación responde antes de hacer el trabajo, y no hay tope de trabajos en curso.
- En el canal de tiempo real, cada orden, válida o no, cuesta una transacción con bloqueo, y las órdenes de una conexión se encadenan sin límite.

Para el diseño de los límites: limitar también por cuenta y por correo, no solo por dirección IP, y configurar `trust proxy` según el alojamiento, porque detrás de un proxy todas las peticiones llegarían con su dirección.

**2. El inicio de sesión y el cambio de contraseña no ponían tope a la contraseña.** Contradecía la decisión A14 (`contracts/01-rest-api.md`), que fija 128 caracteres precisamente para que una contraseña enorme no encarezca el hash. En `POST /auth/login`, el nombre y la contraseña, y en `PUT /me/password`, la contraseña actual, admitían cualquier longitud hasta el tope del cuerpo, de 64 KiB. **Arreglado en esta misma pull request.**

### Gravedad baja

| # | Hallazgo | Dónde | Estado |
|---|---|---|---|
| 3 | El puerto de control de las pruebas en navegador (3010) aceptaba `POST /restart` sin comprobar `Origin`, y `downMs` no tenía tope. Una página web abierta mientras corren las pruebas podía dejar parada la API de pruebas. Solo afecta a la máquina de quien prueba | `e2e/support/start-backend.mjs` | **Arreglado en esta pull request** |
| 4 | `NODE_ENV` vale `development` si no se da. Un despliegue que lo olvide pierde HSTS y los controles de producción (cookie sin `Secure`, correo simulado) sin aviso | `apps/backend/src/config/config.ts` | Pendiente del Hito 7 |
| 5 | El servidor del frontend estático no envía cabeceras de seguridad (CSP, `frame-ancestors`, `nosniff`, `Referrer-Policy`). Con `pnpm local` y el túnel, el sitio es público y puede meterse en un marco de otra página | `scripts/serve-frontend.mjs` | Coherente con ADR-021. Pendiente del Hito 7, para el alojamiento |
| 6 | El service worker guarda cualquier respuesta correcta bajo `/_nuxt/`. Si el alojamiento responde con la página de entrada y código 200 a un archivo que no existe, quedaría guardada como ese archivo hasta la siguiente versión | `apps/frontend/service-worker/sw.js` | Pendiente del Hito 7, para el alojamiento |
| 7 | La confirmación de recuperación no comprueba si la cuenta está suspendida. Se puede cambiar la contraseña, pero no entrar | `password-reset.service.ts` | Inocuo. Sin cambios |
| 8 | Las respuestas con datos personales (`/me`, `/admin/users`) no llevan `Cache-Control: no-store` | backend | Pendiente del Hito 7 |
| 9 | Una cuenta administradora puede suspender a otra, y nada protege a la última | `admin.service.ts` | **Decidido el 2026-11-30:** una cuenta principal que nadie puede suspender (ADR-017, U19) |
| 10 | Una conexión de tiempo real cuya sesión caduca por inactividad o por su tope sigue aceptando órdenes hasta la siguiente comprobación, como mucho 60 segundos. El cierre de sesión, el cambio de contraseña y la suspensión cortan al momento | `realtime.gateway.ts` | Dentro de ADR-004, condición 5.8. Sin cambios |
| 11 | La primera petición de inicio de sesión con una cuenta inexistente, tras arrancar, tardaba el doble, porque calculaba entonces el hash de comparación | `password-hasher.ts` | **Arreglado en esta pull request:** se calcula al arrancar |

### Informativo

- El generador de azar de los motores (sfc32) no es criptográfico, pero su semilla sale de `crypto` y su estado nunca llega al cliente. Las manos y atriles se guardan ordenados, lo que hace impracticable deducirlo de lo que se ve.
- Con dos cuentas, una puede rendirse a propósito para regalar victorias. Hoy solo suma a las estadísticas; habrá que revisarlo si se añade una clasificación.
- `GET /matches/:id` distingue una partida que no existe de una en la que no se participa. Los identificadores son aleatorios y no se pueden adivinar.
- `start-backend.mjs` borra la base de datos que diga `E2E_DATABASE_URL`, protegida solo porque su nombre termine en `_e2e`.

### Decisiones aprobadas que la revisión confirma, no fallos

- El registro dice si un correo ya está en uso (A12).
- Cambiar la contraseña conserva la sesión actual (A13).
- El anfitrión no puede expulsar a nadie de la sala (permisos, P2). Un saboteador puede ocupar una plaza sin marcarse listo; la salida prevista es crear otra sala.
- La conexión no se cierra con el código 1008 tras mensajes inválidos repetidos (ADR-013, H9), pendiente del Hito 7.

---

## 3. Revisado y correcto

- **Sesión (ADR-004):** token de 32 bytes aleatorios, del que en la base de datos solo se guarda el SHA-256; cookie `__Host-` con `HttpOnly`, `Secure` y `SameSite=Lax`; un token nuevo en cada inicio de sesión; caducidad por inactividad y tope absoluto comprobados en cada petición; una suspensión cierra las sesiones y las conexiones al momento.
- **Contraseñas:** Argon2id con los parámetros mínimos de OWASP, comparación en tiempo constante y renovación del hash si cambian los parámetros. El inicio de sesión responde lo mismo, y tarda lo mismo, exista o no la cuenta.
- **Recuperación:** el enlace sirve una vez y caduca en una hora, se guarda solo su hash, va tras `#` y se quita de la barra de direcciones al leerlo. La respuesta es siempre 202 y se construye con el origen configurado, no con la cabecera `Host`.
- **CSRF y CORS:** solo se acepta el origen exacto del frontend; el WebSocket comprueba también `Origin` antes que la sesión.
- **Validación:** todos los cuerpos se validan con `strictObject`, así que no se pueden colar campos como `role` o `status`. Solo se acepta JSON, de hasta 64 KiB, y mensajes de tiempo real de hasta 16 KiB.
- **Cabeceras y errores:** la API envía CSP `default-src 'none'`, `frame-ancestors 'none'`, `nosniff` y `Referrer-Policy: no-referrer`, y HSTS en producción. Los errores no muestran detalles internos y los registros no guardan cookies, cuerpos ni tokens.
- **Administración:** todas las rutas de `/admin` están protegidas, y el rol se lee de la base de datos en cada petición; la API no permite cambiarlo.
- **Partidas:** el jugador sale siempre de la sesión; el turno lo decide el motor, con la partida bloqueada y su versión comprobada; las órdenes repetidas no se aplican dos veces. Solo los participantes ven una partida.
- **Información oculta:** cada asiento recibe la vista que calcula el motor para él, y los eventos que van a todos no llevan datos ocultos. Comprobado en Batalla naval, Dominó, Cinco a ciegas y Mareas.
- **Frontend:** sin `v-html` ni `innerHTML`, sin redirecciones a direcciones que dé el usuario, y sin tokens en `localStorage`. El service worker no toca la API ni guarda páginas.
- **CI y dependencias:** acciones fijadas por SHA, permisos de solo lectura, sin `pull_request_target` ni secretos; instalación con el lockfile congelado y solo dos paquetes autorizados a ejecutar scripts al instalarse.
- **Secretos:** ninguno en el repositorio. Las credenciales que aparecen son las de desarrollo, y PostgreSQL de Docker solo escucha en `127.0.0.1`.
