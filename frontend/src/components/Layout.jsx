import { AppBar, Toolbar, Typography, Container, Box } from '@mui/material';
import { Outlet, Link } from 'react-router-dom';
import FitnessCenterIcon from '@mui/icons-material/FitnessCenter';

function Layout() {
    return (
        <Box sx={{ display: 'flex', flexDirection: 'column', minHeight: '100vh' }}>
            <AppBar position="static">
                <Toolbar>
                    <FitnessCenterIcon sx={{ mr: 2 }} />
                    <Typography
                        variant="h6"
                        component={Link}
                        to="/"
                        sx={{
                            flexGrow: 1,
                            textDecoration: 'none',
                            color: 'inherit',
                        }}
                    >
                        Gestión de Rutinas de Gimnasio
                    </Typography>
                </Toolbar>
            </AppBar>

            <Container component="main" sx={{ mt: 4, mb: 4, flexGrow: 1 }}>
                <Outlet />
            </Container>

            <Box
                component="footer"
                sx={{
                    py: 3,
                    px: 2,
                    mt: 'auto',
                    borderTop: '1px solid rgba(255, 255, 255, 0.05)',
                    backgroundColor: (theme) => theme.palette.background.paper,
                }}
            >
                <Container maxWidth="sm">
                    <Typography variant="body2" color="text.secondary" align="center">
                        Sistema de Gestión de Rutinas de Gimnasio © {new Date().getFullYear()}
                    </Typography>
                </Container>
            </Box>
        </Box>
    );
}

export default Layout;
