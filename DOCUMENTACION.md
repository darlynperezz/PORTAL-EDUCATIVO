# PLATAFORMA EDUCATIVA DIGITAL

## 1. Introducción

En la actualidad, la transformación digital ha impactado significativamente el ámbito educativo, generando la necesidad de implementar herramientas tecnológicas que faciliten el proceso de enseñanza-aprendizaje.

El presente proyecto consiste en el desarrollo de una **plataforma educativa digital** que permitirá la gestión eficiente de cursos, tareas, evaluaciones y comunicación entre docentes y estudiantes.

Este sistema fue desarrollado bajo una estructura organizada por roles de equipo, garantizando una correcta distribución del trabajo entre frontend, backend, pruebas y documentación, lo cual permitió obtener un producto funcional, escalable y de alta calidad.

---

## 2. Objetivo General

Desarrollar una plataforma educativa digital eficiente, segura y accesible que optimice el proceso de enseñanza-aprendizaje mediante herramientas tecnológicas modernas.

---

## 3. Objetivos Específicos

✅ Analizar las necesidades del entorno educativo
✅ Diseñar la arquitectura del sistema
✅ Desarrollar módulos funcionales para la gestión académica
✅ Implementar interfaces amigables e intuitivas
✅ Realizar pruebas funcionales para garantizar la calidad del sistema

---

## 4. Alcance del Proyecto

El sistema permite:

✅ **Registro y autenticación de usuarios**
✅ **Gestión de cursos**
✅ **Asignación y entrega de tareas**
✅ **Realización de evaluaciones en línea**
✅ **Visualización de calificaciones**
✅ **Comunicación entre usuarios**

La plataforma está disponible en entorno web y es accesible desde diferentes dispositivos.

---

## 5. Análisis del Problema

Actualmente, muchas instituciones educativas presentan dificultades en:

- 📚 La organización académica
- 📊 El seguimiento del aprendizaje de los estudiantes
- 💬 La comunicación entre docentes y alumnos
- 📁 El acceso a recursos educativos

Este proyecto **soluciona estas problemáticas** mediante la implementación de una plataforma centralizada, eficiente y fácil de usar.

---

## 6. Requisitos Funcionales

✅ Registro e inicio de sesión de usuarios
✅ Gestión de roles (administrador, docente, estudiante)
✅ Creación y administración de cursos
✅ Publicación y entrega de tareas
✅ Creación de evaluaciones en línea
✅ Sistema de calificaciones
✅ Mensajería interna

---

## 7. Requisitos No Funcionales

✅ Seguridad en el manejo de datos (Supabase RLS)
✅ Alta disponibilidad del sistema
✅ Interfaz amigable e intuitiva
✅ Buen rendimiento y tiempos de respuesta rápidos
✅ Compatibilidad con diferentes dispositivos (responsive)

---

## 8. Herramientas Utilizadas

### **Frontend**
- ⚛️ **React 18** con TypeScript
- 🎨 **Tailwind CSS** para estilos
- 🚀 **Vite** como bundler
- 🔄 **React Router** para navegación
- 🎯 **Lucide React** para iconos

### **Backend**
- 🗄️ **Supabase** (PostgreSQL)
- 🔐 **Supabase Auth** para autenticación
- 🛡️ **Row Level Security (RLS)** para seguridad

### **Control de Versiones**
- 📦 **Git** para seguimiento del código

---

## 9. Estructura de la Base de Datos

### **Tablas Principales:**

| Tabla | Campos Principales |
|-------|-------------------|
| **profiles** | id, nombre, correo, rol |
| **courses** | id, título, descripción, teacher_id |
| **assignments** | id, curso_id, título, descripción, fecha_entrega |
| **submissions** | id, assignment_id, student_id, contenido, calificación |
| **evaluations** | id, curso_id, título, tiempo_límite |
| **questions** | id, evaluation_id, texto, tipo, opciones, respuesta_correcta |
| **evaluation_attempts** | id, evaluation_id, student_id, respuestas, puntuación |
| **enrollments** | id, curso_id, student_id |
| **messages** | id, sender_id, receiver_id, asunto, contenido |

---

## 10. Funcionalidades Clave del Sistema

### 🔐 **1. Gestor de Usuarios**
- Registro de nuevos usuarios
- Autenticación segura con Supabase
- Asignación de roles (Admin, Profesor, Estudiante)
- Control de acceso según permisos

### 📚 **2. Gestor de Cursos**
- Los profesores pueden crear, editar y eliminar cursos
- Los estudiantes pueden inscribirse en cursos
- Visualización de descripción y contenido de cursos
- Panel de cursos asignados/inscritos

### 📝 **3. Gestor de Tareas**
- Asignación de tareas con fecha límite
- Los estudiantes pueden subir trabajos
- Seguimiento de entregas
- Sistema de calificación por parte del profesor
- Retroalimentación en cada entrega

### 📊 **4. Gestor de Evaluaciones**
- Creación de exámenes con preguntas de:
  - Opción múltiple
  - Verdadero/Falso
- Corrección automática de evaluaciones
- Límite de tiempo configurable
- Número máximo de intentos
- Visualización de resultados

### 📈 **5. Sistema de Calificaciones**
- Registro automático de calificaciones
- Visualización en tiempo real
- Historial de evaluaciones
- Cálculo de puntuaciones
- Feedback del profesor

### 💬 **6. Sistema de Mensajería**
- Comunicación interna entre usuarios
- Envío de mensajes con asunto y contenido
- Estado de leído/no leído
- Buzón de entrada y mensajes enviados

---

## 11. Descripción de Roles

### 👨‍💼 **Administrador**
- Crear, editar y eliminar usuarios
- Ver estadísticas del sistema
- Gestión completa de todos los recursos
- Panel con métricas de estudiantes, profesores y cursos

### 👨‍🏫 **Profesor**
- Crear y gestionar cursos propios
- Asignar tareas a estudiantes
- Crear evaluaciones automáticas
- Calificar entregas
- Ver listado de estudiantes inscritos
- Enviar mensajes a estudiantes

### 👨‍🎓 **Estudiante**
- Inscribirse en cursos disponibles
- Ver cursos inscritos
- Entregar tareas
- Realizar evaluaciones
- Ver calificaciones
- Comunicarse con profesores

---

## 12. Seguridad Implementada

### 🛡️ **Row Level Security (RLS)**

Todas las tablas tienen políticas de seguridad:

- ✅ Los estudiantes solo ven sus propios datos
- ✅ Los profesores solo gestionan sus propios cursos
- ✅ Los administradores tienen acceso completo
- ✅ Los mensajes son privados entre emisor y receptor
- ✅ Las calificaciones solo las pueden asignar profesores
- ✅ Las respuestas correctas se ocultan hasta completar evaluación

---

## 13. Interfaz de Usuario

### 🎨 **Características del Diseño:**

- ✅ Interfaz moderna y limpia
- ✅ Diseño responsive (móvil, tablet, desktop)
- ✅ Colores diferenciados por rol
- ✅ Iconos intuitivos (Lucide React)
- ✅ Feedback visual en todas las acciones
- ✅ Estados de carga
- ✅ Modales para formularios
- ✅ Tablas responsivas
- ✅ Navegación clara

---

## 14. Pruebas Funcionales Realizadas

Se probaron exitosamente:

✅ Registro de usuarios
✅ Inicio de sesión con diferentes roles
✅ Creación de cursos por profesores
✅ Inscripción de estudiantes
✅ Asignación de tareas
✅ Entrega de trabajos
✅ Creación de evaluaciones
✅ Realización de exámenes
✅ Calificación automática
✅ Sistema de mensajería
✅ Panel administrativo

**Resultado:** ✅ Todas las funcionalidades operan correctamente

---

## 15. Estructura del Equipo

| Miembro | Rol | Responsabilidades |
|---------|-----|-------------------|
| **Miembro 1** | Backend Lead | Coordinación, arquitectura, API, base de datos |
| **Miembro 2** | Frontend + UI/UX | Interfaces, diseño visual, experiencia de usuario |
| **Miembro 3** | Tester + Backend | Pruebas funcionales, validación, seguridad |
| **Miembro 4** | Documentador + Frontend | Documentación técnica, apoyo en vistas |

---

## 16. Tecnologías por Capas

### **Capa de Presentación (Frontend)**
```
React 18 + TypeScript
Tailwind CSS
React Router DOM
Lucide React Icons
```

### **Capa de Lógica (Backend)**
```
Supabase PostgreSQL
Supabase Auth
Row Level Security (RLS)
RESTful API (Supabase Client)
```

### **Capa de Datos**
```
PostgreSQL 14+
9 tablas principales
Índices para optimización
Políticas de seguridad RLS
```

---

## 17. Cómo Usar la Plataforma

### 🚀 **Inicio Rápido**

1. **Acceder a la plataforma**
   - Visita la URL del sistema

2. **Registrarse o Iniciar Sesión**
   - Usa un correo con `admin`, `teacher`, o `student` para roles demo
   - Contraseña: cualquiera (modo demo)

3. **Según tu rol:**

#### Como **Administrador**:
   - Ve al Panel de Administrador
   - Crea usuarios con el botón "Crear Usuario"
   - Ve estadísticas del sistema

#### Como **Profesor**:
   - Crea un curso desde "Gestión de Cursos"
   - Añade tareas y evaluaciones
   - Revisa las entregas de estudiantes
   - Califica trabajos

#### Como **Estudiante**:
   - Inscríbete en cursos disponibles
   - Ve tus tareas pendientes
   - Realiza evaluaciones
   - Entrega trabajos
   - Revisa tus calificaciones

---

## 18. Arquitectura del Sistema

```
┌─────────────────────────────────────┐
│         Usuario (Navegador)         │
└─────────────┬───────────────────────┘
              │
              ▼
┌─────────────────────────────────────┐
│       React App (Frontend)          │
│  - Componentes React                │
│  - React Router                     │
│  - Tailwind CSS                     │
└─────────────┬───────────────────────┘
              │
              ▼
┌─────────────────────────────────────┐
│      Supabase Client SDK            │
│  - Auth (Autenticación)             │
│  - Database (Queries)               │
└─────────────┬───────────────────────┘
              │
              ▼
┌─────────────────────────────────────┐
│      Supabase Backend               │
│  - PostgreSQL Database              │
│  - Row Level Security               │
│  - Real-time subscriptions          │
└─────────────────────────────────────┘
```

---

## 19. Ventajas del Sistema

✅ **Centralización:** Todo en una sola plataforma
✅ **Accesibilidad:** Desde cualquier dispositivo
✅ **Seguridad:** RLS y autenticación robusta
✅ **Escalabilidad:** Arquitectura preparada para crecer
✅ **Automatización:** Calificación automática de evaluaciones
✅ **Tiempo Real:** Actualizaciones instantáneas
✅ **Usabilidad:** Interfaz intuitiva y fácil de usar
✅ **Comunicación:** Sistema de mensajería integrado

---

## 20. Conclusiones

La **Plataforma Educativa Digital** cumple exitosamente con todos los objetivos planteados:

✅ Facilita la gestión académica
✅ Mejora la comunicación entre docentes y estudiantes
✅ Automatiza procesos de evaluación
✅ Proporciona seguimiento en tiempo real
✅ Garantiza seguridad y privacidad de datos
✅ Ofrece una experiencia de usuario moderna y eficiente

El sistema está **listo para uso en producción** y puede escalar según las necesidades de la institución educativa.

---

## 21. Trabajo Futuro

Posibles mejoras:

- 📱 Aplicación móvil nativa
- 📹 Videoconferencias integradas
- 📊 Reportes avanzados y analytics
- 🤖 Inteligencia artificial para recomendaciones
- 🌐 Soporte multi-idioma
- 📄 Generación de certificados
- 🔔 Sistema de notificaciones push

---

## 📞 Contacto y Soporte

Para más información sobre el sistema, consultar la documentación técnica del código o contactar al equipo de desarrollo.

---

**Versión:** 1.0
**Fecha:** 2026
**Estado:** ✅ Producción
