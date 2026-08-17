import { useState } from 'react';
import { useNavigate, Link } from 'react-router';
import { useAuth } from '../AuthContext';

import Stack from '@mui/material/Stack';
import TextField from '@mui/material/TextField';
import Button from '@mui/material/Button';
import Typography from '@mui/material/Typography';

function LoginPage() {
    const navigate = useNavigate();
    const { loginUser } = useAuth();
    const [email, setEmail ] = useState('');
    const [password, setPassword ] = useState('');
    const [error, setError] = useState('');

    function handleSubmit(e) {
        e.preventDefault();
        const { user, error } = loginUser(email, password);
        if(error) {
            setError(error);
            return;
        }

        navigate('/otp', { state: { email } });
    }

    return (
        <Stack
            component="form"
            sx={{ 
                '& > :not(style)': { m: 1, width: '25ch' },        
                display: 'flex',
                justifyContent: 'center',
                alignItems: 'center',
                minHeight: '100vh',
            }}
            
            autoComplete="off"
            onSubmit={handleSubmit}
        >
            <Typography variant="h4" sx={{ textAlign: 'center' }}>Log in</Typography>
            <TextField label="Email" variant="outlined" type="email" value={email} onChange={(e) => {setError(''); setEmail(e.target.value)}}/>
            <TextField label="Password" variant="outlined"  type='password' value={password} onChange={(e) => {setError(''); setPassword(e.target.value)}}/>
            {error && <Typography variant="body1" sx={{ color: 'red', textAlign: 'center' }}>Error: {error}</Typography>}
            <Button variant="contained" type="submit">Log in</Button>
            <Typography variant="body1" sx={{ textAlign: 'center' }}>Don't have an account? <Link component={Link} to="/signup">Sign up</Link></Typography>
        </Stack>
    );
}

export default LoginPage;