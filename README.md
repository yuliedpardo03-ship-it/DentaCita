# DentaCita

Aplicación web móvil liviana para la gestión y agendamiento de citas odontológicas en consultorios particulares pequeños, diseñada para funcionar desde el navegador sin necesidad de instalar aplicaciones pesadas.

- **Sitio web (PMV):** https://denta-cita.vercel.app
- **Repositorio:** https://github.com/yuliedpardo03-ship-it/DentaCita.git

## Funcionalidades principales

### Experiencia del paciente
- Consulta de servicios y disponibilidad horaria con bloqueo de horarios ocupados.
- Solicitud, reprogramación y cancelación de citas desde el celular.
- Notificación y recordatorios por WhatsApp.

### Panel del consultorio
- Vista de resumen de citas del día y calendario mensual.
- Agendamiento, bloqueo de horarios y administración de estados (*Pendiente*, *Confirmada*, *Atendida*, *Cancelada*).
- Apoyo para envío de recordatorios mediante enlaces de WhatsApp (`wa.me`).

> **Alcance del PMV:** En esta versión inicial se prioriza la gestión de citas y recordatorios; no incluye historia clínica electrónica ni facturación.

## Tecnologías utilizadas
- **Frontend:** JavaScript y Vite (`index.html`, `vite.config.js`, `src/`)
- **Base de datos y backend:** Supabase (`supabase.sql`)
- **Despliegue:** Vercel

## Ejecución local

1. Clona el repositorio:
   ```bash
   #git clone [https://github.com/yuliedpardo03-ship-it/DentaCita.git](https://github.com/yuliedpardo03-ship-it/DentaCita.git)
   #cd DentaCita
