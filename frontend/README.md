# Sistema de Gestión de Rutinas - Frontend

## Descripción del Proyecto
Aplicación web moderna desarrollada con **React** y **Vite** para interactuar con el sistema de gestión de rutinas. Ofrece una interfaz intuitiva utilizando **Material UI** para crear, visualizar y editar planes de entrenamiento de forma ágil y visual.

## Requisitos Previos

*   **Node.js**: Versión 18 o superior recomendada.
*   **npm** (incluido con Node.js) o **yarn**.

## Instalación

1.  Navegar a la carpeta `frontend`:
    ```bash
    cd frontend
    ```

2.  **Instalar las dependencias** del proyecto:
    ```bash
    npm install
    ```

## Configuración

La aplicación necesita saber la URL del backend. 

1.  Crea un archivo `.env` en la raíz de la carpeta `frontend` (basado en `.env.example`).
2.  Configura la variable `VITE_API_URL`:

    ```ini
    VITE_API_URL=http://localhost:8000
    ```
    *(Asegúrate de que esta URL coincida con el puerto donde corre tu backend).*

## Ejecución

### Modo Desarrollo
Para iniciar la aplicación en modo local con recarga en caliente:
```bash
npm run dev
```
*   La aplicación estará disponible generalmente en: `http://localhost:5173`

### Compilación para Producción
Para generar los archivos estáticos optimizados para despliegue:
```bash
npm run build
```
Los archivos generados estarán en la carpeta `dist/`.

## Tecnologías Utilizadas

*   **React**: Librería principal de UI.
*   **Vite**: Build tool y servidor de desarrollo rápido.
*   **Material UI (MUI)**: Biblioteca de componentes de diseño.
*   **Axios**: Cliente HTTP para conectar con la API.
*   **React Router**: Manejo de navegación y rutas.

## Estructura del Proyecto

*   `src/`
    *   `components/`: Componentes reutilizables de la UI.
        *   `RutinaList.jsx`: Vista principal con listado y búsqueda.
        *   `RutinaDetail.jsx`: Vista detallada de una rutina.
        *   `RutinaForm.jsx`: Formulario para crear/editar rutinas.
        *   `ConfirmDialog.jsx`: Modal genérico de confirmación.
    *   `services/`
        *   `api.js`: Configuración de Axios y funciones para llamar al backend.
    *   `App.jsx`: Componente raíz y configuración de rutas.
    *   `main.jsx`: Punto de entrada de React.
