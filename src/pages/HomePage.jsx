import { useAuth } from '../AuthContext';

import Stack from '@mui/material/Stack';
import Button from '@mui/material/Button';
import Typography from '@mui/material/Typography';

function HomePage() {
    const { session, setSession } = useAuth();

    function handleClick(e) {
        console.log("clicked");
    }

    function handleLogout(e) {
        setSession(null);
    }

    return (
        <Stack
            sx={{ 
                '& > :not(style)': { m: 1, width: '25ch' },        
                display: 'flex',
                justifyContent: 'center',
                alignItems: 'center',
                minHeight: '100vh',
            }}
        >
            <Typography variant="h4" sx={{ textAlign: 'center' }}>Welcome, {session.name}</Typography>
            <Typography variant="h4" sx={{ textAlign: 'center' }}>Role: {session.role}</Typography>
            <Button variant="contained" type="button" onClick={handleClick} disabled={!(session.role === 'admin')}>Edit</Button>
            <Button variant="contained" type="button" onClick={handleLogout}>Logout</Button>
        </Stack>
        
    );
}

export default HomePage;