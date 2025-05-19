import React from 'react';
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import '../assets/css/Home.css'; // Archivo CSS para los estilos

// Iconos (puedes usar react-icons en lugar de MUI)
import {
  FaClinicMedical,
  FaFlask,
  FaFileAlt,
  FaHeart,
  FaChartLine,
  FaMicroscope,
  FaCheckCircle,
  FaExclamationTriangle,
  FaUsers,
  FaShieldAlt,
  FaFileMedical,
  FaHospital,
  FaArrowRight
} from 'react-icons/fa';

const Home = () => {
  const navigate = useNavigate();

  // Características principales
  const features = [
    {
      icon: <FaFlask className="feature-icon" />,
      title: "Diagnóstico con IA",
      description: "Algoritmos predictivos con 92% de precisión validada clínicamente."
    },
    {
      icon: <FaClinicMedical className="feature-icon" />,
      title: "Enfermedades cubiertas",
      description: "Diabetes, problemas cardíacos, cáncer y 10 condiciones más."
    },
    {
      icon: <FaChartLine className="feature-icon" />,
      title: "Resultados inmediatos",
      description: "Evaluación completa en menos de 2 minutos."
    }
  ];

  // Estadísticas
  const stats = [
    { value: "95%", label: "Precisión diagnóstica", icon: <FaHeart className="stat-icon" /> },
    { value: "10+", label: "Enfermedades detectables", icon: <FaMicroscope className="stat-icon" /> },
    { value: "2min", label: "Tiempo de análisis", icon: <FaFileAlt className="stat-icon" /> },
    { value: "50K+", label: "Pacientes evaluados", icon: <FaUsers className="stat-icon" /> }
  ];

  // Enfermedades detectables
  const diseases = [
    "Diabetes Mellitus Tipo 2",
    "Enfermedad Coronaria",
    "Cáncer de Mama",
    "Hipertensión Arterial",
    "Accidente Cerebrovascular",
    "Enfermedad Pulmonar Obstructiva Crónica",
    "Artritis Reumatoide",
    "Enfermedad Renal Crónica"
  ];

  // Proceso de evaluación
  const evaluationSteps = [
    { icon: <FaFileMedical />, text: "Completa el formulario de síntomas" },
    { icon: <FaChartLine />, text: "Nuestra IA analiza tus factores de riesgo" },
    { icon: <FaShieldAlt />, text: "Validación con bases de datos médicas" },
    { icon: <FaHospital />, text: "Recomendaciones personalizadas" }
  ];

  return (
    <div className="home-container">
      {/* Sección Hero */}
      <section className="hero-section">
        <div className="hero-content">
          <motion.div
            initial="hidden"
            animate="visible"
            variants={{
              hidden: { opacity: 0 },
              visible: {
                opacity: 1,
                transition: {
                  staggerChildren: 0.1
                }
              }
            }}
          >
            <motion.div variants={{
              hidden: { opacity: 0, y: 20 },
              visible: { opacity: 1, y: 0, transition: { duration: 0.6 } }
            }}>
              <div className="logo-container">
                <motion.div whileHover={{ rotate: 15 }}>
                  <FaClinicMedical className="main-logo" />
                </motion.div>
                <h1 className="main-title">HealthPredict Pro</h1>
              </div>
            </motion.div>

            <motion.div variants={{
              hidden: { opacity: 0, y: 20 },
              visible: { opacity: 1, y: 0, transition: { duration: 0.6 } }
            }}>
              <h2 className="hero-subtitle">
                Predicción médica asistida por inteligencia artificial
              </h2>
            </motion.div>

            <motion.div variants={{
              hidden: { opacity: 0, y: 20 },
              visible: { opacity: 1, y: 0, transition: { duration: 0.6 } }
            }}>
              <p className="hero-description">
                Nuestra plataforma analiza patrones en tus síntomas y factores de riesgo usando modelos de aprendizaje automático certificados por la OMS y validados por especialistas en medicina preventiva.
              </p>
            </motion.div>

            <motion.div variants={{
              hidden: { opacity: 0, y: 20 },
              visible: { opacity: 1, y: 0, transition: { duration: 0.6 } }
            }}>
              <div className="hero-buttons">
                <motion.div whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }}>
                  <button
                    className="primary-button"
                    onClick={() => navigate('/formulario')}
                  >
                    <FaFlask /> Evaluación Gratis <FaArrowRight />
                  </button>
                </motion.div>
                <motion.div whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }}>
                  <button className="secondary-button">
                    <FaClinicMedical /> Ver demo <FaArrowRight />
                  </button>
                </motion.div>
              </div>
            </motion.div>
          </motion.div>
        </div>

        <div className="hero-image">
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.5 }}
          >
            <div className="image-card">
              <div className="image-content">
                <motion.div
                  animate={{
                    scale: [1, 1.05, 1],
                    transition: { duration: 2, repeat: Infinity, ease: "easeInOut" }
                  }}
                >
                  <FaClinicMedical className="hero-icon" />
                </motion.div>
                <h3>Sistema certificado por especialistas en medicina preventiva</h3>
                <p>Validado con más de 50,000 casos clínicos reales</p>
              </div>
            </div>
          </motion.div>
        </div>
      </section>

      {/* Sección de Estadísticas */}
      <section className="stats-section">
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6 }}
        >
          <div className="stats-container">
            {stats.map((stat, index) => (
              <div className="stat-item" key={index}>
                <motion.div whileHover={{ y: -5 }}>
                  <div className="stat-content">
                    <motion.div whileHover={{ rotate: 15 }}>
                      <div className="stat-icon-container">
                        {stat.icon}
                      </div>
                    </motion.div>
                    <div className="stat-text">
                      <h3>{stat.value}</h3>
                      <p>{stat.label}</p>
                    </div>
                  </div>
                </motion.div>
              </div>
            ))}
          </div>
        </motion.div>
      </section>

      {/* Sección de Características */}
      <section className="features-section">
        <motion.div
          initial={{ opacity: 0 }}
          whileInView={{ opacity: 1 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6 }}
        >
          <h2 className="section-title">
            Tecnología médica avanzada
          </h2>
        </motion.div>

        <div className="features-grid">
          {features.map((feature, index) => (
            <div className="feature-card" key={index}>
              <motion.div
                initial={{ opacity: 0, y: 30 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.5, delay: index * 0.1 }}
              >
                <motion.div whileHover={{ y: -10 }}>
                  <div className="feature-content">
                    <motion.div whileHover={{ scale: 1.1 }}>
                      <div className="feature-icon-container">
                        {feature.icon}
                      </div>
                    </motion.div>
                    <h3>{feature.title}</h3>
                    <p>{feature.description}</p>
                  </div>
                </motion.div>
              </motion.div>
            </div>
          ))}
        </div>
      </section>

      {/* Sección de Enfermedades Detectables */}
      <section className="diseases-section">
        <motion.div
          initial={{ opacity: 0 }}
          whileInView={{ opacity: 1 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6 }}
        >
          <h2 className="section-title">
            Enfermedades que podemos detectar
          </h2>
        </motion.div>

        <div className="diseases-container">
          <AnimatePresence>
            {diseases.map((disease, index) => (
              <motion.div
                key={index}
                initial={{ opacity: 0, scale: 0.9 }}
                whileInView={{ opacity: 1, scale: 1 }}
                viewport={{ once: true }}
                transition={{ duration: 0.3, delay: index * 0.1 }}
              >
                <motion.div whileHover={{ scale: 1.05 }}>
                  <div className="disease-chip">
                    <FaCheckCircle className="chip-icon" />
                    <span>{disease}</span>
                  </div>
                </motion.div>
              </motion.div>
            ))}
          </AnimatePresence>
        </div>
      </section>

      {/* Sección del Proceso */}
      <section className="process-section">
        <motion.div
          initial={{ opacity: 0 }}
          whileInView={{ opacity: 1 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6 }}
        >
          <h2 className="section-title">
            Cómo funciona nuestra evaluación
          </h2>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6 }}
        >
          <div className="process-card">
            <ul className="process-list">
              {evaluationSteps.map((step, index) => (
                <React.Fragment key={index}>
                  <motion.div
                    initial={{ opacity: 0, x: -20 }}
                    whileInView={{ opacity: 1, x: 0 }}
                    viewport={{ once: true }}
                    transition={{ duration: 0.5, delay: index * 0.1 }}
                  >
                    <li className="process-item">
                      <div className="process-icon">
                        <motion.div whileHover={{ rotate: 15 }}>
                          <div className="icon-circle">
                            {step.icon}
                          </div>
                        </motion.div>
                      </div>
                      <div className="process-text">
                        <h3>{step.text}</h3>
                      </div>
                    </li>
                  </motion.div>
                  {index < evaluationSteps.length - 1 && (
                    <motion.div
                      initial={{ opacity: 0 }}
                      whileInView={{ opacity: 1 }}
                      viewport={{ once: true }}
                      transition={{ duration: 0.5, delay: index * 0.1 + 0.3 }}
                    >
                      <div className="process-divider"></div>
                    </motion.div>
                  )}
                </React.Fragment>
              ))}
            </ul>
          </div>
        </motion.div>
      </section>

      {/* Llamado a la acción final */}
      <section className="cta-section">
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6 }}
        >
          <div className="cta-container">
            <h2>¿Listo para conocer tu riesgo de salud?</h2>
            <p>
              Nuestra evaluación preliminar gratuita te dará información valiosa sobre posibles riesgos de salud basados en tus síntomas y factores de riesgo.
            </p>
            <motion.div
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
            >
              <button
                className="primary-button large-button"
                onClick={() => navigate('/formulario')}
              >
                <FaFlask /> Comenzar Evaluación <FaArrowRight />
              </button>
            </motion.div>
          </div>
        </motion.div>
      </section>
    </div>
  );
};

export default Home;