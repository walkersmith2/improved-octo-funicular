import { useState, useEffect, Fragment } from 'react';
import { useLocation, useNavigate, Link } from 'react-router';
import { useAuth } from '../AuthContext';

import Stack from '@mui/material/Stack';
import TextField from '@mui/material/TextField';
import Button from '@mui/material/Button';
import Typography from '@mui/material/Typography';
import IconButton from '@mui/material/IconButton';
import Snackbar from '@mui/material/Snackbar';
import { MuiOtpInput } from 'mui-one-time-password-input';

import CloseIcon from '@mui/icons-material/Close';

function OtpPage() {
  const location = useLocation();
  const navigate = useNavigate();
  const { session, setSession, loading, users, otp, verifyOtp, resetOtp } = useAuth();
  const { email } = location.state || {};
  const [otpInput, setOtpInput] = useState('');
  const [openOtpNotif, setOpenOtpNotif] = useState(true);
  const [error, setError] = useState('');
  

  useEffect(() => {
    resetOtp();
    if(!email) {
      navigate('/login');
    }
  },[]);


  const handleClose = (event, reason) => {
    if (reason === 'clickaway') {
      return;
    }

    setOpenOtpNotif(false);
  };

  function handleSubmit(otpInput) {
    const user = users.find((user) => user.email === email);
    if (!user) {
      setError("Session expired, please log in again");
      return;
    }
    if(verifyOtp(otpInput)) {
      setSession({
        userId: user.id,
        name: user.name,
        role: user.role,
      });
      navigate('/');
      return;
    }
    setError("Incorrect OTP");
  }


  const action = (
    <Fragment>
      <IconButton
        size="small"
        aria-label="close"
        color="inherit"
        onClick={handleClose}
      >
        <CloseIcon fontSize="small" />
      </IconButton>
    </Fragment>
  );

  return (
    <>
      <Stack
        sx={{ 
          '& > :not(style)': { m: 1,  },        
          display: 'flex',
          justifyContent: 'center',
          alignItems: 'center',
          minHeight: '100vh',
        }}
        noValidate
        autoComplete="off"
      >
        <Typography variant="h4" sx={{ textAlign: 'center' }}>Enter OTP</Typography>
        <MuiOtpInput
          length={6}
          autoFocus
          onComplete={handleSubmit}
          value={otpInput}
          onChange={(newValue) => setOtpInput(newValue)}
          TextFieldsProps={{
            sx: {
              width: '3rem',
              '& .MuiInputBase-input': {
                fontSize: '1.5rem',
                padding: '0.75rem 0',
                textAlign: 'center',
              },
            },
          }}
        />
        {error &&  <Typography variant="body1" sx={{ textAlign: 'center', color: 'red' }}>Error: {error}</Typography>}
        <Typography variant="body1" sx={{ textAlign: 'center' }}><Link component={Link} to="/login">Back to login</Link></Typography>
        
      </Stack>
      <div>
        <Snackbar
          open={openOtpNotif}
          onClose={handleClose}
          message={`OTP: ${otp}`}
          action={action}
        />
      </div>
    </>
  );
}

export default OtpPage;
