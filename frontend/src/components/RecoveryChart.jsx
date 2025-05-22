import React, { useEffect, useState } from 'react';
import ReactApexChart from 'react-apexcharts';  // asegúrate de tener este import
import axios from 'axios';
function RecoveryChart({ symptoms, userInfo }) {
  const [chartData, setChartData] = useState(null);

  useEffect(() => {
  axios.post('https://medicina-v7gn.onrender.com/recovery_plot', {
    symptoms,
    userInfo
  }).then(response => {
    // Diccionario de reemplazo de nombres
const nameMap = {
        "Glucose": "Glucosa",
        "BloodPressure": "Presión arterial",
        "peso": "Peso (kg)",
        "estatura": "Estatura (m)",
        "BMI": "Índice de Masa Corporal (IMC)",
        "Pregnancies": "Embarazos",
        "SkinThickness": "Grosor de piel",
        "Insulin": "Insulina",
        "DiabetesPedigreeFunction": "Historial familiar de diabetes",
        "RADIUS MEAN": "Radio promedio del tumor",
        "TEXTURE MEAN": "Textura promedio del tumor",
        "PERIMETER MEAN": "Perímetro promedio del tumor",
        "TRESTBPS": "Presión arterial en reposo",
        "OLDPEAK": "Depresión del ST",
        "CHOLESTEROL": "Colesterol",
      };


    // Renombrar las series
    const renamedSeries = response.data.series.map(serie => ({
      ...serie,
      name: nameMap[serie.name.toUpperCase()] || serie.name
    }));

    setChartData({ ...response.data, series: renamedSeries });
  });
}, [symptoms, userInfo]);


  const options = {
    chart: {
      type: 'area',
      stacked: false,
      height: 350,
      zoom: { type: 'x', enabled: true, autoScaleYaxis: true },
      toolbar: { autoSelected: 'zoom' }
    },
    dataLabels: { enabled: false },
    markers: { size: 0 },
    title: { text: 'Health Recovery', align: 'left' },
    fill: {
      type: 'gradient',
      gradient: { shadeIntensity: 1, opacityFrom: 0.5, opacityTo: 0, stops: [0, 90, 100] }
    },
    yaxis: {
      labels: { formatter: val => val.toFixed(0) },
      title: { text: 'Valor' }
    },
    xaxis: { type: 'datetime' },
    tooltip: { y: { formatter: val => val.toFixed(2) } },
  };

  return chartData ? (
    <ReactApexChart
      options={options}
      series={chartData.series}
      type="area"
      height={350}
    />
  ) : (
    <p>Cargando gráfico...</p>
  );
}

export default RecoveryChart;
