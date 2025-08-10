import React, { useState, useEffect, useRef } from 'react';
import { BarChart, Bar, LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';
import { Clock, RefreshCw, ChevronDown, ChevronUp, Settings, Database, TrendingUp, Target, Percent, AlertCircle } from 'lucide-react';
import { motion } from 'framer-motion';

// Datos mock para simular tu sistema
const mockRuletas = {
  "Lightning Roulette": {
    estado: "CONFIRMATION",
    ultimoNumero: 15,
    prediccionDocenas: [1, 2],
    porcentajeDocenas: 78.5,
    prediccionColumnas: [1, 3],
    porcentajeColumnas: 72.3,
    historial: [15, 8, 23, 32, 14, 5, 27, 36, 11, 2, 19, 31, 7, 25, 13, 9, 30, 22, 18, 4],
    aciertosDocenas: 42,
    fallosDocenas: 23,
    aciertosColumnas: 38,
    fallosColumnas: 27,
    totalRegistros: 250,
    estadoConfirmacion: {
      esperando_confirmacion: true,
      confirmacion_recibida: false,
      ultimo_numero_registrado: 15
    }
  },
  "Auto Roulette": {
    estado: "ACTIVE",
    ultimoNumero: 28,
    prediccionDocenas: [2, 3],
    porcentajeDocenas: 82.1,
    prediccionColumnas: [2, 3],
    porcentajeColumnas: 76.8,
    historial: [28, 12, 35, 6, 19, 31, 7, 25, 13, 9, 30, 22, 18, 4, 15, 8, 23, 32, 14, 5],
    aciertosDocenas: 65,
    fallosDocenas: 32,
    aciertosColumnas: 58,
    fallosColumnas: 37,
    totalRegistros: 420,
    estadoConfirmacion: {
      esperando_confirmacion: false,
      confirmacion_recibida: true,
      ultimo_numero_registrado: 28
    }
  },
  "Mega Roulette": {
    estado: "WAITING",
    ultimoNumero: 0,
    prediccionDocenas: null,
    porcentajeDocenas: 0,
    prediccionColumnas: null,
    porcentajeColumnas: 0,
    historial: [0, 17, 34, 2, 19, 31, 7, 25, 13, 9, 30, 22, 18, 4, 15, 8, 23, 32, 14, 5],
    aciertosDocenas: 28,
    fallosDocenas: 19,
    aciertosColumnas: 25,
    fallosColumnas: 22,
    totalRegistros: 180,
    estadoConfirmacion: {
      esperando_confirmacion: true,
      confirmacion_recibida: false,
      ultimo_numero_registrado: 0
    }
  }
};

// Datos para gráficos
const getPredictionData = (ruleta) => {
  const data = [];
  for (let i = 1; i <= 3; i++) {
    data.push({
      name: `Docena ${i}`,
      porcentaje: ruleta.porcentajeDocenas / 2
    });
  }
  return data;
};

const getAccuracyData = (ruleta) => {
  return [
    { name: 'Docenas', aciertos: ruleta.aciertosDocenas, fallos: ruleta.fallosDocenas },
    { name: 'Columnas', aciertos: ruleta.aciertosColumnas, fallos: ruleta.fallosColumnas }
  ];
};

function App() {
  const [ruletaActiva, setRuletaActiva] = useState("Lightning Roulette");
  const [pesos, setPesos] = useState({ PF: 65, PH: 35 });
  const [isConfigOpen, setIsConfigOpen] = useState(false);
  const [simulatedData, setSimulatedData] = useState(mockRuletas);
  const [isLoading, setIsLoading] = useState(true);
  const [connectionStatus, setConnectionStatus] = useState("connecting");
  const [mlStatus, setMlStatus] = useState("active");
  const [showConfirmationModal, setShowConfirmationModal] = useState(false);
  const [newNumber, setNewNumber] = useState(null);
  const intervalRef = useRef(null);

  // Simular actualización de datos en tiempo real
  useEffect(() => {
    setIsLoading(true);
    
    // Simular conexión inicial
    setTimeout(() => {
      setConnectionStatus("connected");
      setIsLoading(false);
      
      // Iniciar simulación de datos en tiempo real
      intervalRef.current = setInterval(() => {
        setSimulatedData(prev => {
          const newData = { ...prev };
          const ruleta = newData[ruletaActiva];
          
          // Simular nuevo número cada 10-15 segundos
          if (Math.random() > 0.7) {
            const nuevoNumero = Math.floor(Math.random() * 37);
            setNewNumber(nuevoNumero);
            
            // Simular estado de confirmación
            if (ruleta.estadoConfirmacion.esperando_confirmacion && !ruleta.estadoConfirmacion.confirmacion_recibida) {
              if (nuevoNumero === ruleta.estadoConfirmacion.ultimo_numero_registrado) {
                newData[ruletaActiva] = {
                  ...ruleta,
                  estado: "ACTIVE",
                  estadoConfirmacion: {
                    ...ruleta.estadoConfirmacion,
                    confirmacion_recibida: true
                  }
                };
              }
            } else {
              // Simular nueva predicción
              newData[ruletaActiva] = {
                ...ruleta,
                ultimoNumero: nuevoNumero,
                prediccionDocenas: [Math.floor(Math.random() * 3) + 1, Math.floor(Math.random() * 3) + 1],
                porcentajeDocenas: Math.min(95, ruleta.porcentajeDocenas + (Math.random() * 10 - 5)),
                prediccionColumnas: [Math.floor(Math.random() * 3) + 1, Math.floor(Math.random() * 3) + 1],
                porcentajeColumnas: Math.min(95, ruleta.porcentajeColumnas + (Math.random() * 10 - 5)),
                historial: [nuevoNumero, ...ruleta.historial.slice(0, 19)],
                totalRegistros: ruleta.totalRegistros + 1
              };
            }
          }
          
          return newData;
        });
      }, 3000);
    }, 1500);
    
    return () => {
      if (intervalRef.current) {
        clearInterval(intervalRef.current);
      }
    };
  }, [ruletaActiva]);

  const handleRuletaChange = (ruleta) => {
    setRuletaActiva(ruleta);
    
    // Si la ruleta está en estado de confirmación, mostrar modal
    if (mockRuletas[ruleta].estadoConfirmacion.esperando_confirmacion && 
        !mockRuletas[ruleta].estadoConfirmacion.confirmacion_recibida) {
      setShowConfirmationModal(true);
    }
  };

  const handleConfirmConfiguration = () => {
    const newPF = Math.min(100, Math.max(0, pesos.PF));
    const newPH = 100 - newPF;
    
    setPesos({ PF: newPF, PH: newPH });
    setIsConfigOpen(false);
  };

  const getColor = (numero) => {
    if (numero === 0) return 'bg-green-600';
    const rojos = [1, 3, 5, 7, 9, 12, 14, 16, 18, 19, 21, 23, 25, 27, 30, 32, 34, 36];
    return rojos.includes(numero) ? 'bg-red-600' : 'bg-black';
  };

  const getEstadoText = (ruleta) => {
    if (ruleta.estadoConfirmacion.esperando_confirmacion && !ruleta.estadoConfirmacion.confirmacion_recibida) {
      return `Esperando confirmación... Último número: ${ruleta.estadoConfirmacion.ultimo_numero_registrado}`;
    }
    
    if (ruleta.prediccionDocenas && ruleta.prediccionColumnas) {
      return "Sistema operativo - Comparando efectividad de ruletas";
    }
    
    return "Esperando suficientes datos para análisis";
  };

  const handleSimulateNumber = () => {
    const numero = Math.floor(Math.random() * 37);
    setNewNumber(numero);
    
    setSimulatedData(prev => {
      const newData = { ...prev };
      const ruleta = newData[ruletaActiva];
      
      // Simular confirmación
      if (ruleta.estadoConfirmacion.esperando_confirmacion && !ruleta.estadoConfirmacion.confirmacion_recibida) {
        if (numero === ruleta.estadoConfirmacion.ultimo_numero_registrado) {
          newData[ruletaActiva] = {
            ...ruleta,
            estado: "ACTIVE",
            estadoConfirmacion: {
              ...ruleta.estadoConfirmacion,
              confirmacion_recibida: true
            }
          };
        }
      } else {
        // Simular nueva predicción
        newData[ruletaActiva] = {
          ...ruleta,
          ultimoNumero: numero,
          prediccionDocenas: [Math.floor(Math.random() * 3) + 1, Math.floor(Math.random() * 3) + 1],
          porcentajeDocenas: Math.min(95, ruleta.porcentajeDocenas + (Math.random() * 10 - 5)),
          prediccionColumnas: [Math.floor(Math.random() * 3) + 1, Math.floor(Math.random() * 3) + 1],
          porcentajeColumnas: Math.min(95, ruleta.porcentajeColumnas + (Math.random() * 10 - 5)),
          historial: [numero, ...ruleta.historial.slice(0, 19)],
          totalRegistros: ruleta.totalRegistros + 1
        };
      }
      
      return newData;
    });
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-900 to-gray-800 text-white">
      {/* Header */}
      <header className="bg-gray-800/90 backdrop-blur-sm border-b border-gray-700 sticky top-0 z-50">
        <div className="container mx-auto px-4 py-3 flex flex-col md:flex-row md:items-center justify-between">
          <div className="flex items-center space-x-3 mb-3 md:mb-0">
            <div className={`w-3 h-3 rounded-full ${connectionStatus === "connected" ? "bg-green-500" : connectionStatus === "connecting" ? "bg-yellow-500 animate-pulse" : "bg-red-500"}`}></div>
            <h1 className="text-xl md:text-2xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-blue-400 to-purple-500">
              Ruleta Prediction Dashboard
            </h1>
            <span className="hidden md:inline-block bg-gray-700 text-gray-300 px-3 py-1 rounded-full text-sm">
              24/7 Live Monitoring
            </span>
          </div>
          
          <div className="flex flex-wrap gap-2">
            {Object.keys(simulatedData).map((ruleta) => (
              <button
                key={ruleta}
                onClick={() => handleRuletaChange(ruleta)}
                className={`px-4 py-2 rounded-lg font-medium transition-all duration-200 ${
                  ruletaActiva === ruleta
                    ? "bg-gradient-to-r from-blue-600 to-purple-700 text-white shadow-lg shadow-blue-500/25"
                    : "bg-gray-700/50 hover:bg-gray-600 text-gray-300"
                }`}
              >
                {ruleta}
              </button>
            ))}
            
            <button
              onClick={() => setIsConfigOpen(!isConfigOpen)}
              className="p-2 rounded-lg bg-gray-700/50 hover:bg-gray-600 text-gray-300 transition-colors"
              title="Configuración PF/PH"
            >
              <Settings className="w-5 h-5" />
            </button>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="container mx-auto px-4 py-6">
        {isLoading ? (
          <div className="flex flex-col items-center justify-center min-h-[60vh]">
            <div className="animate-spin rounded-full h-16 w-16 border-t-2 border-b-2 border-blue-500 mb-4"></div>
            <p className="text-xl text-gray-400">Conectando a las APIs de Evolution Gaming...</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {/* Left Column - Predictions */}
            <div className="lg:col-span-2 space-y-6">
              {/* Estado de la ruleta */}
              <div className="bg-gray-800/50 rounded-xl p-5 border border-gray-700">
                <div className="flex items-center justify-between mb-4">
                  <h2 className="text-lg font-semibold flex items-center">
                    <Target className="w-5 h-5 mr-2 text-blue-400" />
                    Estado del Sistema
                  </h2>
                  <div className="flex items-center space-x-2">
                    <span className={`px-3 py-1 rounded-full text-sm ${
                      simulatedData[ruletaActiva].estado === "ACTIVE" ? "bg-green-900/50 text-green-300" :
                      simulatedData[ruletaActiva].estado === "CONFIRMATION" ? "bg-yellow-900/50 text-yellow-300" :
                      "bg-gray-700/50 text-gray-300"
                    }`}>
                      {simulatedData[ruletaActiva].estado === "ACTIVE" ? "Activo" :
                       simulatedData[ruletaActiva].estado === "CONFIRMATION" ? "Confirmación" : "Esperando"}
                    </span>
                    <button 
                      onClick={handleSimulateNumber}
                      className="p-2 bg-gray-700/50 hover:bg-gray-600 rounded-lg transition-colors"
                      title="Simular nuevo número"
                    >
                      <RefreshCw className="w-4 h-4" />
                    </button>
                  </div>
                </div>
                <p className="text-gray-300">
                  {getEstadoText(simulatedData[ruletaActiva])}
                </p>
                
                {/* Estado de confirmación */}
                {simulatedData[ruletaActiva].estadoConfirmacion.esperando_confirmacion && !simulatedData[ruletaActiva].estadoConfirmacion.confirmacion_recibida && (
                  <div className="mt-4 p-4 bg-yellow-900/20 border border-yellow-700/50 rounded-lg">
                    <div className="flex items-center space-x-2 text-yellow-300">
                      <AlertCircle className="w-5 h-5" />
                      <p>
                        El sistema está esperando confirmación del último número registrado: <span className="font-bold">{simulatedData[ruletaActiva].estadoConfirmacion.ultimo_numero_registrado}</span>
                      </p>
                    </div>
                  </div>
                )}
              </div>

              {/* Predicciones */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {/* Predicción de Docenas */}
                <div className="bg-gray-800/50 rounded-xl p-5 border border-gray-700">
                  <h2 className="text-lg font-semibold mb-4 flex items-center text-blue-400">
                    <TrendingUp className="w-5 h-5 mr-2" />
                    Predicción de Docenas
                  </h2>
                  
                  {simulatedData[ruletaActiva].prediccionDocenas ? (
                    <div>
                      <div className="mb-4">
                        <div className="flex space-x-2 mb-2">
                          <span className="px-3 py-1 bg-blue-900/50 rounded-lg font-medium">
                            Docena {simulatedData[ruletaActiva].prediccionDocenas[0]}
                          </span>
                          <span className="px-3 py-1 bg-blue-900/50 rounded-lg font-medium">
                            Docena {simulatedData[ruletaActiva].prediccionDocenas[1]}
                          </span>
                        </div>
                        <div className="w-full bg-gray-700 rounded-full h-2.5">
                          <div 
                            className="bg-gradient-to-r from-blue-500 to-purple-500 h-2.5 rounded-full" 
                            style={{ width: `${simulatedData[ruletaActiva].porcentajeDocenas}%` }}
                          ></div>
                        </div>
                        <p className="text-right text-sm text-gray-400 mt-1">
                          {simulatedData[ruletaActiva].porcentajeDocenas.toFixed(1)}% de consistencia
                        </p>
                      </div>
                      
                      <div className="h-64">
                        <ResponsiveContainer width="100%" height="100%">
                          <BarChart data={getPredictionData(simulatedData[ruletaActiva])}>
                            <CartesianGrid strokeDasharray="3 3" stroke="#404040" />
                            <XAxis dataKey="name" stroke="#a0a0a0" />
                            <YAxis stroke="#a0a0a0" />
                            <Tooltip 
                              contentStyle={{ 
                                backgroundColor: '#1e293b', 
                                border: '1px solid #334155',
                                borderRadius: '0.5rem'
                              }} 
                            />
                            <Bar dataKey="porcentaje" fill="url(#colorBar)" />
                            <defs>
                              <linearGradient id="colorBar" x1="0" y1="0" x2="0" y2="1">
                                <stop offset="5%" stopColor="#6366f1" />
                                <stop offset="95%" stopColor="#8b5cf6" />
                              </linearGradient>
                            </defs>
                          </BarChart>
                        </ResponsiveContainer>
                      </div>
                    </div>
                  ) : (
                    <div className="flex flex-col items-center justify-center h-64 text-gray-400">
                      <Target className="w-12 h-12 mb-3 opacity-50" />
                      <p className="text-center">Señal no disponible</p>
                      <p className="text-sm mt-1 opacity-75">Esperando suficientes datos para análisis</p>
                    </div>
                  )}
                </div>
                
                {/* Predicción de Columnas */}
                <div className="bg-gray-800/50 rounded-xl p-5 border border-gray-700">
                  <h2 className="text-lg font-semibold mb-4 flex items-center text-purple-400">
                    <TrendingUp className="w-5 h-5 mr-2" />
                    Predicción de Columnas
                  </h2>
                  
                  {simulatedData[ruletaActiva].prediccionColumnas ? (
                    <div>
                      <div className="mb-4">
                        <div className="flex space-x-2 mb-2">
                          <span className="px-3 py-1 bg-purple-900/50 rounded-lg font-medium">
                            Columna {simulatedData[ruletaActiva].prediccionColumnas[0]}
                          </span>
                          <span className="px-3 py-1 bg-purple-900/50 rounded-lg font-medium">
                            Columna {simulatedData[ruletaActiva].prediccionColumnas[1]}
                          </span>
                        </div>
                        <div className="w-full bg-gray-700 rounded-full h-2.5">
                          <div 
                            className="bg-gradient-to-r from-purple-500 to-pink-500 h-2.5 rounded-full" 
                            style={{ width: `${simulatedData[ruletaActiva].porcentajeColumnas}%` }}
                          ></div>
                        </div>
                        <p className="text-right text-sm text-gray-400 mt-1">
                          {simulatedData[ruletaActiva].porcentajeColumnas.toFixed(1)}% de consistencia
                        </p>
                      </div>
                      
                      <div className="h-64">
                        <ResponsiveContainer width="100%" height="100%">
                          <BarChart data={getPredictionData(simulatedData[ruletaActiva])}>
                            <CartesianGrid strokeDasharray="3 3" stroke="#404040" />
                            <XAxis dataKey="name" stroke="#a0a0a0" />
                            <YAxis stroke="#a0a0a0" />
                            <Tooltip 
                              contentStyle={{ 
                                backgroundColor: '#1e293b', 
                                border: '1px solid #334155',
                                borderRadius: '0.5rem'
                              }} 
                            />
                            <Bar dataKey="porcentaje" fill="url(#colorColumn)" />
                            <defs>
                              <linearGradient id="colorColumn" x1="0" y1="0" x2="0" y2="1">
                                <stop offset="5%" stopColor="#a855f7" />
                                <stop offset="95%" stopColor="#ec4899" />
                              </linearGradient>
                            </defs>
                          </BarChart>
                        </ResponsiveContainer>
                      </div>
                    </div>
                  ) : (
                    <div className="flex flex-col items-center justify-center h-64 text-gray-400">
                      <Target className="w-12 h-12 mb-3 opacity-50" />
                      <p className="text-center">Señal no disponible</p>
                      <p className="text-sm mt-1 opacity-75">Esperando suficientes datos para análisis</p>
                    </div>
                  )}
                </div>
              </div>
            </div>
            
            {/* Right Column - History & Stats */}
            <div className="space-y-6">
              {/* Historial de números */}
              <div className="bg-gray-800/50 rounded-xl p-5 border border-gray-700">
                <div className="flex justify-between items-center mb-4">
                  <h2 className="text-lg font-semibold flex items-center">
                    <Database className="w-5 h-5 mr-2 text-cyan-400" />
                    Últimos 20 Números
                  </h2>
                  <span className="text-sm bg-gray-700/50 px-3 py-1 rounded-full">
                    Registro: {simulatedData[ruletaActiva].totalRegistros}
                  </span>
                </div>
                
                <div className="grid grid-cols-5 gap-2 mb-4">
                  {simulatedData[ruletaActiva].historial.map((numero, index) => (
                    <div 
                      key={index} 
                      className={`w-full aspect-square rounded-lg flex items-center justify-center font-bold text-white ${getColor(numero)}`}
                      title={`Número ${numero}`}
                    >
                      {numero}
                    </div>
                  ))}
                </div>
                
                <div className="flex justify-center space-x-4 mt-2">
                  <div className="flex items-center">
                    <div className="w-3 h-3 bg-red-600 rounded-full mr-2"></div>
                    <span className="text-xs">Rojo</span>
                  </div>
                  <div className="flex items-center">
                    <div className="w-3 h-3 bg-black rounded-full mr-2"></div>
                    <span className="text-xs">Negro</span>
                  </div>
                  <div className="flex items-center">
                    <div className="w-3 h-3 bg-green-600 rounded-full mr-2"></div>
                    <span className="text-xs">Cero</span>
                  </div>
                </div>
              </div>
              
              {/* Estadísticas */}
              <div className="bg-gray-800/50 rounded-xl p-5 border border-gray-700">
                <h2 className="text-lg font-semibold mb-4 flex items-center">
                  <Percent className="w-5 h-5 mr-2 text-emerald-400" />
                  Estadísticas de Precisión
                </h2>
                
                <div className="h-64 mb-6">
                  <ResponsiveContainer width="100%" height="100%">
                    <LineChart data={getAccuracyData(simulatedData[ruletaActiva])}>
                      <CartesianGrid strokeDasharray="3 3" stroke="#404040" />
                      <XAxis dataKey="name" stroke="#a0a0a0" />
                      <YAxis stroke="#a0a0a0" />
                      <Tooltip 
                        contentStyle={{ 
                          backgroundColor: '#1e293b', 
                          border: '1px solid #334155',
                          borderRadius: '0.5rem'
                        }} 
                      />
                      <Legend />
                      <Line type="monotone" dataKey="aciertos" stroke="#10b981" strokeWidth={2} />
                      <Line type="monotone" dataKey="fallos" stroke="#ef4444" strokeWidth={2} strokeDasharray="5 5" />
                    </LineChart>
                  </ResponsiveContainer>
                </div>
                
                <div className="grid grid-cols-2 gap-4">
                  <div className="bg-gray-700/30 rounded-lg p-4">
                    <p className="text-sm text-gray-400 mb-1">Docenas</p>
                    <div className="flex justify-between items-center">
                      <span className="text-2xl font-bold text-emerald-400">
                        {Math.round((simulatedData[ruletaActiva].aciertosDocenas / 
                          (simulatedData[ruletaActiva].aciertosDocenas + simulatedData[ruletaActiva].fallosDocenas || 1)) * 100)}%
                      </span>
                      <div className="text-right">
                        <p className="text-sm text-emerald-400">
                          {simulatedData[ruletaActiva].aciertosDocenas} WIN
                        </p>
                        <p className="text-sm text-rose-400">
                          {simulatedData[ruletaActiva].fallosDocenas} LOSS
                        </p>
                      </div>
                    </div>
                  </div>
                  
                  <div className="bg-gray-700/30 rounded-lg p-4">
                    <p className="text-sm text-gray-400 mb-1">Columnas</p>
                    <div className="flex justify-between items-center">
                      <span className="text-2xl font-bold text-emerald-400">
                        {Math.round((simulatedData[ruletaActiva].aciertosColumnas / 
                          (simulatedData[ruletaActiva].aciertosColumnas + simulatedData[ruletaActiva].fallosColumnas || 1)) * 100)}%
                      </span>
                      <div className="text-right">
                        <p className="text-sm text-emerald-400">
                          {simulatedData[ruletaActiva].aciertosColumnas} WIN
                        </p>
                        <p className="text-sm text-rose-400">
                          {simulatedData[ruletaActiva].fallosColumnas} LOSS
                        </p>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
              
              {/* Estado de ML */}
              <div className="bg-gray-800/50 rounded-xl p-5 border border-gray-700">
                <h2 className="text-lg font-semibold mb-3 flex items-center">
                  <Clock className="w-5 h-5 mr-2 text-indigo-400" />
                  Estado del Sistema
                </h2>
                
                <div className="space-y-3">
                  <div className="flex items-center justify-between p-3 bg-gray-700/30 rounded-lg">
                    <span className="text-gray-300">Machine Learning</span>
                    <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                      mlStatus === "active" ? "bg-emerald-900/50 text-emerald-300" : "bg-gray-700/50 text-gray-300"
                    }`}>
                      {mlStatus === "active" ? "Activo" : "Desactivado"}
                    </span>
                  </div>
                  
                  <div className="flex items-center justify-between p-3 bg-gray-700/30 rounded-lg">
                    <span className="text-gray-300">PF + PH Pesos</span>
                    <span className="text-gray-300">
                      {pesos.PF}% / {pesos.PH}%
                    </span>
                  </div>
                  
                  <div className="flex items-center justify-between p-3 bg-gray-700/30 rounded-lg">
                    <span className="text-gray-300">Actualización</span>
                    <span className="text-gray-300 flex items-center">
                      <RefreshCw className="w-4 h-4 mr-1" />
                      Cada 5s
                    </span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}
      </main>
      
      {/* Configuración PF/PH */}
      {isConfigOpen && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          className="fixed inset-0 bg-black/70 backdrop-blur-sm z-50 flex items-center justify-center p-4"
        >
          <div className="bg-gray-800 rounded-xl border border-gray-700 w-full max-w-md">
            <div className="p-5 border-b border-gray-700">
              <h2 className="text-xl font-bold">Configuración de Pesos PF + PH</h2>
              <p className="text-gray-400 mt-1">Ajusta el balance entre los métodos de predicción</p>
            </div>
            
            <div className="p-5 space-y-6">
              <div>
                <div className="flex justify-between mb-2">
                  <label className="font-medium text-gray-300">Peso de PF (%)</label>
                  <span className="font-medium">{pesos.PF}</span>
                </div>
                <input
                  type="range"
                  min="0"
                  max="100"
                  value={pesos.PF}
                  onChange={(e) => setPesos({ 
                    PF: parseInt(e.target.value), 
                    PH: 100 - parseInt(e.target.value) 
                  })}
                  className="w-full h-2 bg-gray-700 rounded-lg appearance-none cursor-pointer"
                />
                <p className="text-sm text-gray-400 mt-2">
                  Porcentaje de Frecuencia (últimos 5 resultados)
                </p>
              </div>
              
              <div>
                <div className="flex justify-between mb-2">
                  <label className="font-medium text-gray-300">Peso de PH (%)</label>
                  <span className="font-medium">{pesos.PH}</span>
                </div>
                <input
                  type="range"
                  min="0"
                  max="100"
                  value={pesos.PH}
                  onChange={(e) => setPesos({ 
                    PH: parseInt(e.target.value), 
                    PF: 100 - parseInt(e.target.value) 
                  })}
                  className="w-full h-2 bg-gray-700 rounded-lg appearance-none cursor-pointer"
                  disabled
                />
                <p className="text-sm text-gray-400 mt-2">
                  Porcentaje Histórico (análisis de patrones)
                </p>
              </div>
              
              <div className="bg-gray-700/30 rounded-lg p-4">
                <h3 className="font-semibold mb-2 flex items-center">
                  <AlertCircle className="w-4 h-4 mr-2 text-yellow-400" />
                  Nota Importante
                </h3>
                <p className="text-sm text-gray-300">
                  El sistema de confirmación independiente por ruleta está activo. Cada ruleta mantiene su propio estado de confirmación para evitar conflictos entre mesas.
                </p>
              </div>
            </div>
            
            <div className="p-5 border-t border-gray-700 flex justify-end space-x-3">
              <button
                onClick={() => setIsConfigOpen(false)}
                className="px-4 py-2 bg-gray-700 hover:bg-gray-600 rounded-lg transition-colors"
              >
                Cancelar
              </button>
              <button
                onClick={handleConfirmConfiguration}
                className="px-4 py-2 bg-gradient-to-r from-blue-600 to-purple-700 hover:opacity-90 rounded-lg transition-opacity"
              >
                Aplicar Cambios
              </button>
            </div>
          </div>
        </motion.div>
      )}
      
      {/* Modal de Confirmación */}
      {showConfirmationModal && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          className="fixed inset-0 bg-black/70 backdrop-blur-sm z-50 flex items-center justify-center p-4"
        >
          <div className="bg-gray-800 rounded-xl border border-gray-700 w-full max-w-md">
            <div className="p-5 border-b border-gray-700">
              <h2 className="text-xl font-bold flex items-center text-yellow-400">
                <AlertCircle className="w-6 h-6 mr-2" />
                Confirmación Requerida
              </h2>
            </div>
            
            <div className="p-5">
              <p className="text-gray-300 mb-4">
                El sistema necesita confirmar el último número registrado antes de comenzar a recolectar datos.
              </p>
              
              <div className="bg-gray-700/30 rounded-lg p-4 mb-4">
                <p className="text-sm text-gray-300">
                  Último número registrado: <span className="font-bold text-yellow-400">{mockRuletas[ruletaActiva].estadoConfirmacion.ultimo_numero_registrado}</span>
                </p>
                <p className="text-sm text-gray-400 mt-1">
                  Esperando que este número aparezca nuevamente para confirmar la conexión
                </p>
              </div>
              
              <p className="text-sm text-gray-400">
                Este proceso asegura que el sistema esté sincronizado correctamente con la ruleta en tiempo real y evita la recolección de datos erróneos.
              </p>
            </div>
            
            <div className="p-5 border-t border-gray-700 flex justify-end">
              <button
                onClick={() => setShowConfirmationModal(false)}
                className="px-4 py-2 bg-gradient-to-r from-blue-600 to-purple-700 hover:opacity-90 rounded-lg transition-opacity"
              >
                Entendido
              </button>
            </div>
          </div>
        </motion.div>
      )}
      
      {/* Modal de Número Recibido */}
      {newNumber !== null && (
        <motion.div
          initial={{ opacity: 0, scale: 0.8 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.3 }}
          className="fixed bottom-6 right-6 bg-gray-800 border border-gray-700 rounded-xl shadow-2xl z-50 overflow-hidden"
        >
          <div className="p-4">
            <div className="flex items-center">
              <div className={`w-12 h-12 rounded-full flex items-center justify-center font-bold text-white text-xl mr-4 ${
                newNumber === 0 ? 'bg-green-600' : 
                [1, 3, 5, 7, 9, 12, 14, 16, 18, 19, 21, 23, 25, 27, 30, 32, 34, 36].includes(newNumber) ? 'bg-red-600' : 'bg-black'
              }`}>
                {newNumber}
              </div>
              <div>
                <h3 className="font-bold text-lg">Nuevo número detectado</h3>
                <p className="text-gray-400">Ruleta: {ruletaActiva}</p>
              </div>
            </div>
          </div>
        </motion.div>
      )}
      
      {/* Footer */}
      <footer className="border-t border-gray-700 mt-12 py-6">
        <div className="container mx-auto px-4">
          <div className="flex flex-col md:flex-row justify-between items-center">
            <p className="text-gray-400 mb-3 md:mb-0">
              © 2023 Ruleta Prediction Dashboard - Sistema operativo 24/7
            </p>
            <div className="flex space-x-4">
              <span className="text-gray-400">Confirmación independiente por ruleta</span>
              <span className="text-gray-400">ML integrado</span>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
}

export default App;