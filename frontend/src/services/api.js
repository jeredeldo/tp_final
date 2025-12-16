import axios from 'axios';

// Configurar la URL base de la API
const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:8000';

// Crear instancia de axios
const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Servicios para rutinas
export const rutinasAPI = {
  // Obtener todas las rutinas
  getAll: async () => {
    const response = await api.get('/api/rutinas');
    return response.data;
  },

  // Obtener una rutina por ID
  getById: async (id) => {
    const response = await api.get(`/api/rutinas/${id}`);
    return response.data;
  },

  // Buscar rutinas por nombre
  search: async (nombre) => {
    const response = await api.get('/api/rutinas/buscar', {
      params: { nombre },
    });
    return response.data;
  },

  // Crear una nueva rutina
  create: async (rutinaData) => {
    const response = await api.post('/api/rutinas', rutinaData);
    return response.data;
  },

  // Actualizar una rutina
  update: async (id, rutinaData) => {
    const response = await api.put(`/api/rutinas/${id}`, rutinaData);
    return response.data;
  },

  // Eliminar una rutina
  delete: async (id) => {
    await api.delete(`/api/rutinas/${id}`);
  },

  // Agregar ejercicio a una rutina
  addEjercicio: async (rutinaId, ejercicioData) => {
    const response = await api.post(`/api/rutinas/${rutinaId}/ejercicios`, ejercicioData);
    return response.data;
  },

  // Actualizar un ejercicio
  updateEjercicio: async (ejercicioId, ejercicioData) => {
    const response = await api.put(`/api/rutinas/ejercicios/${ejercicioId}`, ejercicioData);
    return response.data;
  },

  // Eliminar un ejercicio
  deleteEjercicio: async (ejercicioId) => {
    await api.delete(`/api/rutinas/ejercicios/${ejercicioId}`);
  },
};

export default api;
