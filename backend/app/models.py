from typing import Optional
from datetime import datetime
from enum import Enum
from sqlmodel import Field, SQLModel, Relationship


class DiasSemana(str, Enum):
    """Enum para los días de la semana válidos"""
    LUNES = "Lunes"
    MARTES = "Martes"
    MIERCOLES = "Miércoles"
    JUEVES = "Jueves"
    VIERNES = "Viernes"
    SABADO = "Sábado"
    DOMINGO = "Domingo"


class Ejercicio(SQLModel, table=True):
    """Modelo para ejercicios dentro de una rutina"""
    __tablename__ = "ejercicios"
    
    id: Optional[int] = Field(default=None, primary_key=True)
    nombre: str = Field(nullable=False)
    dia_semana: str = Field(nullable=False)
    series: int = Field(nullable=False, gt=0)
    repeticiones: int = Field(nullable=False, gt=0)
    peso: Optional[float] = Field(default=None, ge=0)
    notas: Optional[str] = Field(default=None)
    orden: int = Field(nullable=False, default=0)
    
    # Foreign key
    rutina_id: int = Field(foreign_key="rutinas.id", nullable=False)
    
    # Relationship
    rutina: "Rutina" = Relationship(back_populates="ejercicios")


class Rutina(SQLModel, table=True):
    """Modelo para rutinas de entrenamiento"""
    __tablename__ = "rutinas"
    
    id: Optional[int] = Field(default=None, primary_key=True)
    nombre: str = Field(nullable=False, unique=True, index=True)
    descripcion: Optional[str] = Field(default=None)
    fecha_creacion: datetime = Field(default_factory=datetime.utcnow, nullable=False)
    
    # Relationship
    ejercicios: list[Ejercicio] = Relationship(
        back_populates="rutina",
        sa_relationship_kwargs={"cascade": "all, delete-orphan"}
    )
