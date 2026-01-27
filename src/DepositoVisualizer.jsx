import React, { useState, useEffect, useMemo } from 'react'; 
import { 
  LayoutDashboard, 
  LayoutGrid, 
  Package, 
  ArrowRightLeft, 
  History, 
  Settings, 
  Search, 
  Plus, 
  Minus, 
  Filter, 
  AlertTriangle, 
  TrendingUp, 
  TrendingDown, 
  Box, 
  Truck, 
  ClipboardList, 
  Menu, 
  X, 
  ChevronDown, 
  ChevronRight, 
  ChevronUp, 
  Archive, 
  Users, 
  MapPin,    
  Building,    
  Save, 
  CheckCircle2, 
  XCircle, 
  Sun, 
  Moon, 
  Layers, 
  Grid, 
  Map as MapIcon, 
  ArrowLeft, 
  Trash2, 
  PieChart, 
  DollarSign, 
  Activity, 
  BarChart3, 
  Edit2, 
  RefreshCw, 
  MoveRight, 
  Hash, 
  Info, 
  ListOrdered, 
  AlertOctagon, 
  Wallet, 
  ArrowRight, 
  Clock, 
  Eye, 
  Warehouse, 
  ArrowUpRight, 
  ArrowDownLeft, 
  ArrowUp, 
  ArrowDown, 
  PackageOpen // Icono para caja abierta 
} from 'lucide-react'; 

// --- Estilos Globales --- 
const GlobalStyles = () => ( 
  <style>{` 
    .custom-scrollbar::-webkit-scrollbar { 
      width: 6px; 
      height: 6px; 
    } 
    .custom-scrollbar::-webkit-scrollbar-track { 
      background: transparent; 
    } 
    .custom-scrollbar::-webkit-scrollbar-thumb { 
      background-color: rgba(156, 163, 175, 0.5); 
      border-radius: 20px; 
    } 
    .custom-scrollbar::-webkit-scrollbar-thumb:hover { 
      background-color: rgba(156, 163, 175, 0.8); 
    } 
    .range-slider { 
      -webkit-appearance: none; 
      appearance: none; 
      width: 100%; 
      height: 6px; 
      border-radius: 999px; 
      outline: none; 
      transition: background 0.3s; 
    } 
    .range-slider::-webkit-slider-thumb { 
      -webkit-appearance: none; 
      appearance: none; 
      width: 18px; 
      height: 18px; 
      border-radius: 50%; 
      background: white; 
      border: 2px solid #ea580c; 
      cursor: pointer; 
      box-shadow: 0 1px 3px rgba(0,0,0,0.1); 
      transition: transform 0.1s, box-shadow 0.1s; 
    } 
    .range-slider::-webkit-slider-thumb:hover { 
      transform: scale(1.1); 
      box-shadow: 0 2px 5px rgba(0,0,0,0.2); 
    } 
    .range-slider::-moz-range-thumb { 
      width: 18px; 
      height: 18px; 
      border-radius: 50%; 
      background: white; 
      border: 2px solid #ea580c; 
      cursor: pointer; 
      box-shadow: 0 1px 3px rgba(0,0,0,0.1); 
    } 
    input[type=number]::-webkit-inner-spin-button, 
    input[type=number]::-webkit-outer-spin-button { 
      -webkit-appearance: none; 
      margin: 0; 
    } 
    input[type=number] { 
      -moz-appearance: textfield; 
    } 
  `}</style> 
); 

// --- Constantes Globales --- 
const STOCK_CRITICO_THRESHOLD = 10; 
const STORAGE_KEY = 'erp_deposito_data_v1'; 

// --- Utilidades --- 
const generateId = (prefix = 'ID') => `${prefix}-${Date.now()}-${Math.floor(Math.random() * 10000)}`; 

// --- Componentes UI Generales --- 

const Card = ({ children, className = "", darkMode, onClick }) => ( 
  <div 
    onClick={onClick} 
    className={`rounded-2xl p-6 transition-all duration-300 ${ 
    darkMode 
      ? 'bg-neutral-800 text-neutral-200 shadow-lg shadow-black/20' 
      : 'bg-white text-neutral-800 shadow-sm border border-neutral-100' 
  } ${className}`}> 
    {children} 
  </div> 
); 

const Badge = ({ children, type = "neutral", darkMode }) => { 
  const styles = { 
    success: darkMode ? "bg-emerald-900/50 text-emerald-400 border-emerald-800" : "bg-emerald-100 text-emerald-700 border-emerald-200", 
    warning: darkMode ? "bg-amber-900/50 text-amber-400 border-amber-800" : "bg-amber-100 text-amber-700 border-amber-200", 
    danger: darkMode ? "bg-rose-900/50 text-rose-400 border-rose-800" : "bg-rose-100 text-rose-700 border-rose-200", 
    neutral: darkMode ? "bg-neutral-700 text-neutral-300 border-neutral-600" : "bg-neutral-100 text-neutral-700 border-neutral-200", 
    info: darkMode ? "bg-blue-900/50 text-blue-400 border-blue-800" : "bg-blue-100 text-blue-700 border-blue-200", 
  }; 
  return ( 
    <span className={`px-3 py-1 rounded-full text-xs font-bold border inline-flex items-center justify-center min-w-[100px] whitespace-nowrap ${styles[type] || styles.neutral}`}> 
      {children} 
    </span> 
  ); 
}; 

// --- Notificación Toast --- 
const Toast = ({ message, type = 'success', onClose, darkMode }) => { 
    if (!message) return null; 
    return ( 
        <div className={`fixed bottom-4 right-4 px-6 py-4 rounded-lg shadow-2xl flex items-center gap-3 animate-in slide-in-from-bottom-5 z-50 border-l-4 ${ 
            type === 'error' ? (darkMode ? 'bg-neutral-800 text-white border-red-500' : 'bg-white text-neutral-800 border-red-500') : 
            (darkMode ? 'bg-neutral-800 text-white border-orange-500' : 'bg-neutral-900 text-white border-orange-500') 
        }`}> 
            {type === 'success' ? <CheckCircle2 size={20} className="text-orange-500" /> : <AlertTriangle size={20} className="text-red-500" />} 
            <div> 
                <p className="font-medium text-sm">{message}</p> 
            </div> 
            <button onClick={onClose} className="ml-4 hover:opacity-75"><X size={16}/></button> 
        </div> 
    ); 
}; 

// --- Modal Genérico --- 
const Modal = ({ isOpen, onClose, title, children, darkMode, maxWidth = "max-w-lg" }) => { 
    if (!isOpen) return null; 
    return ( 
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm p-4 animate-in fade-in"> 
             <div className={`w-full ${maxWidth} rounded-xl shadow-2xl p-6 relative max-h-[90vh] overflow-y-auto custom-scrollbar ${darkMode ? 'bg-neutral-900 border border-neutral-700 text-white' : 'bg-white text-neutral-900'}`}> 
                <button onClick={onClose} className="absolute top-4 right-4 text-neutral-500 hover:text-red-500"><X size={20}/></button> 
                <h3 className="text-xl font-bold mb-4">{title}</h3> 
                {children} 
            </div> 
        </div> 
    ); 
}; 

// --- Datos Iniciales (Completados por IA) --- 
const DEPOSITOS_ESTRUCTURA = [
  { 
    id: 1, 
    nombre: 'Depósito Central', 
    ubicacion: 'Zona Norte', 
    capacidad: 1000, 
    ocupacion: 750,
    racks: [
      { id: 'R1', nombre: 'Rack A', niveles: 3, posiciones: 4, palets: [] },
      { id: 'R2', nombre: 'Rack B', niveles: 3, posiciones: 4, palets: [] },
    ]
  },
  { 
    id: 2, 
    nombre: 'Depósito Sur', 
    ubicacion: 'Zona Industrial', 
    capacidad: 500, 
    ocupacion: 120,
    racks: [
      { id: 'R3', nombre: 'Rack C', niveles: 2, posiciones: 3, palets: [] }
    ]
  },
  { 
    id: 3, 
    nombre: 'Depósito Este', 
    ubicacion: 'Centro Logístico', 
    capacidad: 2000, 
    ocupacion: 1800,
    racks: []
  },
];

// --- Componente Detalle de Rack ---
const RackDetail = ({ rack, onClose, darkMode }) => {
  const [selectedPalet, setSelectedPalet] = useState(null);
  const [palets, setPalets] = useState(rack.palets || []);
  const [showAddPaletModal, setShowAddPaletModal] = useState(false);
  const [showAddBoxModal, setShowAddBoxModal] = useState(false);
  
  // Estados para formularios
  const [newPaletCode, setNewPaletCode] = useState('');
  const [newBoxContent, setNewBoxContent] = useState('');
  const [selectedPosition, setSelectedPosition] = useState(null);

  const handleDeletePalet = () => {
    if (window.confirm('¿Estás seguro de eliminar este pallet y todo su contenido?')) {
        setPalets(palets.filter(p => p.id !== selectedPalet.id));
        setSelectedPalet(null);
    }
  };

  const handleAddPalet = (e) => {
    e.preventDefault();
    // Validar si es selección manual desde el modal
    const positionToUse = selectedPosition || { nivel: parseInt(e.target.nivel.value), columna: parseInt(e.target.columna.value) };
    
    if (!newPaletCode || !positionToUse) return;
    
    // Verificar si la posición está ocupada
    const isOccupied = palets.some(p => p.posicion.nivel === positionToUse.nivel && p.posicion.columna === positionToUse.columna);
    if (isOccupied) {
        alert("Esa posición ya está ocupada");
        return;
    }

    const newPalet = {
      id: generateId('PAL'),
      codigo: newPaletCode,
      posicion: positionToUse, 
      cajas: []
    };
    
    setPalets([...palets, newPalet]);
    setNewPaletCode('');
    setSelectedPosition(null);
    setShowAddPaletModal(false);
  };

  const handleAddBox = (e) => {
    e.preventDefault();
    if (!newBoxContent || !selectedPalet) return;
    
    const updatedPalets = palets.map(p => {
      if (p.id === selectedPalet.id) {
        return {
          ...p,
          cajas: [...p.cajas, { id: generateId('BOX'), contenido: newBoxContent, cantidad: 1 }]
        };
      }
      return p;
    });
    
    setPalets(updatedPalets);
    // Actualizar también el palet seleccionado para reflejar cambios en UI inmediata
    setSelectedPalet(updatedPalets.find(p => p.id === selectedPalet.id));
    setNewBoxContent('');
    setShowAddBoxModal(false);
  };

  const openAddPalet = (nivel, columna) => {
    setSelectedPosition({ nivel, columna });
    setShowAddPaletModal(true);
  };

  // Generar grid del rack
  const renderRackGrid = () => {
    let grid = [];
    for (let n = rack.niveles; n >= 1; n--) {
      let row = [];
      for (let c = 1; c <= rack.posiciones; c++) {
        const palet = palets.find(p => p.posicion.nivel === n && p.posicion.columna === c);
        row.push(
          <div 
            key={`${n}-${c}`} 
            className={`border-2 border-dashed rounded-lg h-32 flex items-center justify-center relative transition-colors ${
              darkMode ? 'border-neutral-700 hover:border-neutral-500' : 'border-gray-300 hover:border-gray-400'
            }`}
          >
            <div className="absolute top-1 left-2 text-xs opacity-50">N{n}-C{c}</div>
            {palet ? (
              <div 
                onClick={() => setSelectedPalet(palet)}
                className="w-24 h-24 bg-orange-100 border-2 border-orange-500 rounded cursor-pointer flex flex-col items-center justify-center shadow-md hover:scale-105 transition-transform"
              >
                <Box className="text-orange-600 mb-1" size={24} />
                <span className="text-xs font-bold text-orange-800">{palet.codigo}</span>
                <span className="text-[10px] text-orange-600">{palet.cajas.length} cajas</span>
              </div>
            ) : (
              <button 
                onClick={() => openAddPalet(n, c)}
                className={`flex flex-col items-center justify-center gap-2 p-2 rounded-lg hover:bg-opacity-20 transition-all w-full h-full border-2 border-dashed ${
                  darkMode 
                    ? 'border-neutral-700 hover:border-orange-500 hover:bg-orange-900/20 text-neutral-500 hover:text-orange-400' 
                    : 'border-neutral-300 hover:border-orange-400 hover:bg-orange-50 text-neutral-400 hover:text-orange-600'
                }`}
                title="Añadir Pallet en esta posición"
              >
                <div className="p-2 rounded-full bg-neutral-100 dark:bg-neutral-800 group-hover:bg-orange-100 dark:group-hover:bg-orange-900/50">
                    <Plus size={24} />
                </div>
                <span className="text-xs font-bold uppercase tracking-wider">Añadir Pallet</span>
              </button>
            )}
          </div>
        );
      }
      grid.push(<div key={n} className="grid grid-cols-4 gap-4 mb-4">{row}</div>);
    }
    return grid;
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4 animate-in fade-in">
      <div className={`w-full max-w-5xl h-[90vh] rounded-2xl shadow-2xl flex overflow-hidden ${darkMode ? 'bg-neutral-900 text-white' : 'bg-white text-neutral-900'}`}>
        
        {/* Lado Izquierdo: Visualización del Rack */}
        <div className="flex-1 p-6 overflow-y-auto border-r border-neutral-200 dark:border-neutral-800">
          <div className="flex justify-between items-center mb-6">
            <div>
              <h2 className="text-2xl font-bold flex items-center gap-2"><Layers className="text-orange-500"/> {rack.nombre}</h2>
              <p className="text-sm opacity-60">Visualización de niveles y posiciones</p>
            </div>
            <div className="flex gap-2">
                <button 
                    onClick={() => setShowAddPaletModal(true)}
                    className="flex items-center gap-2 px-3 py-1.5 bg-orange-100 text-orange-700 rounded-lg text-sm font-bold hover:bg-orange-200 transition-colors"
                >
                    <Plus size={16}/> Nuevo Pallet
                </button>
                <button onClick={onClose} className="p-2 hover:bg-neutral-100 dark:hover:bg-neutral-800 rounded-full"><X/></button>
            </div>
          </div>
          
          <div className="bg-neutral-100 dark:bg-neutral-950 p-6 rounded-xl border border-neutral-200 dark:border-neutral-800">
            <div className={`grid grid-cols-${rack.posiciones} gap-4`}>
               {/* Headers de Columnas */}
               {Array.from({ length: rack.posiciones }).map((_, i) => (
                 <div key={i} className="text-center text-xs font-bold opacity-50 mb-2">Col {i+1}</div>
               ))}
            </div>
            {renderRackGrid()}
             {/* Base del Rack */}
             <div className="h-4 w-full bg-neutral-300 dark:bg-neutral-800 rounded mt-2"></div>
          </div>
        </div>

        {/* Lado Derecho: Detalles del Palet */}
        <div className="w-96 p-6 bg-neutral-50 dark:bg-neutral-900/50 flex flex-col">
          {selectedPalet ? (
            <>
              <div className="mb-6 pb-6 border-b border-neutral-200 dark:border-neutral-800">
                <div className="flex justify-between items-start mb-2">
                   <h3 className="text-xl font-bold text-orange-500">{selectedPalet.codigo}</h3>
                   <span className="text-xs px-2 py-1 bg-orange-100 text-orange-700 rounded-full font-bold">
                     N{selectedPalet.posicion.nivel}-C{selectedPalet.posicion.columna}
                   </span>
                </div>
                <p className="text-sm opacity-60">Contenido del Palet</p>
              </div>

              <div className="flex-1 overflow-y-auto space-y-3">
                <div className="flex justify-between items-center mb-2">
                  <h4 className="font-bold text-sm flex items-center gap-2"><Package size={16}/> Contenido ({selectedPalet.cajas.length})</h4>
                  <button 
                    onClick={() => setShowAddBoxModal(true)}
                    className="flex-1 sm:flex-none flex items-center justify-center gap-2 px-4 py-2 border rounded-lg transition-colors border-neutral-300 text-neutral-700 hover:bg-neutral-50 dark:border-neutral-700 dark:text-neutral-300 dark:hover:bg-neutral-800 text-xs"
                  >
                    <PackageOpen size={14} /> Agregar Caja al Pallet
                  </button>
                </div>
                
                {selectedPalet.cajas.length === 0 ? (
                  <div className="text-center py-8 opacity-40 text-sm border-2 border-dashed rounded-lg">
                    Palet vacío
                  </div>
                ) : (
                  selectedPalet.cajas.map(box => (
                    <div key={box.id} className="p-3 bg-white dark:bg-neutral-800 rounded-lg shadow-sm border border-neutral-100 dark:border-neutral-700 flex items-center gap-3">
                      <Box size={16} className="text-orange-400"/>
                      <div className="flex-1">
                        <p className="text-sm font-medium">{box.contenido}</p>
                        <p className="text-[10px] opacity-50">{box.id}</p>
                      </div>
                      <span className="text-xs font-bold">x{box.cantidad}</span>
                    </div>
                  ))
                )}
              </div>
              
              <div className="mt-4 pt-4 border-t border-neutral-200 dark:border-neutral-800 space-y-2">
                <button 
                  onClick={handleDeletePalet}
                  className="w-full py-2 text-sm text-red-600 hover:bg-red-50 dark:hover:bg-red-900/20 rounded-lg flex items-center justify-center gap-2 transition-colors"
                >
                  <Trash2 size={16}/> Eliminar Pallet
                </button>
                <button 
                  onClick={() => setSelectedPalet(null)}
                  className="w-full py-2 text-sm text-neutral-500 hover:text-neutral-800 dark:hover:text-white"
                >
                  Cerrar Detalles
                </button>
              </div>
            </>
          ) : (
            <div className="flex-1 flex flex-col items-center justify-center text-center opacity-40">
              <Layers size={48} className="mb-4"/>
              <p className="text-lg font-medium">Selecciona un palet</p>
              <p className="text-sm mb-6">Haz clic en un palet del rack para ver o gestionar sus cajas.</p>
              
              <button 
                onClick={() => setShowAddPaletModal(true)}
                className="flex items-center justify-center gap-2 px-6 py-3 border-2 border-dashed rounded-xl transition-colors border-neutral-400 text-neutral-600 hover:bg-neutral-100 dark:border-neutral-600 dark:text-neutral-400 dark:hover:bg-neutral-800"
              >
                <Plus size={20} /> Agregar Pallet
              </button>
            </div>
          )}
        </div>
      </div>

      {/* Modal Agregar Palet */}
      <Modal 
        isOpen={showAddPaletModal} 
        onClose={() => { setShowAddPaletModal(false); setSelectedPosition(null); }} 
        title="Nuevo Pallet" 
        darkMode={darkMode}
      >
        <form onSubmit={handleAddPalet} className="space-y-4">
          <div>
            <label className="block text-sm font-medium mb-1">Código del Pallet</label>
            <input 
              autoFocus
              type="text" 
              className={`w-full p-2 rounded border ${darkMode ? 'bg-neutral-800 border-neutral-700' : 'bg-white border-neutral-300'}`}
              placeholder="Ej: PAL-001"
              value={newPaletCode}
              onChange={e => setNewPaletCode(e.target.value)}
            />
          </div>

          {!selectedPosition && (
            <div className="grid grid-cols-2 gap-4">
               <div>
                <label className="block text-sm font-medium mb-1">Nivel</label>
                <select name="nivel" className={`w-full p-2 rounded border ${darkMode ? 'bg-neutral-800 border-neutral-700' : 'bg-white border-neutral-300'}`}>
                    {Array.from({ length: rack.niveles }).map((_, i) => (
                        <option key={i} value={i + 1}>{i + 1}</option>
                    ))}
                </select>
               </div>
               <div>
                <label className="block text-sm font-medium mb-1">Columna</label>
                <select name="columna" className={`w-full p-2 rounded border ${darkMode ? 'bg-neutral-800 border-neutral-700' : 'bg-white border-neutral-300'}`}>
                    {Array.from({ length: rack.posiciones }).map((_, i) => (
                        <option key={i} value={i + 1}>{i + 1}</option>
                    ))}
                </select>
               </div>
            </div>
          )}

          <div className="flex justify-end gap-2 mt-4">
             <button type="button" onClick={() => { setShowAddPaletModal(false); setSelectedPosition(null); }} className="px-4 py-2 text-sm text-neutral-500">Cancelar</button>
             <button type="submit" className="px-4 py-2 text-sm bg-orange-600 text-white rounded hover:bg-orange-700">Guardar</button>
          </div>
        </form>
      </Modal>

      {/* Modal Agregar Caja */}
      <Modal 
        isOpen={showAddBoxModal} 
        onClose={() => setShowAddBoxModal(false)} 
        title={`Agregar Caja a ${selectedPalet?.codigo}`} 
        darkMode={darkMode}
      >
        <form onSubmit={handleAddBox} className="space-y-4">
          <div>
            <label className="block text-sm font-medium mb-1">Contenido / Producto</label>
            <input 
              autoFocus
              type="text" 
              className={`w-full p-2 rounded border ${darkMode ? 'bg-neutral-800 border-neutral-700' : 'bg-white border-neutral-300'}`}
              placeholder="Ej: Tornillos 5mm"
              value={newBoxContent}
              onChange={e => setNewBoxContent(e.target.value)}
            />
          </div>
          <div>
             <label className="block text-sm font-medium mb-1">Cantidad de unidades</label>
              <input 
              type="number" 
              min="1"
              className={`w-full p-2 rounded border ${darkMode ? 'bg-neutral-800 border-neutral-700' : 'bg-white border-neutral-300'}`}
              placeholder="Ej: 50"
              />
          </div>
          <div className="flex justify-end gap-2 mt-4">
             <button type="button" onClick={() => setShowAddBoxModal(false)} className="px-4 py-2 text-sm text-neutral-500">Cancelar</button>
             <button type="submit" className="px-4 py-2 text-sm bg-orange-600 text-white rounded hover:bg-orange-700">Agregar Caja</button>
          </div>
        </form>
      </Modal>
    </div>
  );
};

// --- Componente Principal ---
export default function DepositoVisualizer() {
  const [darkMode, setDarkMode] = useState(false);
  const [showToast, setShowToast] = useState(false);
  const [activeTab, setActiveTab] = useState('dashboard');
  const [selectedDep, setSelectedDep] = useState(null);
  const [selectedRack, setSelectedRack] = useState(null);

  // Manejador para abrir un depósito
  const handleOpenDep = (dep) => {
    setSelectedDep(dep);
    setActiveTab('deposito_detail');
  };

  return (
    <div className={`min-h-screen ${darkMode ? 'bg-neutral-900 text-neutral-200' : 'bg-gray-50 text-gray-800'} transition-colors duration-300`}>
      <GlobalStyles />
      
      {/* Barra de Navegación Superior */}
      <nav className={`sticky top-0 z-40 border-b px-6 py-4 flex items-center justify-between backdrop-blur-md ${darkMode ? 'bg-neutral-900/80 border-neutral-800' : 'bg-white/80 border-gray-200'}`}>
        <div className="flex items-center gap-3 cursor-pointer" onClick={() => setActiveTab('dashboard')}>
          <Warehouse className="text-orange-500" size={28} />
          <h1 className="text-xl font-bold tracking-tight">ERP Depósito <span className="text-orange-500">Pro</span></h1>
        </div>
        
        <div className="flex items-center gap-4">
          <button 
            onClick={() => setDarkMode(!darkMode)}
            className={`p-2 rounded-full transition-colors ${darkMode ? 'hover:bg-neutral-800 text-yellow-400' : 'hover:bg-gray-100 text-gray-600'}`}
          >
            {darkMode ? <Sun size={20} /> : <Moon size={20} />}
          </button>
          <div className="h-8 w-8 rounded-full bg-gradient-to-tr from-orange-400 to-red-500 flex items-center justify-center text-white font-bold text-sm">
            AD
          </div>
        </div>
      </nav>

      {/* Contenido Principal */}
      <main className="p-6 max-w-7xl mx-auto space-y-6">
        
        {activeTab === 'dashboard' && (
          <>
            {/* Métricas Rápidas */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
              <Card darkMode={darkMode} className="flex items-center gap-4">
                <div className="p-3 rounded-xl bg-blue-100 text-blue-600 dark:bg-blue-900/30 dark:text-blue-400">
                  <Package size={24} />
                </div>
                <div>
                  <p className="text-sm text-gray-500 dark:text-gray-400">Total Productos</p>
                  <h3 className="text-2xl font-bold">1,245</h3>
                </div>
              </Card>
              
              <Card darkMode={darkMode} className="flex items-center gap-4">
                <div className="p-3 rounded-xl bg-emerald-100 text-emerald-600 dark:bg-emerald-900/30 dark:text-emerald-400">
                  <TrendingUp size={24} />
                </div>
                <div>
                  <p className="text-sm text-gray-500 dark:text-gray-400">Entradas Hoy</p>
                  <h3 className="text-2xl font-bold">+45</h3>
                </div>
              </Card>

              <Card darkMode={darkMode} className="flex items-center gap-4">
                 <div className="p-3 rounded-xl bg-rose-100 text-rose-600 dark:bg-rose-900/30 dark:text-rose-400">
                  <AlertTriangle size={24} />
                </div>
                <div>
                  <p className="text-sm text-gray-500 dark:text-gray-400">Stock Crítico</p>
                  <h3 className="text-2xl font-bold">12</h3>
                </div>
              </Card>

              <Card darkMode={darkMode} className="flex items-center gap-4">
                <div className="p-3 rounded-xl bg-purple-100 text-purple-600 dark:bg-purple-900/30 dark:text-purple-400">
                  <Warehouse size={24} />
                </div>
                <div>
                  <p className="text-sm text-gray-500 dark:text-gray-400">Ocupación Global</p>
                  <h3 className="text-2xl font-bold">82%</h3>
                </div>
              </Card>
            </div>

            {/* Sección de Depósitos */}
            <div>
              <h2 className="text-lg font-bold mb-4 flex items-center gap-2">
                <LayoutGrid size={20} />
                Vista General de Depósitos
              </h2>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                {DEPOSITOS_ESTRUCTURA.map((dep) => (
                  <Card 
                    key={dep.id} 
                    darkMode={darkMode} 
                    className="hover:ring-2 ring-orange-500/50 cursor-pointer hover:-translate-y-1"
                    onClick={() => handleOpenDep(dep)}
                  >
                    <div className="flex justify-between items-start mb-4">
                      <div className="p-2 rounded-lg bg-orange-100 text-orange-600 dark:bg-orange-900/30 dark:text-orange-400">
                        <Building size={20} />
                      </div>
                      <Badge darkMode={darkMode} type={dep.ocupacion / dep.capacidad > 0.9 ? 'danger' : 'success'}>
                        {Math.round((dep.ocupacion / dep.capacidad) * 100)}% Ocupado
                      </Badge>
                    </div>
                    <h3 className="font-bold text-lg mb-1">{dep.nombre}</h3>
                    <p className="text-sm text-gray-500 dark:text-gray-400 mb-4 flex items-center gap-1">
                      <MapPin size={14} /> {dep.ubicacion}
                    </p>
                    
                    <div className="w-full bg-gray-200 rounded-full h-2.5 dark:bg-gray-700 mb-2">
                      <div 
                        className={`h-2.5 rounded-full ${dep.ocupacion / dep.capacidad > 0.9 ? 'bg-red-500' : 'bg-emerald-500'}`} 
                        style={{ width: `${(dep.ocupacion / dep.capacidad) * 100}%` }}
                      ></div>
                    </div>
                    <div className="flex justify-between text-xs text-gray-500">
                      <span>{dep.ocupacion} unid.</span>
                      <span>Capacidad: {dep.capacidad}</span>
                    </div>
                    <div className="mt-4 pt-4 border-t border-neutral-100 dark:border-neutral-700 text-sm text-orange-600 font-medium flex items-center gap-1">
                      Ver Racks <ArrowRight size={14}/>
                    </div>
                  </Card>
                ))}
              </div>
            </div>
          </>
        )}

        {/* Vista Detallada de Depósito (Racks) */}
        {activeTab === 'deposito_detail' && selectedDep && (
          <div className="animate-in fade-in slide-in-from-right-4 duration-300">
            <button 
              onClick={() => setActiveTab('dashboard')} 
              className="mb-4 flex items-center gap-2 text-sm text-neutral-500 hover:text-orange-500 transition-colors"
            >
              <ArrowLeft size={16}/> Volver al Dashboard
            </button>
            
            <div className="flex items-center justify-between mb-6">
              <div>
                <h2 className="text-2xl font-bold">{selectedDep.nombre}</h2>
                <p className="text-neutral-500 flex items-center gap-1"><MapPin size={14}/> {selectedDep.ubicacion}</p>
              </div>
              <button className="px-4 py-2 bg-orange-600 text-white rounded-lg text-sm font-medium hover:bg-orange-700">
                + Nuevo Rack
              </button>
            </div>

            {selectedDep.racks && selectedDep.racks.length > 0 ? (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {selectedDep.racks.map(rack => (
                  <Card key={rack.id} darkMode={darkMode} className="border-l-4 border-l-orange-500">
                    <div className="flex justify-between items-start mb-4">
                      <h3 className="font-bold text-lg flex items-center gap-2"><Layers size={18} className="text-orange-500"/> {rack.nombre}</h3>
                      <span className="text-xs bg-neutral-100 dark:bg-neutral-800 px-2 py-1 rounded">ID: {rack.id}</span>
                    </div>
                    
                    <div className="grid grid-cols-2 gap-4 mb-4">
                      <div className="p-3 bg-neutral-50 dark:bg-neutral-800 rounded-lg text-center">
                        <span className="block text-2xl font-bold text-neutral-700 dark:text-neutral-200">{rack.niveles}</span>
                        <span className="text-xs text-neutral-500 uppercase tracking-wider">Niveles</span>
                      </div>
                      <div className="p-3 bg-neutral-50 dark:bg-neutral-800 rounded-lg text-center">
                        <span className="block text-2xl font-bold text-neutral-700 dark:text-neutral-200">{rack.posiciones}</span>
                        <span className="text-xs text-neutral-500 uppercase tracking-wider">Posiciones</span>
                      </div>
                    </div>
                    
                    <button 
                      onClick={() => setSelectedRack(rack)}
                      className="w-full py-2 bg-orange-50 text-orange-600 dark:bg-orange-900/20 dark:text-orange-400 rounded-lg font-medium hover:bg-orange-100 dark:hover:bg-orange-900/30 transition-colors"
                    >
                      Gestionar Palets
                    </button>
                  </Card>
                ))}
              </div>
            ) : (
              <div className="text-center py-20 border-2 border-dashed border-neutral-300 dark:border-neutral-700 rounded-xl">
                <Layers size={48} className="mx-auto text-neutral-300 mb-4"/>
                <p className="text-lg font-medium text-neutral-500">Este depósito aún no tiene racks configurados.</p>
              </div>
            )}
          </div>
        )}

        {/* Modal de Detalle de Rack (Gestión de Palets) */}
        {selectedRack && (
          <RackDetail 
            rack={selectedRack} 
            onClose={() => setSelectedRack(null)} 
            darkMode={darkMode} 
          />
        )}

        {/* Botón de ejemplo para Toast */}
        {activeTab === 'dashboard' && (
          <div className="flex justify-center mt-8">
             <button 
               onClick={() => setShowToast(true)}
               className="px-6 py-3 bg-orange-600 hover:bg-orange-700 text-white rounded-lg font-medium shadow-lg shadow-orange-500/30 transition-all active:scale-95 flex items-center gap-2"
             >
               <CheckCircle2 size={18} />
               Probar Notificación
             </button>
          </div>
        )}

      </main>

      {showToast && (
        <Toast 
          message="Operación realizada con éxito" 
          type="success" 
          onClose={() => setShowToast(false)} 
          darkMode={darkMode} 
        />
      )}
    </div>
  );
}
