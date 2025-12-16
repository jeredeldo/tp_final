from typing import Optional
from pydantic import BaseModel, Field, field_validator
from datetime import datetime
from app.models import DiasSemana


# Ejercicio Schemas
class EjercicioBase(BaseModel):
    """Base schema para ejercicios"""
    nombre: str = Field(..., min_length=1, description="Nombre del ejercicio")
    dia_semana: str = Field(..., description="Día de la semana")
    series: int = Field(..., gt=0, description="Número de series")
    repeticiones: int = Field(..., gt=0, description="Número de repeticiones")
    peso: Optional[float] = Field(None, ge=0, description="Peso en kilogramos")
    notas: Optional[str] = Field(None, description="Notas adicionales")
    orden: int = Field(default=0, ge=0, description="Orden del ejercicio en el día")
    
    @field_validator('dia_semana')
    @classmethod
    def validar_dia_semana(cls, v: str) -> str:
        """Valida que el día de la semana sea válido"""
        dias_validos = [dia.value for dia in DiasSemana]
        if v not in dias_validos:
            raise ValueError(f'Día de la semana debe ser uno de: {", ".join(dias_validos)}')
        return v


class EjercicioCreate(EjercicioBase):
    """Schema para crear un ejercicio"""
    pass


class EjercicioUpdate(BaseModel):
    """Schema para actualizar un ejercicio"""
    nombre: Optional[str] = Field(None, min_length=1)
    dia_semana: Optional[str] = None
    series: Optional[int] = Field(None, gt=0)
    repeticiones: Optional[int] = Field(None, gt=0)
    peso: Optional[float] = Field(None, ge=0)
    notas: Optional[str] = None
    orden: Optional[int] = Field(None, ge=0)
    
    @field_validator('dia_semana')
    @classmethod
    def validar_dia_semana(cls, v: Optional[str]) -> Optional[str]:
        """Valida que el día de la semana sea válido"""
        if v is not None:
            dias_validos = [dia.value for dia in DiasSemana]
            if v not in dias_validos:
                raise ValueError(f'Día de la semana debe ser uno de: {", ".join(dias_validos)}')
        return v


class EjercicioResponse(EjercicioBase):
    """Schema para respuesta de ejercicio"""
    id: int
    rutina_id: int
    
    class Config:
        from_attributes = True


# Rutina Schemas
class RutinaBase(BaseModel):
    """Base schema para rutinas"""
    nombre: str = Field(..., min_length=1, description="Nombre de la rutina")
    descripcion: Optional[str] = Field(None, description="Descripción de la rutina")


class RutinaCreate(RutinaBase):
    """Schema para crear una rutina con ejercicios"""
    ejercicios: list[EjercicioCreate] = Field(default=[], description="Lista de ejercicios")


class RutinaUpdate(BaseModel):
    """Schema para actualizar una rutina"""
    nombre: Optional[str] = Field(None, min_length=1)
    descripcion: Optional[str] = None
    ejercicios: Optional[list[EjercicioCreate]] = None


class RutinaResponse(RutinaBase):
    """Schema para respuesta de rutina sin ejercicios (para listados)"""
    id: int
    fecha_creacion: datetime
    
    class Config:
        from_attributes = True


class RutinaDetailResponse(RutinaResponse):
    """Schema para respuesta detallada de rutina con ejercicios"""
    ejercicios: list[EjercicioResponse] = []
    
    class Config:
        from_attributes = True
