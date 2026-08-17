import { createContext, useContext, useState } from 'react';

const AuthContext = createContext();

export function AuthProvider({ children }) {
  const [session, setSession] = useState(null);
  const [loading, setLoading] = useState(false);
  const [otp, setOtp] = useState();
  // mock user table
  const [users, setUsers] = useState([
    {
        id: 1,
        email: 'admin@email.com',
        password: 'pw',
        name: 'Admin Joe',
        role: 'admin',
    },
    {
        id: 2,
        email: 'user@email.com',
        password: 'pw',
        name: 'User Bob',
        role: 'user',
    }
  ]);

  function generateOtp() {
    return Math.floor(100000 + Math.random() * 900000).toString();
  }

  function resetOtp() {
    const newOtp = generateOtp();
    setOtp(newOtp);
    return newOtp;
  }

  function loginUser(email, password) {
      const user = users.find(user => user.email === email && user.password === password);
      if(user) {
          return {user: user, error: null};
      }
      return {user: null, error: 'Invalid email or password'};
  }

  function signUpUser(email, password) {
    const user = users.find(user => user.email === email);
    if(user) {
        return {result: false, error: 'Email already taken'};
    }
    return {result: true, error: null};
  }

  function verifyOtp(inputOtp) {
    console.log("input:", inputOtp);
    return inputOtp === otp;
  }

  return (
    <AuthContext.Provider value={{ session, setSession, loading, users, loginUser, signUpUser, otp, verifyOtp, resetOtp }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  return useContext(AuthContext);
}