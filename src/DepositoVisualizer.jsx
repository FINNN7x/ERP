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
  { id: 1, nombre: 'Depósito Central', ubicacion: 'Zona Norte', capacidad: 1000, ocupacion: 750 },
  { id: 2, nombre: 'Depósito Sur', ubicacion: 'Zona Industrial', capacidad: 500, ocupacion: 120 },
  { id: 3, nombre: 'Depósito Este', ubicacion: 'Centro Logístico', capacidad: 2000, ocupacion: 1800 },
];

// --- Componente Principal ---
export default function DepositoVisualizer() {
  const [darkMode, setDarkMode] = useState(false);
  const [showToast, setShowToast] = useState(false);
  const [activeTab, setActiveTab] = useState('dashboard');

  return (
    <div className={`min-h-screen ${darkMode ? 'bg-neutral-900 text-neutral-200' : 'bg-gray-50 text-gray-800'} transition-colors duration-300`}>
      <GlobalStyles />
      
      {/* Barra de Navegación Superior */}
      <nav className={`sticky top-0 z-40 border-b px-6 py-4 flex items-center justify-between backdrop-blur-md ${darkMode ? 'bg-neutral-900/80 border-neutral-800' : 'bg-white/80 border-gray-200'}`}>
        <div className="flex items-center gap-3">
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
              <Card key={dep.id} darkMode={darkMode} className="hover:ring-2 ring-orange-500/50 cursor-pointer">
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
              </Card>
            ))}
          </div>
        </div>

        {/* Botón de ejemplo para Toast */}
        <div className="flex justify-center mt-8">
           <button 
             onClick={() => setShowToast(true)}
             className="px-6 py-3 bg-orange-600 hover:bg-orange-700 text-white rounded-lg font-medium shadow-lg shadow-orange-500/30 transition-all active:scale-95 flex items-center gap-2"
           >
             <CheckCircle2 size={18} />
             Probar Notificación
           </button>
        </div>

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
