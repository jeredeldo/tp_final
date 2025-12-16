import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import {
    Box,
    Button,
    Typography,
    Paper,
    Divider,
    Alert,
    CircularProgress,
    Chip,
    Grid,
    Card,
    CardContent,
} from '@mui/material';
import ArrowBackIcon from '@mui/icons-material/ArrowBack';
import EditIcon from '@mui/icons-material/Edit';
import DeleteIcon from '@mui/icons-material/Delete';
import FitnessCenterIcon from '@mui/icons-material/FitnessCenter';
import { rutinasAPI } from '../services/api';
import ConfirmDialog from './ConfirmDialog';

const DIAS_SEMANA = ['Lunes', 'Martes', 'Miércoles', 'Jueves', 'Viernes', 'Sábado', 'Domingo'];

function RutinaDetail() {
    const { id } = useParams();
    const navigate = useNavigate();
    const [rutina, setRutina] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const [deleteDialog, setDeleteDialog] = useState(false);

    useEffect(() => {
        loadRutina();
    }, [id]);

    const loadRutina = async () => {
        try {
            setLoading(true);
            setError(null);
            const data = await rutinasAPI.getById(id);
            setRutina(data);
        } catch (err) {
            setError('Error al cargar la rutina');
            console.error(err);
        } finally {
            setLoading(false);
        }
    };

    const handleDelete = async () => {
        try {
            await rutinasAPI.delete(id);
            navigate('/');
        } catch (err) {
            setError('Error al eliminar la rutina');
            console.error(err);
        }
    };

    const getEjerciciosPorDia = () => {
        if (!rutina || !rutina.ejercicios) return {};

        const ejerciciosPorDia = {};
        rutina.ejercicios.forEach((ejercicio) => {
            if (!ejerciciosPorDia[ejercicio.dia_semana]) {
                ejerciciosPorDia[ejercicio.dia_semana] = [];
            }
            ejerciciosPorDia[ejercicio.dia_semana].push(ejercicio);
        });

        // Ordenar ejercicios por orden dentro de cada día
        Object.keys(ejerciciosPorDia).forEach((dia) => {
            ejerciciosPorDia[dia].sort((a, b) => a.orden - b.orden);
        });

        return ejerciciosPorDia;
    };

    const formatDate = (dateString) => {
        return new Date(dateString).toLocaleDateString('es-ES', {
            year: 'numeric',
            month: 'long',
            day: 'numeric',
            hour: '2-digit',
            minute: '2-digit',
        });
    };

    if (loading) {
        return (
            <Box display="flex" justifyContent="center" alignItems="center" minHeight="400px">
                <CircularProgress />
            </Box>
        );
    }

    if (error || !rutina) {
        return (
            <Box>
                <Alert severity="error">{error || 'Rutina no encontrada'}</Alert>
                <Button startIcon={<ArrowBackIcon />} onClick={() => navigate('/')} sx={{ mt: 2 }}>
                    Volver
                </Button>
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
                <Box>
                    <Button
                        variant="outlined"
                        startIcon={<EditIcon />}
                        onClick={() => navigate(`/rutinas/${id}/editar`)}
                        sx={{ mr: 1 }}
                    >
                        Editar
                    </Button>
                    <Button
                        variant="outlined"
                        color="error"
                        startIcon={<DeleteIcon />}
                        onClick={() => setDeleteDialog(true)}
                    >
                        Eliminar
                    </Button>
                </Box>
            </Box>

            <Paper sx={{ p: 3, mb: 3 }}>
                <Typography variant="h4" component="h1" gutterBottom>
                    {rutina.nombre}
                </Typography>
                <Typography variant="body1" color="text.secondary" paragraph>
                    {rutina.descripcion || 'Sin descripción'}
                </Typography>
                <Chip label={`Creada: ${formatDate(rutina.fecha_creacion)}`} variant="outlined" />
            </Paper>

            <Typography variant="h5" gutterBottom sx={{ mt: 4, mb: 2 }}>
                Ejercicios por día
            </Typography>

            {Object.keys(ejerciciosPorDia).length === 0 ? (
                <Alert severity="info">Esta rutina no tiene ejercicios asignados.</Alert>
            ) : (
                <Grid container spacing={2}>
                    {DIAS_SEMANA.filter((dia) => ejerciciosPorDia[dia]).map((dia) => (
                        <Grid item xs={12} key={dia}>
                            <Card>
                                <CardContent>
                                    <Typography variant="h6" gutterBottom color="primary">
                                        {dia}
                                    </Typography>
                                    <Divider sx={{ mb: 2 }} />
                                    {ejerciciosPorDia[dia].map((ejercicio, index) => (
                                        <Box key={ejercicio.id} sx={{ mb: 2 }}>
                                            <Box display="flex" alignItems="center" gap={1}>
                                                <FitnessCenterIcon color="action" fontSize="small" />
                                                <Typography variant="subtitle1" fontWeight="bold">
                                                    {ejercicio.nombre}
                                                </Typography>
                                            </Box>
                                            <Typography variant="body2" color="text.secondary">
                                                {ejercicio.series} series × {ejercicio.repeticiones} repeticiones
                                                {ejercicio.peso && ` - ${ejercicio.peso} kg`}
                                            </Typography>
                                            {ejercicio.notas && (
                                                <Typography variant="body2" color="text.secondary" fontStyle="italic">
                                                    Notas: {ejercicio.notas}
                                                </Typography>
                                            )}
                                            {index < ejerciciosPorDia[dia].length - 1 && <Divider sx={{ mt: 2 }} />}
                                        </Box>
                                    ))}
                                </CardContent>
                            </Card>
                        </Grid>
                    ))}
                </Grid>
            )}

            <ConfirmDialog
                open={deleteDialog}
                title="Confirmar eliminación"
                message={`¿Estás seguro de que deseas eliminar la rutina "${rutina.nombre}"? Esta acción no se puede deshacer.`}
                onConfirm={handleDelete}
                onCancel={() => setDeleteDialog(false)}
            />
        </Box>
    );
}

export default RutinaDetail;
