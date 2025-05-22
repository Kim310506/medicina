import React, { useEffect, useState } from 'react';
import ApexCharts from 'react-apexcharts';
import axios from 'axios';

const DiseaseChart = ({ predictions }) => {
  const [chartData, setChartData] = useState(null);

  useEffect(() => {
    if (predictions) {
      axios.post('https://medicina-v7gn.onrender.com/disease_prediction_plot', { predictions })
        .then(res => setChartData(res.data))
        .catch(err => console.error('Error al obtener datos:', err));
    }
  }, [predictions]);

  if (!chartData) return <p>Cargando gráfico...</p>;

const toPercentage = arr => 
  arr.map(x => {
    const num = Number(x);
    return isNaN(num) || !isFinite(num) ? 0 : Math.round(num * 10000) / 100;
  });
// Antes del return
if (
  !Array.isArray(chartData.days) ||
  !Array.isArray(chartData.diabetes) ||
  !Array.isArray(chartData.cancer) ||
  !Array.isArray(chartData.heart_disease) ||
  chartData.days.length !== chartData.diabetes.length ||
  chartData.days.length !== chartData.cancer.length ||
  chartData.days.length !== chartData.heart_disease.length
) {
  return <p>Error en los datos del gráfico.</p>;
}
    const options = {
    chart: {
        type: 'line',
        stacked: false,
        height: 350,
        zoom: {
        type: 'x',            // o 'xy' para zoom en ambos ejes
        enabled: true,
        autoScaleYaxis: true
        },
        toolbar: {
        show: true,           // muestra el toolbar completo
        tools: {
            zoom: true,         // botón Zoom IN
            zoomin: true,       // botón Zoom IN (más específico)
            zoomout: true,      // botón Zoom OUT
            pan: true,          // botón Pan (mover gráfico)
            reset: true,        // botón Reset Zoom
            selection: true,    // botón para seleccionar área de zoom
            download: true      // menú para descargar PNG, SVG, CSV
        },
        autoSelected: 'zoom'  // que la herramienta activa al cargar sea Zoom (opcional)
        }
    },
    // resto igual
    dataLabels: { enabled: false },
    markers: { size: 0 },
    xaxis: { categories: chartData.days },
    yaxis: {
        labels: { formatter: val => val.toFixed(0) },
        title: { text: 'Probabilidad (%)' }
    },
    tooltip: { y: { formatter: val => val + "%" } },
    title: {
        text: 'Predicción de Enfermedades (7 días)',
        align: 'center'
    }
    };


  const series = [
    { name: 'Diabetes', data: toPercentage(chartData.diabetes) },
    { name: 'Cáncer', data: toPercentage(chartData.cancer) },
    { name: 'Cardiopatía', data: toPercentage(chartData.heart_disease) }
  ];

  return <ApexCharts options={options} series={series} type="line" height={350} />;
};

export default DiseaseChart;
