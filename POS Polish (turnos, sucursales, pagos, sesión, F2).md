Actúa como desarrollador senior de SSAIO (Django + Next.js). Mejora el POS según estas reglas de negocio ACTUALIZADAS. Además de escribir el código necesario, quiero que generes un walkthrough paso a paso de lo que vas haciendo (archivos tocados, modelos, endpoints, componentes).

1. Selección de sucursal al abrir turno
Hoy la sucursal se elige al abrir el PosShift.

Implementa una relación de asignación de sucursales a usuarios:

Puede ser en TenantMembership o un modelo nuevo UserBranchAssignment con: user, branch, is_default.

Lógica al abrir turno:

Si el usuario solo tiene 1 sucursal asignada → seleccionar esa automáticamente, sin mostrar selector.

Si tiene 2+ sucursales → mostrar selector de sucursal.

NO se requiere PIN para cambiar sucursal; el hecho de que la tenga asignada ya implica permiso.

2. Historial de ventas: ver detalle desde el POS
Ya existe historial de ventas del turno, pero no puedo ver el detalle.

En la lista de ventas del turno:

Agregar acción/botón “Ver detalle”.

Al hacer clic, abrir un modal con:

Nº de venta, fecha/hora, cliente, total.

Items (producto, cantidad, precio unitario, subtotal).

Medios de pago usados (cuando exista SalePayment).

3. Botón “Turno” con info + cierre
Reemplazar el botón actual de “Cerrar turno” por un botón “Turno”.

Al hacer clic:

Mostrar un modal con:

Cajero, sucursal, hora de apertura.

Totales acumulados del turno:

Total efectivo.

Total tarjeta.

Total otros métodos.

Botón “Cerrar turno” dentro de este modal.

Los totales deben calcularse a partir de las ventas y medios de pago asociados al turno.

4. Medios de pago condicionales por Tenant
Medios de pago configurables por Tenant:

Crear modelo PaymentMethod ligado al Tenant:

name, code, is_active, is_default, type (CASH/CARD/TRANSFER/OTHER), country opcional.

En el POS:

Leer métodos de pago activos del tenant vía API.

Primera versión: una venta usa un solo método, preguntando explícitamente “Medio de pago” antes de confirmar.

Modo “venta rápida”:

Cliente por defecto: “Consumidor final”.

Medio de pago por defecto: el PaymentMethod.is_default del Tenant.

(Deja preparada la estructura para SalePayment por si luego se permite combinación de métodos, pero en esta fase no es obligatorio usarla).

5. Cerrar sesión / navegación POS
Actualmente ya existe un botón “Salir del POS” para ir al área de trabajo.

Agregar un botón “Cerrar sesión” (logout completo del usuario) en la barra superior o en el menú de usuario.

Regla:

Si el usuario solo tiene permisos de POS, el botón “Salir” del POS debe:

Cerrar sesión completa (logout) y llevarlo a la pantalla de login global.

Si tiene más permisos (acceso a Admin, Inventario, etc.), “Salir del POS” puede seguir llevándolo al área de trabajo sin cerrar sesión, pero “Cerrar sesión” debe existir igual y cerrar todo.

6. Tecla rápida
Implementar solo F2 como atajo de:

Abrir/enfocar el buscador de productos en el POS.

Maneja los eventos de teclado en un lugar centralizado para poder extender después.

Requisitos generales
Mantener Next.js + Shadcn en frontend, Django/DRF en backend.

No romper compatibilidad con ventas/turnos existentes.

Explica en el walkthrough:

Qué modelos creaste o modificaste.

Qué endpoints nuevos añadiste.

Qué componentes del POS cambiaste.

