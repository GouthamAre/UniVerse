import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';
import Login from './pages/Login';
import SignUp from './pages/SignUp';
import StudentDashboard from './pages/StudentDashboard';
import FacultyDashboard from './pages/FacultyDashboard';
import { ThemeProvider } from '@mui/material/styles';
import theme from './theme/theme';

function App() {
  return (
    <ThemeProvider theme={theme}>
      <AuthProvider>
        <BrowserRouter>
          <Routes>
            <Route path="/login" element={<Login />} />
            <Route path="/signup" element={<SignUp />} />
            <Route path="/*" element={<PrivateRoute />} /> {/* Allow nested routes */}
          </Routes>
        </BrowserRouter>
      </AuthProvider>
    </ThemeProvider>
  );
}

function PrivateRoute() {
  const { currentUser, loading } = useAuth();

  if (loading) {
    return <div>Loading...</div>; // Or a spinner
  }

  if (!currentUser) {
    return <Navigate to="/login" />;
  }

  // This logic will be improved later to differentiate between roles
  const isStudent = currentUser.email.includes('student');

  if (isStudent) {
    // For now, any path for a student renders the main dashboard.
    // We can add more specific student routes later.
    return <StudentDashboard />;
  } else {
    // The FacultyDashboard component has its own internal <Routes>
    return <FacultyDashboard />;
  }
}

export default App;
