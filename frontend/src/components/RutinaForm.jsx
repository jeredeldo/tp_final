import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import {
    Box,
    Button,
    TextField,
    Typography,
    Paper,
    Alert,
    CircularProgress,
    Accordion,
    AccordionSummary,
    AccordionDetails,
    Grid,
    IconButton,
    MenuItem,
    Divider,
} from '@mui/material';
import ArrowBackIcon from '@mui/icons-material/ArrowBack';
import ExpandMoreIcon from '@mui/icons-material/ExpandMore';
import AddIcon from '@mui/icons-material/Add';
import DeleteIcon from '@mui/icons-material/Delete';
import SaveIcon from '@mui/icons-material/Save';
import { rutinasAPI } from '../services/api';

const DIAS_SEMANA = ['Lunes', 'Martes', 'Miércoles', 'Jueves', 'Viernes', 'Sábado', 'Domingo'];

// Prevenir caracteres inválidos en inputs numéricos
const preventInvalidNumberInput = (e, allowDecimals = false) => {
    const invalidChars = ['e', 'E', '+', '-'];
    if (!allowDecimals) {
        invalidChars.push('.');
    }
    if (invalidChars.includes(e.key)) {
        e.preventDefault();
    }
};

function RutinaForm() {
    const { id } = useParams();
    const navigate = useNavigate();
    const isEditing = Boolean(id);

    const [formData, setFormData] = useState({
        nombre: '',
        descripcion: '',
        ejercicios: [],
    });

    const [loading, setLoading] = useState(false);
    const [error, setError] = useState(null);
    const [success, setSuccess] = useState(false);
    const [validationErrors, setValidationErrors] = useState({});

    useEffect(() => {
        if (isEditing) {
            loadRutina();
        }
    }, [id]);

    const loadRutina = async () => {
        try {
            setLoading(true);
            const data = await rutinasAPI.getById(id);
            setFormData({
                nombre: data.nombre,
                descripcion: data.descripcion || '',
                ejercicios: data.ejercicios.map(ej => ({
                    ...ej,
                    notas: ej.notas || '',
                })) || [],
            });
        } catch (err) {
            setError('Error al cargar la rutina');
            console.error(err);
        } finally {
            setLoading(false);
        }
    };

    const handleInputChange = (field, value) => {
        setFormData((prev) => ({ ...prev, [field]: value }));
        // Limpiar error de validación al editar
        if (validationErrors[field]) {
            setValidationErrors((prev) => {
                const newErrors = { ...prev };
                delete newErrors[field];
                return newErrors;
            });
        }
    };

    const handleEjercicioChange = (index, field, value) => {
        const newEjercicios = [...formData.ejercicios];
        newEjercicios[index] = { ...newEjercicios[index], [field]: value };
        setFormData((prev) => ({ ...prev, ejercicios: newEjercicios }));
    };

    const addEjercicio = () => {
        const newEjercicio = {
            nombre: '',
            dia_semana: 'Lunes',
            series: 3,
            repeticiones: 10,
            peso: null,
            notas: '',
            orden: formData.ejercicios.length,
        };
        setFormData((prev) => ({
            ...prev,
            ejercicios: [...prev.ejercicios, newEjercicio],
        }));
    };

    const removeEjercicio = (index) => {
        const newEjercicios = formData.ejercicios.filter((_, i) => i !== index);
        // Reordenar los ejercicios
        newEjercicios.forEach((ej, i) => {
            ej.orden = i;
        });
        setFormData((prev) => ({ ...prev, ejercicios: newEjercicios }));
    };

    const validateForm = () => {
        const errors = {};

        if (!formData.nombre.trim()) {
            errors.nombre = 'El nombre es requerido';
        }

        formData.ejercicios.forEach((ejercicio, index) => {
            if (!ejercicio.nombre.trim()) {
                errors[`ejercicio_${index}_nombre`] = 'El nombre del ejercicio es requerido';
            }
            if (ejercicio.series <= 0) {
                errors[`ejercicio_${index}_series`] = 'Las series deben ser mayor a 0';
            }
            if (ejercicio.repeticiones <= 0) {
                errors[`ejercicio_${index}_repeticiones`] = 'Las repeticiones deben ser mayor a 0';
            }
            if (ejercicio.peso !== null && ejercicio.peso < 0) {
                errors[`ejercicio_${index}_peso`] = 'El peso no puede ser negativo';
            }
        });

        setValidationErrors(errors);
        return Object.keys(errors).length === 0;
    };

    const handleSubmit = async (e) => {
        e.preventDefault();

        if (!validateForm()) {
            setError('Por favor corrige los errores en el formulario');
            return;
        }

        try {
            setLoading(true);
            setError(null);

            // Preparar datos para enviar
            const dataToSend = {
                nombre: formData.nombre.trim(),
                descripcion: formData.descripcion.trim() || null,
                ejercicios: formData.ejercicios.map((ej) => ({
                    nombre: ej.nombre.trim(),
                    dia_semana: ej.dia_semana,
                    series: parseInt(ej.series),
                    repeticiones: parseInt(ej.repeticiones),
                    peso: ej.peso ? parseFloat(ej.peso) : null,
                    notas: (ej.notas || '').trim() || null,
                    orden: ej.orden,
                })),
            };

            if (isEditing) {
                await rutinasAPI.update(id, dataToSend);
            } else {
                await rutinasAPI.create(dataToSend);
            }

            setSuccess(true);
            setTimeout(() => {
                navigate('/');
            }, 1500);
        } catch (err) {
            if (err.response?.data?.detail) {
                setError(err.response.data.detail);
            } else {
                setError('Error al guardar la rutina');
            }
            console.error(err);
        } finally {
            setLoading(false);
        }
    };

    const getEjerciciosPorDia = () => {
        const ejerciciosPorDia = {};
        DIAS_SEMANA.forEach((dia) => {
            ejerciciosPorDia[dia] = formData.ejercicios
                .map((ej, index) => ({ ...ej, originalIndex: index }))
                .filter((ej) => ej.dia_semana === dia);
        });
        return ejerciciosPorDia;
    };

    if (loading && isEditing && !formData.nombre) {
        return (
            <Box display="flex" justifyContent="center" alignItems="center" minHeight="400px">
                <CircularProgress />
            </Box>
        );
    }

    const ejerciciosPorDia = getEjerciciosPorDia();

    return (
        <Box>
            <Box display="flex" justifyContent="space-between" alignItems="center" mb={3}>
                <Button startIcon={<ArrowBackIcon />} onClick={() => navigate('/')}>
                    Volver
                </Button>
            </Box>

            <Paper sx={{ p: 3 }}>
                <Typography variant="h4" component="h1" gutterBottom>
                    {isEditing ? 'Editar Rutina' : 'Nueva Rutina'}
                </Typography>

                {error && (
                    <Alert severity="error" sx={{ mb: 3 }} onClose={() => setError(null)}>
                        {error}
                    </Alert>
                )}

                {success && (
                    <Alert severity="success" sx={{ mb: 3 }}>
                        Rutina guardada exitosamente. Redirigiendo...
                    </Alert>
                )}

                <form onSubmit={handleSubmit}>
                    <Grid container spacing={3}>
                        <Grid item xs={12}>
                            <TextField
                                fullWidth
                                label="Nombre de la rutina"
                                required
                                value={formData.nombre}
                                onChange={(e) => handleInputChange('nombre', e.target.value)}
                                error={Boolean(validationErrors.nombre)}
                                helperText={validationErrors.nombre}
                                disabled={loading}
                            />
                        </Grid>

                        <Grid item xs={12}>
                            <TextField
                                fullWidth
                                label="Descripción"
                                multiline
                                rows={3}
                                value={formData.descripcion}
                                onChange={(e) => handleInputChange('descripcion', e.target.value)}
                                disabled={loading}
                            />
                        </Grid>

                        <Grid item xs={12}>
                            <Divider sx={{ my: 2 }} />
                            <Box display="flex" justifyContent="space-between" alignItems="center" mb={2}>
                                <Typography variant="h6">Ejercicios</Typography>
                                <Button
                                    variant="outlined"
                                    startIcon={<AddIcon />}
                                    onClick={addEjercicio}
                                    disabled={loading}
                                >
                                    Agregar Ejercicio
                                </Button>
                            </Box>

                            {formData.ejercicios.length === 0 ? (
                                <Alert severity="info">
                                    No hay ejercicios agregados. Haz clic en "Agregar Ejercicio" para comenzar.
                                </Alert>
                            ) : (
                                DIAS_SEMANA.map((dia) => {
                                    const ejerciciosDia = ejerciciosPorDia[dia];
                                    if (ejerciciosDia.length === 0) return null;

                                    return (
                                        <Accordion key={dia} defaultExpanded>
                                            <AccordionSummary expandIcon={<ExpandMoreIcon />}>
                                                <Typography variant="h6">
                                                    {dia} ({ejerciciosDia.length} ejercicio{ejerciciosDia.length !== 1 ? 's' : ''})
                                                </Typography>
                                            </AccordionSummary>
                                            <AccordionDetails>
                                                <Grid container spacing={2}>
                                                    {ejerciciosDia.map((ejercicio) => (
                                                        <Grid item xs={12} key={ejercicio.originalIndex}>
                                                            <Paper variant="outlined" sx={{ p: 2 }}>
                                                                <Grid container spacing={2}>
                                                                    <Grid item xs={12} sm={6}>
                                                                        <TextField
                                                                            fullWidth
                                                                            label="Nombre del ejercicio"
                                                                            required
                                                                            value={ejercicio.nombre}
                                                                            onChange={(e) =>
                                                                                handleEjercicioChange(ejercicio.originalIndex, 'nombre', e.target.value)
                                                                            }
                                                                            error={Boolean(validationErrors[`ejercicio_${ejercicio.originalIndex}_nombre`])}
                                                                            helperText={validationErrors[`ejercicio_${ejercicio.originalIndex}_nombre`]}
                                                                            disabled={loading}
                                                                        />
                                                                    </Grid>

                                                                    <Grid item xs={12} sm={6}>
                                                                        <TextField
                                                                            fullWidth
                                                                            select
                                                                            label="Día de la semana"
                                                                            value={ejercicio.dia_semana}
                                                                            onChange={(e) =>
                                                                                handleEjercicioChange(ejercicio.originalIndex, 'dia_semana', e.target.value)
                                                                            }
                                                                            disabled={loading}
                                                                        >
                                                                            {DIAS_SEMANA.map((d) => (
                                                                                <MenuItem key={d} value={d}>
                                                                                    {d}
                                                                                </MenuItem>
                                                                            ))}
                                                                        </TextField>
                                                                    </Grid>

                                                                    <Grid item xs={12} sm={4}>
                                                                        <TextField
                                                                            fullWidth
                                                                            type="number"
                                                                            label="Series"
                                                                            required
                                                                            value={ejercicio.series}
                                                                            onChange={(e) =>
                                                                                handleEjercicioChange(ejercicio.originalIndex, 'series', e.target.value)
                                                                            }
                                                                            error={Boolean(validationErrors[`ejercicio_${ejercicio.originalIndex}_series`])}
                                                                            helperText={validationErrors[`ejercicio_${ejercicio.originalIndex}_series`]}
                                                                            disabled={loading}
                                                                            inputProps={{ min: 1 }}
                                            onKeyDown={(e) => preventInvalidNumberInput(e, false)}
                                                                        />
                                                                    </Grid>

                                                                    <Grid item xs={12} sm={4}>
                                                                        <TextField
                                                                            fullWidth
                                                                            type="number"
                                                                            label="Repeticiones"
                                                                            required
                                                                            value={ejercicio.repeticiones}
                                                                            onChange={(e) =>
                                                                                handleEjercicioChange(ejercicio.originalIndex, 'repeticiones', e.target.value)
                                                                            }
                                                                            error={Boolean(validationErrors[`ejercicio_${ejercicio.originalIndex}_repeticiones`])}
                                                                            helperText={validationErrors[`ejercicio_${ejercicio.originalIndex}_repeticiones`]}
                                                                            disabled={loading}
                                                                            inputProps={{ min: 1 }}
                                            onKeyDown={(e) => preventInvalidNumberInput(e, false)}
                                                                        />
                                                                    </Grid>

                                                                    <Grid item xs={12} sm={4}>
                                                                        <TextField
                                                                            fullWidth
                                                                            type="number"
                                                                            label="Peso (kg)"
                                                                            value={ejercicio.peso || ''}
                                                                            onChange={(e) =>
                                                                                handleEjercicioChange(ejercicio.originalIndex, 'peso', e.target.value || null)
                                                                            }
                                                                            error={Boolean(validationErrors[`ejercicio_${ejercicio.originalIndex}_peso`])}
                                                                            helperText={validationErrors[`ejercicio_${ejercicio.originalIndex}_peso`]}
                                                                            disabled={loading}
                                                                            inputProps={{ min: 0, step: 0.5 }}
                                            onKeyDown={(e) => preventInvalidNumberInput(e, true)}
                                                                        />
                                                                    </Grid>

                                                                    <Grid item xs={12}>
                                                                        <TextField
                                                                            fullWidth
                                                                            label="Notas"
                                                                            multiline
                                                                            rows={2}
                                                                            value={ejercicio.notas}
                                                                            onChange={(e) =>
                                                                                handleEjercicioChange(ejercicio.originalIndex, 'notas', e.target.value)
                                                                            }
                                                                            disabled={loading}
                                                                        />
                                                                    </Grid>

                                                                    <Grid item xs={12}>
                                                                        <Box display="flex" justifyContent="flex-end">
                                                                            <IconButton
                                                                                color="error"
                                                                                onClick={() => removeEjercicio(ejercicio.originalIndex)}
                                                                                disabled={loading}
                                                                            >
                                                                                <DeleteIcon />
                                                                            </IconButton>
                                                                        </Box>
                                                                    </Grid>
                                                                </Grid>
                                                            </Paper>
                                                        </Grid>
                                                    ))}
                                                </Grid>
                                            </AccordionDetails>
                                        </Accordion>
                                    );
                                })
                            )}
                        </Grid>

                        <Grid item xs={12}>
                            <Box display="flex" gap={2} justifyContent="flex-end">
                                <Button variant="outlined" onClick={() => navigate('/')} disabled={loading}>
                                    Cancelar
                                </Button>
                                <Button
                                    type="submit"
                                    variant="contained"
                                    startIcon={<SaveIcon />}
                                    disabled={loading}
                                >
                                    {loading ? 'Guardando...' : 'Guardar Rutina'}
                                </Button>
                            </Box>
                        </Grid>
                    </Grid>
                </form>
            </Paper>
        </Box>
    );
}

export default RutinaForm;
