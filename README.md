# 🎓 StudyPlanner AI - Asistente Académico Inteligente

Aplicación web y móvil multiservicio diseñada para la gestión de horarios, tareas, exámenes y optimización inteligente del tiempo de estudio mediante algoritmos de priorización y balance de carga.

---

## 🌟 Características Principales

- 📊 **Dashboard Ejecutivo**: Resumen métrico en tiempo real (tareas pendientes, próximos exámenes, horas estimadas de estudio y barra de progreso semanal).
- 📝 **Gestión de Tareas (CRUD)**: Creación, edición, eliminación, filtrado por estado (*Todas, Pendientes, Completadas*), niveles de prioridad (*Alta, Media, Baja*) y buscador instantáneo.
- 🎓 **Calendario de Exámenes**: Registro de parciales con ponderación (%), aula/ubicación y temporizador de días restantes.
- 📚 **Gestión de Materias**: Catálogo de asignaturas, créditos académicos, docente y código de curso.
- 📅 **Horario Semanal**: Matriz de bloques de clases y horas de estudio intensivo.
- 🧠 **Planificador con IA & Temporizador Pomodoro**:
  - Diagnóstico de sobrecarga académica en base a tu objetivo diario.
  - Temporizador Pomodoro interactivo (25 min estudio / 5 min descanso) con notificaciones.
- 🔔 **Centro de Notificaciones**: Alertas de entregas urgentes, exámenes e IA.
- ⚙️ **Configuración & Respaldo JSON**: Cambio de tema (Modo Oscuro / Claro), exportación e importación de copias de seguridad en formato JSON.

---

## 📁 Estructura del Proyecto

```text
StudyPlanner/
├── index.html              # Aplicación Web Standalone Completa (¡Lista para GitHub Pages!)
├── .gitignore              # Archivo de exclusión para dependencias y archivos temporales
├── README.md               # Documentación oficial del proyecto
├── Backend/                # API RESTful en C# .NET 8 (Controllers, Models, Services, EF Core)
└── Frontend/
    ├── src/                # Código fuente Ionic React TypeScript (App, Pages, Context, Services)
    ├── package.json        # Configuración y dependencias del cliente React
    └── vite.config.ts      # Configuración de empaquetado Vite
```

---

## 🚀 Cómo Ejecutar el Proyecto

### Opción 1: Ejecución Autónoma Inmediata (Standalone)
Simplemente abre o haz doble clic en el archivo [`index.html`](./index.html) en cualquier navegador web moderno. No requiere instalación previa ni servidores de Node.js.

### Opción 2: Ejecutar el Frontend React (Desarrollo)
```bash
cd Frontend
npm install
npm run dev
```

### Opción 3: Ejecutar el Backend C# REST API
```bash
cd Backend
dotnet run
```
*El servidor iniciará en `http://localhost:5000/api`.*

---

## 📤 Cómo Subir a GitHub Fácilmente

Gracias al archivo `.gitignore` configurado, las carpetas pesadas (`node_modules`, `bin`, `obj`) son ignoradas automáticamente, permitiendo subir el proyecto en segundos con pocos archivos:

```bash
git init
git add .
git commit -m "Initial commit: StudyPlanner AI completo"
git branch -M main
git remote add origin https://github.com/TU_USUARIO/StudyPlanner.git
git push -u origin main
```

---

## 📄 Licencia

Desarrollado para la gestión eficiente del tiempo académico. Libre distribución y uso educativo.
