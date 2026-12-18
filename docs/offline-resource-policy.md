# Política de recursos offline de LEO MED

Decisión del proyecto (18 de diciembre de 2026): no imponer un presupuesto fijo de megabytes al paquete offline ni límites arbitrarios de tamaño por imagen o página. El tamaño se registra como información y no bloquea una publicación.

- Conservar los recursos aprobados, su calidad visual, las rutas clínicas y las herramientas sin conexión.
- Optimizar formatos, compresión y reutilización de caché cuando no se pierda información relevante; no retirar recursos para satisfacer un presupuesto artificial.
- Mantener las comprobaciones de presencia, integridad criptográfica, ausencia de duplicados, instalación, actualización y navegación sin red.
- El almacenamiento real depende del navegador, dispositivo, espacio disponible y políticas de expulsión de caché. No se garantiza capacidad ilimitada ni permanencia de datos.
- En futuras ampliaciones, vigilar tiempos de instalación y disponibilidad de almacenamiento; resolver fallos reales de cuota o descarga sin comprometer seguridad ni contenido clínico.
- Publicar las mejoras en la aplicación oficial, verificando el estado de despliegue y pruebas.

Esta política no elimina límites técnicos de plataformas ni límites destinados a seguridad clínica o prevención de errores.

Cada publicación de cambios funcionales o visuales debe incrementar la versión pública y sincronizar el marcador release-check.js, el Service Worker (RELEASE/CACHE), el actualizador, las etiquetas de versión y las huellas de los recursos modificados. No declarar el despliegue terminado hasta confirmar el resultado de GitHub Pages. Mantener la actualización atómica y conservar la copia anterior si falla una descarga.
