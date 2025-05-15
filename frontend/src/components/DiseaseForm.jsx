import React, { useState } from "react";
import {
  TextField,
  Button,
  Box,
  Typography,
  Paper,
  Grid,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  Slider,
} from "@mui/material";
import axios from "axios";
import DownloadIcon from "@mui/icons-material/Download";
import { saveAs } from "file-saver";

const DiseaseForm = () => {
  const [userInfo, setUserInfo] = useState({
    name: "",
    age: "",
    gender: "",
    email: "",
  });

  // Todos los campos requeridos por los modelos
  const [symptoms, setSymptoms] = useState({
    // Diabetes
    Pregnancies: 0,
    Glucose: 0,
    BloodPressure: 0,
    SkinThickness: 0,
    Insulin: 0,
    BMI: 0,
    DiabetesPedigreeFunction: 0,
    Age: 0,

    // Cáncer
    radius_mean: 0,
    texture_mean: 0,
    perimeter_mean: 0,
    area_mean: 0,
    smoothness_mean: 0,
    compactness_mean: 0,
    concavity_mean: 0,
    concave_points_mean: 0,
    symmetry_mean: 0,
    fractal_dimension_mean: 0,

    // Enfermedad cardíaca
    age: 0,
    sex: 0,
    cp: 0,
    trestbps: 0,
    chol: 0,
    fbs: 0,
    restecg: 0,
    thalach: 0,
    exang: 0,
    oldpeak: 0,
    slope: 0,
    ca: 0,
    thal: 0,
  });

  const [predictions, setPredictions] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const handleUserInfoChange = (e) => {
    setUserInfo({
      ...userInfo,
      [e.target.name]: e.target.value,
    });
  };

  const handleSymptomsChange = (e) => {
    setSymptoms({
      ...symptoms,
      [e.target.name]: parseFloat(e.target.value) || 0,
    });
  };

  const handleSliderChange = (name) => (e, value) => {
    setSymptoms({
      ...symptoms,
      [name]: value,
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError(null);

    try {
      const response = await axios.post("http://localhost:5000/predict", {
        symptoms,
      });

      if (response.data.error) {
        throw new Error(response.data.error);
      }

      setPredictions(response.data);
    } catch (error) {
      console.error("Error al predecir:", error);
      setError(error.response?.data?.error || error.message);
    } finally {
      setLoading(false);
    }
  };

  const handleDownloadPDF = async () => {
    try {
      const response = await axios.post(
        'http://localhost:5000/generate-pdf', 
        {
          predictions,
          user_info: userInfo  // Asegúrate que coincide con el nombre en Flask
        },
        {
          responseType: 'blob',
          headers: {
            'Content-Type': 'application/json'
          }
        }
      );
  
      // Crear el Blob correctamente
      const pdfBlob = new Blob([response.data], { type: 'application/pdf' });
      saveAs(pdfBlob, 'diagnostico_medico.pdf');
      
    } catch (error) {
      console.error('Error al generar PDF:', error);
      setError('Error al generar el PDF. Verifica la consola para más detalles.');
    }
  };

  return (
    <Paper elevation={3} sx={{ padding: 4, maxWidth: 1000, margin: "auto" }}>
      <Typography variant="h4" gutterBottom align="center">
        Sistema de Predicción de Enfermedades
      </Typography>

      {error && (
        <Box
          sx={{
            backgroundColor: "#ffebee",
            padding: 2,
            borderRadius: 1,
            mb: 2,
          }}
        >
          <Typography color="error">{error}</Typography>
        </Box>
      )}

      <form onSubmit={handleSubmit}>
        {/* Sección de Información Personal */}
        <Typography variant="h6" gutterBottom sx={{ mt: 2 }}>
          Información del Paciente
        </Typography>

        <Grid container spacing={2}>
          <Grid item xs={12} sm={6}>
            <TextField
              fullWidth
              label="Nombre Completo"
              name="name"
              value={userInfo.name}
              onChange={handleUserInfoChange}
              required
            />
          </Grid>
          <Grid item xs={12} sm={6}>
            <TextField
              fullWidth
              label="Edad"
              name="age"
              type="number"
              value={userInfo.age}
              onChange={handleUserInfoChange}
              required
              inputProps={{ min: 0 }}
            />
          </Grid>
          <Grid item xs={12} sm={6}>
            <FormControl fullWidth>
              <InputLabel>Género</InputLabel>
              <Select
                name="gender"
                value={userInfo.gender}
                label="Género"
                onChange={handleUserInfoChange}
                required
              >
                <MenuItem value="male">Masculino</MenuItem>
                <MenuItem value="female">Femenino</MenuItem>
                <MenuItem value="other">Otro</MenuItem>
              </Select>
            </FormControl>
          </Grid>
          <Grid item xs={12} sm={6}>
            <TextField
              fullWidth
              label="Email"
              name="email"
              type="email"
              value={userInfo.email}
              onChange={handleUserInfoChange}
            />
          </Grid>
        </Grid>

        {/* Sección de Diabetes */}
        <Typography variant="h6" gutterBottom sx={{ mt: 4 }}>
          Factores de Riesgo para Diabetes
        </Typography>

        <Grid container spacing={2}>
          <Grid item xs={12} sm={6} md={4}>
            <Typography gutterBottom>Glucosa (mg/dL)</Typography>
            <Slider
              value={symptoms.Glucose}
              onChange={handleSliderChange("Glucose")}
              min={0}
              max={200}
              step={1}
              valueLabelDisplay="auto"
            />
            <TextField
              fullWidth
              value={symptoms.Glucose}
              onChange={handleSymptomsChange}
              name="Glucose"
              type="number"
              inputProps={{ min: 0 }}
            />
          </Grid>

          <Grid item xs={12} sm={6} md={4}>
            <Typography gutterBottom>Presión Arterial (mmHg)</Typography>
            <Slider
              value={symptoms.BloodPressure}
              onChange={handleSliderChange("BloodPressure")}
              min={0}
              max={150}
              step={1}
              valueLabelDisplay="auto"
            />
            <TextField
              fullWidth
              value={symptoms.BloodPressure}
              onChange={handleSymptomsChange}
              name="BloodPressure"
              type="number"
              inputProps={{ min: 0 }}
            />
          </Grid>

          <Grid item xs={12} sm={6} md={4}>
            <Typography gutterBottom>Índice de Masa Corporal (BMI)</Typography>
            <Slider
              value={symptoms.BMI}
              onChange={handleSliderChange("BMI")}
              min={0}
              max={50}
              step={0.1}
              valueLabelDisplay="auto"
            />
            <TextField
              fullWidth
              value={symptoms.BMI}
              onChange={handleSymptomsChange}
              name="BMI"
              type="number"
              inputProps={{ step: "0.1", min: 0 }}
            />
          </Grid>
        </Grid>

        {/* Sección de Enfermedad Cardíaca */}
        <Typography variant="h6" gutterBottom sx={{ mt: 4 }}>
          Factores de Riesgo Cardiovascular
        </Typography>

        <Grid container spacing={2}>
          <Grid item xs={12} sm={6} md={4}>
            <TextField
              fullWidth
              label="Presión Arterial en Reposo (mmHg)"
              name="trestbps"
              type="number"
              value={symptoms.trestbps}
              onChange={handleSymptomsChange}
              inputProps={{ min: 0 }}
            />
          </Grid>

          <Grid item xs={12} sm={6} md={4}>
            <TextField
              fullWidth
              label="Colesterol (mg/dL)"
              name="chol"
              type="number"
              value={symptoms.chol}
              onChange={handleSymptomsChange}
              inputProps={{ min: 0 }}
            />
          </Grid>

          <Grid item xs={12} sm={6} md={4}>
            <FormControl fullWidth>
              <InputLabel>Dolor de Pecho</InputLabel>
              <Select
                name="cp"
                value={symptoms.cp}
                label="Dolor de Pecho"
                onChange={handleSymptomsChange}
              >
                <MenuItem value={0}>Ninguno</MenuItem>
                <MenuItem value={1}>Típico</MenuItem>
                <MenuItem value={2}>Atípico</MenuItem>
                <MenuItem value={3}>No anginoso</MenuItem>
                <MenuItem value={4}>Asintomático</MenuItem>
              </Select>
            </FormControl>
          </Grid>
        </Grid>

        <Box sx={{ mt: 4, display: "flex", justifyContent: "center" }}>
          <Button
            type="submit"
            variant="contained"
            size="large"
            disabled={loading}
            sx={{ px: 5, py: 1.5 }}
          >
            {loading ? "Analizando..." : "Evaluar Riesgos"}
          </Button>
        </Box>
      </form>

      {predictions && (
        <Box sx={{ mt: 4, p: 3, border: "1px solid #ddd", borderRadius: 1 }}>
          <Typography variant="h5" gutterBottom align="center">
            Resultados del Análisis
          </Typography>

          <Grid container spacing={3}>
            <Grid item xs={12} md={4}>
              <Paper elevation={2} sx={{ p: 2, height: "100%" }}>
                <Typography variant="h6" color="primary" gutterBottom>
                  Diabetes
                </Typography>
                <Typography variant="body1">
                  Resultado:{" "}
                  <strong>
                    {predictions.diabetes?.result || "No disponible"}
                  </strong>
                </Typography>
                <Typography variant="body1">
                  Probabilidad:{" "}
                  <strong>
                    {predictions.diabetes?.probability
                      ? `${predictions.diabetes.probability.toFixed(2)}%`
                      : "No disponible"}
                  </strong>
                </Typography>
              </Paper>
            </Grid>

            <Grid item xs={12} md={4}>
              <Paper elevation={2} sx={{ p: 2, height: "100%" }}>
                <Typography variant="h6" color="primary" gutterBottom>
                  Enfermedad Cardiovascular
                </Typography>
                <Typography variant="body1">
                  Resultado:{" "}
                  <strong>
                    {predictions.heart_disease?.result || "No disponible"}
                  </strong>
                </Typography>
                <Typography variant="body1">
                  Probabilidad:{" "}
                  <strong>
                    {predictions.heart_disease?.probability
                      ? `${predictions.heart_disease.probability.toFixed(2)}%`
                      : "No disponible"}
                  </strong>
                </Typography>
              </Paper>
            </Grid>

            <Grid item xs={12} md={4}>
              <Paper elevation={2} sx={{ p: 2, height: "100%" }}>
                <Typography variant="h6" color="primary" gutterBottom>
                  Cáncer
                </Typography>
                <Typography variant="body1">
                  Resultado:{" "}
                  <strong>
                    {predictions.cancer?.result || "No disponible"}
                  </strong>
                </Typography>
                <Typography variant="body1">
                  Probabilidad:{" "}
                  <strong>
                    {predictions.cancer?.probability
                      ? `${predictions.cancer.probability.toFixed(2)}%`
                      : "No disponible"}
                  </strong>
                </Typography>
              </Paper>
            </Grid>
          </Grid>

          <Box sx={{ mt: 3, display: "flex", justifyContent: "center" }}>
            <Button
              variant="contained"
              color="success"
              onClick={handleDownloadPDF}
              startIcon={<DownloadIcon />}
              size="large"
            >
              Descargar Reporte Completo
            </Button>
          </Box>
        </Box>
      )}
    </Paper>
  );
};

export default DiseaseForm;
