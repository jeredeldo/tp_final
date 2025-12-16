from fastapi import APIRouter, Depends, HTTPException, status, Query
from sqlmodel import Session, select
from typing import Optional
from app.database import get_session
from app.models import Rutina, Ejercicio
from app.schemas import (
    RutinaCreate,
    RutinaUpdate,
    RutinaResponse,
    RutinaDetailResponse,
    EjercicioCreate,
    EjercicioUpdate,
    EjercicioResponse
)

router = APIRouter(prefix="/api/rutinas", tags=["rutinas"])


@router.get("", response_model=list[RutinaResponse])
def listar_rutinas(session: Session = Depends(get_session)):
    """Obtener todas las rutinas (sin ejercicios)"""
    rutinas = session.exec(select(Rutina)).all()
    return rutinas


@router.get("/buscar", response_model=list[RutinaResponse])
def buscar_rutinas(
    nombre: str = Query(..., description="Texto a buscar en el nombre de la rutina"),
    session: Session = Depends(get_session)
):
    """Buscar rutinas por nombre (búsqueda parcial, case-insensitive)"""
    statement = select(Rutina).where(Rutina.nombre.ilike(f"%{nombre}%"))
    rutinas = session.exec(statement).all()
    return rutinas


@router.get("/{rutina_id}", response_model=RutinaDetailResponse)
def obtener_rutina(rutina_id: int, session: Session = Depends(get_session)):
    """Obtener una rutina específica con todos sus ejercicios"""
    rutina = session.get(Rutina, rutina_id)
    if not rutina:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=f"Rutina con ID {rutina_id} no encontrada"
        )
    return rutina


@router.post("", response_model=RutinaDetailResponse, status_code=status.HTTP_201_CREATED)
def crear_rutina(rutina_data: RutinaCreate, session: Session = Depends(get_session)):
    """Crear una nueva rutina con ejercicios"""
    # Verificar que el nombre sea único
    existing = session.exec(select(Rutina).where(Rutina.nombre == rutina_data.nombre)).first()
    if existing:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=f"Ya existe una rutina con el nombre '{rutina_data.nombre}'"
        )
    
    # Crear la rutina
    rutina = Rutina(
        nombre=rutina_data.nombre,
        descripcion=rutina_data.descripcion
    )
    session.add(rutina)
    session.commit()
    session.refresh(rutina)
    
    # Crear los ejercicios
    for ejercicio_data in rutina_data.ejercicios:
        ejercicio = Ejercicio(
            **ejercicio_data.model_dump(),
            rutina_id=rutina.id
        )
        session.add(ejercicio)
    
    session.commit()
    session.refresh(rutina)
    
    return rutina


@router.put("/{rutina_id}", response_model=RutinaDetailResponse)
def actualizar_rutina(
    rutina_id: int,
    rutina_data: RutinaUpdate,
    session: Session = Depends(get_session)
):
    """Actualizar una rutina existente"""
    rutina = session.get(Rutina, rutina_id)
    if not rutina:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=f"Rutina con ID {rutina_id} no encontrada"
        )
    
    # Actualizar nombre si se proporciona
    if rutina_data.nombre is not None:
        # Verificar que el nuevo nombre sea único
        if rutina_data.nombre != rutina.nombre:
            existing = session.exec(
                select(Rutina).where(Rutina.nombre == rutina_data.nombre)
            ).first()
            if existing:
                raise HTTPException(
                    status_code=status.HTTP_400_BAD_REQUEST,
                    detail=f"Ya existe una rutina con el nombre '{rutina_data.nombre}'"
                )
        rutina.nombre = rutina_data.nombre
    
    # Actualizar descripción si se proporciona
    if rutina_data.descripcion is not None:
        rutina.descripcion = rutina_data.descripcion
    
    # Si se proporcionan ejercicios, reemplazar todos
    if rutina_data.ejercicios is not None:
        # Eliminar ejercicios existentes
        for ejercicio in rutina.ejercicios:
            session.delete(ejercicio)
        
        # Crear nuevos ejercicios
        for ejercicio_data in rutina_data.ejercicios:
            ejercicio = Ejercicio(
                **ejercicio_data.model_dump(),
                rutina_id=rutina.id
            )
            session.add(ejercicio)
    
    session.commit()
    session.refresh(rutina)
    
    return rutina


@router.delete("/{rutina_id}", status_code=status.HTTP_204_NO_CONTENT)
def eliminar_rutina(rutina_id: int, session: Session = Depends(get_session)):
    """Eliminar una rutina (y todos sus ejercicios en cascada)"""
    rutina = session.get(Rutina, rutina_id)
    if not rutina:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=f"Rutina con ID {rutina_id} no encontrada"
        )
    
    session.delete(rutina)
    session.commit()
    
    return None


# Endpoints opcionales para gestión individual de ejercicios
@router.post("/{rutina_id}/ejercicios", response_model=EjercicioResponse, status_code=status.HTTP_201_CREATED)
def agregar_ejercicio(
    rutina_id: int,
    ejercicio_data: EjercicioCreate,
    session: Session = Depends(get_session)
):
    """Agregar un ejercicio a una rutina existente"""
    rutina = session.get(Rutina, rutina_id)
    if not rutina:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=f"Rutina con ID {rutina_id} no encontrada"
        )
    
    ejercicio = Ejercicio(
        **ejercicio_data.model_dump(),
        rutina_id=rutina_id
    )
    session.add(ejercicio)
    session.commit()
    session.refresh(ejercicio)
    
    return ejercicio


@router.put("/ejercicios/{ejercicio_id}", response_model=EjercicioResponse)
def actualizar_ejercicio(
    ejercicio_id: int,
    ejercicio_data: EjercicioUpdate,
    session: Session = Depends(get_session)
):
    """Actualizar un ejercicio específico"""
    ejercicio = session.get(Ejercicio, ejercicio_id)
    if not ejercicio:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=f"Ejercicio con ID {ejercicio_id} no encontrado"
        )
    
    # Actualizar solo los campos proporcionados
    update_data = ejercicio_data.model_dump(exclude_unset=True)
    for key, value in update_data.items():
        setattr(ejercicio, key, value)
    
    session.commit()
    session.refresh(ejercicio)
    
    return ejercicio


@router.delete("/ejercicios/{ejercicio_id}", status_code=status.HTTP_204_NO_CONTENT)
def eliminar_ejercicio(ejercicio_id: int, session: Session = Depends(get_session)):
    """Eliminar un ejercicio específico"""
    ejercicio = session.get(Ejercicio, ejercicio_id)
    if not ejercicio:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=f"Ejercicio con ID {ejercicio_id} no encontrado"
        )
    
    session.delete(ejercicio)
    session.commit()
    
    return None
