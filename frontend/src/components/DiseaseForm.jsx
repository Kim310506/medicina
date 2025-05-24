import React, { useState,useEffect} from "react";
import DiseaseChart from './DiseaseChart';
import RecoveryChart from './RecoveryChart'; 
import {
  TextField,
  Button,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Box,
  Typography,
  Paper,
  Grid,
  FormControl,
  RadioGroup,
  FormControlLabel,
  InputLabel,
  Select,
  Radio,
  MenuItem,
  Slider,
} from "@mui/material";
import axios from "axios";
import DownloadIcon from "@mui/icons-material/Download";
import { saveAs } from "file-saver";
import ReactApexChart from "react-apexcharts";

const DiseaseForm = () => {
  const [imgUrl, setImgUrl] = useState(null);
  const [openModal, setOpenModal] = useState(null); // 'diabetes' | 'heart' | 'cancer' | null

  const abrirModal = (tipo) => setOpenModal(tipo);
  const cerrarModal = () => setOpenModal(null);

  const [userInfo, setUserInfo] = useState({
    name: "",
    sex: 0,
    email: "",
  });

  // Todos los campos requeridos por los modelos
 const [symptoms, setSymptoms] = useState({
  // Diabetes
  Glucose: 0,
  BloodPressure: 0,
  peso: 0,
  estatura: 0,
  BMI: 0,
  Pregnancies: 0,
  SkinThickness: 0,
  Insulin: 0,
  DiabetesPedigreeFunction: 0,

  // Cáncer de mama (según datos previos)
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
  // Enfermedad Cardiaca
  fbs: 0,
  restecg: 0,
  thalach: 0,
  exang: 0,
  oldpeak: 0,
  slope: 0,
  ca: 0,
  trestbps: 0,
  chol: 0,
  cp: 0,
  thal:0,
});



  const handleChange = (e) => {
    const { name, value } = e.target;
    setSymptoms((prev) => ({ ...prev, [name]: value }));
  };
  const [predictions, setPredictions] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const handleUserInfoChange = (event) => {
  const { name, value } = event.target;

  setUserInfo((prev) => ({
    ...prev,
    [name]: value,
  }));

  // Si el género se cambia a masculino (1), poner embarazos en 0
  if (name === "sex" && parseInt(value) === 1) {
    setSymptoms((prev) => ({
      ...prev,
      Pregnancies: 0,
    }));
  }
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
 

  const enviarFormulario = async () => {
    const response = await fetch('https://medicina-v7gn.onrender.com/predict', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        symptoms: { /* tus datos */ },
        userInfo: { /* tu info */ }
      })
    });

    const data = await response.json();
    setPredictions(data); // contiene: { diabetes: 0.76, cancer: 0.43, heart_disease: 0.67 }
  };
function actualizarGrafico(symptoms, userInfo) {
  fetch('https://medicina-v7gn.onrender.com/recovery_plot', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ symptoms, userInfo }),
  })
  .then(res => res.blob())
  .then(blob => {
    const url = URL.createObjectURL(blob);
    setImgUrl(url);  // Guarda la URL en estado React
  })
  .catch(err => console.error('Error al cargar gráfico:', err));
}
  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError(null);

    try {
      const response = await axios.post("https://medicina-v7gn.onrender.com/predict", {
        symptoms,
        userInfo,
      });
      actualizarGrafico(symptoms, userInfo);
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
useEffect(() => {
  const { peso, estatura } = symptoms;
  if (peso && estatura && estatura > 0) {
    const bmiCalculado = parseFloat(peso) / (parseFloat(estatura) * parseFloat(estatura));
    setSymptoms((prev) => ({
      ...prev,
      BMI: parseFloat(bmiCalculado.toFixed(1)),
    }));
  }
}, [symptoms.peso, symptoms.estatura]);

  const handleDownloadPDF = async () => {
    try {
      const response = await axios.post(
        'https://medicina-v7gn.onrender.com/generate-pdf', 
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
  <FormControl fullWidth sx={{ minWidth: 250 }}>
    <InputLabel>Género</InputLabel>
    <Select
      name="sex"
      value={userInfo.gender}
      label="Género"
      onChange={handleUserInfoChange}
      required
    >
      <MenuItem value={1}>Masculino</MenuItem>
      <MenuItem value={0}>Femenino</MenuItem>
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
              max={500}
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
              max={200}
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
  <TextField
  label="Peso (kg)"
    fullWidth
    value={symptoms.peso}
    onChange={handleSymptomsChange}
    name="peso"
    type="number"
    inputProps={{ step: "0.1", min: 0 }}
  />
</Grid>

<Grid item xs={12} sm={6} md={4}>
  <TextField
  label="Estatura (m)"
    fullWidth
    value={symptoms.estatura}
    onChange={handleSymptomsChange}
    name="estatura"
    type="number"
    inputProps={{ step: "0.01", min: 0 }}
  />
</Grid>

          <Grid item xs={12} sm={6} md={4}>
  <Typography gutterBottom>Índice de Masa Corporal (BMI)</Typography>
  <Slider
    value={symptoms.BMI}
    min={0}
    max={50}
    step={0.1}
    valueLabelDisplay="auto"
    disabled
  />
  <TextField
    fullWidth
    value={symptoms.BMI}
    name="BMI"
    type="number"
    inputProps={{ step: "0.1", min: 0 }}
    disabled
  />
</Grid>

          {userInfo.sex === 0 && (
  <Grid item xs={12} sm={6} md={4}>
    <TextField
      fullWidth
      label="Número de Embarazos"
      name="Pregnancies"
      type="number"
      value={symptoms.Pregnancies}
      onChange={handleSymptomsChange}
      inputProps={{ min: 0 }}
    />
  </Grid>
)}


<Grid item xs={12} sm={6} md={4}>
  <TextField
    fullWidth
    label="Espesor del Pliegue Cutáneo (mm)"
    name="SkinThickness"
    type="number"
    value={symptoms.SkinThickness}
    onChange={handleSymptomsChange}
    inputProps={{ min: 0 }}
  />
</Grid>

<Grid item xs={12} sm={6} md={4}>
  <TextField
    fullWidth
    label="Nivel de Insulina (mu U/ml)"
    name="Insulin"
    type="number"
    value={symptoms.Insulin}
    onChange={handleSymptomsChange}
    inputProps={{ min: 0 }}
  />
</Grid>

<Grid item xs={12} sm={6} md={4}>
  <FormControl fullWidth>
    <InputLabel>Historial Familiar de Diabetes</InputLabel>
    <Select
      name="DiabetesPedigreeFunction"
      value={symptoms.DiabetesPedigreeFunction}
      label="Historial Familiar de Diabetes"
      onChange={handleSymptomsChange}
    >
      <MenuItem value={0}>No hay antecedentes</MenuItem>
      <MenuItem value={0.5}>Un familiar con diabetes</MenuItem>
      <MenuItem value={1}>Varios familiares con diabetes</MenuItem>
    </Select>
  </FormControl>
</Grid>
        </Grid>
{/* Sección de Enfermedad Cardíaca */}
<Typography variant="h6" gutterBottom sx={{ mt: 4 }}>
  Factores de Riesgo Cardiovascular
</Typography>

<Grid container spacing={2}>

  {/* ¿Azúcar en ayunas mayor a 120 mg/dL? */}
  <Grid item xs={12} sm={6} md={4}>
    <FormControl fullWidth required>
      <InputLabel>¿Azúcar en ayunas - 120 mg/dL?</InputLabel>
      <Select
        name="fbs"
        value={symptoms.fbs}
        label="Azúcar en ayunas"
        onChange={handleSymptomsChange}
      >
        <MenuItem value={1}>Sí</MenuItem>
        <MenuItem value={0}>No</MenuItem>
      </Select>
    </FormControl>
  </Grid>

  {/* Resultado del electrocardiograma (ECG) */}
  <Grid item xs={12} sm={6} md={4}>
    <FormControl fullWidth required>
      <InputLabel>Resultado del Electrocardiograma</InputLabel>
      <Select
        name="restecg"
        value={symptoms.restecg}
        label="ECG"
        onChange={handleSymptomsChange}
      >
        <MenuItem value={0}>Normal</MenuItem>
        <MenuItem value={1}>Cambios leves</MenuItem>
        <MenuItem value={2}>Signos de sobrecarga del corazón</MenuItem>
      </Select>
    </FormControl>
  </Grid>

  {/* Frecuencia cardíaca máxima alcanzada */}
  <Grid item xs={12} sm={6} md={4}>
    <TextField
      fullWidth
      label="Frecuencia Cardíaca Máxima"
      name="thalach"
      type="number"
      value={symptoms.thalach}
      onChange={handleSymptomsChange}
      inputProps={{ min: 0 }}
      helperText="Número máximo de latidos por minuto alcanzado"
      required
    />
  </Grid>

  {/* ¿Sufre angina inducida por ejercicio? */}
  <Grid item xs={12} sm={6} md={4}>
    <FormControl fullWidth required>
      <InputLabel>¿Tiene dolor en el pecho con el ejercicio?</InputLabel>
      <Select
        name="exang"
        value={symptoms.exang}
        label="Angina con ejercicio"
        onChange={handleSymptomsChange}
      >
        <MenuItem value={1}>Sí</MenuItem>
        <MenuItem value={0}>No</MenuItem>
      </Select>
    </FormControl>
  </Grid>

  {/* Depresión del segmento ST en electrocardiograma */}
  <Grid item xs={12} sm={6} md={4}>
    <TextField
      fullWidth
      label="Depresión ST (valor numérico)"
      name="oldpeak"
      type="number"
      value={symptoms.oldpeak}
      onChange={handleSymptomsChange}
      inputProps={{ min: 0, step: 0.1 }}
      helperText="Cambios en el electrocardiograma durante el ejercicio"
      required
    />
  </Grid>

  {/* Pendiente del segmento ST en ECG */}
  <Grid item xs={12} sm={6} md={4}>
    <FormControl fullWidth required>
      <InputLabel>Pendiente del Segmento ST</InputLabel>
      <Select
        name="slope"
        value={symptoms.slope}
        label="Pendiente ST"
        onChange={handleSymptomsChange}
      >
        <MenuItem value={0}>Pendiente Descendente</MenuItem>
        <MenuItem value={1}>Pendiente Horizontal</MenuItem>
        <MenuItem value={2}>Pendiente Ascendente o Normal</MenuItem>
      </Select>
    </FormControl>
  </Grid>

  {/* Número de vasos sanguíneos principales con obstrucción */}
  <Grid item xs={12} sm={6} md={4}>
    <TextField
      fullWidth
      label="Número de vasos principales afectados (0-3)"
      name="ca"
      type="number"
      value={symptoms.ca}
      onChange={handleSymptomsChange}
      inputProps={{ min: 0, max: 3 }}
      helperText="Cuántos vasos sanguíneos tienen bloqueos"
      required
    />
  </Grid>

  {/* Presión Arterial en Reposo */}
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

  {/* Colesterol */}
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

  {/* Dolor de Pecho */}
  <Grid item xs={12} sm={6} md={4}>
    <FormControl fullWidth>
      <InputLabel>Dolor de Pecho</InputLabel>
      <Select
        name="cp"
        value={symptoms.cp}
        label="Dolor de Pecho"
        onChange={handleSymptomsChange}
      >  
      <MenuItem value={0}>Asintomático</MenuItem>
      <MenuItem value={1}>No anginoso</MenuItem>
      <MenuItem value={2}>Atípico</MenuItem>
        <MenuItem value={3}>Típico</MenuItem>
       
      </Select>
    </FormControl>
  </Grid>
<Grid item xs={12} sm={6} md={4}>
    <FormControl fullWidth>
      <InputLabel>Resultados de las pruebas de estrés con talio</InputLabel>
      <Select
        name="cp"
        value={symptoms.thal}
        label="Resultados de las pruebas de estrés con talio"
        onChange={handleSymptomsChange}
      >
        <MenuItem value={3}>Anormal (Infarto de Miocardio)</MenuItem>
        <MenuItem value={2}>Anormal (Isquemia Transitoria)</MenuItem>
        <MenuItem value={1}>Normal</MenuItem>
      </Select>
    </FormControl>
  </Grid>
</Grid>
{/* Sección de Cáncer */}
<Typography variant="h6" gutterBottom sx={{ mt: 4 }}>
  Factores de Riesgo para Cáncer de Mama
</Typography>

<Grid container spacing={2}>

  {/* Tamaño promedio del tumor */}
  <Grid item xs={12} sm={6} md={4}>
    <TextField
      label="Tamaño promedio del tumor (mm)"
      name="radius_mean"
      type="number"
      value={symptoms.radius_mean}
      onChange={handleChange}
      fullWidth
      inputProps={{ min: 0, step: 0.01 }}
      required
    />
  </Grid>

  {/* Textura promedio */}
  <Grid item xs={12} sm={6} md={4}>
    <TextField
      label="Textura promedio (0-50)"
      name="texture_mean"
      type="number"
      value={symptoms.texture_mean}
      onChange={handleChange}
      fullWidth
      inputProps={{ min: 0, step: 0.01 }}
      required
    />
  </Grid>

  {/* Perímetro promedio */}
  <Grid item xs={12} sm={6} md={4}>
    <TextField
      label="Perímetro promedio (mm)"
      name="perimeter_mean"
      type="number"
      value={symptoms.perimeter_mean}
      onChange={handleChange}
      fullWidth
      inputProps={{ min: 0, step: 0.01 }}
      required
    />
  </Grid>

  {/* Área promedio */}
  <Grid item xs={12} sm={6} md={4}>
    <TextField
      label="Área promedio (mm²)"
      name="area_mean"
      type="number"
      value={symptoms.area_mean}
      onChange={handleChange}
      fullWidth
      inputProps={{ min: 0, step: 0.01 }}
      required
    />
  </Grid>

  {/* Suavidad promedio */}
  <Grid item xs={12} sm={6} md={4}>
    <TextField
      label="Suavidad de superficie (0 a 1)"
      name="smoothness_mean"
      type="number"
      value={symptoms.smoothness_mean}
      onChange={handleChange}
      fullWidth
      inputProps={{ min: 0, max: 1, step: 0.001 }}
      required
    />
  </Grid>

  {/* Compacidad promedio */}
  <Grid item xs={12} sm={6} md={4}>
    <TextField
      label="Compacidad (0 a 1)"
      name="compactness_mean"
      type="number"
      value={symptoms.compactness_mean}
      onChange={handleChange}
      fullWidth
      inputProps={{ min: 0, max: 1, step: 0.001 }}
      required
    />
  </Grid>

  {/* Concavidad promedio */}
  <Grid item xs={12} sm={6} md={4}>
    <TextField
      label="Concavidad (0 a 1)"
      name="concavity_mean"
      type="number"
      value={symptoms.concavity_mean}
      onChange={handleChange}
      fullWidth
      inputProps={{ min: 0, max: 1, step: 0.001 }}
      required
    />
  </Grid>

  {/* Puntos cóncavos promedio */}
  <Grid item xs={12} sm={6} md={4}>
    <TextField
      label="Puntos cóncavos promedio (0 a 1)"
      name="concave_points_mean"
      type="number"
      value={symptoms.concave_points_mean}
      onChange={handleChange}
      fullWidth
      inputProps={{ min: 0, max: 1, step: 0.001 }}
      required
    />
  </Grid>

  {/* Simetría promedio */}
  <Grid item xs={12} sm={6} md={4}>
    <TextField
      label="Simetría promedio (0 a 1)"
      name="symmetry_mean"
      type="number"
      value={symptoms.symmetry_mean}
      onChange={handleChange}
      fullWidth
      inputProps={{ min: 0, max: 1, step: 0.001 }}
      required
    />
  </Grid>

  {/* Complejidad del borde (fractal dimension) */}
  <Grid item xs={12} sm={6} md={4}>
    <TextField
      label="Complejidad del borde (0 a 1)"
      name="fractal_dimension_mean"
      type="number"
      value={symptoms.fractal_dimension_mean}
      onChange={handleChange}
      fullWidth
      inputProps={{ min: 0, max: 1, step: 0.001 }}
      required
    />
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
            {/* Diabetes */}
            <Grid item xs={12} md={4}>
              <Paper elevation={2} sx={{ p: 2, height: "100%" }}>
                <Typography variant="h6" color="primary" gutterBottom>
                  Diabetes
                </Typography>
                <Typography>Resultado: <strong>{predictions.diabetes?.result || "0.00%"}</strong></Typography>
                <Typography>Probabilidad: <strong>{predictions.diabetes?.probability?.toFixed(2) || "0.00"}%</strong></Typography>
                {predictions.diabetes?.result === "Positivo" && (
                  <Button onClick={() => abrirModal("diabetes")} sx={{ mt: 2 }}>Recomendaciones</Button>
                )}
              </Paper>
            </Grid>

             {/* Cardiopatía */}
            <Grid item xs={12} md={4}>
              <Paper elevation={2} sx={{ p: 2, height: "100%" }}>
                <Typography variant="h6" color="primary" gutterBottom>
                  Enfermedad Cardiovascular
                </Typography>
                <Typography>Resultado: <strong>{predictions.heart_disease?.result || "0.00%"}</strong></Typography>
                <Typography>Probabilidad: <strong>{predictions.heart_disease?.probability?.toFixed(2) || "0.00"}%</strong></Typography>
                {predictions.heart_disease?.result === "Riesgo Alto" && (
                  <Button onClick={() => abrirModal("heart")} sx={{ mt: 2 }}>Recomendaciones</Button>
                )}
              </Paper>
            </Grid>

             {/* Cáncer */}
            <Grid item xs={12} md={4}>
              <Paper elevation={2} sx={{ p: 2, height: "100%" }}>
                <Typography variant="h6" color="primary" gutterBottom>
                  Cáncer
                </Typography>
                <Typography>Resultado: <strong>{predictions.cancer?.result || "0.00%"}</strong></Typography>
                <Typography>Probabilidad: <strong>{Number.isFinite(predictions.cancer?.probability) ? predictions.cancer.probability.toFixed(2) : "0.00"}%</strong></Typography>
                {predictions.cancer?.result === "Riesgo Alto" && (
                  <Button onClick={() => abrirModal("cancer")} sx={{ mt: 2 }}>Recomendaciones</Button>
                )}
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
      {/* Modal de recomendaciones */}
      <Dialog open={Boolean(openModal)} onClose={cerrarModal} fullWidth maxWidth="md">
        <DialogTitle>
          {openModal === "diabetes" && "🩺 Recomendaciones si tienes riesgo de diabetes"}
          {openModal === "heart" && "❤️ Recomendaciones si tienes Riesgo Alto de Cardiopatía"}
          {openModal === "cancer" && "🎗️ Recomendaciones si tienes Riesgo Alto de Cáncer de Mama"}
        </DialogTitle>
        <DialogContent dividers sx={{ whiteSpace: "pre-wrap" }}>
          {openModal === "diabetes" && `1. Consulta a un médico especialista\nAcude a un endocrinólogo o médico general para confirmar el diagnóstico con exámenes clínicos (como la glucosa en ayunas, hemoglobina A1c, curva de tolerancia a la glucosa, etc.).\n\n2. Mejora tu alimentación\nReduce el consumo de azúcares refinados, controla las porciones de carbohidratos, come más verduras, frutas, legumbres y grasas saludables.\n\n3. Haz ejercicio físico regularmente\nAl menos 30 min/día, 5 veces/semana. Ayuda a reducir la glucosa y mejora la sensibilidad a la insulina.\n\n4. Mantén un peso saludable\nBajar entre un 5-10% del peso puede reducir significativamente el riesgo.\n\n5. Evita hábitos perjudiciales\nNo fumes, modera el alcohol.\n\n6. Monitorea tu salud\nControles regulares de glucosa, presión y colesterol.`}
          {openModal === "heart" && `1. Consulta urgente con un cardiólogo\nHazte estudios como electrocardiograma, ecocardiograma, análisis de sangre.\n\n2. Controla tu presión arterial\nReduce sal, mide presión, toma medicamentos si es necesario.\n\n3. Cuida tu alimentación\nMás frutas, menos grasas trans, embutidos y comida rápida.\n\n4. Haz ejercicio físico moderado\n30 min diarios de caminata, bicicleta, etc.\n\n5. Controla colesterol y glucosa\nHazte exámenes de sangre.\n\n6. Evita hábitos dañinos\nNo fumes, reduce el estrés, alcohol con moderación.\n\n7. Mantén peso adecuado\nBajar de peso reduce riesgos.`}
          {openModal === "cancer" && `1. Consulta con un oncólogo o mastólogo\nPodría indicarte mamografía, ecografía o resonancia según edad y antecedentes.\n\n2. Autoexploración mensual\nHazla una vez al mes, busca cambios o bultos.\n\n3. Conoce tus antecedentes familiares\nEvalúa si necesitas test genético.\n\n4. Estilo de vida saludable\nEjercicio, buena dieta, no fumar, poco alcohol.\n\n5. Evita terapias hormonales sin control médico\nPueden aumentar el riesgo.\n\n6. Controles médicos anuales\nDetectar a tiempo mejora el pronóstico.`}
        </DialogContent>
        <DialogActions>
          <Button onClick={cerrarModal}>Cerrar</Button>
        </DialogActions>
      </Dialog>
  <div>
    <h2>Gráfico de recuperación</h2>
    <RecoveryChart symptoms={symptoms} userInfo={userInfo} />
    {predictions && <DiseaseChart predictions={predictions} />}
  </div>


    </Paper>
  );
};

export default DiseaseForm;
