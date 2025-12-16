import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import {
    Box,
    Button,
    Card,
    CardContent,
    CardActions,
    Typography,
    Grid,
    Alert,
    CircularProgress,
    Chip,
} from '@mui/material';
import AddIcon from '@mui/icons-material/Add';
import EditIcon from '@mui/icons-material/Edit';
import DeleteIcon from '@mui/icons-material/Delete';
import VisibilityIcon from '@mui/icons-material/Visibility';
import { rutinasAPI } from '../services/api';
import SearchBar from './SearchBar';
import ConfirmDialog from './ConfirmDialog';

function RutinaList() {
    const navigate = useNavigate();
    const [rutinas, setRutinas] = useState([]);
    const [filteredRutinas, setFilteredRutinas] = useState([]);
    const [searchTerm, setSearchTerm] = useState('');
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const [deleteDialog, setDeleteDialog] = useState({ open: false, rutina: null });

    useEffect(() => {
        loadRutinas();
    }, []);

    useEffect(() => {
        if (searchTerm.trim() === '') {
            setFilteredRutinas(rutinas);
        } else {
            const filtered = rutinas.filter((rutina) =>
                rutina.nombre.toLowerCase().includes(searchTerm.toLowerCase())
            );
            setFilteredRutinas(filtered);
        }
    }, [searchTerm, rutinas]);

    const loadRutinas = async () => {
        try {
            setLoading(true);
            setError(null);
            const data = await rutinasAPI.getAll();
            setRutinas(data);
            setFilteredRutinas(data);
        } catch (err) {
            setError('Error al cargar las rutinas. Verifica que el backend esté en ejecución.');
            console.error(err);
        } finally {
            setLoading(false);
        }
    };

    const handleDelete = async () => {
        try {
            await rutinasAPI.delete(deleteDialog.rutina.id);
            setDeleteDialog({ open: false, rutina: null });
            loadRutinas();
        } catch (err) {
            setError('Error al eliminar la rutina');
            console.error(err);
        }
    };

    const formatDate = (dateString) => {
        return new Date(dateString).toLocaleDateString('es-ES', {
            year: 'numeric',
            month: 'long',
            day: 'numeric',
        });
    };

    if (loading) {
        return (
            <Box display="flex" justifyContent="center" alignItems="center" minHeight="400px">
                <CircularProgress />
            </Box>
        );
    }

    return (
        <Box>
            <Box display="flex" justifyContent="space-between" alignItems="center" mb={3}>
                <Typography variant="h4" component="h1">
                    Mis Rutinas
                </Typography>
                <Button
                    variant="contained"
                    color="primary"
                    startIcon={<AddIcon />}
                    onClick={() => navigate('/rutinas/nueva')}
                >
                    Nueva Rutina
                </Button>
            </Box>

            {error && (
                <Alert severity="error" sx={{ mb: 3 }} onClose={() => setError(null)}>
                    {error}
                </Alert>
            )}

            <SearchBar value={searchTerm} onChange={setSearchTerm} />

            {filteredRutinas.length === 0 ? (
                <Alert severity="info">
                    {searchTerm ? 'No se encontraron rutinas con ese nombre.' : 'No hay rutinas creadas. ¡Crea tu primera rutina!'}
                </Alert>
            ) : (
                <Grid container spacing={3}>
                    {filteredRutinas.map((rutina) => (
                        <Grid item xs={12} sm={6} md={4} key={rutina.id}>
                            <Card>
                                <CardContent>
                                    <Typography variant="h6" component="h2" gutterBottom>
                                        {rutina.nombre}
                                    </Typography>
                                    <Typography variant="body2" color="text.secondary" paragraph>
                                        {rutina.descripcion || 'Sin descripción'}
                                    </Typography>
                                    <Chip
                                        label={formatDate(rutina.fecha_creacion)}
                                        size="small"
                                        variant="outlined"
                                    />
                                </CardContent>
                                <CardActions>
                                    <Button
                                        size="small"
                                        startIcon={<VisibilityIcon />}
                                        onClick={() => navigate(`/rutinas/${rutina.id}`)}
                                    >
                                        Ver
                                    </Button>
                                    <Button
                                        size="small"
                                        startIcon={<EditIcon />}
                                        onClick={() => navigate(`/rutinas/${rutina.id}/editar`)}
                                    >
                                        Editar
                                    </Button>
                                    <Button
                                        size="small"
                                        color="error"
                                        startIcon={<DeleteIcon />}
                                        onClick={() => setDeleteDialog({ open: true, rutina })}
                                    >
                                        Eliminar
                                    </Button>
                                </CardActions>
                            </Card>
                        </Grid>
                    ))}
                </Grid>
            )}

            <ConfirmDialog
                open={deleteDialog.open}
                title="Confirmar eliminación"
                message={`¿Estás seguro de que deseas eliminar la rutina "${deleteDialog.rutina?.nombre}"? Esta acción no se puede deshacer.`}
                onConfirm={handleDelete}
                onCancel={() => setDeleteDialog((prev) => ({ ...prev, open: false }))}
            />
        </Box>
    );
}

export default RutinaList;
