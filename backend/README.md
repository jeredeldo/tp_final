# Sistema de Gestión de Rutinas - Backend

## Descripción del Proyecto
API RESTful desarrollada con **FastAPI** para la gestión de rutinas de gimnasio. Permite crear, listar, modificar y eliminar rutinas y sus ejercicios asociados, validando la integridad de los datos y persistiendo la información en una base de datos relacional.

## Requisitos Previos

*   **Python 3.10** o superior.
*   **PostgreSQL** instalado y en ejecución.

## Instalación

1.  **Clonar el repositorio** (si aún no lo has hecho) y navegar a la carpeta `backend`:
    ```bash
    cd backend
    ```

2.  **Crear un entorno virtual** para aislar las dependencias:
    ```bash
    # En Windows
    python -m venv venv
    
    # En macOS/Linux
    python3 -m venv venv
    ```

3.  **Activar el entorno virtual**:
    ```bash
    # En Windows (Powershell)
    .\venv\Scripts\Activate
    
    # En macOS/Linux
    source venv/bin/activate
    ```

4.  **Instalar las dependencias** del proyecto:
    ```bash
    pip install -r requirements.txt
    ```

## Configuración de la Base de Datos

La aplicación utiliza **PostgreSQL**. Debes configurar la conexión mediante variables de entorno.

1.  Crea un archivo `.env` en la raíz de la carpeta `backend` (puedes copiar `.env.example`).
2.  Define la variable `DATABASE_URL` con el siguiente formato:

    ```ini
    # Formato: postgresql://usuario:contraseña@host:puerto/nombre_base_datos
    DATABASE_URL=postgresql://postgres:tu_password@localhost:5432/gestion_rutinas
    ```

    *Asegúrate de crear la base de datos vacía en PostgreSQL antes de iniciar la aplicación (ej: `CREATE DATABASE gestion_rutinas;` en psql o pgAdmin).*

### Inicialización
El sistema utiliza **SQLModel**. Las tablas se crean automáticamente al iniciar la aplicación si no existen (verificado en `app/main.py` sección startup events).

## Ejecución

1.  **Iniciar el servidor de desarrollo** con Uvicorn:
    ```bash
    uvicorn app.main:app --reload
    ```

2.  La aplicación estará corriendo en:
    *   **API Root:** `http://127.0.0.1:8000`
    *   **Documentación Swagger UI:** `http://127.0.0.1:8000/docs`
    *   **Documentación ReDoc:** `http://127.0.0.1:8000/redoc`

## Endpoints Disponibles

### Rutinas
*   `GET /api/rutinas`: Listar todas las rutinas.
*   `GET /api/rutinas/{id}`: Obtener el detalle completo de una rutina.
*   `GET /api/rutinas/buscar?nombre={texto}`: Buscar rutinas por nombre.
*   `POST /api/rutinas`: Crear una nueva rutina (con ejercicios).
*   `PUT /api/rutinas/{id}`: Actualizar una rutina existente.
*   `DELETE /api/rutinas/{id}`: Eliminar una rutina (y sus ejercicios).

## Estructura del Proyecto

*   `app/`
    *   `main.py`: Punto de entrada de la aplicación, configuración de FastAPI y CORS.
    *   `models.py`: Definición de modelos SQLModel (Tablas `Rutina` y `Ejercicio`).
    *   `schemas.py`: Esquemas Pydantic para validación de entrada/salida de la API.
    *   `database.py`: Configuración de la sesión y conexión a la DB.
    *   `routers/`: Módulos con la lógica de los endpoints (ej: `rutinas.py`).
*   `.env`: Variables de entorno (no incluido en git, ver `.env.example`).
*   `requirements.txt`: Lista de librerías necesarias.
