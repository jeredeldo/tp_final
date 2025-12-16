# Sistema de Gestión de Rutinas de Gimnasio

Sistema web completo para la gestión de rutinas de entrenamiento de gimnasio. Permite crear, visualizar, modificar y eliminar rutinas con ejercicios organizados por día de la semana.

## Estructura del Proyecto

```
tp_final/
├── backend/          # API REST con FastAPI y PostgreSQL
└── frontend/         # Aplicación React con Vite y Material UI
```

## Tecnologías Utilizadas

### Backend
- Python 3.10+
- FastAPI
- SQLModel (ORM)
- PostgreSQL
- Uvicorn

### Frontend
- React 18
- Vite
- Material UI
- React Router
- Axios

## Instalación y Configuración

### Prerrequisitos
- Python 3.10 o superior
- Node.js 18 o superior
- PostgreSQL instalado y en ejecución

### 1. Configurar el Backend

```bash
cd backend

# Crear entorno virtual
python -m venv venv
venv\Scripts\activate  # Windows
# source venv/bin/activate  # Linux/Mac

# Instalar dependencias
pip install -r requirements.txt

# Configurar base de datos
# Crear archivo .env con:
# DATABASE_URL=postgresql://usuario:contraseña@localhost:5432/gym_routines_db

# Crear la base de datos en PostgreSQL
# psql -U postgres
# CREATE DATABASE gym_routines_db;

# Iniciar el servidor
uvicorn app.main:app --reload
```

El backend estará disponible en: http://localhost:8000
Documentación API (Swagger): http://localhost:8000/docs

### 2. Configurar el Frontend

```bash
cd frontend

# Instalar dependencias
npm install

# Configurar API URL
# Crear archivo .env con:
# VITE_API_URL=http://localhost:8000

# Iniciar el servidor de desarrollo
npm run dev
```

El frontend estará disponible en: http://localhost:5173

## Funcionalidades

- ✅ **Crear rutinas** con nombre, descripción y múltiples ejercicios
- ✅ **Visualizar rutinas** con ejercicios organizados por día de la semana
- ✅ **Editar rutinas** modificando información y ejercicios
- ✅ **Eliminar rutinas** con confirmación
- ✅ **Buscar rutinas** por nombre en tiempo real
- ✅ **Gestión de ejercicios** con series, repeticiones, peso y notas
- ✅ **Validaciones** en cliente y servidor
- ✅ **Diseño responsive** adaptable a diferentes dispositivos

## Modelo de Datos

### Rutina
- ID (auto-generado)
- Nombre (único, requerido)
- Descripción (opcional)
- Fecha de creación (auto-generado)

### Ejercicio
- ID (auto-generado)
- Nombre (requerido)
- Día de la semana (Lunes-Domingo, requerido)
- Series (número positivo, requerido)
- Repeticiones (número positivo, requerido)
- Peso en kg (opcional)
- Notas (opcional)
- Orden (requerido)
- Rutina ID (foreign key)

## Documentación

Para más detalles sobre cada componente, consulta:
- [README del Backend](./backend/README.md)
- [README del Frontend](./frontend/README.md)

## Desarrollo

El proyecto sigue una arquitectura cliente-servidor con separación clara de responsabilidades:

- **Backend**: API RESTful con validaciones, manejo de errores y documentación automática
- **Frontend**: SPA con componentes reutilizables y gestión de estado

## Licencia

Proyecto académico - UTN TUP 2025
