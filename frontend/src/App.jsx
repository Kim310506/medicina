import React from 'react';
import { Container, CssBaseline } from '@mui/material';
import DiseaseForm from './components/DiseaseForm';

function App() {
  return (
    <>
      <CssBaseline />
      <Container maxWidth="lg" sx={{ py: 4 }}>
        <DiseaseForm />
      </Container>
    </>
  );
}

export default App;