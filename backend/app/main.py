from fastapi import FastAPI, Request
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse
from contextlib import asynccontextmanager
from app.database import create_db_and_tables
from app.routers import rutinas


@asynccontextmanager
async def lifespan(app: FastAPI):
    """Lifespan events: startup and shutdown"""
    # Startup: crear tablas en la base de datos
    print("Creando tablas en la base de datos...")
    create_db_and_tables()
    print("Tablas creadas exitosamente")
    yield
    # Shutdown: limpiar recursos si es necesario
    print("Cerrando aplicación...")


# Crear aplicación FastAPI
app = FastAPI(
    title="API de Gestión de Rutinas de Gimnasio",
    description="API RESTful para crear, visualizar, modificar y eliminar rutinas de entrenamiento",
    version="1.0.0",
    lifespan=lifespan
)

# Configurar CORS para permitir peticiones desde el frontend
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173", "http://localhost:3000"],  # URLs del frontend
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


# Manejador de excepciones global
@app.exception_handler(Exception)
async def global_exception_handler(request: Request, exc: Exception):
    """Manejador global de excepciones para respuestas consistentes"""
    return JSONResponse(
        status_code=500,
        content={
            "detail": "Error interno del servidor",
            "message": str(exc)
        }
    )


# Incluir routers
app.include_router(rutinas.router)


# Endpoint raíz
@app.get("/")
async def root():
    """Endpoint raíz de la API"""
    return {
        "message": "API de Gestión de Rutinas de Gimnasio",
        "version": "1.0.0",
        "docs": "/docs",
        "redoc": "/redoc"
    }


# Endpoint de health check
@app.get("/health")
async def health_check():
    """Endpoint para verificar el estado de la API"""
    return {"status": "ok"}
