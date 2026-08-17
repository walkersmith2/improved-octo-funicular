import { useState } from 'react';
import { useNavigate, Link } from 'react-router';
import { useAuth } from '../AuthContext';

import Stack from '@mui/material/Stack';
import TextField from '@mui/material/TextField';
import Button from '@mui/material/Button';
import Typography from '@mui/material/Typography';

function SignUpPage() {
    const { signUpUser } = useAuth();
    const [email, setEmail ] = useState('');
    const [password, setPassword ] = useState('');
    const [confirmPassword, setConfirmPassword ] = useState('');
    const [error, setError] = useState('');
    const navigate = useNavigate();

    function handleSubmit(e) {
        e.preventDefault();
        setError('');
        if(password !== confirmPassword) {
            setError('Password and Confirm Password fields must match.')
            return;
        }
        const { result, error } = signUpUser(email, password);
        if(error) {
            setError(error);
            return;
        }
        navigate('/login');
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
            <Typography variant="h4" sx={{ textAlign: 'center' }}>Sign Up</Typography>
            <TextField label="Email" variant="outlined" type="email" value={email} onChange={(e) => {setError(''); setEmail(e.target.value)}} />
            <TextField label="Password" variant="outlined"  type='password' value={password} onChange={(e) => {setError(''); setPassword(e.target.value)}}/>
            <TextField label="Confirm Password" variant="outlined"  type='password' value={confirmPassword} onChange={(e) => {setError(''); setConfirmPassword(e.target.value)}}/>
            {error && <Typography variant="body1" sx={{ color: 'red', textAlign: 'center' }}>Error: {error}</Typography>}
            <Button variant="contained" type="submit">Sign Up</Button>
            <Typography variant="body1" sx={{ textAlign: 'center' }}><Link component={Link} to="/login">Back to login</Link></Typography>
        </Stack>
    );
}

export default SignUpPage;