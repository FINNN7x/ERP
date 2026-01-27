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
  PackageOpen, // Icono para caja abierta
  Briefcase,
  Barcode,
  Calculator,
  StickyNote,
  UserCog,
  Wrench,
  Plug,
  Copy,
  Check
} from 'lucide-react';

import IntegrationsView from './Integraciones';
import ToolsApp, { 
  EanGeneratorView, 
  ProfitCalculatorView, 
  KanbanBoardView, 
  UserManagementView, 
  GeneralMetricsView, 
  ToolsDashboard 
} from './Herramientas.jsx';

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

// --- Widgets Funcionales ---

const EanGeneratorWidget = ({ darkMode }) => {
    const [type, setType] = useState(13); 
    const [currentEan, setCurrentEan] = useState('');
    const [copied, setCopied] = useState(false);

    const generate = (e) => {
        e.stopPropagation();
        const generateDigit = () => Math.floor(Math.random() * 10);
        const calculateCheckDigit = (digits) => {
            let sum = 0;
            for (let i = 0; i < digits.length; i++) {
                let weight = (digits.length === 12) ? (i % 2 === 0 ? 1 : 3) : (i % 2 === 0 ? 3 : 1);
                sum += digits[i] * weight;
            }
            return (10 - (sum % 10)) % 10;
        };
        const length = type === 13 ? 12 : 7;
        const digits = Array.from({ length }, generateDigit);
        const check = calculateCheckDigit(digits);
        setCurrentEan(digits.join('') + check);
        setCopied(false);
    };

    const handleCopy = (e) => {
        e.stopPropagation();
        if (currentEan) {
            navigator.clipboard.writeText(currentEan);
            setCopied(true);
            setTimeout(() => setCopied(false), 2000);
        }
    };

    return (
        <div className={`p-6 rounded-2xl h-full flex flex-col relative border overflow-hidden ${darkMode ? 'bg-neutral-900 border-neutral-800 text-white' : 'bg-white border-neutral-200 text-neutral-800'}`}>
            <div className="flex items-center gap-3 mb-4 relative z-10">
                <div className={`p-3 rounded-xl ${darkMode ? 'bg-orange-900/20 text-orange-400' : 'bg-orange-50 text-orange-600'}`}>
                    <Barcode size={24}/>
                </div>
                <h3 className="text-lg font-bold">Generador EAN</h3>
            </div>
            
            <div className="flex gap-2 mb-4 justify-center relative z-10">
                <button onClick={(e) => { e.stopPropagation(); setType(13); }} className={`px-4 py-2 rounded-lg border transition-all flex-1 text-sm ${type === 13 ? 'bg-zinc-600 text-white border-zinc-600' : darkMode ? 'bg-neutral-900 border-neutral-700 text-neutral-400' : 'bg-white border-neutral-200 text-neutral-600'}`}>EAN-13</button>
                <button onClick={(e) => { e.stopPropagation(); setType(8); }} className={`px-4 py-2 rounded-lg border transition-all flex-1 text-sm ${type === 8 ? 'bg-zinc-600 text-white border-zinc-600' : darkMode ? 'bg-neutral-900 border-neutral-700 text-neutral-400' : 'bg-white border-neutral-200 text-neutral-600'}`}>EAN-8</button>
            </div>

            <div className={`rounded-xl p-4 text-center border mb-4 relative z-10 ${darkMode ? 'bg-neutral-900 border-neutral-700' : 'bg-white border-neutral-200'}`}>
                {currentEan ? (
                    <>
                        <div className="text-[10px] text-neutral-500 mb-1 font-mono tracking-wider uppercase">Generado</div>
                        <div className="text-xl font-bold font-mono tracking-widest break-all">{currentEan}</div>
                    </>
                ) : (
                    <div className="text-neutral-500 py-2 opacity-50 text-sm">Listo para generar</div>
                )}
            </div>

            <div className="flex gap-3 mt-auto relative z-10">
                <button onClick={generate} className="flex-1 py-2 bg-zinc-700 text-white font-bold rounded-xl hover:bg-zinc-600 transition-colors flex items-center justify-center gap-2 text-sm">
                    <RefreshCw size={16}/> Generar
                </button>
                <button onClick={handleCopy} disabled={!currentEan} className={`px-4 py-2 font-medium rounded-xl border transition-colors flex items-center justify-center gap-2 ${darkMode ? 'border-neutral-600 hover:bg-neutral-700 text-white' : 'border-neutral-300 hover:bg-neutral-50 text-neutral-700'}`}>
                    {copied ? <Check size={16}/> : <Copy size={16}/>}
                </button>
            </div>

            {/* Fondo Decorativo */}
            <div className="absolute -right-6 -bottom-6 opacity-5 transform rotate-12 transition-transform duration-500 pointer-events-none text-orange-500">
                <Barcode size={120} />
            </div>
        </div>
    );
};

const CalculatorWidget = ({ darkMode }) => {
    const [baseCost, setBaseCost] = useState('');
    const [salePrice, setSalePrice] = useState('');
    const [fixedCosts, setFixedCosts] = useState([{ id: 1, name: "Envío", value: "" }]);
    const [percentageCosts, setPercentageCosts] = useState([{ id: 1, name: "IVA", value: "21" }]);
    
    const updateRow = (setter, list, id, field, val) => setter(list.map(i => i.id === id ? { ...i, [field]: val } : i));
    const addRow = (setter, list) => setter([...list, { id: Date.now(), name: "", value: "" }]);
    const removeRow = (setter, list, id) => setter(list.filter(i => i.id !== id));

    const results = useMemo(() => {
        const cost = parseFloat(baseCost) || 0;
        const price = parseFloat(salePrice) || 0;
        const totalFixed = fixedCosts.reduce((acc, i) => acc + (parseFloat(i.value) || 0), 0);
        const totalPercent = percentageCosts.reduce((acc, i) => acc + (price * ((parseFloat(i.value) || 0) / 100)), 0);
        const totalExpenses = cost + totalFixed + totalPercent;
        const profit = price - totalExpenses;
        const margin = price > 0 ? (profit / price) * 100 : 0;
        return { profit, margin };
    }, [baseCost, salePrice, fixedCosts, percentageCosts]);

    const inputClass = `w-full px-3 py-2 border rounded-lg outline-none focus:ring-2 focus:ring-orange-500/20 focus:border-orange-500 text-sm ${darkMode ? 'bg-neutral-900 border-neutral-700 text-white' : 'bg-white border-neutral-200'}`;

    return (
        <div className={`p-6 rounded-2xl h-full flex flex-col relative border overflow-hidden ${darkMode ? 'bg-neutral-900 border-neutral-800 text-white' : 'bg-white border-neutral-200 text-neutral-800'}`}>
            <div className="flex-1 relative z-10 pr-1 pb-16">
                <div className="flex items-center gap-3 mb-4">
                    <div className={`p-3 rounded-xl ${darkMode ? 'bg-orange-900/20 text-orange-400' : 'bg-orange-50 text-orange-600'}`}>
                        <Calculator size={24}/>
                    </div>
                    <h4 className="text-lg font-bold">Calculadora</h4>
                </div>
                
                <div className="grid grid-cols-2 gap-3 mb-3">
                    <div>
                        <label className="block text-xs font-medium mb-1 opacity-70">Costo Base</label>
                        <input type="number" className={inputClass} value={baseCost} onChange={e => setBaseCost(e.target.value)} placeholder="0.00" onClick={e => e.stopPropagation()}/>
                    </div>
                    <div>
                        <label className="block text-xs font-medium mb-1 opacity-70">Precio Venta</label>
                        <input type="number" className={`${inputClass} font-bold text-orange-500`} value={salePrice} onChange={e => setSalePrice(e.target.value)} placeholder="0.00" onClick={e => e.stopPropagation()}/>
                    </div>
                </div>

                <div className="space-y-3">
                    <div className="border-t pt-2 dark:border-neutral-700">
                        <div className="flex justify-between items-center mb-1"><span className="text-xs font-bold opacity-70">Gastos Fijos</span><button onClick={(e) => {e.stopPropagation(); addRow(setFixedCosts, fixedCosts)}} className="text-[10px] text-orange-600 hover:underline">+ Agregar</button></div>
                        {fixedCosts.map(c => (
                            <div key={c.id} className="flex gap-2 mb-2">
                                <input placeholder="Nombre" className={inputClass} value={c.name} onChange={e => updateRow(setFixedCosts, fixedCosts, c.id, 'name', e.target.value)} onClick={e => e.stopPropagation()}/>
                                <input type="number" placeholder="0.00" className={`w-20 ${inputClass} text-right`} value={c.value} onChange={e => updateRow(setFixedCosts, fixedCosts, c.id, 'value', e.target.value)} onClick={e => e.stopPropagation()}/>
                                <button onClick={(e) => {e.stopPropagation(); removeRow(setFixedCosts, fixedCosts, c.id)}} className="text-neutral-400 hover:text-red-500"><Trash2 size={14}/></button>
                            </div>
                        ))}
                    </div>
                    <div className="border-t pt-2 dark:border-neutral-700">
                        <div className="flex justify-between items-center mb-1"><span className="text-xs font-bold opacity-70">Impuestos (%)</span><button onClick={(e) => {e.stopPropagation(); addRow(setPercentageCosts, percentageCosts)}} className="text-[10px] text-orange-600 hover:underline">+ Agregar</button></div>
                        {percentageCosts.map(c => (
                            <div key={c.id} className="flex gap-2 mb-2">
                                <input placeholder="Nombre" className={inputClass} value={c.name} onChange={e => updateRow(setPercentageCosts, percentageCosts, c.id, 'name', e.target.value)} onClick={e => e.stopPropagation()}/>
                                <input type="number" placeholder="%" className={`w-20 ${inputClass} text-right`} value={c.value} onChange={e => updateRow(setPercentageCosts, percentageCosts, c.id, 'value', e.target.value)} onClick={e => e.stopPropagation()}/>
                                <button onClick={(e) => {e.stopPropagation(); removeRow(setPercentageCosts, percentageCosts, c.id)}} className="text-neutral-400 hover:text-red-500"><Trash2 size={14}/></button>
                            </div>
                        ))}
                    </div>
                </div>
            </div>

            {/* Sticky Footer Result */}
            <div className={`absolute bottom-0 left-0 right-0 p-4 border-t flex justify-between items-center z-20 backdrop-blur-md ${darkMode ? 'bg-neutral-800/90 border-neutral-700' : 'bg-white/90 border-neutral-200'}`}>
                <div>
                    <div className="text-[10px] opacity-70">Ganancia</div>
                    <div className={`text-lg font-bold ${results.profit >= 0 ? 'text-emerald-500' : 'text-red-500'}`}>${results.profit.toFixed(0)}</div>
                </div>
                <div className={`text-sm font-bold px-2 py-1 rounded ${results.profit >= 0 ? 'bg-emerald-100 text-emerald-700' : 'bg-red-100 text-red-700'}`}>{results.margin.toFixed(1)}%</div>
            </div>

            {/* Fondo Decorativo */}
            <div className="absolute -right-6 -bottom-6 opacity-5 transform rotate-12 transition-transform duration-500 pointer-events-none text-orange-500">
                <Calculator size={120} />
            </div>
        </div>
    );
};

const MetricsWidget = ({ darkMode }) => {
    // Estado local para simular interactividad
    const [viewMode, setViewMode] = useState('Semana');
    
    // Función para cambiar el modo de vista cíclicamente
    const cycleViewMode = (e) => {
        e.stopPropagation();
        const modes = ['Día', 'Semana', 'Mes', 'Año'];
        const currentIndex = modes.indexOf(viewMode);
        const nextIndex = (currentIndex + 1) % modes.length;
        setViewMode(modes[nextIndex]);
    };

    // Datos simulados según la vista
    const getData = () => {
        switch(viewMode) {
            case 'Día': return [10, 25, 15, 30, 20, 45, 10, 25, 15, 30, 20, 45]; // Horas
            case 'Semana': return [40, 65, 30, 85, 50, 90, 60]; // Días
            case 'Mes': return [40, 55, 35, 70, 45, 60, 50, 75, 55, 80, 65, 90]; // Semanas/Días
            case 'Año': return [60, 70, 65, 85, 90, 80, 95, 100, 85, 90, 95, 110]; // Meses
            default: return [];
        }
    };

    const getTotal = () => {
        switch(viewMode) {
            case 'Día': return '$18.200';
            case 'Semana': return '$125.400';
            case 'Mes': return '$540.000';
            case 'Año': return '$6.2M';
            default: return '$0';
        }
    };

    const getLabel = () => {
        switch(viewMode) {
            case 'Día': return 'Ventas Hoy';
            case 'Semana': return 'Ventas Semana';
            case 'Mes': return 'Ventas Mes';
            case 'Año': return 'Ventas Año';
            default: return '';
        }
    };

    const getTooltip = (index, value) => {
        switch(viewMode) {
            case 'Día': 
                const hour = index * 2; // Cada barra representa 2 horas
                return `${hour}:00 - $${value}`;
            case 'Semana': 
                const days = ['Lun', 'Mar', 'Mié', 'Jue', 'Vie', 'Sáb', 'Dom'];
                return `${days[index]}: $${value}`;
            case 'Mes': 
                return `Día ${index * 3 + 1}: $${value}`; // Aproximación visual
            case 'Año': 
                const months = ['Ene', 'Feb', 'Mar', 'Abr', 'May', 'Jun', 'Jul', 'Ago', 'Sep', 'Oct', 'Nov', 'Dic'];
                return `${months[index]}: $${value}`;
            default: return `$${value}`;
        }
    };
    
    const data = getData();
    const total = getTotal();
    const label = getLabel();
    
    return (
        <div className={`p-4 rounded-2xl h-full flex flex-col justify-between relative border overflow-hidden ${darkMode ? 'bg-neutral-900 border-neutral-800 text-white' : 'bg-white border-neutral-200 text-neutral-800'}`}>
            <div className="flex justify-between items-start mb-2 relative z-10">
                 <div className="flex items-center gap-3">
                    <div className={`p-2 rounded-xl ${darkMode ? 'bg-orange-900/20 text-orange-400' : 'bg-orange-50 text-orange-600'}`}>
                        {viewMode === 'Año' || viewMode === 'Mes' ? <BarChart3 size={18} /> : <Activity size={18} />}
                    </div>
                    <div>
                        <h4 className="text-sm font-bold">Métricas</h4>
                        <div className="text-xs opacity-60 cursor-pointer hover:underline flex items-center gap-1 select-none" onClick={cycleViewMode}>
                            {viewMode} <ChevronDown size={10} className="inline"/>
                        </div>
                    </div>
                </div>
                <div className="text-right mr-8">
                    <div className="font-bold text-lg">{total}</div>
                    <div className="text-[10px] opacity-60 text-right">{label}</div>
                </div>
            </div>

            <div className="flex items-end justify-between gap-1 h-12 mt-2 relative z-10">
                {data.map((h, i) => (
                    <div 
                        key={i} 
                        className={`flex-1 rounded-t transition-all duration-500 ${darkMode ? 'bg-orange-500/50 hover:bg-orange-500' : 'bg-orange-400 hover:bg-orange-500'}`} 
                        style={{ height: `${(h/110)*100}%` }}
                        title={getTooltip(i, h)}
                    ></div>
                ))}
            </div>
            
            <div className="flex justify-between text-[10px] opacity-50 mt-1 relative z-10">
                <span>{viewMode === 'Día' ? '00:00' : (viewMode === 'Semana' ? 'Lun' : (viewMode === 'Mes' ? '1' : 'Ene'))}</span>
                <span>{viewMode === 'Día' ? '23:59' : (viewMode === 'Semana' ? 'Dom' : (viewMode === 'Mes' ? '30' : 'Dic'))}</span>
            </div>

            {/* Fondo Decorativo */}
            <div className="absolute -right-6 -bottom-6 opacity-5 transform rotate-12 transition-transform duration-500 pointer-events-none text-orange-500">
                <BarChart3 size={100} />
            </div>
        </div>
    );
};

const KanbanWidget = ({ darkMode }) => {
    // Estado local para tareas
    const [tasks, setTasks] = useState([
        { id: 1, text: 'Revisar stock crítico', done: false, priority: 'high' },
        { id: 2, text: 'Llamar a proveedor', done: false, priority: 'medium' }
    ]);
    const [newTask, setNewTask] = useState('');
    const [isAdding, setIsAdding] = useState(false);

    const toggleTask = (id) => {
        setTasks(tasks.map(t => t.id === id ? { ...t, done: !t.done } : t));
    };

    const addTask = (e) => {
        e.preventDefault();
        if (!newTask.trim()) return;
        setTasks([...tasks, { id: Date.now(), text: newTask, done: false, priority: 'medium' }]);
        setNewTask('');
        setIsAdding(false);
    };

    return (
        <div className={`p-4 rounded-2xl h-full flex flex-col relative border overflow-hidden ${darkMode ? 'bg-neutral-900 border-neutral-800 text-white' : 'bg-white border-neutral-200 text-neutral-800'}`}>
             <div className="flex justify-between items-start mb-3 relative z-10">
                 <div className="flex items-center gap-3">
                     <div className={`p-2 rounded-xl ${darkMode ? 'bg-orange-900/20 text-orange-400' : 'bg-orange-50 text-orange-600'}`}>
                        <StickyNote size={18} />
                    </div>
                    <h4 className="text-sm font-bold">Tareas</h4>
                 </div>
                <button 
                    onClick={(e) => { e.stopPropagation(); setIsAdding(!isAdding); }}
                    className="text-xs font-bold bg-orange-100 text-orange-600 px-2 py-0.5 rounded-full hover:bg-orange-200 transition-colors mr-8"
                >
                    {isAdding ? 'Cancelar' : '+ Nueva'}
                </button>
            </div>
            
            <div className="space-y-2 flex-1 relative z-10">
                {isAdding && (
                    <form onSubmit={addTask} onClick={(e) => e.stopPropagation()}>
                        <input 
                            autoFocus
                            type="text" 
                            className={`w-full text-xs p-1.5 rounded border outline-none ${darkMode ? 'bg-neutral-900 border-neutral-600' : 'bg-white border-orange-300'}`}
                            placeholder="Escribe y enter..."
                            value={newTask}
                            onChange={(e) => setNewTask(e.target.value)}
                        />
                    </form>
                )}
                
                {tasks.length === 0 && !isAdding && <p className="text-xs text-center opacity-50 py-2">Sin tareas pendientes</p>}

                {tasks.map(task => (
                    <div 
                        key={task.id} 
                        onClick={(e) => { e.stopPropagation(); toggleTask(task.id); }}
                        className={`p-2 rounded border text-xs flex items-center gap-2 cursor-pointer transition-all hover:opacity-80 ${task.done ? 'opacity-50' : ''} ${darkMode ? 'border-neutral-700 bg-neutral-900' : 'border-neutral-100 bg-neutral-50'}`}
                    >
                        <div className={`w-3 h-3 rounded-full border flex items-center justify-center ${task.done ? 'bg-orange-500 border-orange-500' : (task.priority === 'high' ? 'border-red-500' : 'border-orange-500')}`}>
                            {task.done && <Check size={8} className="text-white"/>}
                        </div>
                        <span className={`truncate font-medium flex-1 ${task.done ? 'line-through' : ''}`}>{task.text}</span>
                        {task.done && <button onClick={(e) => { e.stopPropagation(); setTasks(tasks.filter(t => t.id !== task.id)); }} className="text-neutral-400 hover:text-red-500"><X size={10}/></button>}
                    </div>
                ))}
            </div>

            {/* Fondo Decorativo */}
            <div className="absolute -right-6 -bottom-6 opacity-5 transform rotate-12 transition-transform duration-500 pointer-events-none text-orange-500">
                <StickyNote size={100} />
            </div>
        </div>
    );
};

const UsersWidget = ({ darkMode }) => {
    // Estado local de usuarios simulados
    const [users] = useState([
        { id: 'AU', status: 'online', name: 'Admin' },
        { id: 'JP', status: 'online', name: 'Juan' },
        { id: 'MG', status: 'busy', name: 'Maria' },
        { id: 'CL', status: 'offline', name: 'Carlos' }
    ]);

    // Ordenar usuarios: Online primero, luego Busy, luego Offline
    const sortedUsers = [...users].sort((a, b) => {
        const statusPriority = { 'online': 0, 'busy': 1, 'offline': 2 };
        return statusPriority[a.status] - statusPriority[b.status];
    });

    const onlineCount = users.filter(u => u.status === 'online').length;

    return (
        <div className={`p-4 rounded-2xl h-full flex flex-col relative border overflow-hidden ${darkMode ? 'bg-neutral-900 border-neutral-800 text-white' : 'bg-white border-neutral-200 text-neutral-800'}`}>
             <div className="flex justify-between items-start mb-3 relative z-10">
                 <div className="flex items-center gap-3">
                     <div className={`p-2 rounded-xl ${darkMode ? 'bg-orange-900/20 text-orange-400' : 'bg-orange-50 text-orange-600'}`}>
                        <UserCog size={18} />
                    </div>
                    <h4 className="text-sm font-bold">Usuarios</h4>
                 </div>
                <span className="text-xs font-bold text-orange-500 flex items-center gap-1 mr-8">
                    <div className={`w-2 h-2 rounded-full bg-orange-500 ${onlineCount > 0 ? 'animate-pulse' : ''}`}></div> 
                    {onlineCount} Online
                </span>
            </div>
            
            <div className="flex -space-x-2 overflow-hidden py-2 pl-1 relative z-10">
                {sortedUsers.map((u, i) => (
                    <div 
                        key={i} 
                        className={`relative group hover:z-10 hover:scale-110 transition-transform cursor-default`}
                        title={`${u.name}: ${u.status === 'online' ? 'En línea' : (u.status === 'busy' ? 'Ocupado' : 'Desconectado')}`}
                    >
                        <div className={`inline-block h-8 w-8 rounded-full ring-2 flex items-center justify-center text-[10px] font-bold ${darkMode ? 'ring-neutral-800 bg-neutral-700' : 'ring-white bg-neutral-200'}`}>
                            {u.id}
                        </div>
                        <div className={`absolute bottom-0 right-0 w-2.5 h-2.5 rounded-full border-2 ${darkMode ? 'border-neutral-800' : 'border-white'} ${u.status === 'online' ? 'bg-orange-500' : u.status === 'busy' ? 'bg-red-500' : 'bg-neutral-400'}`}></div>
                    </div>
                ))}
                <div className={`inline-block h-8 w-8 rounded-full ring-2 flex items-center justify-center text-[10px] font-bold ${darkMode ? 'ring-neutral-800 bg-neutral-900 text-neutral-400' : 'ring-white bg-neutral-100 text-neutral-500'}`}>+</div>
            </div>
            
            <div className="mt-auto text-xs opacity-60 relative z-10">
                <p>Mostrando actividad reciente</p>
            </div>

            {/* Fondo Decorativo */}
            <div className="absolute -right-6 -bottom-6 opacity-5 transform rotate-12 transition-transform duration-500 pointer-events-none text-orange-500">
                <UserCog size={100} />
            </div>
        </div>
    );
};

// --- Modal Genérico ---
const Modal = ({ isOpen, onClose, title, children, darkMode, maxWidth = "max-w-lg" }) => {
    if (!isOpen) return null;
    return (
        <div className="fixed inset-0 z-[9999] flex items-center justify-center bg-black/50 backdrop-blur-sm p-4 animate-in fade-in">
            <div className={`w-full ${maxWidth} rounded-xl shadow-2xl p-6 relative max-h-[90vh] overflow-y-auto custom-scrollbar ${darkMode ? 'bg-neutral-900 border border-neutral-700 text-white' : 'bg-white text-neutral-900'}`}>
                <button onClick={onClose} className="absolute top-4 right-4 text-neutral-500 hover:text-red-500"><X size={20}/></button>
                <h3 className="text-xl font-bold mb-4">{title}</h3>
                {children}
            </div>
        </div>
    );
};

// --- Datos Iniciales ---
const DEPOSITOS_ESTRUCTURA_INICIAL = [];
const PRODUCTOS_INICIALES = [];
const MOVIMIENTOS_RECIENTES = [];

// --- APP PRINCIPAL ---

export default function App() {
  const [activeTab, setActiveTab] = useState('dashboard');
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [depositoMenuOpen, setDepositoMenuOpen] = useState(true);
  const [dashboardMenuOpen, setDashboardMenuOpen] = useState(true);
  const [toolsMenuOpen, setToolsMenuOpen] = useState(false);
  const [darkMode, setDarkMode] = useState(false);
  
  // Datos
  const [productos, setProductos] = useState(PRODUCTOS_INICIALES);
  const [movimientos, setMovimientos] = useState(MOVIMIENTOS_RECIENTES);
  const [depositos, setDepositos] = useState(DEPOSITOS_ESTRUCTURA_INICIAL);
  const [toast, setToast] = useState(null);
  const [isDataLoaded, setIsDataLoaded] = useState(false);

  // Estados Temporales y Modales
  const [selectedRackForView, setSelectedRackForView] = useState(null); 
  const [productToEdit, setProductToEdit] = useState(null); 
  const [productToDelete, setProductToDelete] = useState(null); 
  const [productModalOpen, setProductModalOpen] = useState(false); 
  const [alertsModalOpen, setAlertsModalOpen] = useState(false);
  const [autoSelectDepotId, setAutoSelectDepotId] = useState(null);
  
  // NUEVO: Estado para ver ubicaciones
  const [locationsModalOpen, setLocationsModalOpen] = useState(false);
  const [productForLocations, setProductForLocations] = useState(null);

  // Estado para Edición de Estructura (Depósito, Categoría, Rack)
  const [structureToEdit, setStructureToEdit] = useState(null); // { type, data }
  
  // Estado para Movimiento Parcial
  const [moveRequest, setMoveRequest] = useState(null); // { product, destination }

  // Estado para tipo de movimiento (entrada/salida manual)
  const [movementType, setMovementType] = useState(null); 

  // --- PERSISTENCIA DE DATOS (LocalStorage) ---
  useEffect(() => {
    const loadedData = localStorage.getItem(STORAGE_KEY);
    if (loadedData) {
        try {
            const parsed = JSON.parse(loadedData);
            setProductos(parsed.productos || []);
            setMovimientos(parsed.movimientos || []);
            setDepositos(parsed.depositos || []);
        } catch (e) {
            console.error("Error cargando datos", e);
            showToast("Error al cargar datos guardados", "error");
        }
    }
    setIsDataLoaded(true);
  }, []);

  useEffect(() => {
    if (isDataLoaded) {
        try {
            const dataToSave = { productos, movimientos, depositos };
            localStorage.setItem(STORAGE_KEY, JSON.stringify(dataToSave));
        } catch (e) {
            console.error("Error guardando datos (Posible QuotaExceeded)", e);
        }
    }
  }, [productos, movimientos, depositos, isDataLoaded]);

  // --- Funciones Lógicas ---
  const showToast = (message, type = 'success') => {
    setToast({ message, type });
    setTimeout(() => setToast(null), 3000);
  };

  const getStockStatus = (stock, min) => {
    if (stock === 0) return 'danger';
    if (stock <= min) return 'warning'; 
    return 'success';
  };

  // --- LÓGICA DE MOVIMIENTO CON CANTIDAD ---
  
  const initiateMoveProduct = (productId, destination, targetBoxId = null) => {
      const prod = productos.find((p) => p.id === productId);
      if(prod) {
          // Destino puede incluir boxId si es específico
          const destWithBox = { ...destination, boxId: targetBoxId };
          setMoveRequest({ product: prod, destination: destWithBox });
      }
  };

  const confirmMoveProduct = (quantityToMove) => {
      if (!moveRequest) return;
      const { product, destination } = moveRequest;
      const qty = Number(quantityToMove);

      if (qty <= 0 || qty > product.stock) {
          showToast('Cantidad inválida.', 'error');
          return;
      }

      // CORRECCIÓN AQUÍ: Si no tiene depósito (es nuevo/sin asignar), mostrar solo "Sin Asignar"
      const prevLoc = (!product.deposito || product.deposito === 'Sin Asignar') 
        ? 'Sin Asignar' 
        : `${product.deposito} > ${product.rack || '---'}${product.cajaId ? ' (En Caja)' : ''}`;
        
      const newLoc = `${destination.depotName} > ${destination.rackName}${destination.boxName ? ` > Caja: ${destination.boxName}` : ''}`;
      
      let updatedProductos = [...productos];

      // Buscar si ya existe el producto en el destino (mismo deposito, zona, rack Y caja)
      const targetProductIndex = updatedProductos.findIndex((p) => 
          p.nombre === product.nombre &&
          p.categoria === product.categoria &&
          p.deposito === destination.depotName &&
          p.zona === destination.catName &&
          p.rack === destination.rackName &&
          p.cajaId === (destination.boxId || null) && // Compara ID de caja
          p.id !== product.id 
      );

      if (targetProductIndex !== -1) {
          updatedProductos[targetProductIndex] = {
              ...updatedProductos[targetProductIndex],
              stock: Number(updatedProductos[targetProductIndex].stock) + qty
          };

          if (qty === product.stock) {
              updatedProductos = updatedProductos.filter((p) => p.id !== product.id);
          } else {
              const sourceIndex = updatedProductos.findIndex((p) => p.id === product.id);
              if (sourceIndex !== -1) {
                  updatedProductos[sourceIndex] = {
                      ...updatedProductos[sourceIndex],
                      stock: updatedProductos[sourceIndex].stock - qty
                  };
              }
          }
      } else {
          if (qty === product.stock) {
              updatedProductos = updatedProductos.map((p) => {
                  if (p.id === product.id) {
                      return { 
                          ...p, 
                          deposito: destination.depotName, 
                          zona: destination.catName, 
                          rack: destination.rackName,
                          cajaId: destination.boxId || null // Actualizar caja
                      };
                  }
                  return p;
              });
          } else {
              const sourceIndex = updatedProductos.findIndex((p) => p.id === product.id);
              if (sourceIndex !== -1) {
                  updatedProductos[sourceIndex] = { 
                      ...updatedProductos[sourceIndex], 
                      stock: updatedProductos[sourceIndex].stock - qty 
                  };
              }

              const newProductEntry = {
                  ...product,
                  id: generateId('ART'),
                  stock: qty,
                  deposito: destination.depotName,
                  zona: destination.catName,
                  rack: destination.rackName,
                  cajaId: destination.boxId || null
              };
              updatedProductos.push(newProductEntry);
          }
      }

      const newMov = {
          id: generateId('MOV'),
          tipo: 'traslado',
          producto: product.nombre,
          cantidad: qty,
          origen: prevLoc,
          destino: newLoc,
          fecha: new Date().toISOString().slice(0, 16).replace('T', ' '),
          usuario: 'Admin (Rack)'
      };

      setProductos(updatedProductos);
      setMovimientos([newMov, ...movimientos]);
      setMoveRequest(null);
      showToast(`Se movieron ${qty} unidades correctamente.`);
  };

  // --- LÓGICA DE EDICIÓN DE ESTRUCTURA Y CAJAS ---

  const handleUpdateStructure = (updatedData) => {
      if (!structureToEdit) return;
      const { type, data } = structureToEdit;

      if (type === 'depot') {
          setDepositos(depositos.map((d) => d.id === data.id ? { ...d, nombre: updatedData.nombre, ubicacion: updatedData.ubicacion || d.ubicacion } : d));
          if (data.nombre !== updatedData.nombre) {
              setProductos((prev) => prev.map(p => p.deposito === data.nombre ? { ...p, deposito: updatedData.nombre } : p));
          }
          showToast('Depósito actualizado.');
      } else if (type === 'category') {
          setDepositos(depositos.map((d) => {
              if (d.id === data.depotId) {
                  return {
                      ...d,
                      categorias: d.categorias.map((c) => c.id === data.catId ? { ...c, nombre: updatedData.nombre, descripcion: updatedData.descripcion } : c)
                  };
              }
              return d;
          }));
           if (data.nombre !== updatedData.nombre) {
              const depotName = depositos.find((d) => d.id === data.depotId)?.nombre;
              if(depotName) {
                 setProductos((prev) => prev.map(p => (p.deposito === depotName && p.zona === data.nombre) ? { ...p, zona: updatedData.nombre } : p));
              }
          }
          showToast('División actualizada.');
      } else if (type === 'rack') {
          setDepositos(depositos.map((d) => {
              if (d.id === data.depotId) {
                  return {
                      ...d,
                      categorias: d.categorias.map((c) => {
                          if (c.id === data.catId) {
                              return {
                                  ...c,
                                  racks: c.racks.map((r) => r.id === data.rackId ? { ...r, nombre: updatedData.nombre, descripcion: updatedData.descripcion } : r)
                              };
                          }
                          return c;
                      })
                  };
              }
              return d;
          }));
          if (data.nombre !== updatedData.nombre) {
             const depotName = depositos.find((d) => d.id === data.depotId)?.nombre;
             const cat = depositos.find((d) => d.id === data.depotId)?.categorias.find((c) => c.id === data.catId);
             if(depotName && cat) {
                setProductos((prev) => prev.map(p => (p.deposito === depotName && p.zona === cat.nombre && p.rack === data.nombre) ? { ...p, rack: updatedData.nombre } : p));
             }
          }
          showToast('Rack actualizado.');
      }
      setStructureToEdit(null);
  };

  const handleAddBox = (depotName, catName, rackName, boxName) => {
      setDepositos(prev => prev.map(d => {
          if (d.nombre !== depotName) return d;
          return {
              ...d,
              categorias: d.categorias.map(c => {
                  if (c.nombre !== catName) return c;
                  return {
                      ...c,
                      racks: c.racks.map(r => {
                          if (r.nombre !== rackName) return r;
                          return {
                              ...r,
                              cajas: [...(r.cajas || []), { id: generateId('BOX'), nombre: boxName, fechaCreacion: new Date().toISOString() }]
                          };
                      })
                  };
              })
          };
      }));
      showToast(`Caja "${boxName}" agregada al Rack.`);
  };

  const handleEditBox = (depotName, catName, rackName, boxId, newName) => {
      setDepositos(prev => prev.map(d => {
          if (d.nombre !== depotName) return d;
          return {
              ...d,
              categorias: d.categorias.map(c => {
                  if (c.nombre !== catName) return c;
                  return {
                      ...c,
                      racks: c.racks.map(r => {
                          if (r.nombre !== rackName) return r;
                          return {
                              ...r,
                              cajas: r.cajas.map(b => b.id === boxId ? { ...b, nombre: newName } : b)
                          };
                      })
                  };
              })
          };
      }));
      showToast(`Caja renombrada a "${newName}".`);
  };

  const handleDeleteBox = (depotName, catName, rackName, boxId) => {
      // 1. Eliminar caja de la estructura
      setDepositos(prev => prev.map(d => {
          if (d.nombre !== depotName) return d;
          return {
              ...d,
              categorias: d.categorias.map(c => {
                  if (c.nombre !== catName) return c;
                  return {
                      ...c,
                      racks: c.racks.map(r => {
                          if (r.nombre !== rackName) return r;
                          return {
                              ...r,
                              cajas: r.cajas.filter(b => b.id !== boxId)
                          };
                      })
                  };
              })
          };
      }));

      // 2. Liberar productos que estaban en esa caja
      setProductos(prev => prev.map(p => p.cajaId === boxId ? { ...p, cajaId: null } : p));
      
      showToast('Caja eliminada y productos liberados.');
  };

  // --- CREACIÓN DE PRODUCTOS Y ESTRUCTURA ---

  const handleSaveProduct = (productData) => {
    const safeStock = Math.max(0, Number(productData.stock));
    const safeMin = Math.max(0, Number(productData.min));
    const safePrecio = Math.max(0, Number(productData.precio));

    if (productData.id) {
        const updated = productos.map((p) => p.id === productData.id ? { 
            ...productData, 
            stock: safeStock, 
            min: safeMin, 
            precio: safePrecio 
        } : p);
        setProductos(updated);
        showToast(`Producto "${productData.nombre}" actualizado.`);
    } else {
        const productWithId = { 
            ...productData, 
            id: generateId('ART'), 
            stock: safeStock, 
            min: safeMin, 
            precio: safePrecio 
        };
        setProductos([productWithId, ...productos]);
        if (productData.deposito) {
            const newMov = {
                id: generateId('MOV'),
                tipo: 'entrada',
                cantidad: safeStock,
                producto: productData.nombre,
                origen: 'Ingreso Nuevo',
                destino: `${productData.deposito} > ${productData.rack || 'General'}`,
                fecha: new Date().toISOString().slice(0, 16).replace('T', ' '),
                usuario: 'Admin'
            };
            setMovimientos([newMov, ...movimientos]);
        }
        showToast(`Producto "${productData.nombre}" creado exitosamente.`);
    }
    setProductToEdit(null);
    setProductModalOpen(false);
  };

  const handleDeleteProduct = (product) => setProductToDelete(product);
  
  const confirmProductDelete = (specificId = null) => {
      if (productToDelete) {
          // Si specificId es un evento (objeto) o null, asumimos borrado total del grupo seleccionado
          const isSpecificDelete = specificId && typeof specificId === 'string';

          if (isSpecificDelete) {
               setProductos((prev) => prev.filter(p => p.id !== specificId));
               showToast('Ubicación eliminada.');
               
               // Si quedan instancias, actualizar el modal visualmente, si no, cerrar
               if (productToDelete.instances && productToDelete.instances.length > 1) {
                   const updatedInstances = productToDelete.instances.filter(i => i.id !== specificId);
                   // Si solo queda 1, podríamos cerrar o dejarlo. Dejémoslo para feedback visual.
                   if (updatedInstances.length === 0) {
                       setProductToDelete(null);
                   } else {
                       // Actualizamos productToDelete para que el modal refleje el cambio en tiempo real
                       setProductToDelete({ ...productToDelete, instances: updatedInstances });
                   }
               } else {
                   setProductToDelete(null);
               }
          } else {
              // Borrado Completo
              if (productToDelete.instances && productToDelete.instances.length > 0) {
                  const idsToDelete = new Set(productToDelete.instances.map(i => i.id));
                  setProductos((prev) => prev.filter(p => !idsToDelete.has(p.id)));
              } else {
                  setProductos((prev) => prev.filter(p => p.id !== productToDelete.id));
              }
              showToast('Producto eliminado completamente.');
              setProductToDelete(null);
          }
      }
  };

  const handleSaveDeposito = (data) => {
      const nombreDuplicado = depositos.some((d) => d.nombre.trim().toLowerCase() === data.nombre.trim().toLowerCase());
      if (nombreDuplicado) {
          showToast(`Error: Ya existe un depósito llamado "${data.nombre}".`, 'error');
          return false;
      }
      const newId = generateId('DEP');
      const newDepot = { id: newId, nombre: data.nombre, ubicacion: `${data.ciudad}, ${data.provincia}`, categorias: [] };
      setDepositos([...depositos, newDepot]);
      showToast(`Depósito "${data.nombre}" creado.`);
      setAutoSelectDepotId(newId);
      setActiveTab('depositos');
      return true;
  };

  const handleDeleteDepot = (id) => {
      if (selectedRackForView?.depotName === depositos.find((d) => d.id === id)?.nombre) setSelectedRackForView(null);
      setDepositos(depositos.filter((d) => d.id !== id));
      showToast('Depósito eliminado.');
  };

  const handleAddCategory = (depotId, catData) => {
      const depot = depositos.find((d) => d.id === depotId);
      if (!depot) return false;
      const nombreDuplicado = depot.categorias.some((c) => c.nombre.trim().toLowerCase() === catData.nombre.trim().toLowerCase());
      if (nombreDuplicado) { showToast(`Error: Nombre duplicado.`, 'error'); return false; }
      setDepositos(depositos.map((d) => d.id === depotId ? { ...d, categorias: [...d.categorias, { id: generateId('CAT'), nombre: catData.nombre, descripcion: catData.descripcion, racks: [] }] } : d));
      showToast('División creada.');
      return true;
  };
  const handleDeleteCategory = (depotId, catId) => {
      setDepositos(depositos.map((d) => d.id === depotId ? { ...d, categorias: d.categorias.filter((c) => c.id !== catId) } : d));
      showToast('División eliminada.');
  };

  const handleAddRack = (depotId, catId, rackData) => {
      const depot = depositos.find((d) => d.id === depotId); if (!depot) return false;
      const category = depot.categorias.find((c) => c.id === catId); if (!category) return false;
      const nombreDuplicado = category.racks.some((r) => r.nombre.trim().toLowerCase() === rackData.nombre.trim().toLowerCase());
      if (nombreDuplicado) { showToast(`Error: Nombre duplicado.`, 'error'); return false; }
      setDepositos(depositos.map((d) => d.id === depotId ? { ...d, categorias: d.categorias.map((c) => c.id === catId ? { ...c, racks: [...c.racks, { id: generateId('R'), nombre: rackData.nombre, descripcion: rackData.descripcion }] } : c) } : d));
      showToast('Rack creado.');
      return true;
  };
  const handleDeleteRack = (depotId, catId, rackId) => {
      setDepositos(depositos.map((d) => d.id === depotId ? { ...d, categorias: d.categorias.map((c) => c.id === catId ? { ...c, racks: c.racks.filter((rack) => rack.id !== rackId) } : c) } : d));
      showToast('Rack eliminado.');
  };

  const handleEditProductFromModal = (prod) => { setProductToEdit(prod); setAlertsModalOpen(false); setProductModalOpen(true); };

  const handleSaveMovimiento = (movData) => {
      const { productoId, cantidad, motivo, tipo } = movData;
      const qty = Number(cantidad);
      const prodIndex = productos.findIndex((p) => p.id === productoId);
      if (prodIndex === -1) { showToast('Error: Producto no encontrado', 'error'); return; }
      const currentProd = productos[prodIndex];
      let newStock = currentProd.stock;
      if (tipo === 'salida') { if (currentProd.stock < qty) { showToast('Error: Stock insuficiente', 'error'); return; } newStock -= qty; } else { newStock += qty; }
      const updatedProducts = [...productos];
      updatedProducts[prodIndex] = { ...currentProd, stock: newStock };
      setProductos(updatedProducts);
      const newMov = { id: generateId('MOV'), tipo: tipo, producto: currentProd.nombre, productoId: currentProd.id, cantidad: qty, motivo: motivo || 'Movimiento Manual', origen: tipo === 'entrada' ? 'Proveedor/Externo' : `${currentProd.deposito || 'Depósito'}`, destino: tipo === 'entrada' ? `${currentProd.deposito || 'Depósito'}` : 'Cliente/Baja', fecha: new Date().toISOString().slice(0, 16).replace('T', ' '), usuario: 'Admin' };
      setMovimientos([newMov, ...movimientos]);
      showToast(`Movimiento de ${tipo} registrado.`);
      setActiveTab('movimientos');
  };

  const getPageTitle = (tab) => {
      const titles = { 
          'dashboard': 'Tablero Principal', 
          'depositos': 'Gestión de Depósitos', 
          'inventario': 'Productos', 
          'movimientos': 'Historial de Traslados', 
          'nuevo-producto': 'Gestión de Producto',
          'tools-dashboard': 'Herramientas - Dashboard',
          'tools-ean': 'Generador de Códigos EAN',
          'tools-calculator': 'Calculadora de Ganancias',
          'tools-kanban': 'Tablero Kanban',
          'tools-users': 'Gestión de Usuarios',
          'tools-metrics': 'Métricas Generales'
      };
      return titles[tab] || tab.replace(/-/g, ' ');
  };

  // --- Router ---
  const renderContent = () => {
    const commonProps = { darkMode };
    switch (activeTab) {
      case 'dashboard': return <DashboardView productos={productos} movimientos={movimientos} onNavigate={setActiveTab} onShowAlerts={() => setAlertsModalOpen(true)} {...commonProps} />;
      case 'inventario': return (
        <InventarioView 
            productos={productos} 
            depositos={depositos} // Pasamos depositos
            getStockStatus={getStockStatus} 
            onNewProduct={() => { setProductToEdit(null); setProductModalOpen(true); }} 
            onEditProduct={(prod) => { setProductToEdit(prod); setProductModalOpen(true); }} 
            onDeleteProduct={handleDeleteProduct} 
            onViewLocations={(prod) => { setProductForLocations(prod); setLocationsModalOpen(true); }}
            {...commonProps} 
        />
      );
      case 'nuevo-movimiento': return <FormularioMovimientoView tipo={movementType || 'entrada'} productos={productos} onSave={handleSaveMovimiento} onCancel={() => setActiveTab('movimientos')} {...commonProps} />;
      case 'movimientos': return <MovimientosView movimientos={movimientos} {...commonProps} />;
      case 'depositos':
        // --- VISTA DETALLE DE DEPÓSITO (DASHBOARD ESPECÍFICO) ---
        if (selectedRackForView === 'DASHBOARD') {
            // Necesitamos encontrar el depósito actual seleccionado en EstructuraDepositosView
            // Pero como el estado selectedDepot es interno de esa vista, lo mejor es pasarlo al seleccionar
            // En este caso, usaremos el autoSelectDepotId si está disponible, o buscaremos
            // Sin embargo, la lógica de selectedRackForView suele guardar { depotName, catName, rackName }
            // Para el dashboard, guardaremos { depotId: id } en selectedRackForView
            
            const depotId = selectedRackForView.depotId;
            const depotData = depositos.find(d => d.id === depotId);
            
            if (!depotData) return <div className="p-8 text-center">Depósito no encontrado</div>;

            return <DepotDashboardView 
                        depot={depotData}
                        productos={productos}
                        movimientos={movimientos}
                        onBack={() => setSelectedRackForView(null)}
                        darkMode={darkMode}
                   />;
        }

        if (selectedRackForView) {
            return <RackDetailView 
                        rackData={selectedRackForView} 
                        // Filtrar productos que estén en el rack PERO NO en una caja (cajaId null o undefined)
                        currentRackProducts={productos.filter((p) => p && p.deposito === selectedRackForView.depotName && p.zona === selectedRackForView.catName && p.rack === selectedRackForView.rackName && !p.cajaId)}
                        allProducts={productos} // Pasamos todos para poder mover a cajas
                        depositos={depositos} // Pasamos depositos para buscar cajas
                        onBack={() => setSelectedRackForView(null)}
                        onMoveProduct={(prodId, boxId) => initiateMoveProduct(prodId, selectedRackForView, boxId)} 
                        onAddBox={handleAddBox}
                        getStockStatus={getStockStatus}
                        {...commonProps} 
                   />
        }
        return <EstructuraDepositosView 
                    depositos={depositos} 
                    productos={productos}
                    onAddCategory={handleAddCategory} 
                    onAddRack={handleAddRack} 
                    onSelectRack={(data) => setSelectedRackForView(data)}
                    onDeleteDepot={handleDeleteDepot}
                    onDeleteRack={handleDeleteRack}
                    onDeleteCategory={handleDeleteCategory}
                    initialSelectedDepot={autoSelectDepotId}
                    onCreateDepot={handleSaveDeposito}
                    onEditStructure={(type, data) => setStructureToEdit({ type, data })} // Nuevo prop
                    {...commonProps} 
               />;
      // Casos de Herramientas
      case 'tools-dashboard': return <ToolsDashboard setTab={setActiveTab} darkMode={darkMode} />;
      case 'tools-ean': return <EanGeneratorView darkMode={darkMode} />;
      case 'tools-calculator': return <ProfitCalculatorView darkMode={darkMode} />;
      case 'tools-kanban': return <KanbanBoardView darkMode={darkMode} />;
      case 'tools-users': return <UserManagementView darkMode={darkMode} />;
      case 'tools-metrics': return <GeneralMetricsView darkMode={darkMode} />;
      case 'integraciones': return <IntegrationsView darkMode={darkMode} />;
      
      default: return <DashboardView productos={productos} movimientos={movimientos} {...commonProps} />;
    }
  };

  /* if (showTools) removed */

  return (
    <div className={`flex h-screen font-sans overflow-hidden transition-colors duration-300 ${darkMode ? 'bg-neutral-900 text-neutral-100' : 'bg-neutral-100 text-neutral-800'}`}>
       <GlobalStyles />
      <aside className={`${sidebarOpen ? 'w-72' : 'w-20'} transition-all duration-300 flex flex-col shadow-xl z-20 border-r ${darkMode ? 'bg-black border-neutral-800 text-neutral-400' : 'bg-white border-neutral-200 text-neutral-600'}`}>
        <div className={`p-4 flex items-center justify-between border-b h-16 ${darkMode ? 'border-neutral-800' : 'border-neutral-100'}`}>
          {sidebarOpen && <div className="flex items-center gap-2"><div className="w-8 h-8 bg-orange-600 rounded-lg flex items-center justify-center font-bold text-white shadow-lg">D</div><span className={`text-lg font-bold ${darkMode ? 'text-white' : 'text-neutral-800'}`}>Depósito <span className="text-orange-500">Pro</span></span></div>}
          <button onClick={() => setSidebarOpen(!sidebarOpen)} className="p-1.5 hover:bg-opacity-10 hover:bg-gray-500 rounded">{sidebarOpen ? <X size={20} /> : <Menu size={20} />}</button>
        </div>
        <nav className="flex-1 py-6 space-y-2 overflow-y-auto custom-scrollbar">
            <NavItem icon={<LayoutDashboard size={20} />} label="Dashboard" active={activeTab === 'dashboard'} onClick={() => setActiveTab('dashboard')} expanded={sidebarOpen} darkMode={darkMode} />
            <div className="pt-2"></div>

            <NavGroup icon={<Archive size={20} />} label="Gestión de Depósito" expanded={sidebarOpen} isOpen={depositoMenuOpen} onToggle={() => setDepositoMenuOpen(!depositoMenuOpen)} darkMode={darkMode}>
                <SubNavItem label="Depósitos" active={activeTab === 'depositos'} onClick={() => { setActiveTab('depositos'); setSelectedRackForView(null); }} icon={<Layers size={14}/>} darkMode={darkMode} />
                <SubNavItem label="Productos" active={activeTab === 'inventario'} onClick={() => setActiveTab('inventario')} icon={<Box size={14} />} darkMode={darkMode} />
                <SubNavItem label="Movimientos" active={activeTab === 'movimientos'} onClick={() => setActiveTab('movimientos')} icon={<ArrowRightLeft size={14} />} darkMode={darkMode} />
            </NavGroup>
            <div className="pt-2">
                 <NavGroup icon={<Wrench size={20} />} label="Herramientas" expanded={sidebarOpen} isOpen={toolsMenuOpen} onToggle={() => setToolsMenuOpen(!toolsMenuOpen)} darkMode={darkMode}>
                    <SubNavItem label="Métricas Generales" active={activeTab === 'tools-metrics'} onClick={() => setActiveTab('tools-metrics')} icon={<Activity size={14} />} darkMode={darkMode} />
                    <SubNavItem label="Generador EAN" active={activeTab === 'tools-ean'} onClick={() => setActiveTab('tools-ean')} icon={<Barcode size={14} />} darkMode={darkMode} />
                    <SubNavItem label="Calculadora Ganancia" active={activeTab === 'tools-calculator'} onClick={() => setActiveTab('tools-calculator')} icon={<Calculator size={14} />} darkMode={darkMode} />
                    <SubNavItem label="Tareas" active={activeTab === 'tools-kanban'} onClick={() => setActiveTab('tools-kanban')} icon={<StickyNote size={14} />} darkMode={darkMode} />
                    <SubNavItem label="Gestión Usuarios" active={activeTab === 'tools-users'} onClick={() => setActiveTab('tools-users')} icon={<UserCog size={14} />} darkMode={darkMode} />
                 </NavGroup>
            </div>
            <div className="pt-2">
                <NavItem icon={<Plug size={20} />} label="Integraciones" active={activeTab === 'integraciones'} onClick={() => setActiveTab('integraciones')} expanded={sidebarOpen} darkMode={darkMode} />
            </div>
        </nav>
        <div className={`p-4 border-t ${darkMode ? 'border-neutral-800 bg-neutral-900' : 'border-neutral-200 bg-neutral-50'}`}><NavItem icon={<Settings size={20} />} label="Configuración" expanded={sidebarOpen} darkMode={darkMode} /></div>
      </aside>

      <main className={`flex-1 flex flex-col h-screen overflow-hidden ${darkMode ? 'bg-neutral-900' : 'bg-neutral-50'}`}>
        <header className={`h-16 border-b flex items-center justify-between px-6 shadow-sm z-10 transition-colors ${darkMode ? 'bg-neutral-800 border-neutral-700' : 'bg-white border-neutral-200'}`}>
          <div className="flex items-center gap-4">
            <span className={`px-4 py-1.5 rounded-full text-sm font-bold capitalize border transition-colors ${darkMode ? 'bg-orange-500/20 text-orange-400 border-orange-500/30' : 'bg-orange-500/10 text-orange-600 border-orange-200'}`}>
                {getPageTitle(activeTab)}
            </span>
          </div>
          <div className="flex items-center gap-4"><button onClick={() => setDarkMode(!darkMode)} className={`p-2 rounded-full transition-colors ${darkMode ? 'hover:bg-neutral-700' : 'hover:bg-neutral-200'}`}>{darkMode ? <Sun size={20} /> : <Moon size={20} />}</button></div>
        </header>
        <div className="flex-1 overflow-auto p-2 relative custom-scrollbar"><div className="w-full pb-10">{renderContent()}</div></div>
        {toast && <Toast message={toast.message} type={toast.type} onClose={() => setToast(null)} darkMode={darkMode} />}

          
         {/* --- MODALES GLOBALES --- */}
        
        {/* Modal Producto */}
        <Modal 
            isOpen={productModalOpen} 
            onClose={() => { setProductModalOpen(false); setProductToEdit(null); }} 
            title={productToEdit ? 'Editar Producto' : 'Alta de Nuevo Producto'} 
            darkMode={darkMode}
            maxWidth="max-w-4xl"
        >
            <FormularioProductoView 
                onSave={handleSaveProduct} 
                onCancel={() => { setProductModalOpen(false); setProductToEdit(null); }}
                depositos={depositos} 
                prefillData={productToEdit} 
                darkMode={darkMode}
            />
        </Modal>

        {/* Modal Confirmar Eliminación */}
        <Modal 
            isOpen={!!productToDelete} 
            onClose={() => setProductToDelete(null)} 
            title="Eliminar Producto" 
            darkMode={darkMode}
        >
            <div className="space-y-4">
                <p className={darkMode ? 'text-neutral-300' : 'text-neutral-600'}>
                    ¿Está seguro que desea eliminar el producto <span className="font-bold">"{productToDelete?.nombre}"</span>?
                </p>

                {productToDelete?.instances && productToDelete.instances.length > 1 ? (
                    <div className="mt-4">
                        <div className={`p-3 rounded-lg mb-4 text-sm ${darkMode ? 'bg-orange-900/20 text-orange-200 border border-orange-900/50' : 'bg-orange-50 text-orange-800 border border-orange-100'}`}>
                            <Info size={16} className="inline mr-2 mb-0.5"/>
                            Este producto se encuentra en <strong>{productToDelete.instances.length} ubicaciones</strong>.
                        </div>
                        
                        <div className={`border rounded-lg overflow-hidden mb-4 ${darkMode ? 'border-neutral-700' : 'border-neutral-200'}`}>
                            <div className={`px-4 py-2 text-xs font-semibold uppercase tracking-wider flex justify-between items-center ${darkMode ? 'bg-neutral-800 text-neutral-400' : 'bg-neutral-100 text-neutral-500'}`}>
                                <span>Ubicaciones</span>
                                <span>Acción</span>
                            </div>
                            <div className="max-h-48 overflow-y-auto custom-scrollbar divide-y dark:divide-neutral-700">
                                {productToDelete.instances.map((inst) => (
                                    <div key={inst.id} className="flex items-center justify-between p-3 text-sm hover:bg-neutral-50 dark:hover:bg-neutral-800/50 transition-colors">
                                        <div className="flex flex-col">
                                            <div className="flex items-center gap-1 text-xs text-neutral-500 mb-0.5">
                                                <span>{inst.deposito}</span>
                                                <ChevronRight size={10}/>
                                                <span>{inst.zona}</span>
                                            </div>
                                            <div className="font-medium flex items-center gap-2">
                                                {inst.rack}
                                                {inst.cajaId && <span className="text-[10px] px-1.5 py-0.5 rounded border border-orange-200 bg-orange-50 text-orange-700 dark:bg-orange-900/20 dark:border-orange-900/50 dark:text-orange-300">Caja</span>}
                                            </div>
                                            <div className="text-xs mt-0.5">
                                                Stock: <span className="font-mono font-bold">{inst.stock}</span>
                                            </div>
                                        </div>
                                        <button 
                                            onClick={() => confirmProductDelete(inst.id)}
                                            className="text-red-500 hover:text-red-700 hover:bg-red-50 dark:hover:bg-red-900/20 p-2 rounded-lg transition-colors flex items-center gap-1 text-xs font-medium border border-transparent hover:border-red-100 dark:hover:border-red-900/30"
                                        >
                                            <Trash2 size={14}/>
                                            Eliminar
                                        </button>
                                    </div>
                                ))}
                            </div>
                        </div>

                        <div className="flex justify-end gap-3 pt-4 border-t dark:border-neutral-700">
                            <button onClick={() => setProductToDelete(null)} className={`px-4 py-2 text-sm font-medium border rounded-lg transition-colors ${darkMode ? 'border-neutral-600 hover:bg-neutral-800' : 'border-neutral-300 hover:bg-neutral-50'}`}>Cancelar</button>
                            <button onClick={() => confirmProductDelete()} className="px-4 py-2 text-sm font-bold text-white bg-red-600 rounded-lg hover:bg-red-700 shadow-lg shadow-red-900/20 flex items-center gap-2">
                                <Trash2 size={16}/>
                                Eliminar
                            </button>
                        </div>
                    </div>
                ) : (
                    <>
                        <span className="text-sm text-red-500 mt-2 block">Esta acción no se puede deshacer.</span>
                        <div className="flex justify-end gap-3 mt-6">
                            <button onClick={() => setProductToDelete(null)} className={`px-4 py-2 text-sm font-medium border rounded-lg transition-colors ${darkMode ? 'border-neutral-600 hover:bg-neutral-800' : 'border-neutral-300 hover:bg-neutral-50'}`}>Cancelar</button>
                            <button onClick={() => confirmProductDelete()} className="px-4 py-2 text-sm font-bold text-white bg-red-600 rounded-lg hover:bg-red-700 shadow-lg shadow-red-900/20">Sí, Eliminar</button>
                        </div>
                    </>
                )}
            </div>
        </Modal>

        {/* Modal Alertas */}
        <AlertsModal 
            isOpen={alertsModalOpen} 
            onClose={() => setAlertsModalOpen(false)} 
            products={productos}
            onEdit={handleEditProductFromModal}
            darkMode={darkMode}
        />
        
        {/* Modal Edición Estructura (NUEVO) */}
        <EditStructureModal
            isOpen={!!structureToEdit}
            onClose={() => setStructureToEdit(null)}
            data={structureToEdit}
            onSave={handleUpdateStructure}
            darkMode={darkMode}
        />

        {/* Modal Movimiento Parcial (NUEVO) */}
        <MoveQuantityModal
            isOpen={!!moveRequest}
            onClose={() => setMoveRequest(null)}
            moveData={moveRequest}
            onConfirm={confirmMoveProduct}
            darkMode={darkMode}
        />

        {/* Modal Ver Ubicaciones (NUEVO: OJO) */}
        <ProductLocationsModal
            isOpen={locationsModalOpen}
            onClose={() => setLocationsModalOpen(false)}
            productGroup={productForLocations}
            darkMode={darkMode}
        />

        {/* MODAL DETALLE DE CAJA (POPUP) - REUBICADO PARA EVITAR RENDER INNECESARIO */}
        {/* En lugar de renderizarlo aquí, se usa BoxDetailModal dentro de RackDetailView 
            para gestionar su visibilidad y estado localmente, evitando el crash global si box es null.
            Sin embargo, si se prefiere global, debe ser seguro.
            En la implementación actual, BoxDetailModal es interno de RackDetailView. */}

      </main>
    </div>
  );
}

// --- NUEVO COMPONENTE: Modal Detalle Caja (POPUP) ---
function BoxDetailModal({ isOpen, onClose, box, productsInBox, allProducts, onAssignProduct, darkMode }) {
    const [isSelectorOpen, setIsSelectorOpen] = useState(false);
    const [searchTerm, setSearchTerm] = useState('');
    const [selectedProd, setSelectedProd] = useState(null);

    // Estado local para simular sub-cajas (funcionalidad visual por ahora)
    const [subCajas, setSubCajas] = useState([]);
    const [showSubBoxInput, setShowSubBoxInput] = useState(false);
    const [newSubBoxName, setNewSubBoxName] = useState('');
    
    // Estado local para manejo de cantidad en sub-cajas
    const [selectedProductForQty, setSelectedProductForQty] = useState(null);
    const [qtyToAdd, setQtyToAdd] = useState(1);
    // Estado para gestionar la sub-caja seleccionada para agregar productos
    const [selectedSubBox, setSelectedSubBox] = useState(null);
    const [isProductSelectorForSubBoxOpen, setIsProductSelectorForSubBoxOpen] = useState(false);

    const handleProductClick = (prod) => {
        if (selectedProductForQty?.id === prod.id) {
            setSelectedProductForQty(null); // Deseleccionar
        } else {
            setSelectedProductForQty(prod);
            setQtyToAdd(1); // Resetear cantidad al seleccionar nuevo
        }
    };

    const handleConfirmAdd = () => {
        if (selectedProductForQty) {
            handleAddProductToSubBox(selectedProductForQty);
            setSelectedProductForQty(null); // Limpiar selección tras agregar
        }
    };

    const handleAddSubBox = (e) => {
        e.preventDefault();
        if (newSubBoxName.trim()) {
            setSubCajas([...subCajas, { id: Date.now(), nombre: newSubBoxName, items: [] }]);
            setNewSubBoxName('');
            setShowSubBoxInput(false);
        }
    };

    const handleAddProductToSubBox = (prod) => {
        if (!selectedSubBox) return;
        const qty = parseInt(qtyToAdd) || 1;
        
        if (qty > prod.stock) {
            alert(`Solo hay ${prod.stock} unidades disponibles.`);
            return;
        }

        const updatedSubCajas = subCajas.map(sb => {
            if (sb.id === selectedSubBox.id) {
                const existingItem = sb.items?.find(i => i.id === prod.id);
                let newItems;
                if (existingItem) {
                    newItems = sb.items.map(i => i.id === prod.id ? { ...i, stock: i.stock + qty } : i);
                } else {
                    newItems = [...(sb.items || []), { ...prod, stock: qty }];
                }
                return { ...sb, items: newItems };
            }
            return sb;
        });
        
        setSubCajas(updatedSubCajas);
        // Actualizar el seleccionado también
        setSelectedSubBox(updatedSubCajas.find(sb => sb.id === selectedSubBox.id));
        setIsProductSelectorForSubBoxOpen(false);
    };

    // FIX: Filtrar productos disponibles con guardia para 'box'
    const availableProducts = useMemo(() => {
        if (!box) return []; // Retornar vacío si box es null
        
        return allProducts.filter((p) => 
            p && 
            p.cajaId !== box.id && // Ahora es seguro acceder a box.id
            (p.nombre || '').toLowerCase().includes(searchTerm.toLowerCase())
        );
    }, [allProducts, box, searchTerm]);

    if (!isOpen || !box) return null;

    return (
        <>
            <Modal isOpen={isOpen} onClose={onClose} title={`Contenido del Pallet: ${box ? box.nombre : 'Pallet'}`} darkMode={darkMode}>
                <div className="space-y-6">
                    
                    {/* SECCIÓN CAJAS INTERNAS */}
                    <div>
                        <div className="flex justify-between items-center mb-3">
                            <h5 className="font-bold text-sm uppercase tracking-wider text-neutral-500">Cajas en Pallet</h5>
                            <button 
                                onClick={() => setShowSubBoxInput(true)}
                                className="text-xs bg-orange-100 text-orange-700 px-2 py-1 rounded hover:bg-orange-200 font-bold flex items-center gap-1"
                            >
                                <Box size={14}/> + Agregar Caja
                            </button>
                        </div>

                        {showSubBoxInput && (
                            <form onSubmit={handleAddSubBox} className="flex gap-2 mb-3 animate-in fade-in slide-in-from-top-2">
                                <input 
                                    autoFocus
                                    type="text" 
                                    placeholder="Nombre de la caja..." 
                                    className={`flex-1 px-3 py-1.5 text-sm border rounded outline-none ${darkMode ? 'bg-neutral-900 border-neutral-700 text-white' : 'bg-white border-neutral-300'}`}
                                    value={newSubBoxName}
                                    onChange={e => setNewSubBoxName(e.target.value)}
                                />
                                <button type="submit" className="px-3 py-1.5 bg-orange-600 text-white rounded text-sm font-bold">Crear</button>
                                <button type="button" onClick={() => setShowSubBoxInput(false)} className="p-1.5 text-neutral-500 hover:bg-neutral-100 rounded"><X size={16}/></button>
                            </form>
                        )}

                        <div className={`border rounded-xl overflow-hidden mb-6 ${darkMode ? 'border-neutral-700' : 'border-neutral-200'}`}>
                            {subCajas.length === 0 ? (
                                <div className="p-3 text-center text-xs text-neutral-500 bg-neutral-50 dark:bg-neutral-800/50 italic">
                                    No hay cajas creadas en este pallet.
                                </div>
                            ) : (
                                <div className="divide-y dark:divide-neutral-700 max-h-[150px] overflow-y-auto custom-scrollbar">
                                    {subCajas.map(subBox => (
                                        <div key={subBox.id} className="group">
                                            <div 
                                                className={`p-3 flex justify-between items-center transition-colors cursor-pointer ${darkMode ? 'border-b border-neutral-700' : 'border-b border-neutral-200'}`}
                                                onClick={() => setSelectedSubBox(subBox)}
                                            >
                                                <div className="flex items-center gap-3">
                                                    <Box size={16} className="text-orange-500"/>
                                                    <div>
                                                        <span className="font-medium text-sm block">{subBox.nombre}</span>
                                                        <span className="text-[10px] text-neutral-400">{subBox.items?.length || 0} productos</span>
                                                    </div>
                                                </div>
                                                <div className="flex items-center gap-2">
                                                    <button 
                                                        onClick={(e) => { e.stopPropagation(); setSelectedSubBox(subBox); setIsProductSelectorForSubBoxOpen(true); }}
                                                        className="opacity-0 group-hover:opacity-100 p-1 text-xs bg-orange-100 text-orange-700 rounded hover:bg-orange-200 transition-opacity"
                                                    >
                                                        + Producto
                                                    </button>
                                                    <ChevronRight size={16} className="text-neutral-300"/>
                                                </div>
                                            </div>
                                            
                                            {/* Desplegable simple de items si está seleccionado */}
                                            {selectedSubBox?.id === subBox.id && subBox.items && subBox.items.length > 0 && (
                                                <div className="bg-neutral-50 dark:bg-neutral-900/50 px-4 py-2 border-t dark:border-neutral-800 text-xs">
                                                    {subBox.items.map((item, idx) => (
                                                        <div key={idx} className="flex justify-between py-1 border-b border-dashed border-neutral-200 dark:border-neutral-800 last:border-0">
                                                            <span className="text-neutral-600 dark:text-neutral-400">{item.nombre}</span>
                                                            <span className="font-bold">x{item.stock}</span>
                                                        </div>
                                                    ))}
                                                </div>
                                            )}
                                        </div>
                                    ))}
                                </div>
                            )}
                        </div>
                    </div>

                    {/* Modal Selector para SubCaja */}
                    <Modal isOpen={isProductSelectorForSubBoxOpen} onClose={() => setIsProductSelectorForSubBoxOpen(false)} title={`Agregar a: ${selectedSubBox?.nombre}`} darkMode={darkMode}>
                         <div className="flex flex-col h-[400px]">
                             <div className="mb-4">
                                 <input 
                                     type="text" 
                                     placeholder="Buscar producto..." 
                                     className={`w-full px-3 py-2 border rounded-lg outline-none ${darkMode ? 'bg-neutral-800 border-neutral-700 text-white placeholder-neutral-500' : 'bg-white border-neutral-200'}`}
                                     value={searchTerm}
                                     onChange={e => setSearchTerm(e.target.value)}
                                     autoFocus
                                 />
                             </div>

                            <div className="flex-1 overflow-y-auto custom-scrollbar space-y-2">
                                {availableProducts.map(p => {
                                    const isSelected = selectedProductForQty?.id === p.id;
                                    return (
                                        <div key={p.id} className="animate-in fade-in duration-200">
                                            <div 
                                                onClick={() => handleProductClick(p)}
                                                className={`p-3 border rounded-lg cursor-pointer flex justify-between items-center transition-all ${
                                                    isSelected 
                                                        ? 'border-orange-500 bg-orange-50 dark:bg-orange-900/20 ring-1 ring-orange-500' 
                                                        : (darkMode ? 'border-neutral-700 hover:bg-neutral-800 text-neutral-200' : 'border-neutral-200 hover:bg-neutral-50 text-neutral-800')
                                                }`}
                                            >
                                                <div>
                                                    <p className={`font-medium text-sm ${isSelected ? 'text-orange-700 dark:text-orange-400' : ''}`}>{p.nombre}</p>
                                                    <p className={`text-xs ${darkMode ? 'text-neutral-400' : 'text-neutral-500'}`}>Stock libre: {p.stock}</p>
                                                </div>
                                                <div className={`p-1.5 rounded-full transition-colors ${isSelected ? 'bg-orange-500 text-white' : (darkMode ? 'bg-orange-900/30 text-orange-500' : 'bg-orange-100 text-orange-600')}`}>
                                                    {isSelected ? <Check size={16}/> : <Plus size={16}/>}
                                                </div>
                                            </div>

                                            {/* Panel de Cantidad Expandible */}
                                            {isSelected && (
                                                <div className={`mt-2 p-3 rounded-lg flex items-center gap-4 justify-end animate-in slide-in-from-top-2 ${darkMode ? 'bg-neutral-800/50' : 'bg-neutral-50'}`}>
                                                    <span className={`text-xs font-bold uppercase ${darkMode ? 'text-neutral-400' : 'text-neutral-500'}`}>Cantidad:</span>
                                                    <div className="flex items-center gap-2">
                                                        <button onClick={(e) => {e.stopPropagation(); if(qtyToAdd > 1) setQtyToAdd(prev => prev - 1)}} className={`p-1 rounded ${darkMode ? 'hover:bg-neutral-700' : 'hover:bg-neutral-200'}`}><Minus size={14}/></button>
                                                        <input 
                                                            type="number" 
                                                            min="1"
                                                            max={p.stock}
                                                            className={`w-12 text-center bg-transparent font-bold outline-none ${darkMode ? 'text-white' : 'text-neutral-900'}`}
                                                            value={qtyToAdd}
                                                            onChange={(e) => {e.stopPropagation(); setQtyToAdd(Number(e.target.value))}}
                                                            onClick={(e) => e.stopPropagation()}
                                                        />
                                                        <button onClick={(e) => {e.stopPropagation(); if(qtyToAdd < p.stock) setQtyToAdd(prev => prev + 1)}} className={`p-1 rounded ${darkMode ? 'hover:bg-neutral-700' : 'hover:bg-neutral-200'}`}><Plus size={14}/></button>
                                                    </div>
                                                    <button 
                                                        onClick={(e) => { e.stopPropagation(); handleConfirmAdd(); }}
                                                        className="px-3 py-1.5 bg-orange-600 text-white text-xs font-bold rounded shadow-sm hover:bg-orange-700 active:scale-95 transition-all"
                                                    >
                                                        Confirmar
                                                    </button>
                                                </div>
                                            )}
                                        </div>
                                    );
                                })}
                                {availableProducts.length === 0 && (
                                    <div className={`text-center py-8 ${darkMode ? 'text-neutral-500' : 'text-neutral-400'}`}>
                                        <p>No se encontraron productos disponibles</p>
                                    </div>
                                )}
                            </div>
                            <div className="mt-4 flex justify-end pt-2 border-t dark:border-neutral-700">
                                <button onClick={() => setIsProductSelectorForSubBoxOpen(false)} className={`px-4 py-2 text-sm border rounded-lg hover:bg-neutral-100 dark:hover:bg-neutral-800 transition-colors ${darkMode ? 'border-neutral-600 text-neutral-300' : 'border-neutral-300 text-neutral-600'}`}>Cancelar</button>
                            </div>
                        </div>
                    </Modal>

                    {/* Lista de productos en el pallet (sueltos) */}
                    <div>
                        <h5 className="font-bold text-sm uppercase tracking-wider text-neutral-500 mb-2">Productos Sueltos</h5>
                        <div className="max-h-[300px] overflow-y-auto custom-scrollbar">
                            {productsInBox.length === 0 ? (
                                <div className="text-center py-8 text-neutral-400 border-2 border-dashed rounded-lg">
                                    <PackageOpen size={32} className="mx-auto mb-2 opacity-50"/>
                                    <p>Pallet vacío de productos sueltos</p>
                                </div>
                            ) : (
                                <table className="w-full text-sm text-left">
                                    <thead className={`font-semibold border-b ${darkMode ? 'bg-neutral-800 text-neutral-400' : 'bg-neutral-50 text-neutral-600'}`}>
                                        <tr>
                                            <th className="px-4 py-2">Producto</th>
                                            <th className="px-4 py-2 text-right">Cant.</th>
                                        </tr>
                                    </thead>
                                    <tbody className={`divide-y ${darkMode ? 'divide-neutral-700' : 'divide-neutral-100'}`}>
                                        {productsInBox.map(prod => (
                                            <tr key={prod.id}>
                                                <td className={`px-4 py-2 ${darkMode ? 'text-white' : 'text-neutral-800'}`}>
                                                    <p className="font-medium">{prod.nombre}</p>
                                                    <p className="text-xs text-neutral-500">{prod.categoria}</p>
                                                </td>
                                                <td className="px-4 py-2 text-right font-bold">{prod.stock}</td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            )}
                        </div>
                    </div>

                    {/* Botón Agregar a Pallet */}
                    <div className="flex justify-end pt-2 border-t dark:border-neutral-700">
                        <button 
                            onClick={() => setIsSelectorOpen(true)}
                            className="flex items-center gap-2 px-4 py-2 bg-orange-600 text-white rounded-lg hover:bg-orange-700 font-medium text-sm"
                        >
                            <Plus size={16}/> Agregar Producto Suelto
                        </button>
                    </div>
                </div>
            </Modal>

            {/* Modal de Selección de Producto (Separado para evitar superposición) */}
            <Modal isOpen={isSelectorOpen} onClose={() => setIsSelectorOpen(false)} title="Seleccionar Producto" darkMode={darkMode}>
                <div className="flex flex-col h-[400px]">
                    <input 
                        type="text" 
                        placeholder="Buscar..." 
                        className={`w-full px-3 py-2 mb-4 border rounded-lg ${darkMode ? 'bg-neutral-800 border-neutral-700 text-white' : 'bg-white'}`}
                        value={searchTerm}
                        onChange={e => setSearchTerm(e.target.value)}
                        autoFocus
                    />
                    <div className="flex-1 overflow-y-auto custom-scrollbar space-y-2">
                        {availableProducts.map(p => (
                            <div 
                                key={p.id} 
                                onClick={() => setSelectedProd(p.id)}
                                className={`p-3 border rounded-lg cursor-pointer flex justify-between items-center ${selectedProd === p.id ? 'border-orange-500 bg-orange-50 dark:bg-orange-900/20' : (darkMode ? 'border-neutral-700 hover:bg-neutral-800' : 'border-neutral-200 hover:bg-neutral-50')}`}
                            >
                                <div>
                                    <p className="font-medium text-sm">{p.nombre}</p>
                                    <p className="text-xs text-neutral-500">Ubicación: {p.rack || 'S/D'}</p>
                                </div>
                                {selectedProd === p.id && <CheckCircle2 size={16} className="text-orange-500"/>}
                            </div>
                        ))}
                        {availableProducts.length === 0 && (
                            <div className="text-center py-8 text-neutral-400">
                                <p>No se encontraron productos disponibles</p>
                            </div>
                        )}
                    </div>
                    <div className="mt-4 flex justify-end gap-2 pt-2 border-t dark:border-neutral-700">
                        <button onClick={() => setIsSelectorOpen(false)} className="px-3 py-2 text-sm border rounded-lg">Cancelar</button>
                        <button 
                            disabled={!selectedProd}
                            onClick={() => { onAssignProduct(selectedProd); setIsSelectorOpen(false); setSelectedProd(null); }}
                            className="px-4 py-2 text-sm bg-orange-600 text-white rounded-lg disabled:opacity-50"
                        >
                            Confirmar
                        </button>
                    </div>
                </div>
            </Modal>
        </>
    );
}

// --- NUEVO COMPONENTE: Modal Ver Ubicaciones ---
function ProductLocationsModal({ isOpen, onClose, productGroup, darkMode }) {
    if (!isOpen || !productGroup) return null;

    // Calcular totales de forma segura
    const totalStock = productGroup.instances ? productGroup.instances.reduce((acc, curr) => acc + (Number(curr.stock) || 0), 0) : 0;

    return (
        <Modal isOpen={isOpen} onClose={onClose} title="Distribución de Stock" darkMode={darkMode}>
            <div className="space-y-4">
                <div className={`p-4 rounded-lg border flex justify-between items-center ${darkMode ? 'bg-neutral-800 border-neutral-700' : 'bg-neutral-50 border-neutral-200'}`}>
                    <div>
                        <h4 className="font-bold text-lg">{productGroup.nombre}</h4>
                        <span className="text-sm text-neutral-500">{productGroup.categoria}</span>
                    </div>
                    <div className="text-right">
                        <span className="block text-xs text-neutral-500 uppercase tracking-wide">Total Global</span>
                        <span className="text-2xl font-bold text-orange-600">{totalStock}</span>
                    </div>
                </div>

                <div className="max-h-[300px] overflow-y-auto custom-scrollbar">
                    <table className="w-full text-sm text-left">
                        <thead className={`text-xs uppercase font-semibold ${darkMode ? 'text-neutral-500' : 'text-neutral-400'}`}>
                            <tr>
                                <th className="py-2">Depósito</th>
                                <th className="py-2">Zona / Rack</th>
                                <th className="py-2 text-right">Cantidad</th>
                            </tr>
                        </thead>
                        <tbody className={`divide-y ${darkMode ? 'divide-neutral-700' : 'divide-neutral-100'}`}>
                            {productGroup.instances && productGroup.instances.map((inst, idx) => (
                                <tr key={inst.id || idx}>
                                    <td className="py-3 font-medium">{inst.deposito || 'Sin Asignar'}</td>
                                    <td className="py-3 text-neutral-500">
                                        {inst.zona ? `${inst.zona} > ` : ''}
                                        <span className={`font-bold ${darkMode ? 'text-neutral-300' : 'text-neutral-700'}`}>{inst.rack || 'General'}</span>
                                        {inst.cajaId && <span className="ml-2 text-xs bg-blue-100 text-blue-700 px-1.5 py-0.5 rounded">En Caja</span>}
                                    </td>
                                    <td className="py-3 text-right font-bold">{inst.stock}</td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
                
                <div className="flex justify-end pt-2">
                    <button onClick={onClose} className={`px-4 py-2 text-sm font-medium border rounded-lg ${darkMode ? 'border-neutral-600 hover:bg-neutral-800' : 'border-neutral-300 hover:bg-neutral-50'}`}>
                        Cerrar
                    </button>
                </div>
            </div>
        </Modal>
    );
}

// --- NUEVO MODAL: Mover Cantidad Parcial (ACTUALIZADO VISUALMENTE) ---
function MoveQuantityModal({ isOpen, onClose, moveData, onConfirm, darkMode }) {
    const [qty, setQty] = useState('');
    
    useEffect(() => {
        if (moveData) setQty(moveData.product.stock); // Por defecto todo
    }, [moveData]);

    if (!isOpen || !moveData) return null;

    const { product, destination } = moveData;

    const handleRangeChange = (e) => {
        const val = Number(e.target.value);
        // Evitamos que seleccione 0 aunque el slider lo permita visualmente
        setQty(val === 0 ? 1 : val);
    };

    const handleInputChange = (e) => {
        const val = Number(e.target.value);
        if (val <= product.stock) setQty(val);
    };

    const handleIncrement = () => {
        if (qty < product.stock) setQty((q) => Number(q) + 1);
    };

    const handleDecrement = () => {
        if (qty > 1) setQty((q) => Number(q) - 1);
    };

    // Calcular porcentaje para el gradiente de fondo
    const percentage = product.stock > 0 ? (qty / product.stock) * 100 : 0;
    
    // Estilo dinámico para el slider
    const sliderStyle = {
        background: `linear-gradient(to right, #ea580c 0%, #fbbf24 ${percentage}%, ${darkMode ? '#404040' : '#e5e7eb'} ${percentage}%, ${darkMode ? '#404040' : '#e5e7eb'} 100%)`
    };

    return (
        <Modal isOpen={isOpen} onClose={onClose} title="Mover Producto" darkMode={darkMode}>
            <div className="space-y-6">
                <div className={`p-4 rounded-lg border ${darkMode ? 'bg-neutral-800 border-neutral-700' : 'bg-neutral-50 border-neutral-200'}`}>
                    <div className="flex justify-between items-center mb-2">
                        <span className="font-bold">{product.nombre}</span>
                        <span className="text-sm text-neutral-500">Stock Disponible: {product.stock}</span>
                    </div>
                    <div className="text-sm flex items-center gap-2 text-neutral-500">
                        <span>Origen: {product.rack || 'Sin Asignar'}</span>
                        <ArrowRight size={14}/>
                        <span className="text-orange-600 font-bold">Destino: {destination.rackName} {destination.boxName ? `(Caja: ${destination.boxName})` : ''}</span>
                    </div>
                </div>

                <div>
                    <label className={`block text-center text-sm font-medium mb-4 uppercase tracking-wide ${darkMode ? 'text-neutral-500' : 'text-neutral-400'}`}>
                        Cantidad a Mover
                    </label>
                    
                    {/* Input Estilo Stepper (Menos - Numero - Mas) */}
                    <div className="flex justify-center items-center gap-6 mb-6">
                        <button 
                            onClick={handleDecrement}
                            className={`p-3 rounded-full transition-all active:scale-95 border ${darkMode ? 'border-neutral-700 hover:bg-neutral-800 text-neutral-300' : 'border-neutral-200 hover:bg-neutral-50 text-neutral-600'}`}
                        >
                            <Minus size={20}/>
                        </button>

                        <input 
                            type="number" 
                            min="1" 
                            max={product.stock}
                            className={`text-3xl font-bold text-center w-24 bg-transparent outline-none transition-colors ${darkMode ? 'text-white' : 'text-neutral-800'}`}
                            value={qty}
                            onChange={handleInputChange}
                        />

                        <button 
                            onClick={handleIncrement}
                            className={`p-3 rounded-full transition-all active:scale-95 border ${darkMode ? 'border-neutral-700 hover:bg-neutral-800 text-neutral-300' : 'border-neutral-200 hover:bg-neutral-50 text-neutral-600'}`}
                        >
                            <Plus size={20}/>
                        </button>
                    </div>

                    {/* SLIDER (Barrita de Progreso Fina) */}
                    <div className="flex items-center gap-4 mb-2 px-2">
                        <span className="text-xs text-neutral-500 font-medium w-8 text-right">1</span>
                        <div className="relative w-full h-2 rounded-full">
                            <input 
                                type="range" 
                                min="0" // CAMBIO CLAVE: Empezamos en 0 para alinear visualmente
                                max={product.stock} 
                                value={qty || 1} 
                                onChange={handleRangeChange}
                                style={sliderStyle}
                                className="range-slider absolute inset-0 w-full h-full cursor-pointer rounded-full"
                            />
                        </div>
                        <span className="text-xs text-neutral-500 font-medium w-8 text-left">{product.stock}</span>
                    </div>
                </div>

                <div className="flex justify-end gap-3 pt-4 border-t dark:border-neutral-800">
                    <button onClick={onClose} className={`px-4 py-2 text-sm font-medium border rounded-lg ${darkMode ? 'border-neutral-600 hover:bg-neutral-800' : 'border-neutral-300 hover:bg-neutral-50'}`}>Cancelar</button>
                    <button 
                        onClick={() => onConfirm(qty)}
                        disabled={qty <= 0 || qty > product.stock}
                        className="px-6 py-2 text-sm font-bold text-white bg-orange-600 rounded-lg hover:bg-orange-700 disabled:opacity-50 disabled:cursor-not-allowed shadow-lg shadow-orange-900/20"
                    >
                        Confirmar Movimiento
                    </button>
                </div>
            </div>
        </Modal>
    );
}

// --- NUEVO MODAL: Editar Estructura ---
function EditStructureModal({ isOpen, onClose, data, onSave, darkMode }) {
    const [formData, setFormData] = useState({ nombre: '', descripcion: '', ubicacion: '' });

    useEffect(() => {
        if (data) {
            // Pre-llenar datos
            const { type, data: itemData } = data;
            if (type === 'depot') {
                setFormData({ nombre: itemData.nombre, ubicacion: itemData.ubicacion || '', descripcion: '' });
            } else { // category o rack
                setFormData({ nombre: itemData.nombre, descripcion: itemData.descripcion || '', ubicacion: '' });
            }
        }
    }, [data]);

    if (!isOpen || !data) return null;

    const titles = { depot: 'Editar Depósito', category: 'Editar División', rack: 'Editar Rack' };
    const { type } = data;

    const handleSubmit = (e) => {
        e.preventDefault();
        onSave(formData);
    };

    const inputClass = `w-full px-4 py-2 border rounded-lg outline-none focus:ring-2 focus:ring-orange-500/50 ${darkMode ? 'bg-neutral-900 border-neutral-700 text-white' : 'bg-white border-neutral-300'}`;

    return (
        <Modal isOpen={isOpen} onClose={onClose} title={titles[type]} darkMode={darkMode}>
            <form onSubmit={handleSubmit} className="space-y-4">
                <div>
                    <label className={`block text-sm font-medium mb-1 ${darkMode ? 'text-neutral-300' : 'text-neutral-700'}`}>Nombre</label>
                    <input autoFocus required type="text" className={inputClass} value={formData.nombre} onChange={e => setFormData({...formData, nombre: e.target.value})} />
                </div>
                
                {type === 'depot' ? (
                     <div>
                        <label className={`block text-sm font-medium mb-1 ${darkMode ? 'text-neutral-300' : 'text-neutral-700'}`}>Dirección / Ubicación</label>
                        <input required type="text" className={inputClass} value={formData.ubicacion} onChange={e => setFormData({...formData, ubicacion: e.target.value})} />
                    </div>
                ) : (
                    <div>
                        <label className={`block text-sm font-medium mb-1 ${darkMode ? 'text-neutral-300' : 'text-neutral-700'}`}>Descripción</label>
                        <input type="text" className={inputClass} value={formData.descripcion} onChange={e => setFormData({...formData, descripcion: e.target.value})} />
                    </div>
                )}

                <div className="flex justify-end gap-3 pt-4">
                    <button type="button" onClick={onClose} className={`px-4 py-2 text-sm font-medium border rounded-lg ${darkMode ? 'border-neutral-600 hover:bg-neutral-800' : 'border-neutral-300 hover:bg-neutral-50'}`}>Cancelar</button>
                    <button type="submit" className="px-4 py-2 text-sm font-bold text-white bg-orange-600 rounded-lg hover:bg-orange-700">Guardar Cambios</button>
                </div>
            </form>
        </Modal>
    );
}

// --- COMPONENTES AUXILIARES --- (Sin cambios mayores, solo alertas modal exportada arriba)
function AlertsModal({ isOpen, onClose, products, onEdit, darkMode }) {
    if (!isOpen) return null;
    const alertProducts = products.filter((p) => p && p.stock <= p.min).sort((a, b) => a.stock - b.stock);

    return (
        <Modal isOpen={isOpen} onClose={onClose} title="Alertas de Inventario" darkMode={darkMode}>
            <div className="space-y-4">
                <p className={`text-sm ${darkMode ? 'text-neutral-400' : 'text-neutral-500'}`}>
                    Se encontraron <span className="font-bold">{alertProducts.length}</span> productos que requieren atención.
                </p>
                <div className="max-h-[400px] overflow-y-auto custom-scrollbar pr-2">
                    {alertProducts.length === 0 ? (
                        <div className="text-center py-8 opacity-50">
                            <CheckCircle2 size={48} className="mx-auto mb-2 text-emerald-500"/>
                            <p>Todo en orden</p>
                        </div>
                    ) : (
                        <div className="space-y-3">
                            {alertProducts.map((p) => (
                                <div key={p.id} className={`p-3 rounded-lg border flex justify-between items-center ${darkMode ? 'bg-neutral-800 border-neutral-700' : 'bg-white border-neutral-100 shadow-sm'}`}>
                                    <div>
                                        <p className={`font-bold text-sm ${darkMode ? 'text-white' : 'text-neutral-800'}`}>{p.nombre}</p>
                                        <p className="text-xs text-neutral-500">{p.deposito} - {p.rack}</p>
                                    </div>
                                    <div className="flex items-center gap-3">
                                        <span className={`px-2 py-1 rounded text-xs font-bold ${p.stock === 0 ? 'bg-red-100 text-red-600' : 'bg-amber-100 text-amber-600'}`}>
                                            {p.stock} un.
                                        </span>
                                        <button onClick={() => onEdit(p)} className="p-1.5 rounded-lg hover:bg-orange-50 dark:hover:bg-neutral-700 text-neutral-500 hover:text-orange-600 border border-transparent hover:border-orange-200 transition-colors" title="Editar"><Edit2 size={14}/></button>
                                    </div>
                                </div>
                            ))}
                        </div>
                    )}
                </div>
                <div className="flex justify-end pt-2">
                    <button onClick={onClose} className="px-4 py-2 text-sm font-medium border rounded-lg hover:bg-neutral-50 dark:hover:bg-neutral-800 transition-colors">
                        Cerrar
                    </button>
                </div>
            </div>
        </Modal>
    );
}

// --- NUEVO COMPONENTE: Dashboard Específico de Depósito ---
function DepotDashboardView({ depot, productos, movimientos, onBack, darkMode }) {
    // Filtrar datos para este depósito específico
    const depotProducts = useMemo(() => productos.filter(p => p.deposito === depot.nombre), [productos, depot.nombre]);
    const depotMovs = useMemo(() => movimientos.filter(m => {
        // Lógica simple: si el destino o el origen contiene el nombre del depósito
        return (m.destino && m.destino.includes(depot.nombre)) || (m.origen && m.origen.includes(depot.nombre));
    }), [movimientos, depot.nombre]);

    // Estadísticas
    const totalStock = depotProducts.reduce((acc, p) => acc + (p.stock || 0), 0);
    const totalValue = depotProducts.reduce((acc, p) => acc + ((p.stock || 0) * (p.precio || 0)), 0);
    const totalSKUs = new Set(depotProducts.map(p => `${p.nombre}-${p.categoria}`)).size;
    const alertCount = depotProducts.filter(p => p.stock <= p.min).length;

    return (
        <div className="space-y-6 animate-in fade-in duration-300">
            {/* Header */}
            <div className="flex items-center gap-4 mb-6">
                <button onClick={onBack} className={`p-2 rounded-lg transition-colors ${darkMode ? 'hover:bg-neutral-800 text-neutral-400' : 'hover:bg-neutral-100 text-neutral-600'}`}>
                    <ArrowLeft size={24} />
                </button>
                <div>
                    <h2 className={`text-2xl font-bold flex items-center gap-2 ${darkMode ? 'text-white' : 'text-neutral-800'}`}>
                        <Warehouse className="text-orange-500" size={28}/> 
                        {depot.nombre}
                    </h2>
                    <p className={`text-sm ${darkMode ? 'text-neutral-400' : 'text-neutral-500'}`}>{depot.ubicacion} • Dashboard</p>
                </div>
            </div>

            {/* KPIs Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                <MinimalStatCard title="Valor Local" value={`$${totalValue.toLocaleString('es-AR')}`} icon={<Wallet/>} darkMode={darkMode} color="emerald" />
                <MinimalStatCard title="Stock Total" value={totalStock} icon={<Box/>} darkMode={darkMode} color="blue" />
                <MinimalStatCard title="SKUs Activos" value={totalSKUs} icon={<Package/>} darkMode={darkMode} color="purple" />
                <MinimalStatCard title="Alertas" value={alertCount} icon={<AlertTriangle/>} darkMode={darkMode} color="orange" />
            </div>

            {/* Contenido Detallado */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                {/* Top Productos por Valor */}
                <div className="lg:col-span-2">
                    <Card darkMode={darkMode} className="h-full">
                        <h3 className={`font-bold mb-4 ${darkMode ? 'text-white' : 'text-neutral-800'}`}>Top Productos (Valor)</h3>
                        <div className="space-y-3">
                            {depotProducts
                                .sort((a, b) => (b.stock * b.precio) - (a.stock * a.precio))
                                .slice(0, 5)
                                .map(p => (
                                    <div key={p.id} className="flex justify-between items-center p-2 rounded hover:bg-neutral-50 dark:hover:bg-neutral-800 transition-colors">
                                        <div className="flex items-center gap-3">
                                            <div className={`w-8 h-8 rounded flex items-center justify-center font-bold text-xs ${darkMode ? 'bg-neutral-700 text-neutral-300' : 'bg-neutral-100 text-neutral-600'}`}>
                                                {p.nombre.substring(0, 2).toUpperCase()}
                                            </div>
                                            <div>
                                                <p className={`text-sm font-medium ${darkMode ? 'text-neutral-200' : 'text-neutral-800'}`}>{p.nombre}</p>
                                                <p className="text-xs text-neutral-500">{p.zona} - {p.rack}</p>
                                            </div>
                                        </div>
                                        <div className="text-right">
                                            <p className={`font-bold text-sm ${darkMode ? 'text-white' : 'text-neutral-800'}`}>${(p.stock * p.precio).toLocaleString()}</p>
                                            <p className="text-xs text-neutral-500">{p.stock} un.</p>
                                        </div>
                                    </div>
                                ))
                            }
                            {depotProducts.length === 0 && <p className="text-neutral-500 text-center py-4">Sin productos.</p>}
                        </div>
                    </Card>
                </div>

                {/* Movimientos Locales */}
                <div className="lg:col-span-1">
                    <Card darkMode={darkMode} className="h-full">
                        <h3 className={`font-bold mb-4 ${darkMode ? 'text-white' : 'text-neutral-800'}`}>Movimientos Recientes</h3>
                        <div className="space-y-4">
                            {depotMovs.slice(0, 5).map(m => (
                                <div key={m.id} className="flex justify-between items-start text-sm">
                                    <div>
                                        <p className={`font-medium ${darkMode ? 'text-neutral-200' : 'text-neutral-800'}`}>{m.producto}</p>
                                        <p className="text-xs text-neutral-500">{m.fecha.split(' ')[0]}</p>
                                    </div>
                                    <span className={`px-2 py-0.5 rounded text-xs font-bold ${m.tipo === 'entrada' ? 'bg-emerald-100 text-emerald-700' : 'bg-rose-100 text-rose-700'}`}>
                                        {m.tipo === 'entrada' ? '+' : '-'}{m.cantidad}
                                    </span>
                                </div>
                            ))}
                            {depotMovs.length === 0 && <p className="text-neutral-500 text-center py-4">Sin movimientos.</p>}
                        </div>
                    </Card>
                </div>
            </div>
        </div>
    );
}

// --- VISTAS ACTUALIZADAS CON BOTONES DE EDICIÓN ---

function EstructuraDepositosView({ depositos, productos, onAddCategory, onAddRack, onSelectRack, onDeleteDepot, onDeleteRack, onDeleteCategory, initialSelectedDepot, onCreateDepot, onEditStructure, darkMode }) {
    const [selectedDepot, setSelectedDepot] = useState(initialSelectedDepot || depositos[0]?.id);
    const [deleteTarget, setDeleteTarget] = useState(null); 
    const [createModalOpen, setCreateModalOpen] = useState(false); 
    const [createCategoryModalOpen, setCreateCategoryModalOpen] = useState(false); 
    const [createRackModalOpen, setCreateRackModalOpen] = useState(false); 
    const [productSearch, setProductSearch] = useState(''); 
    const [targetCategoryForRack, setTargetCategoryForRack] = useState(null); 

    const [newDepotData, setNewDepotData] = useState({nombre: '', provincia: '', ciudad: '', direccion: ''});
    const [newCategoryData, setNewCategoryData] = useState({nombre: '', descripcion: ''}); 
    const [newRackData, setNewRackData] = useState({nombre: '', descripcion: ''}); 

    const searchResults = useMemo(() => {
        if (!productSearch) return [];
        return productos.filter((p) => p && (p.nombre || '').toLowerCase().includes(productSearch.toLowerCase()));
    }, [productos, productSearch]);

    useEffect(() => {
        if (depositos.length > 0) {
            const exists = depositos.find((d) => d.id === selectedDepot);
            if (!exists) {
                setSelectedDepot(depositos[0].id);
            }
        } else {
            setSelectedDepot(null);
        }
    }, [depositos, selectedDepot]);

    const activeDepotData = depositos.find((d) => d.id === selectedDepot);

    const initiateDelete = (type, data, name) => {
        setDeleteTarget({ type, data, name });
    };

    const confirmDelete = () => {
        if (!deleteTarget) return;
        const { type, data } = deleteTarget;
        if (type === 'depot') onDeleteDepot(data.id);
        if (type === 'category') onDeleteCategory(data.depotId, data.catId);
        if (type === 'rack') onDeleteRack(data.depotId, data.catId, data.rackId);
        setDeleteTarget(null);
    };

    const handleCreateSubmit = (e) => { e.preventDefault(); onCreateDepot(newDepotData); setCreateModalOpen(false); setNewDepotData({nombre: '', provincia: '', ciudad: '', direccion: ''}); };
    const handleCreateCategorySubmit = (e) => { e.preventDefault(); onAddCategory(selectedDepot, newCategoryData); setCreateCategoryModalOpen(false); setNewCategoryData({nombre: '', descripcion: ''}); };
    const handleCreateRackSubmit = (e) => { e.preventDefault(); onAddRack(selectedDepot, targetCategoryForRack, newRackData); setCreateRackModalOpen(false); setNewRackData({nombre: '', descripcion: ''}); setTargetCategoryForRack(null); };

    const inputClass = `w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-orange-500/20 focus:border-orange-500 outline-none ${darkMode ? 'bg-neutral-800 border-neutral-600 text-white' : 'bg-white border-neutral-300'}`;

    // --- VISTA DETALLE DE DEPÓSITO (DASHBOARD) ---
    // Nueva función para abrir dashboard
    const handleOpenDepotDashboard = (depotId) => {
        setSelectedRackForView({ depotId: depotId });
        // Esto activará el case 'depositos' con selectedRackForView.depotId
        // Pero necesitamos que el case 'depositos' maneje este objeto especial que NO es un rack
    };

    return (
        <>
            <div className="space-y-6 animate-in fade-in duration-500">
                <div className="flex flex-col md:flex-row gap-4 items-start md:items-center">
                <div className="relative z-20 flex-1 w-full">
                    {/* ... Search ... */}
                    <div className="relative">
                        <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-neutral-400" size={20} />
                        <input type="text" placeholder="Buscar ubicación de producto..." className={`w-full pl-10 pr-4 py-3 rounded-xl border focus:outline-none focus:ring-2 focus:ring-orange-500/20 focus:border-orange-500 shadow-sm ${darkMode ? 'bg-neutral-800 border-neutral-700 text-white' : 'bg-white border-neutral-200 text-neutral-800'}`} value={productSearch} onChange={(e) => setProductSearch(e.target.value)} />
                    </div>
                    {/* ... Search Results ... */}
                    {productSearch && (
                        <div className={`absolute top-full left-0 right-0 mt-2 p-2 rounded-xl shadow-xl border max-h-64 overflow-y-auto custom-scrollbar ${darkMode ? 'bg-neutral-800 border-neutral-700' : 'bg-white border-neutral-200'}`}>
                            {searchResults.length > 0 ? (
                                searchResults.map((p) => (
                                    <div key={p.id} className={`p-3 rounded-lg mb-2 last:mb-0 flex justify-between items-center ${darkMode ? 'hover:bg-neutral-700' : 'hover:bg-neutral-50'} transition-colors`}>
                                        <div>
                                            <p className={`font-bold text-sm ${darkMode ? 'text-white' : 'text-neutral-800'}`}>{p.nombre}</p>
                                            <div className="flex items-center gap-2 text-xs text-neutral-500 mt-1">
                                                <span className={`px-1.5 py-0.5 rounded border ${darkMode ? 'bg-neutral-900 border-neutral-600' : 'bg-white border-neutral-300'}`}>{p.deposito || 'Sin Asignar'}</span>
                                                <ChevronRight size={12}/>
                                                <span className={`px-1.5 py-0.5 rounded border ${darkMode ? 'bg-neutral-900 border-neutral-600' : 'bg-white border-neutral-300'}`}>{p.zona || '---'}</span>
                                                <ChevronRight size={12}/>
                                                <span className={`px-1.5 py-0.5 rounded border font-bold text-orange-600 border-orange-200 bg-orange-50`}>{p.rack || '---'}</span>
                                            </div>
                                        </div>
                                        <div className="text-right">
                                            <span className={`text-xs font-bold ${p.stock > 0 ? 'text-emerald-500' : 'text-red-500'}`}>{p.stock} un.</span>
                                        </div>
                                    </div>
                                ))
                            ) : (
                                <p className="text-center text-sm text-neutral-500 py-2">No se encontraron productos.</p>
                            )}
                        </div>
                    )}
                </div>
                <button onClick={() => setCreateModalOpen(true)} className="w-full md:w-auto px-6 py-3 rounded-xl border-2 border-dashed border-orange-500 text-orange-600 font-bold hover:bg-orange-50 transition-colors flex items-center justify-center gap-2 dark:border-orange-500 dark:text-orange-400 dark:hover:bg-orange-900/10 whitespace-nowrap"><Plus size={20}/> Nuevo Depósito</button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <div className="md:col-span-1 space-y-4">
                    <h3 className={`text-lg font-bold ${darkMode ? 'text-white' : 'text-neutral-800'}`}>Mis Depósitos</h3>
                    {depositos.map((depot) => (
                        <div 
                            key={depot.id}
                            className={`p-4 rounded-xl border transition-all relative group cursor-pointer ${
                                selectedDepot === depot.id
                                ? (darkMode ? 'border-orange-500 ring-1 ring-orange-500 bg-orange-900/20' : 'border-orange-500 ring-1 ring-orange-500 bg-orange-50')
                                : (darkMode ? 'bg-neutral-800 border-neutral-700 hover:bg-neutral-700' : 'bg-white border-neutral-200 hover:bg-neutral-50')
                            }`}
                            onClick={() => setSelectedDepot(depot.id)}
                        >
                            <div className="flex items-center gap-3">
                                {/* CAMBIO: Icono Warehouse (Hangar) en lugar de Building */}
                                <div className={`p-2 rounded-lg ${selectedDepot === depot.id ? 'bg-orange-500 text-white' : 'bg-neutral-200 text-neutral-500 dark:bg-neutral-700'}`}><Warehouse size={20} /></div>
                                <div><h4 className={`font-bold ${darkMode ? 'text-white' : 'text-neutral-800'}`}>{depot.nombre}</h4><p className="text-xs text-neutral-500 flex items-center gap-1"><MapPin size={10}/> {depot.ubicacion}</p></div>
                            </div>
                            
                            <div className="absolute top-2 right-2 flex gap-1 z-30 opacity-0 group-hover:opacity-100 transition-opacity">
                                {/* Botón Ver Dashboard Depósito */}
                                <button 
                                    onClick={(e) => { 
                                        e.preventDefault(); e.stopPropagation(); 
                                        // Llamamos a la prop onSelectRack pasando un objeto especial para dashboard
                                        // Pero como onSelectRack espera rackData, y aqui estamos DENTRO de EstructuraDepositosView
                                        // Debemos pasar esto hacia arriba.
                                        // Como EstructuraDepositosView recibe onSelectRack, podemos usarlo con un flag.
                                        // O mejor, añadimos una prop onOpenDashboard
                                        
                                        // FIX: Usamos onSelectRack con un formato especial que el padre entienda
                                        onSelectRack({ depotId: depot.id, isDashboard: true });
                                    }}
                                    className="p-1.5 rounded-lg bg-white/90 hover:bg-white text-neutral-600 hover:text-blue-600 shadow-sm backdrop-blur-sm transition-colors"
                                    title="Ver Dashboard del Depósito"
                                >
                                    <LayoutDashboard size={14}/>
                                </button>

                                {/* Botón Editar Depósito */}
                                <button 
                                    onClick={(e) => { 
                                        e.preventDefault(); e.stopPropagation(); 
                                        onEditStructure('depot', { id: depot.id, nombre: depot.nombre, ubicacion: depot.ubicacion });
                                    }}
                                    className="p-1.5 rounded-lg bg-white/90 hover:bg-white text-neutral-600 hover:text-orange-600 shadow-sm backdrop-blur-sm transition-colors"
                                    title="Editar Depósito"
                                >
                                    <Edit2 size={14}/>
                                </button>

                                <button 
                                    onClick={(e) => { 
                                        e.preventDefault(); e.stopPropagation(); 
                                        initiateDelete('depot', { id: depot.id }, depot.nombre);
                                    }}
                                    className="p-1.5 rounded-lg bg-white/90 hover:bg-white text-neutral-600 hover:text-red-600 shadow-sm backdrop-blur-sm transition-colors"
                                    title="Eliminar Depósito"
                                >
                                    <Trash2 size={14}/>
                                </button>
                            </div>
                        </div>
                    ))}
                    {depositos.length === 0 && (
                        /* CAMBIO: Mensaje de "No hay depósitos" con icono Warehouse */
                        <Card darkMode={darkMode} className="text-center py-8 flex flex-col items-center justify-center text-neutral-400">
                            <Warehouse size={48} className="mb-4 opacity-50" />
                            <p className="font-medium">No hay depósitos activos.</p>
                        </Card>
                    )}
                </div>

                <div className="md:col-span-2 space-y-6">
                    {activeDepotData ? (
                        <Card darkMode={darkMode}>
                            <div className="flex justify-between items-center mb-6">
                                <div><h3 className={`text-xl font-bold ${darkMode ? 'text-white' : 'text-neutral-800'}`}>Gestión de Divisiones</h3><p className="text-sm text-neutral-500">Agregue divisiones y racks.</p></div>
                                <button onClick={() => setCreateCategoryModalOpen(true)} className="px-4 py-2 bg-orange-600 text-white text-sm font-medium rounded-lg hover:bg-orange-700 flex items-center gap-2 shadow-md shadow-orange-500/20"><Plus size={16}/> Agregar División</button>
                            </div>
                            {activeDepotData.categorias.map((cat) => (
                                <div key={cat.id} className={`p-4 rounded-lg border mb-4 ${darkMode ? 'bg-neutral-900 border-neutral-700' : 'bg-neutral-50 border-neutral-200'}`}>
                                    <div className="flex justify-between items-center mb-3">
                                        <div className="flex flex-col">
                                            <h4 className={`font-bold flex items-center gap-2 ${darkMode ? 'text-neutral-200' : 'text-neutral-700'}`}>
                                                <MapIcon size={16} className="text-orange-500"/> {cat.nombre}
                                            </h4>
                                            {cat.descripcion && <span className="text-xs text-neutral-500 ml-6">{cat.descripcion}</span>}
                                        </div>
                                        <div className="flex items-center gap-2">
                                            {/* Botón Editar División */}
                                            <button 
                                                onClick={(e) => { 
                                                    e.stopPropagation(); 
                                                    onEditStructure('category', { depotId: activeDepotData.id, catId: cat.id, nombre: cat.nombre, descripcion: cat.descripcion });
                                                }}
                                                className="p-1.5 rounded-lg bg-white hover:bg-orange-50 text-neutral-400 hover:text-orange-600 border border-transparent hover:border-orange-200 transition-colors"
                                                title="Editar División"
                                            >
                                                <Edit2 size={14} />
                                            </button>

                                            <button 
                                                onClick={(e) => { 
                                                    e.stopPropagation(); 
                                                    initiateDelete('category', { depotId: activeDepotData.id, catId: cat.id }, cat.nombre);
                                                }}
                                                className="p-1.5 rounded-lg bg-white hover:bg-red-50 text-neutral-400 hover:text-red-600 border border-transparent hover:border-red-200 transition-colors"
                                                title="Eliminar División"
                                            >
                                                <Trash2 size={14} />
                                            </button>
                                            <div className="h-4 w-px bg-neutral-300 dark:bg-neutral-700 mx-1"></div>
                                            
                                            <button onClick={(e) => { e.stopPropagation(); setTargetCategoryForRack(cat.id); setCreateRackModalOpen(true); }} className="text-xs text-white bg-orange-600 hover:bg-orange-700 flex items-center gap-1 font-medium px-2 py-1 rounded shadow-sm transition-colors"><Plus size={12}/> Nuevo Rack</button>
                                        </div>
                                    </div>
                                    <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3">
                                            {cat.racks.map((rack) => (
                                                <div 
                                                    key={rack.id} 
                                                    className={`p-3 rounded border text-center relative group ${darkMode ? 'bg-neutral-800 border-neutral-600 hover:bg-neutral-700 hover:border-orange-500' : 'bg-white border-neutral-300 hover:bg-orange-50 hover:border-orange-500'}`}
                                                    onClick={() => onSelectRack({ depotName: activeDepotData.nombre, catName: cat.nombre, rackName: rack.nombre })}
                                                >
                                                    <Grid size={24} className="mx-auto text-neutral-400 mb-2 group-hover:text-orange-500 transition-colors"/>
                                                    <p className={`text-xs font-medium truncate ${darkMode ? 'text-neutral-300 group-hover:text-white' : 'text-neutral-700 group-hover:text-orange-900'}`}>{rack.nombre}</p>
                                                    {rack.descripcion && <p className="text-[10px] text-neutral-400 truncate">{rack.descripcion}</p>}
                                                    
                                                    <div className="absolute top-2 right-2 flex gap-1 z-30 opacity-0 group-hover:opacity-100 transition-opacity">
                                                        {/* Botón Editar Rack */}
                                                         <button 
                                                            onClick={(e) => { 
                                                                e.preventDefault(); e.stopPropagation(); 
                                                                onEditStructure('rack', { depotId: activeDepotData.id, catId: cat.id, rackId: rack.id, nombre: rack.nombre, descripcion: rack.descripcion });
                                                            }}
                                                            className="p-1.5 rounded-lg bg-white/90 hover:bg-white text-neutral-600 hover:text-orange-600 shadow-sm backdrop-blur-sm transition-colors"
                                                            title="Editar Rack"
                                                        >
                                                            <Edit2 size={12}/>
                                                        </button>

                                                        <button 
                                                            onClick={(e) => { 
                                                                e.preventDefault(); e.stopPropagation(); 
                                                                initiateDelete('rack', { depotId: activeDepotData.id, catId: cat.id, rackId: rack.id }, rack.nombre);
                                                            }}
                                                            className="p-1.5 rounded-lg bg-white/90 hover:bg-white text-neutral-600 hover:text-red-600 shadow-sm backdrop-blur-sm transition-colors"
                                                            title="Eliminar Rack"
                                                        >
                                                            <Trash2 size={12}/>
                                                        </button>
                                                    </div>
                                                </div>
                                            ))}
                                            {cat.racks.length === 0 && <span className="text-xs text-neutral-400 italic p-2">Sin racks.</span>}
                                    </div>
                                </div>
                            ))}
                            {activeDepotData.categorias.length === 0 && <p className="text-center text-neutral-500 italic py-4">No hay divisiones configuradas.</p>}
                        </Card>
                    ) : (
                        <Card darkMode={darkMode} className="h-full flex flex-col items-center justify-center p-8 text-neutral-400">
                            {/* CAMBIO: Icono Layers (Tres Capitas) en lugar de Building */}
                            <Layers size={48} className="mb-4 opacity-50"/>
                            <p className="text-lg font-medium text-center">Seleccione o cree un depósito para gestionar su estructura.</p>
                        </Card>
                    )}
                </div>
            </div>
        </div>

            {/* Modal de Confirmación de Eliminación */}
            <Modal 
                isOpen={!!deleteTarget} 
                onClose={() => setDeleteTarget(null)} 
                title="Confirmar Eliminación" 
                darkMode={darkMode}
            >
                <div className="space-y-4">
                    <p className={darkMode ? 'text-neutral-300' : 'text-neutral-600'}>
                        ¿Está seguro que desea eliminar <span className="font-bold">"{deleteTarget?.name}"</span>?
                        <br/>
                        <span className="text-sm text-red-500 mt-2 block">Esta acción no se puede deshacer.</span>
                    </p>
                    <div className="flex justify-end gap-3 mt-6">
                        <button onClick={() => setDeleteTarget(null)} className={`px-4 py-2 text-sm font-medium border rounded-lg transition-colors ${darkMode ? 'border-neutral-600 hover:bg-neutral-800' : 'border-neutral-300 hover:bg-neutral-50'}`}>Cancelar</button>
                        <button onClick={confirmDelete} className="px-4 py-2 text-sm font-bold text-white bg-red-600 rounded-lg hover:bg-red-700 shadow-lg shadow-red-900/20">Sí, Eliminar</button>
                    </div>
                </div>
            </Modal>

            {/* Modal de Creación de Depósito */}
            <Modal 
                isOpen={createModalOpen} 
                onClose={() => setCreateModalOpen(false)} 
                title="Nuevo Almacén" 
                darkMode={darkMode}
            >
                <form onSubmit={handleCreateSubmit} className="space-y-6">
                    <input required type="text" placeholder="Nombre (Ej: Depósito Norte)" className={inputClass} value={newDepotData.nombre} onChange={e => setNewDepotData({...newDepotData, nombre: e.target.value})} />
                    <div className="grid grid-cols-2 gap-4"><input required type="text" placeholder="Ciudad" className={inputClass} value={newDepotData.ciudad} onChange={e => setNewDepotData({...newDepotData, ciudad: e.target.value})} /><input required type="text" placeholder="Provincia" className={inputClass} value={newDepotData.provincia} onChange={e => setNewDepotData({...newDepotData, provincia: e.target.value})} /></div>
                     <input required type="text" placeholder="Dirección" className={inputClass} value={newDepotData.direccion} onChange={e => setNewDepotData({...newDepotData, direccion: e.target.value})} />
                    <div className="flex justify-end gap-3 pt-4"><button type="button" onClick={() => setCreateModalOpen(false)} className={`px-5 py-2 text-sm font-medium border rounded-lg ${darkMode ? 'border-neutral-600 hover:bg-neutral-800' : 'border-neutral-300 hover:bg-neutral-50'}`}>Cancelar</button><button type="submit" className="px-5 py-2 text-sm font-bold text-white bg-orange-600 rounded-lg hover:bg-orange-700">Guardar y Configurar</button></div>
                </form>
            </Modal>

            {/* Modal de Creación de División */}
            <Modal 
                isOpen={createCategoryModalOpen} 
                onClose={() => setCreateCategoryModalOpen(false)} 
                title="Nueva División" 
                darkMode={darkMode}
            >
                <form onSubmit={handleCreateCategorySubmit} className="space-y-6">
                    <div>
                        <label className={`block text-sm font-medium mb-1 ${darkMode ? 'text-neutral-300' : 'text-neutral-700'}`}>Nombre</label>
                        <input autoFocus required type="text" placeholder="Ej: Materiales Pesados" className={inputClass} value={newCategoryData.nombre} onChange={e => setNewCategoryData({...newCategoryData, nombre: e.target.value})} />
                    </div>
                    <div>
                        <label className={`block text-sm font-medium mb-1 ${darkMode ? 'text-neutral-300' : 'text-neutral-700'}`}>Descripción (Opcional)</label>
                        <input type="text" placeholder="Ej: Para cementos y hierros..." className={inputClass} value={newCategoryData.descripcion} onChange={e => setNewCategoryData({...newCategoryData, descripcion: e.target.value})} />
                    </div>
                    <div className="flex justify-end gap-3 pt-4">
                        <button type="button" onClick={() => setCreateCategoryModalOpen(false)} className={`px-5 py-2 text-sm font-medium border rounded-lg ${darkMode ? 'border-neutral-600 hover:bg-neutral-800' : 'border-neutral-300 hover:bg-neutral-50'}`}>Cancelar</button>
                        <button type="submit" className="px-5 py-2 text-sm font-bold text-white bg-orange-600 rounded-lg hover:bg-orange-700">Crear División</button>
                    </div>
                </form>
            </Modal>

            {/* Modal de Creación de Rack (NUEVO) */}
            <Modal 
                isOpen={createRackModalOpen} 
                onClose={() => setCreateRackModalOpen(false)} 
                title="Nuevo Rack" 
                darkMode={darkMode}
            >
                <form onSubmit={handleCreateRackSubmit} className="space-y-6">
                    <div>
                        <label className={`block text-sm font-medium mb-1 ${darkMode ? 'text-neutral-300' : 'text-neutral-700'}`}>Nombre / Código</label>
                        <input autoFocus required type="text" placeholder="Ej: Estantería A-1" className={inputClass} value={newRackData.nombre} onChange={e => setNewRackData({...newRackData, nombre: e.target.value})} />
                    </div>
                    <div>
                        <label className={`block text-sm font-medium mb-1 ${darkMode ? 'text-neutral-300' : 'text-neutral-700'}`}>Descripción (Opcional)</label>
                        <input type="text" placeholder="Ej: Para productos pequeños" className={inputClass} value={newRackData.descripcion} onChange={e => setNewRackData({...newRackData, descripcion: e.target.value})} />
                    </div>
                    <div className="flex justify-end gap-3 pt-4">
                        <button type="button" onClick={() => setCreateRackModalOpen(false)} className={`px-5 py-2 text-sm font-medium border rounded-lg ${darkMode ? 'border-neutral-600 hover:bg-neutral-800' : 'border-neutral-300 hover:bg-neutral-50'}`}>Cancelar</button>
                        <button type="submit" className="px-5 py-2 text-sm font-bold text-white bg-orange-600 rounded-lg hover:bg-orange-700">Crear Rack</button>
                    </div>
                </form>
            </Modal>
        </>
    );
}

function MinimalStatCard({ title, value, icon, darkMode, onClick, trend, color }) {
    // Definir colores dinámicos (Paleta Industrial Unificada)
    const colorClasses = {
        emerald: {
            bg: darkMode ? 'bg-neutral-900 border-neutral-800 hover:border-orange-500/30' : 'bg-white border-neutral-200 hover:border-orange-200',
            iconBg: darkMode ? 'bg-orange-900/20 text-orange-400' : 'bg-orange-50 text-orange-600',
            iconColor: 'text-orange-500'
        },
        blue: {
            bg: darkMode ? 'bg-neutral-900 border-neutral-800 hover:border-orange-500/30' : 'bg-white border-neutral-200 hover:border-orange-200',
            iconBg: darkMode ? 'bg-orange-900/20 text-orange-400' : 'bg-orange-50 text-orange-600',
            iconColor: 'text-orange-500'
        },
        purple: {
            bg: darkMode ? 'bg-neutral-900 border-neutral-800 hover:border-orange-500/30' : 'bg-white border-neutral-200 hover:border-orange-200',
            iconBg: darkMode ? 'bg-orange-900/20 text-orange-400' : 'bg-orange-50 text-orange-600',
            iconColor: 'text-orange-500'
        },
        orange: {
            bg: darkMode ? 'bg-neutral-900 border-neutral-800 hover:border-orange-500/30' : 'bg-white border-neutral-200 hover:border-orange-200',
            iconBg: darkMode ? 'bg-orange-900/20 text-orange-400' : 'bg-orange-50 text-orange-600',
            iconColor: 'text-orange-500'
        }
    };

    const currentTheme = colorClasses[color] || colorClasses.blue;

    return (
        <div 
            onClick={onClick}
            className={`p-6 rounded-2xl flex flex-col h-full relative overflow-hidden transition-all duration-300 group border ${
                currentTheme.bg
            } ${onClick ? 'cursor-pointer hover:-translate-y-1 hover:shadow-md' : ''} ${darkMode ? 'text-white' : 'text-neutral-800'}`}
        >
            <div className="flex-1 relative z-10 pr-1 pb-4">
                <div className="flex items-center gap-3 mb-4">
                    <div className={`p-3 rounded-xl ${currentTheme.iconBg}`}>
                        {React.cloneElement(icon, { size: 24 })}
                    </div>
                    <h4 className="text-lg font-bold">{title}</h4>
                </div>
                
                <h3 className="text-3xl font-bold tracking-tight mb-1">{value}</h3>
            </div>
            
            {/* Elemento decorativo de fondo */}
            <div className={`absolute -right-6 -bottom-6 opacity-10 transform rotate-12 group-hover:scale-110 transition-transform duration-500 ${currentTheme.iconColor}`}>
                {React.cloneElement(icon, { size: 120 })}
            </div>
        </div>
    );
}

function AlertCard({ criticalCount, outOfStockCount, darkMode, onClick }) {
    const hasIssues = criticalCount > 0 || outOfStockCount > 0;
    
    // Tema de colores para Alerta (Unificado a Orange/Red para consistencia industrial)
    const theme = hasIssues 
        ? (darkMode ? 'bg-neutral-900 border-neutral-800 hover:border-red-500/30' : 'bg-white border-neutral-200 hover:border-red-200')
        : (darkMode ? 'bg-neutral-900 border-neutral-800 hover:border-orange-500/30' : 'bg-white border-neutral-200 hover:border-orange-200');

    return (
        <div 
            onClick={onClick}
            className={`p-6 rounded-2xl flex flex-col h-full relative overflow-hidden cursor-pointer transition-all duration-300 group border ${theme} hover:-translate-y-1 hover:shadow-md`}
        >
             <div className="flex justify-between items-start mb-4 relative z-10">
                <div className="flex items-center gap-3">
                    <div className={`p-3 rounded-xl ${hasIssues ? (darkMode ? 'bg-red-900/20 text-red-400' : 'bg-red-50 text-red-600') : (darkMode ? 'bg-orange-900/20 text-orange-400' : 'bg-orange-50 text-orange-600')}`}>
                        {hasIssues ? <AlertOctagon size={24}/> : <CheckCircle2 size={24}/>}
                    </div>
                    <h4 className="text-lg font-bold">{hasIssues ? 'Atención' : 'Todo en orden'}</h4>
                </div>
                <div className={`px-2 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider ${hasIssues ? 'bg-red-100 text-red-700' : 'bg-orange-100 text-orange-700'}`}>
                    {hasIssues ? 'Atención' : 'Óptimo'}
                </div>
            </div>
            
            <div className="mt-auto relative z-10">
                 {hasIssues ? (
                     <>
                        <p className={`text-sm font-medium mb-2 opacity-70 ${darkMode ? 'text-white' : 'text-neutral-800'}`}>Estado del Inventario</p>
                        <div className="flex items-baseline gap-1">
                             <span className={`text-3xl font-bold ${darkMode ? 'text-white' : 'text-neutral-800'}`}>{criticalCount + outOfStockCount}</span>
                             <span className="text-sm opacity-70">alertas</span>
                        </div>
                        <div className="flex gap-3 mt-3 text-xs font-medium">
                            {criticalCount > 0 && <span className={darkMode ? "text-amber-400" : "text-amber-600"}>{criticalCount} Críticos</span>}
                            {outOfStockCount > 0 && <span className={darkMode ? "text-red-400" : "text-red-600"}>{outOfStockCount} Agotados</span>}
                        </div>
                     </>
                 ) : (
                     <>
                        <p className={`text-sm opacity-70 ${darkMode ? 'text-white' : 'text-neutral-800'}`}>Sin alertas de stock activas.</p>
                     </>
                 )}
            </div>
             {/* Elemento decorativo */}
             <div className={`absolute -right-6 -bottom-6 opacity-5 transform rotate-12 group-hover:scale-110 transition-transform duration-500 ${hasIssues ? 'text-red-500' : 'text-orange-500'}`}>
                {hasIssues ? <AlertOctagon size={100}/> : <CheckCircle2 size={100}/>}
            </div>
        </div>
    )
}

function DashboardView({ productos, movimientos, onNavigate, onShowAlerts, darkMode }) {
  // --- Estado de configuración de widgets ---
  const [widgets, setWidgets] = useState([
    { id: 'w1', type: 'empty', size: 'small' },
    { id: 'w2', type: 'empty', size: 'small' },
    { id: 'w3', type: 'empty', size: 'small' },
    { id: 'w4', type: 'empty', size: 'small' },
    { id: 'w5', type: 'empty', size: 'small' },
    { id: 'w6', type: 'empty', size: 'small' }
  ]);

  // Estado para el selector de widget
  const [activeWidgetSelector, setActiveWidgetSelector] = useState(null);

  // Tipos de widgets disponibles
  const WIDGET_TYPES = [
      { type: 'total_value', label: 'Valor del Inventario', icon: <Wallet size={20}/>, defaultSize: 'small' },
      { type: 'movements', label: 'Movimientos del Mes', icon: <Activity size={20}/>, defaultSize: 'small' },
      { type: 'total_sku', label: 'Artículos (SKUs)', icon: <Package size={20}/>, defaultSize: 'small' },
      { type: 'alerts', label: 'Alertas de Stock', icon: <AlertOctagon size={20}/>, defaultSize: 'small' },
      { type: 'total_stock', label: 'Unidades Totales', icon: <Box size={20}/>, defaultSize: 'small' },
      { type: 'tools-ean', label: 'Generador EAN', icon: <Barcode size={20}/>, defaultSize: 'medium' },
      { type: 'tools-calculator', label: 'Calc. Ganancia', icon: <Calculator size={20}/>, defaultSize: 'medium' },
      { type: 'tools-metrics', label: 'Métricas Generales', icon: <BarChart3 size={20}/>, defaultSize: 'medium' },
      { type: 'tools-kanban', label: 'Tablero Tareas', icon: <StickyNote size={20}/>, defaultSize: 'medium' },
      { type: 'tools-users', label: 'Gestión Usuarios', icon: <UserCog size={20}/>, defaultSize: 'small' },
      { type: 'empty', label: 'Espacio Vacío', icon: <Grid size={20}/>, defaultSize: 'small' }
  ];

  const handleWidgetChange = (index, newType) => {
      setWidgets(prev => {
          const newWidgets = [...prev];
          const config = WIDGET_TYPES.find(w => w.type === newType);
          newWidgets[index] = { 
              ...newWidgets[index], 
              type: newType,
              size: config?.defaultSize || 'small'
          };
          return newWidgets;
      });
      setActiveWidgetSelector(null);
  };

  // --- OPTIMIZACIÓN: Memoización de cálculos pesados ---
  const { totalUnidades, alertaCritico, alertaAgotado, totalSku, totalValor, sortedCategoryValue, maxCatVal, criticalProducts } = useMemo(() => {
      // Filtrar productos nulos o inválidos para evitar crash
      const validProductos = productos.filter((p) => p && typeof p === 'object');

      const tUnidades = validProductos.reduce((acc, curr) => acc + (curr.stock || 0), 0); 
      const critico = validProductos.filter((p) => (p.stock || 0) > 0 && (p.stock || 0) <= (p.min || 0)).length;
      const agotado = validProductos.filter((p) => (p.stock || 0) === 0).length;
      
      // FIX: Contar SKUs únicos (Nombre + Categoría) en lugar de contar todas las instancias/ubicaciones
      const uniqueProducts = new Set(validProductos.map((p) => `${p.nombre}-${p.categoria}`));
      const tSku = uniqueProducts.size;

      const tValor = validProductos.reduce((acc, p) => acc + ((p.stock || 0) * (p.precio || 0)), 0);
      
      const catValRaw = validProductos.reduce((acc, curr) => { 
          const cat = curr.categoria || 'Sin Categoría';
          acc[cat] = (acc[cat] || 0) + ((curr.stock || 0) * (curr.precio || 0)); 
          return acc; 
      }, {});
      const sortedCatVal = Object.entries(catValRaw).sort(([,a], [,b]) => b - a);
      const maxVal = sortedCatVal.length > 0 ? sortedCatVal[0][1] : 1;

      const critProds = validProductos
          .filter((p) => (p.stock || 0) <= (p.min || 0))
          .sort((a, b) => (a.stock || 0) - (b.stock || 0)) 
          .slice(0, 5);

      return { 
          totalUnidades: tUnidades, 
          alertaCritico: critico, 
          alertaAgotado: agotado, 
          totalSku: tSku, 
          totalValor: tValor, 
          sortedCategoryValue: sortedCatVal, 
          maxCatVal: maxVal, 
          criticalProducts: critProds 
      };
  }, [productos]);

  const movsMes = movimientos ? movimientos.length : 0; 

  const getGreeting = () => {
      const hour = new Date().getHours();
      if (hour < 12) return 'Buenos días';
      if (hour < 18) return 'Buenas tardes';
      return 'Buenas noches';
  };

  const renderWidget = (widget, index) => {
      
      const Wrapper = ({ children }) => (
          <div className="relative h-full group">
               {children}
               <button 
                   onClick={(e) => {
                       e.stopPropagation();
                       setActiveWidgetSelector(index);
                   }}
                   className={`absolute top-4 right-4 p-2 rounded-full backdrop-blur-md transition-all opacity-0 group-hover:opacity-100 z-50 shadow-sm ${darkMode ? 'bg-black/30 text-white hover:bg-black/50' : 'bg-white/50 text-neutral-700 hover:bg-white/80'}`}
                   title="Editar Widget"
               >
                   <Edit2 size={16}/>
               </button>
          </div>
      );

      switch(widget.type) {
          case 'total_value':
              return (
                  <Wrapper key={widget.id}>
                      <MinimalStatCard 
                        title="Valor del Inventario"
                        value={`$${totalValor.toLocaleString('es-AR')}`}
                        icon={<Wallet />}
                        darkMode={darkMode}
                        color="emerald"
                      />
                  </Wrapper>
              );
          case 'movements':
               return (
                  <Wrapper key={widget.id}>
                      <MinimalStatCard 
                        title="Movimientos del Mes"
                        value={movsMes}
                        icon={<Activity />}
                        darkMode={darkMode}
                        onClick={() => onNavigate('movimientos')}
                        color="blue"
                      />
                  </Wrapper>
              );
          case 'total_sku':
               return (
                  <Wrapper key={widget.id}>
                      <MinimalStatCard 
                        title="Artículos (SKUs)"
                        value={totalSku}
                        icon={<Package />}
                        darkMode={darkMode}
                        color="purple"
                      />
                  </Wrapper>
              );
          case 'total_stock':
               return (
                  <Wrapper key={widget.id}>
                      <MinimalStatCard 
                        title="Unidades Totales"
                        value={totalUnidades}
                        icon={<Box />}
                        darkMode={darkMode}
                        color="orange"
                      />
                  </Wrapper>
              );
          case 'tools-ean':
              return (
                  <Wrapper key={widget.id}>
                      <EanGeneratorWidget darkMode={darkMode} />
                  </Wrapper>
              );
          case 'tools-calculator':
              return (
                  <Wrapper key={widget.id}>
                      <CalculatorWidget darkMode={darkMode} />
                  </Wrapper>
              );
          case 'tools-metrics':
              return (
                  <Wrapper key={widget.id}>
                      <MetricsWidget darkMode={darkMode} />
                  </Wrapper>
              );
          case 'tools-kanban':
              return (
                  <Wrapper key={widget.id}>
                      <KanbanWidget darkMode={darkMode} />
                  </Wrapper>
              );
          case 'tools-users':
              return (
                  <Wrapper key={widget.id}>
                      <UsersWidget darkMode={darkMode} />
                  </Wrapper>
              );
          case 'alerts':
               return (
                  <Wrapper key={widget.id}>
                      <AlertCard 
                        criticalCount={alertaCritico}
                        outOfStockCount={alertaAgotado}
                        darkMode={darkMode}
                        onClick={onShowAlerts} 
                      />
                  </Wrapper>
              );
          case 'empty':
          default:
              return (
                  <Wrapper key={widget.id}>
                      <button 
                          onClick={() => setActiveWidgetSelector(index)}
                          className={`w-full h-full border rounded-2xl flex flex-col items-center justify-center transition-all group hover:scale-[1.02] hover:shadow-lg cursor-pointer relative overflow-hidden ${darkMode ? 'bg-neutral-800/80 border-neutral-700 text-neutral-500 hover:bg-neutral-800 hover:border-neutral-600 hover:text-neutral-300' : 'bg-neutral-50 border-neutral-200 text-neutral-400 hover:bg-orange-50 hover:border-orange-200 hover:text-orange-500'}`}
                      >
                          <div className={`p-4 rounded-full mb-3 transition-colors relative z-10 ${darkMode ? 'bg-neutral-800 group-hover:bg-neutral-700' : 'bg-white group-hover:bg-orange-100 shadow-sm'}`}>
                            <Plus size={32} className="opacity-50 group-hover:opacity-100 transition-opacity"/>
                          </div>
                          <span className="text-sm font-bold">Agregar Widget</span>
                      </button>
                      
                      {/* Fondo Decorativo para Empty State */}
                      <div className="absolute -right-6 -bottom-6 opacity-5 transform rotate-12 transition-transform duration-500 pointer-events-none group-hover:scale-110 group-hover:opacity-10">
                          <Plus size={120} />
                      </div>
                  </Wrapper>
              );
      }
  };

  return (
    <>
      {/* Modal Selector de Widgets */}
      <Modal 
        isOpen={activeWidgetSelector !== null} 
        onClose={() => setActiveWidgetSelector(null)}
        title="Elige un Widget"
        darkMode={darkMode}
      >
          <div className="grid grid-cols-2 gap-3 max-h-[60vh] overflow-y-auto custom-scrollbar p-1">
              {WIDGET_TYPES.map((w) => (
                  <button
                    key={w.type}
                    onClick={() => handleWidgetChange(activeWidgetSelector, w.type)}
                    className={`p-4 rounded-xl border flex flex-col items-center gap-3 text-center transition-all ${
                        widgets[activeWidgetSelector]?.type === w.type
                        ? 'border-orange-500 bg-orange-50 text-orange-700 ring-1 ring-orange-500'
                        : (darkMode ? 'border-neutral-700 bg-neutral-800 hover:bg-neutral-700 text-neutral-300' : 'border-neutral-200 bg-white hover:bg-neutral-50 text-neutral-600')
                    }`}
                  >
                      <div className={`p-2 rounded-lg ${darkMode ? 'bg-neutral-900' : 'bg-neutral-100'}`}>
                        {React.cloneElement(w.icon, { size: 24 })}
                      </div>
                      <span className="text-sm font-bold">{w.label}</span>
                  </button>
              ))}
          </div>
      </Modal>

      <div className="space-y-4 animate-in fade-in duration-500 pb-10">
      
      {/* Header Minimalista con Botón de Edición */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center">
          <div>
            <h1 className={`text-3xl font-bold tracking-tight mb-2 ${darkMode ? 'text-white' : 'text-neutral-900'}`}>{getGreeting()}, Admin</h1>
          </div>
      </div>

      {/* Grid Principal - 6 Columnas Configurables (Responsive) */}
      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-2 h-[calc(100vh-12rem)]">
          {widgets.map((widget, idx) => (
              <div 
                  key={widget.id} 
                  className={`
                    h-full
                    transition-all duration-300 flex flex-col
                  `}
              >
                  {renderWidget(widget, idx)}
              </div>
          ))}
      </div>
    </div>
    </>
  );
}

function InventarioView({ productos, depositos, getStockStatus, onNewProduct, onEditProduct, onDeleteProduct, onViewLocations, darkMode }) {
  const [sortConfig, setSortConfig] = useState({ key: null, direction: 'asc' });
  const [statusFilter, setStatusFilter] = useState('ALL');
  const [depotFilter, setDepotFilter] = useState('ALL');
  const [openActionId, setOpenActionId] = useState(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [showDepotMenu, setShowDepotMenu] = useState(false);

  // Lógica de Agrupación de Productos
  const groupedProducts = useMemo(() => {
    // 1. Filtrar productos nulos
    let rawItems = productos.filter((p) => p && typeof p === 'object');

    // 2. FILTRAR POR DEPÓSITO ANTES DE AGRUPAR
    // Esto asegura que solo sumamos el stock del depósito seleccionado
    if (depotFilter !== 'ALL') {
        rawItems = rawItems.filter(p => p.deposito === depotFilter);
    }

    // 3. Agrupar por Nombre + Categoría
    const groupedMap = new Map();

    rawItems.forEach((item) => {
        const key = `${item.nombre}-${item.categoria}`;
        if (!groupedMap.has(key)) {
            groupedMap.set(key, {
                ...item, // Copiamos datos base
                stock: 0, // Reiniciamos stock para sumar
                instances: [] // Guardamos todas las instancias individuales
            });
        }
        const group = groupedMap.get(key);
        group.stock += Number(item.stock || 0); // Corrección: Asegurar que se suma como número
        group.instances.push(item);
    });

    // 4. Convertir Map a Array
    let sortableItems = Array.from(groupedMap.values());
    
    // 5. Filtrar (Búsqueda y Estado)
    if (searchTerm) {
        const lowerTerm = searchTerm.toLowerCase();
        sortableItems = sortableItems.filter((p) => (p.nombre || '').toLowerCase().includes(lowerTerm) || (p.categoria || '').toLowerCase().includes(lowerTerm));
    }

    if (statusFilter !== 'ALL') {
        sortableItems = sortableItems.filter((p) => {
            const stock = p.stock || 0;
            const min = p.min || 0;
            if (statusFilter === 'SIN_STOCK') return stock === 0;
            if (statusFilter === 'CRITICO') return stock > 0 && stock <= min;
            if (statusFilter === 'NORMAL') return stock > min;
            return true;
        });
    }

    // 6. Ordenar
    if (sortConfig.key) {
      sortableItems.sort((a, b) => {
        let aVal = a[sortConfig.key];
        let bVal = b[sortConfig.key];

        // Handle numeric sorting for specific keys
        if (sortConfig.key === 'stock' || sortConfig.key === 'precio') {
            aVal = Number(aVal);
            bVal = Number(bVal);
        } else {
            // Case insensitive for strings
            aVal = String(aVal).toLowerCase();
            bVal = String(bVal).toLowerCase();
        }

        if (aVal < bVal) return sortConfig.direction === 'asc' ? -1 : 1;
        if (aVal > bVal) return sortConfig.direction === 'asc' ? 1 : -1;
        return 0;
      });
    }
    return sortableItems;
  }, [productos, sortConfig, statusFilter, searchTerm, depotFilter]);

  const requestSort = (key) => {
    let direction = 'asc';
    if (sortConfig.key === key && sortConfig.direction === 'asc') direction = 'desc';
    setSortConfig({ key, direction });
  };

  const SortIcon = ({ columnKey }) => {
      if (sortConfig.key !== columnKey) return <div className="w-4 h-4 opacity-0 group-hover:opacity-30"><ChevronDown size={16}/></div>; // Placeholder
      return sortConfig.direction === 'asc' ? <ChevronUp size={16} className="text-orange-500"/> : <ChevronDown size={16} className="text-orange-500"/>;
  };

  return (
    <div className="space-y-6 animate-in fade-in duration-500" onClick={() => { setOpenActionId(null); setShowDepotMenu(false); }}>
      <div className="flex flex-col xl:flex-row justify-between gap-4">
        {/* Contenedor Flex para controles y buscador */}
        <div className="flex flex-col md:flex-row gap-2 flex-1 w-full">
            <div className="relative flex-1">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-neutral-400" size={20} />
                <input type="text" placeholder="Buscar..." className={`w-full pl-10 pr-4 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-orange-500/20 focus:border-orange-500 transition-shadow ${darkMode ? 'bg-neutral-800 border-neutral-700 text-white placeholder-neutral-500' : 'bg-white border-neutral-200 text-neutral-800'}`} value={searchTerm} onChange={(e) => setSearchTerm(e.target.value)}/>
            </div>
            {/* Apartado plegable (select) */}
            <select value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)} className={`px-3 py-2 border rounded-lg focus:outline-none ${darkMode ? 'bg-neutral-800 border-neutral-700 text-white' : 'bg-white border-neutral-200 text-neutral-700'}`}>
                <option value="ALL">Todos los estados</option><option value="NORMAL">Normal</option><option value="CRITICO">Stock Bajo</option><option value="SIN_STOCK">Sin Stock</option>
            </select>
            
            {/* Botón Nuevo Producto (MOVIDO AQUÍ) */}
            <button 
                onClick={onNewProduct} 
                className="px-6 py-2 rounded-xl border-2 border-dashed border-orange-500 text-orange-600 font-bold hover:bg-orange-50 transition-colors flex items-center justify-center gap-2 dark:border-orange-500 dark:text-orange-400 dark:hover:bg-orange-900/10 whitespace-nowrap"
            >
                <Plus size={20} /> Nuevo Producto
            </button>
        </div>
      </div>

      {/* TABLA REDISEÑADA ESTILO TARJETAS */}
      <div className="overflow-x-auto min-h-[400px] pb-4 custom-scrollbar">
            <table className="w-full text-sm text-left border-separate border-spacing-y-3">
            <thead>
                <tr className={darkMode ? 'text-neutral-400' : 'text-neutral-500'}>
                    <th className="px-6 py-2 font-medium cursor-pointer group hover:text-orange-500 transition-colors select-none" onClick={() => requestSort('id')}>
                        <div className="flex items-center gap-1">SKU <SortIcon columnKey="id"/></div>
                    </th>
                    <th className="px-6 py-2 font-medium cursor-pointer group hover:text-orange-500 transition-colors select-none" onClick={() => requestSort('nombre')}>
                        <div className="flex items-center gap-1">Descripción <SortIcon columnKey="nombre"/></div>
                    </th>
                    
                    {/* ENCABEZADO UBICACIÓN CON FILTRO DESPLEGABLE */}
                    <th className="px-6 py-2 font-medium select-none relative group">
                        <button 
                            onClick={(e) => { e.stopPropagation(); setShowDepotMenu(!showDepotMenu); }}
                            className={`flex items-center gap-1 hover:text-orange-500 transition-colors ${depotFilter !== 'ALL' ? 'text-orange-600 font-bold' : ''}`}
                        >
                            Ubicación <Filter size={14} className={depotFilter !== 'ALL' ? 'fill-orange-600 text-orange-600' : ''}/>
                        </button>
                        
                        {/* Menú Desplegable */}
                        {showDepotMenu && (
                            <div className={`absolute top-full left-0 mt-2 w-56 rounded-xl shadow-xl border z-50 overflow-hidden animate-in fade-in zoom-in-95 duration-200 ${darkMode ? 'bg-neutral-800 border-neutral-700' : 'bg-white border-neutral-200'}`}>
                                <div className={`p-2 border-b text-xs font-semibold uppercase tracking-wider ${darkMode ? 'border-neutral-700 text-neutral-500' : 'border-neutral-100 text-neutral-400'}`}>
                                    Filtrar por Depósito
                                </div>
                                <div className="max-h-60 overflow-y-auto custom-scrollbar p-1">
                                    <button 
                                        onClick={() => setDepotFilter('ALL')}
                                        className={`w-full text-left px-3 py-2 text-sm rounded-lg flex items-center justify-between ${depotFilter === 'ALL' ? (darkMode ? 'bg-orange-500/20 text-orange-400' : 'bg-orange-50 text-orange-700 font-bold') : (darkMode ? 'text-neutral-300 hover:bg-neutral-700' : 'text-neutral-700 hover:bg-neutral-50')}`}
                                    >
                                        Todas las ubicaciones
                                        {depotFilter === 'ALL' && <CheckCircle2 size={14}/>}
                                    </button>
                                    {depositos.map(d => (
                                        <button 
                                            key={d.id}
                                            onClick={() => setDepotFilter(d.nombre)}
                                            className={`w-full text-left px-3 py-2 text-sm rounded-lg flex items-center justify-between mt-1 ${depotFilter === d.nombre ? (darkMode ? 'bg-orange-500/20 text-orange-400' : 'bg-orange-50 text-orange-700 font-bold') : (darkMode ? 'text-neutral-300 hover:bg-neutral-700' : 'text-neutral-700 hover:bg-neutral-50')}`}
                                        >
                                            <span className="truncate">{d.nombre}</span>
                                            {depotFilter === d.nombre && <CheckCircle2 size={14}/>}
                                        </button>
                                    ))}
                                    {depositos.length === 0 && <div className="text-xs text-neutral-400 p-2 text-center italic">Sin depósitos creados</div>}
                                </div>
                            </div>
                        )}
                    </th>

                    <th className="px-6 py-2 font-medium cursor-pointer group hover:text-orange-500 transition-colors select-none text-right" onClick={() => requestSort('stock')}>
                        <div className="flex items-center justify-end gap-1">Stock Total <SortIcon columnKey="stock"/></div>
                    </th>
                    <th className="px-6 py-2 font-medium cursor-pointer group hover:text-orange-500 transition-colors select-none text-right" onClick={() => requestSort('precio')}>
                        <div className="flex items-center justify-end gap-1">Valor <SortIcon columnKey="precio"/></div>
                    </th>
                    <th className="px-6 py-2 font-medium text-center select-none">Estado</th>
                    <th className="px-6 py-2 font-medium text-center select-none">Acciones</th>
                </tr>
            </thead>
            <tbody>
                {groupedProducts.map((prod) => (
                <tr key={prod.id} className={`group transition-all hover:shadow-md hover:-translate-y-0.5 ${darkMode ? 'bg-neutral-800' : 'bg-white shadow-sm'}`}>
                    {/* Corrección: Uso seguro del ID y split */}
                    <td className="px-6 py-4 font-mono text-xs text-neutral-500 rounded-l-2xl">
                        {String(prod.instances[0]?.id || '').includes('-') 
                            ? prod.instances[0].id.split('-')[1] 
                            : (prod.instances[0]?.id || '---').slice(0, 6)}
                        ...
                    </td>
                    <td className={`px-6 py-4 ${darkMode ? 'text-neutral-100' : 'text-neutral-900'}`}>
                        <div className="font-semibold text-base">{prod.nombre}</div>
                        <div className="text-xs text-neutral-500 font-medium mt-0.5 uppercase tracking-wide">{prod.categoria}</div>
                    </td>
                    
                    {/* COLUMNA UBICACIÓN CLICABLE */}
                    <td className="px-6 py-4 text-xs">
                        {prod.instances.length > 1 ? (
                            <span 
                                className="italic text-orange-600 font-bold cursor-pointer hover:underline flex items-center gap-1 whitespace-nowrap"
                                onClick={(e) => { e.stopPropagation(); onViewLocations(prod); }}
                                title="Click para ver detalles de ubicación"
                            >
                                <Layers size={12}/> Múltiples ({prod.instances.length})
                            </span>
                        ) : (
                            <span 
                                className={`cursor-pointer hover:text-orange-600 hover:underline transition-colors whitespace-nowrap font-medium ${!prod.instances[0]?.deposito || prod.instances[0]?.deposito === 'Sin Asignar' ? 'text-neutral-400 italic' : (darkMode ? 'text-neutral-300' : 'text-neutral-600')}`}
                                onClick={(e) => { e.stopPropagation(); onViewLocations(prod); }}
                                title="Click para ver detalles"
                            >
                                {!prod.instances[0]?.deposito || prod.instances[0]?.deposito === 'Sin Asignar' 
                                    ? 'Sin Asignar' 
                                    : `${prod.instances[0]?.deposito} > ${prod.instances[0]?.rack || 'S/D'}`}
                            </span>
                        )}
                    </td>

                    <td className={`px-6 py-4 text-right font-bold ${darkMode ? 'text-neutral-200' : 'text-neutral-800'}`}>{prod.stock}</td>
                    <td className="px-6 py-4 text-right text-neutral-500 font-mono">${(Number(prod.precio) || 0).toFixed(2)}</td>
                    <td className="px-6 py-4 text-center"><Badge type={getStockStatus(prod.stock || 0, prod.min || 0)} darkMode={darkMode}>{prod.stock===0?'Sin Stock':prod.stock<=prod.min?'Stock Bajo':'Normal'}</Badge></td>
                    <td className="px-6 py-4 text-center relative rounded-r-2xl">
                        <button onClick={(e) => { e.stopPropagation(); setOpenActionId(openActionId === prod.id ? null : prod.id); }} className={`p-1.5 rounded-full transition-colors ${darkMode ? 'hover:bg-neutral-700 text-neutral-400' : 'hover:bg-neutral-100 text-neutral-500'}`}><Settings size={18} /></button>
                        {openActionId === prod.id && (
                            <div className={`absolute right-8 top-8 w-48 rounded-lg shadow-xl border z-50 overflow-hidden ${darkMode ? 'bg-neutral-900 border-neutral-700' : 'bg-white border-neutral-200'}`}>
                                {/* NUEVA ACCIÓN: VER UBICACIONES */}
                                <button onClick={(e) => { e.stopPropagation(); onViewLocations(prod); setOpenActionId(null); }} className={`w-full text-left px-4 py-2 text-xs flex items-center gap-2 hover:bg-blue-500 hover:text-white ${darkMode ? 'text-neutral-300' : 'text-neutral-700'}`}>
                                    <Eye size={14}/> Ver Ubicaciones
                                </button>
                                <div className="border-t border-neutral-200 dark:border-neutral-700 my-1"></div>
                                <button onClick={() => onEditProduct(prod)} className={`w-full text-left px-4 py-2 text-xs flex items-center gap-2 hover:bg-orange-500 hover:text-white ${darkMode ? 'text-neutral-300' : 'text-neutral-700'}`}>
                                    <Edit2 size={14}/> Editar Producto
                                </button>
                                <div className="border-t border-neutral-200 dark:border-neutral-700 my-1"></div>
                                <button onClick={(e) => { e.stopPropagation(); onDeleteProduct(prod); setOpenActionId(null); }} className={`w-full text-left px-4 py-2 text-xs flex items-center gap-2 hover:bg-red-500 hover:text-white text-red-500 font-medium`}>
                                    <Trash2 size={14}/> Eliminar
                                </button>
                            </div>
                        )}
                    </td>
                </tr>
                ))}
            </tbody>
            </table>
        </div>
    </div>
  );
}

function RackDetailView({ rackData, currentRackProducts, allProducts, depositos, onBack, onMoveProduct, onAddBox, onEditBox, onDeleteBox, getStockStatus, darkMode }) {
    const [isSelectorOpen, setIsSelectorOpen] = useState(false);
    const [searchTerm, setSearchTerm] = useState('');
    const [confirmMoveId, setConfirmMoveId] = useState(null);
    const [isBoxCreatorOpen, setIsBoxCreatorOpen] = useState(false);
    const [newBoxName, setNewBoxName] = useState('');
    const [selectedBox, setSelectedBox] = useState(null); // Para ver el detalle de una caja
    
    // Estado para edición de caja
    const [boxToEdit, setBoxToEdit] = useState(null);
    const [editBoxName, setEditBoxName] = useState('');
    
    // Obtener las cajas del rack actual desde el objeto depositos completo
    // CORRECCIÓN DEFENSIVA: Usar ?. para evitar crash si depositos/cat no existen
    const currentDepot = depositos.find(d => d.nombre === rackData.depotName);
    const currentCat = currentDepot?.categorias?.find(c => c.nombre === rackData.catName);
    const currentRackObj = currentCat?.racks?.find(r => r.nombre === rackData.rackName);
    const boxes = currentRackObj?.cajas || [];

    // --- CORRECCIÓN CRÍTICA: Filtrado seguro ---
    const availableProducts = useMemo(() => {
        return allProducts.filter((p) => 
            p && // Asegurar que el producto existe
            (p.rack !== rackData.rackName || p.deposito !== rackData.depotName) && 
            (p.nombre || '').toLowerCase().includes(searchTerm.toLowerCase())
        );
    }, [allProducts, rackData, searchTerm]);

    const tryMoveProduct = (prod) => { if (prod.rack && prod.rack !== '' && prod.rack !== 'Sin Asignar') { setConfirmMoveId(prod.id); } else { onMoveProduct(prod.id); setIsSelectorOpen(false); } };
    
    const handleCreateBox = (e) => {
        e.preventDefault();
        if(newBoxName.trim()) {
            onAddBox(rackData.depotName, rackData.catName, rackData.rackName, newBoxName);
            setNewBoxName('');
            setIsBoxCreatorOpen(false);
        }
    };

    const handleEditBoxSubmit = (e) => {
        e.preventDefault();
        if(editBoxName.trim() && boxToEdit) {
            onEditBox(rackData.depotName, rackData.catName, rackData.rackName, boxToEdit.id, editBoxName);
            setBoxToEdit(null);
            setEditBoxName('');
        }
    };

    return (
        <>
            <div className="space-y-6 animate-in slide-in-from-right-10 duration-300">
                {/* Header de navegación */}
                <div className="flex items-center gap-4">
                <button onClick={onBack} className={`p-2 rounded-lg transition-colors ${darkMode ? 'hover:bg-neutral-800 text-neutral-400' : 'hover:bg-neutral-100 text-neutral-600'}`}><ArrowLeft size={24} /></button>
                <div>
                    <h3 className={`text-xl font-bold ${darkMode ? 'text-white' : 'text-neutral-800'}`}>{rackData.rackName}</h3>
                    <p className="text-sm text-neutral-500 flex items-center gap-2">{rackData.depotName} <ChevronRight size={12}/> {rackData.catName}</p>
                </div>
            </div>

            <div className="grid grid-cols-1 gap-6">
                <div className="col-span-1">
                    <Card darkMode={darkMode}>
                        {/* Header de la sección */}
                        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center mb-6 gap-4">
                            <h4 className={`text-lg font-bold flex items-center gap-2 ${darkMode ? 'text-neutral-200' : 'text-neutral-800'}`}>
                                <Layers className="text-orange-500"/> Pallets en Rack
                            </h4>
                            <div className="flex gap-2 w-full sm:w-auto">
                                <button onClick={() => setIsBoxCreatorOpen(true)} className={`flex-1 sm:flex-none flex items-center justify-center gap-2 px-4 py-2 border rounded-lg transition-colors ${darkMode ? 'border-neutral-600 text-neutral-300 hover:bg-neutral-800' : 'border-neutral-300 text-neutral-700 hover:bg-neutral-50'}`}>
                                    <Layers size={16}/> Agregar Pallet
                                </button>
                                <button onClick={() => setIsSelectorOpen(true)} className="flex-1 sm:flex-none flex items-center justify-center gap-2 px-4 py-2 bg-orange-600 text-white text-sm font-medium rounded-lg hover:bg-orange-700 transition-all shadow-md shadow-orange-900/20">
                                    <Plus size={16}/> Asignar Producto (Suelto)
                                </button>
                            </div>
                        </div>

                        {/* SECCIÓN PALLETS (Antes Cajas) */}
                        {boxes.length > 0 && (
                            <div className="mb-8">
                                <h5 className="text-xs font-bold uppercase tracking-wider text-neutral-500 mb-3 ml-1">Pallets ({boxes.length})</h5>
                                <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-3">
                                    {boxes.map(box => {
                                        // Contar productos en este pallet
                                        const itemsInBox = allProducts.filter(p => p.cajaId === box.id).length;
                                        return (
                                            <div 
                                                key={box.id}
                                                onClick={() => setSelectedBox(box)}
                                                className={`p-3 rounded-xl border cursor-pointer transition-all hover:shadow-md group relative ${darkMode ? 'bg-neutral-900 border-neutral-700 hover:bg-neutral-800' : 'bg-orange-50 border-orange-100 hover:bg-white hover:border-orange-200'}`}
                                            >
                                                <div className="flex justify-between items-start mb-2 relative z-10">
                                                    <Layers className="text-orange-500" size={20}/>
                                                    {itemsInBox > 0 && <span className="text-[10px] bg-orange-200 text-orange-800 px-1.5 rounded-full font-bold">{itemsInBox}</span>}
                                                </div>
                                                <p className={`font-bold text-sm truncate relative z-10 ${darkMode ? 'text-white' : 'text-neutral-800'}`}>{box.nombre}</p>
                                                <p className="text-[10px] text-neutral-400 relative z-10">Creado: {new Date(box.fechaCreacion).toLocaleDateString()}</p>
                                                
                                                {/* Botones de Edición y Eliminación */}
                                                <div className="absolute top-2 right-2 flex gap-1 z-30 opacity-0 group-hover:opacity-100 transition-opacity">
                                                    <button 
                                                        onClick={(e) => { e.stopPropagation(); setBoxToEdit(box); setEditBoxName(box.nombre); }}
                                                        className="p-1.5 rounded-lg bg-white/90 hover:bg-white text-neutral-600 hover:text-orange-600 shadow-sm backdrop-blur-sm transition-colors"
                                                        title="Editar nombre"
                                                    >
                                                        <Edit2 size={12}/>
                                                    </button>
                                                    <button 
                                                        onClick={(e) => { e.stopPropagation(); if(window.confirm('¿Eliminar pallet y vaciar contenido?')) onDeleteBox(rackData.depotName, rackData.catName, rackData.rackName, box.id); }}
                                                        className="p-1.5 rounded-lg bg-white/90 hover:bg-white text-neutral-600 hover:text-red-600 shadow-sm backdrop-blur-sm transition-colors"
                                                        title="Eliminar pallet"
                                                    >
                                                        <Trash2 size={12}/>
                                                    </button>
                                                </div>

                                                {/* Icono de abrir al hover */}
                                                <div className="absolute inset-0 flex items-center justify-center bg-black/40 rounded-xl opacity-0 group-hover:opacity-100 transition-opacity backdrop-blur-[1px] z-20 pointer-events-none">
                                                    <span className="text-white text-xs font-bold flex items-center gap-1"><Eye size={16}/> Ver Detalles</span>
                                                </div>
                                            </div>
                                        );
                                    })}
                                </div>
                            </div>
                        )}

                        {/* TABLA DE PRODUCTOS SUELTOS */}
                        <div>
                            <h5 className="text-xs font-bold uppercase tracking-wider text-neutral-500 mb-3 ml-1">Productos Sueltos</h5>
                            {currentRackProducts.length === 0 ? (
                                <div className="text-center py-8 border-2 border-dashed rounded-lg opacity-50">
                                    <p>No hay productos sueltos en este rack.</p>
                                </div>
                            ) : (
                                <div className="overflow-x-auto">
                                    <table className="w-full text-sm text-left">
                                        <thead className={`font-semibold border-b ${darkMode ? 'bg-neutral-900 text-neutral-400' : 'bg-neutral-50 text-neutral-600'}`}>
                                            <tr>
                                                <th className="px-6 py-4">Producto</th>
                                                <th className="px-6 py-4 text-right">Stock</th>
                                                <th className="px-6 py-4 text-center">Estado</th>
                                            </tr>
                                        </thead>
                                        <tbody className={`divide-y ${darkMode ? 'divide-neutral-700' : 'divide-neutral-100'}`}>
                                            {currentRackProducts.map((prod) => (
                                                <tr key={prod.id}>
                                                    <td className={`px-6 py-4 ${darkMode ? 'text-white' : 'text-neutral-800'}`}>{prod.nombre}</td>
                                                    <td className="px-6 py-4 text-right font-bold">{prod.stock}</td>
                                                    <td className="px-6 py-4 text-center">
                                                        <Badge type={getStockStatus(prod.stock, prod.min)} darkMode={darkMode}>{prod.stock===0?'Sin Stock':prod.stock<=prod.min?'Stock Bajo':'Normal'}</Badge>
                                                    </td>
                                                </tr>
                                            ))}
                                        </tbody>
                                    </table>
                                </div>
                            )}
                        </div>
                    </Card>
                </div>
            </div>
        </div>

            {/* MODAL CREAR PALLET */}
            <Modal isOpen={isBoxCreatorOpen} onClose={() => setIsBoxCreatorOpen(false)} title="Nuevo Pallet" darkMode={darkMode}>
                <form onSubmit={handleCreateBox} className="space-y-4">
                    <div>
                        <label className={`block text-sm font-medium mb-1 ${darkMode ? 'text-neutral-300' : 'text-neutral-700'}`}>Nombre / Código de Pallet</label>
                        <input autoFocus required type="text" placeholder="Ej: Pallet #123" className={`w-full px-4 py-2 border rounded-lg outline-none ${darkMode ? 'bg-neutral-800 border-neutral-600 text-white' : 'bg-white border-neutral-300'}`} value={newBoxName} onChange={e => setNewBoxName(e.target.value)} />
                    </div>
                    <div className="flex justify-end gap-2 pt-2">
                        <button type="button" onClick={() => setIsBoxCreatorOpen(false)} className="px-4 py-2 border rounded-lg text-sm">Cancelar</button>
                        <button type="submit" className="px-4 py-2 bg-orange-600 text-white rounded-lg text-sm font-bold">Crear Pallet</button>
                    </div>
                </form>
            </Modal>

            {/* MODAL DETALLE DE PALLET (POPUP) */}
            <BoxDetailModal 
                isOpen={!!selectedBox}
                onClose={() => setSelectedBox(null)}
                box={selectedBox}
                productsInBox={allProducts.filter(p => p.cajaId === selectedBox?.id)}
                allProducts={allProducts}
                onAssignProduct={(prodId) => onMoveProduct(prodId, selectedBox?.id)}
                darkMode={darkMode}
            />

            {/* MODAL CENTRAL PARA MOVER AL RACK (SUELTO) */}
            <Modal 
                isOpen={isSelectorOpen} 
                onClose={() => setIsSelectorOpen(false)} 
                title="Mover Producto al Rack (Suelto)" 
                darkMode={darkMode}
            >
                <div className="space-y-4">
                    <input type="text" placeholder="Buscar en inventario..." className={`w-full px-3 py-2 text-sm border rounded-lg outline-none ${darkMode ? 'bg-neutral-900 border-neutral-700 text-white' : 'bg-white border-neutral-200'}`} value={searchTerm} onChange={e => setSearchTerm(e.target.value)}/>
                    <div className="space-y-2 max-h-[400px] overflow-y-auto custom-scrollbar pr-1">
                        {availableProducts.length > 0 ? availableProducts.map((prod) => (
                            <div key={prod.id} className="relative">
                                {confirmMoveId === prod.id ? (
                                    <div className="p-3 rounded-lg bg-orange-50 border border-orange-200 text-center animate-in zoom-in">
                                        <p className="text-xs font-bold text-orange-800 mb-2">¡Ya está en {prod.rack}!</p>
                                        <div className="flex gap-1 justify-center">
                                            <button onClick={() => setConfirmMoveId(null)} className="px-2 py-1 text-xs bg-white border rounded">Cancelar</button>
                                            <button onClick={() => { onMoveProduct(prod.id, null); setIsSelectorOpen(false); }} className="px-2 py-1 text-xs bg-orange-600 text-white rounded">Mover Aquí</button>
                                        </div>
                                    </div>
                                ) : (
                                    <div className={`p-3 rounded-lg border cursor-pointer flex justify-between items-center group ${darkMode ? 'bg-neutral-900 border-neutral-700 hover:border-orange-500' : 'bg-white border-neutral-200 hover:border-orange-500'}`} onClick={() => tryMoveProduct(prod)}>
                                        <div>
                                            <p className={`text-sm font-medium ${darkMode ? 'text-white' : 'text-neutral-800'}`}>{prod.nombre}</p>
                                            <p className="text-xs text-neutral-500">Actual: {prod.rack || 'Sin Asignar'}</p>
                                        </div>
                                        <MoveRight size={16} className="text-neutral-400 group-hover:text-orange-500"/>
                                    </div>
                                )}
                            </div>
                        )) : (
                            <p className="text-center text-sm text-neutral-500 py-4">No se encontraron productos disponibles.</p>
                        )}
                    </div>
                </div>
            </Modal>

            {/* MODAL EDITAR PALLET */}
            <Modal isOpen={!!boxToEdit} onClose={() => setBoxToEdit(null)} title="Editar Pallet" darkMode={darkMode}>
                <form onSubmit={handleEditBoxSubmit} className="space-y-4">
                    <div>
                        <label className={`block text-sm font-medium mb-1 ${darkMode ? 'text-neutral-300' : 'text-neutral-700'}`}>Nuevo Nombre</label>
                        <input autoFocus required type="text" className={`w-full px-4 py-2 border rounded-lg outline-none ${darkMode ? 'bg-neutral-800 border-neutral-600 text-white' : 'bg-white border-neutral-300'}`} value={editBoxName} onChange={e => setEditBoxName(e.target.value)} />
                    </div>
                    <div className="flex justify-end gap-2 pt-2">
                        <button type="button" onClick={() => setBoxToEdit(null)} className="px-4 py-2 border rounded-lg text-sm">Cancelar</button>
                        <button type="submit" className="px-4 py-2 bg-orange-600 text-white rounded-lg text-sm font-bold">Guardar Cambios</button>
                    </div>
                </form>
            </Modal>
        </>
    )
}

function FormularioProductoView({ onSave, onCancel, depositos, darkMode, prefillData }) {
    const [formData, setFormData] = useState({ id: prefillData ? prefillData.id : null, nombre: prefillData ? prefillData.nombre : '', categoria: prefillData ? prefillData.categoria : '', stock: prefillData ? prefillData.stock : '', min: prefillData ? prefillData.min : '', deposito: prefillData ? prefillData.deposito : '', zona: prefillData ? prefillData.zona : '', rack: prefillData ? prefillData.rack : '', precio: prefillData ? prefillData.precio : '' });
    const [customCategory, setCustomCategory] = useState(false); 
    const isEditMode = !!prefillData;
    const handleSubmit = (e) => { e.preventDefault(); onSave(formData); };
    const inputClass = `w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-orange-500/20 focus:border-orange-500 outline-none ${darkMode ? 'bg-neutral-900 border-neutral-700 text-white placeholder-neutral-600' : 'bg-white border-neutral-200'}`;
    return (
        <div className="animate-in fade-in zoom-in-95 duration-300">
            {/* Se elimina el encabezado interno ya que el Modal lo proporciona */}
            <form onSubmit={handleSubmit} className="space-y-6">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                    <div className="md:col-span-2"><label className={`block text-sm font-medium mb-1 ${darkMode ? 'text-neutral-300' : 'text-neutral-700'}`}>Nombre</label><input required type="text" className={inputClass} value={formData.nombre} onChange={e => setFormData({...formData, nombre: e.target.value})} /></div>
                    
                    {/* Lógica de Categoría Custom */}
                    <div>
                        <label className={`block text-sm font-medium mb-1 ${darkMode ? 'text-neutral-300' : 'text-neutral-700'}`}>Categoría</label>
                        {customCategory ? (
                            <div className="flex gap-2">
                                <input autoFocus required type="text" className={inputClass} placeholder="Escriba nueva categoría..." value={formData.categoria} onChange={e => setFormData({...formData, categoria: e.target.value})} />
                                <button type="button" onClick={() => setCustomCategory(false)} className="p-2 text-neutral-500 hover:text-red-500"><X size={20}/></button>
                            </div>
                        ) : (
                            <select required className={inputClass} value={formData.categoria} onChange={e => { if(e.target.value === 'NEW') setCustomCategory(true); else setFormData({...formData, categoria: e.target.value}); }}>
                                <option value="">Seleccionar...</option>
                                <option value="Construcción">Construcción</option>
                                <option value="Herramientas">Herramientas</option>
                                <option value="Pinturas">Pinturas</option>
                                <option value="NEW" className="font-bold text-orange-600">+ Crear Nueva...</option>
                            </select>
                        )}
                    </div>

                    <div><label className={`block text-sm font-medium mb-1 ${darkMode ? 'text-neutral-300' : 'text-neutral-700'}`}>Precio Unit.</label><input required type="number" min="0" step="0.01" className={inputClass} value={formData.precio} onChange={e => setFormData({...formData, precio: e.target.value})} /></div>
                </div>
                <div className="grid grid-cols-2 gap-5"><div><label className="block text-sm mb-1 text-neutral-500">Stock Actual</label><input required type="number" min="0" className={inputClass} value={formData.stock} onChange={e => setFormData({...formData, stock: e.target.value})} /></div><div><label className="block text-sm mb-1 text-neutral-500">Stock Mínimo</label><input required type="number" min="0" className={inputClass} value={formData.min} onChange={e => setFormData({...formData, min: e.target.value})} />
                <p className="text-xs text-neutral-400 mt-1">Este valor determina cuándo se activa la alerta de "Stock Bajo".</p>
                </div></div>
                {!isEditMode && (
                    <p className={`text-xs p-2 rounded border ${darkMode ? 'text-blue-300 bg-blue-900/20 border-blue-800' : 'text-neutral-500 bg-blue-50 border-blue-100'}`}>
                        Nota: La ubicación se gestiona desde "Depósitos Activos" una vez creado.
                    </p>
                )}
                <div className="flex justify-end gap-3 pt-4"><button type="button" onClick={onCancel} className="px-5 py-2 text-sm font-medium border rounded-lg">Cancelar</button><button type="submit" className="px-5 py-2 text-sm font-bold text-white bg-orange-600 rounded-lg">{isEditMode ? 'Actualizar' : 'Guardar'}</button></div>
            </form>
        </div>
    )
}

function FormularioMovimientoView({ tipo, productos, onSave, onCancel, darkMode }) {
    const [formData, setFormData] = useState({ productoId: '', cantidad: '', motivo: '' });
    const inputClass = `w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-orange-500/20 focus:border-orange-500 outline-none ${darkMode ? 'bg-neutral-900 border-neutral-700 text-white' : 'bg-white border-neutral-200'}`;
    
    return (
        <div className="max-w-2xl mx-auto animate-in fade-in zoom-in-95 duration-300">
            <h3 className={`text-xl font-bold mb-6 flex items-center gap-2 ${tipo === 'entrada' ? 'text-emerald-500' : 'text-orange-500'}`}>{tipo === 'entrada' ? <TrendingUp /> : <Truck />} Registrar {tipo === 'entrada' ? 'Entrada' : 'Salida'}</h3>
            <Card darkMode={darkMode}>
                 <form onSubmit={(e) => { e.preventDefault(); onSave({ ...formData, tipo }); }} className="space-y-5">
                    <div>
                        <label className={`block text-sm font-medium mb-1 ${darkMode ? 'text-neutral-300' : 'text-neutral-700'}`}>Producto</label>
                        <select required className={inputClass} value={formData.productoId} onChange={e => setFormData({...formData, productoId: e.target.value})}>
                            <option value="">Buscar producto...</option>
                            {/* Corrección: Usamos ID como value para evitar errores con nombres duplicados */}
                            {productos.map((p) => <option key={p.id} value={p.id}>{p.nombre} (Stock: {p.stock})</option>)}
                        </select>
                    </div>
                    <div><label className={`block text-sm font-medium mb-1 ${darkMode ? 'text-neutral-300' : 'text-neutral-700'}`}>Cantidad</label><input required type="number" min="1" className={inputClass} value={formData.cantidad} onChange={e => setFormData({...formData, cantidad: e.target.value})} /></div>
                    <div><label className={`block text-sm font-medium mb-1 ${darkMode ? 'text-neutral-300' : 'text-neutral-700'}`}>Motivo</label><input required type="text" placeholder={tipo === 'entrada' ? 'Ej: Compra a proveedor' : 'Ej: Venta #1234'} className={inputClass} value={formData.motivo} onChange={e => setFormData({...formData, motivo: e.target.value})} /></div>
                    <div className="flex justify-end gap-3 pt-4"><button type="button" onClick={onCancel} className="px-5 py-2 text-sm font-medium border rounded-lg text-neutral-500">Cancelar</button><button type="submit" className={`px-5 py-2 text-sm font-bold text-white rounded-lg ${tipo === 'entrada' ? 'bg-emerald-600' : 'bg-orange-600'}`}>Confirmar</button></div>
                 </form>
            </Card>
        </div>
    );
}

function MovimientosView({ movimientos, darkMode }) {
  const [searchTerm, setSearchTerm] = useState('');
  const [sortOrder, setSortOrder] = useState('desc'); // 'desc' (nuevos primero) | 'asc' (antiguos primero)

  const filteredMovimientos = useMemo(() => {
    let data = [...movimientos];
    
    // Filter
    if (searchTerm) {
      const term = searchTerm.toLowerCase();
      data = data.filter((m) => 
        m.producto.toLowerCase().includes(term) || 
        (m.motivo && m.motivo.toLowerCase().includes(term))
      );
    }

    // Sort
    data.sort((a, b) => {
      const dateA = new Date(a.fecha).getTime();
      const dateB = new Date(b.fecha).getTime();
      return sortOrder === 'asc' ? dateA - dateB : dateB - dateA;
    });

    return data;
  }, [movimientos, searchTerm, sortOrder]);
  
  // Componente visual para el flujo de traslado
  const VisualFlow = ({ from, to }) => (
    <div className="flex flex-col sm:flex-row items-start sm:items-center gap-2 sm:gap-3 mt-3 w-full">
        {/* Origen */}
        <div className={`px-3 py-1.5 rounded-lg text-xs font-medium border flex items-center gap-2 shadow-sm max-w-full truncate ${darkMode ? 'bg-neutral-900 border-neutral-700 text-neutral-300' : 'bg-white border-neutral-200 text-neutral-600'}`}>
            <div className="w-1.5 h-1.5 rounded-full bg-neutral-400 shrink-0"></div>
            <span className="truncate">{from}</span>
        </div>
        
        {/* Conector Gráfico */}
        <div className="hidden sm:flex flex-1 items-center relative min-w-[20px]">
             <div className="h-px w-full bg-neutral-200 dark:bg-neutral-700"></div>
             <div className={`absolute left-1/2 -translate-x-1/2 p-1 rounded-full border ${darkMode ? 'bg-neutral-800 border-neutral-700 text-neutral-500' : 'bg-white border-neutral-200 text-neutral-400'}`}>
                <ArrowRight size={10} />
             </div>
        </div>
        <div className="sm:hidden text-neutral-400 rotate-90 ml-4"><ArrowRight size={14}/></div>

        {/* Destino */}
        <div className={`px-3 py-1.5 rounded-lg text-xs font-medium border flex items-center gap-2 shadow-sm max-w-full truncate ${darkMode ? 'bg-neutral-900 border-neutral-700 text-neutral-200' : 'bg-white border-neutral-200 text-neutral-800'}`}>
            <MapPin size={10} className="text-orange-500 shrink-0"/>
            <span className="truncate">{to}</span>
        </div>
    </div>
  );

  return (
      <div className="max-w-4xl mx-auto space-y-6 animate-in fade-in duration-500 pb-12">
        <div className="flex flex-col md:flex-row justify-between items-end gap-4 mb-4">
            <div className="flex flex-col gap-1">
                <h2 className={`text-2xl font-bold ${darkMode ? 'text-white' : 'text-neutral-900'}`}>Historial de Movimientos</h2>
                <p className={`text-sm ${darkMode ? 'text-neutral-400' : 'text-neutral-500'}`}>Registro detallado de operaciones.</p>
            </div>
            
            {/* Controles de Búsqueda y Filtro */}
            <div className="flex gap-2 w-full md:w-auto">
                <div className="relative flex-1 md:w-64">
                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-neutral-400" size={18} />
                    <input 
                        type="text" 
                        placeholder="Buscar movimiento..." 
                        className={`w-full pl-10 pr-4 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-orange-500/20 focus:border-orange-500 transition-shadow ${darkMode ? 'bg-neutral-800 border-neutral-700 text-white placeholder-neutral-500' : 'bg-white border-neutral-200 text-neutral-800'}`}
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                    />
                </div>
                <button 
                    onClick={() => setSortOrder(prev => prev === 'desc' ? 'asc' : 'desc')}
                    className={`px-3 py-2 border rounded-lg flex items-center gap-2 transition-colors ${darkMode ? 'bg-neutral-800 border-neutral-700 text-neutral-300 hover:bg-neutral-700' : 'bg-white border-neutral-200 text-neutral-700 hover:bg-neutral-50'}`}
                    title={sortOrder === 'desc' ? "Ver más antiguos primero" : "Ver más recientes primero"}
                >
                    {sortOrder === 'desc' ? <ArrowDown size={18}/> : <ArrowUp size={18}/>}
                    <span className="hidden sm:inline text-sm font-medium">{sortOrder === 'desc' ? 'Recientes' : 'Antiguos'}</span>
                </button>
            </div>
        </div>

        <div className="space-y-4">
            {filteredMovimientos.length === 0 && (
                <div className="text-center py-12 border-2 border-dashed rounded-xl opacity-50">
                    <History size={48} className="mx-auto mb-2 text-neutral-400"/>
                    <p className="text-neutral-500">
                        {searchTerm ? 'No se encontraron movimientos con esa búsqueda.' : 'No hay movimientos registrados.'}
                    </p>
                </div>
            )}
            
            {filteredMovimientos.map((mov) => (
                <div key={mov.id} className={`p-5 rounded-xl border transition-all hover:shadow-md ${darkMode ? 'bg-neutral-800 border-neutral-700 shadow-black/20' : 'bg-white border-neutral-200 shadow-sm'}`}>
                    
                    <div className="flex flex-col sm:flex-row justify-between gap-4">
                        {/* Contenido Principal */}
                        <div className="flex-1 min-w-0"> {/* min-w-0 prevents flex child from overflowing */}
                            <div className="flex items-center flex-wrap gap-3 mb-2">
                                {/* Fecha y Hora */}
                                <span className={`text-xs font-mono font-medium flex items-center gap-1.5 ${darkMode ? 'text-neutral-400' : 'text-neutral-500'}`}>
                                    <Clock size={12} className="text-orange-500"/>
                                    {mov.fecha ? new Date(mov.fecha).toLocaleString('es-AR', {
                                        day: '2-digit', 
                                        month: '2-digit', 
                                        year: 'numeric', 
                                        hour: '2-digit', 
                                        minute:'2-digit'
                                    }) : '--/--/-- --:--'}
                                </span>
                                
                                {/* Badge Tipo */}
                                <span className={`px-2.5 py-0.5 text-[10px] uppercase tracking-wider font-bold rounded-full border ${
                                    mov.tipo === 'entrada' ? (darkMode ? 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20' : 'bg-emerald-50 text-emerald-600 border-emerald-100') :
                                    mov.tipo === 'salida' ? (darkMode ? 'bg-rose-500/10 text-rose-400 border-rose-500/20' : 'bg-rose-50 text-rose-600 border-rose-100') :
                                    (darkMode ? 'bg-blue-500/10 text-blue-400 border-blue-500/20' : 'bg-blue-50 text-blue-600 border-blue-100')
                                }`}>
                                    {mov.tipo}
                                </span>
                            </div>
                            
                            <h4 className={`text-lg font-bold truncate ${darkMode ? 'text-white' : 'text-neutral-900'}`}>
                                {mov.producto}
                            </h4>
                            
                            {/* Representación Gráfica del Movimiento */}
                            <div className="mt-2">
                                {mov.tipo === 'traslado' ? (
                                    <VisualFlow from={mov.origen} to={mov.destino} />
                                ) : (
                                    <div className={`inline-flex items-center gap-2 text-sm px-3 py-2 rounded-lg border w-full sm:w-auto max-w-full ${darkMode ? 'bg-neutral-900/50 border-neutral-700 text-neutral-300' : 'bg-neutral-50 border-neutral-100 text-neutral-600'}`}>
                                        {mov.tipo === 'entrada' ? <ArrowDownLeft size={16} className="text-emerald-500 shrink-0"/> : <ArrowUpRight size={16} className="text-rose-500 shrink-0"/>}
                                        <span className="truncate">{mov.tipo === 'entrada' ? `Destino: ${mov.destino}` : `Origen: ${mov.origen}`}</span>
                                    </div>
                                )}
                            </div>

                            {/* Motivo (Usuario eliminado) */}
                            {mov.motivo && (
                                <div className={`mt-3 text-sm italic ${darkMode ? 'text-neutral-500' : 'text-neutral-400'}`}>
                                    "{mov.motivo}"
                                </div>
                            )}
                        </div>

                        {/* Cantidad Grande a la derecha */}
                        <div className="flex flex-row sm:flex-col items-center sm:items-end justify-between sm:justify-start gap-1 sm:pl-4 sm:border-l border-neutral-100 dark:border-neutral-700">
                            <span className="text-xs text-neutral-400 font-medium uppercase tracking-widest sm:mb-1">Cantidad</span>
                            <span className={`text-3xl font-bold tracking-tight ${
                                mov.tipo === 'entrada' ? 'text-emerald-500' : 
                                mov.tipo === 'salida' ? 'text-rose-500' : 
                                'text-blue-500'
                            }`}>
                                {mov.tipo === 'entrada' ? '+' : mov.tipo === 'salida' ? '-' : ''}{mov.cantidad}
                            </span>
                        </div>
                    </div>
                </div>
            ))}
        </div>
      </div>
  )
}

// Navigation Components
function NavItem({ icon, label, active, onClick, expanded, darkMode }) {
  return <button onClick={onClick} className={`w-full flex items-center gap-3 px-4 py-3 transition-colors relative group ${active ? 'bg-orange-600/10 text-orange-600 border-r-2 border-orange-600' : darkMode ? 'text-neutral-300 hover:bg-neutral-800' : 'text-neutral-600 hover:bg-neutral-50'}`}><span className={active ? 'text-orange-600' : 'text-orange-500'}>{icon}</span>{expanded && <span className="text-sm font-bold">{label}</span>}</button>;
}
function NavGroup({ icon, label, isOpen, onToggle, children, expanded, darkMode }) {
    if (!expanded) return <NavItem icon={icon} label={label} onClick={onToggle} expanded={false} darkMode={darkMode} />;
    return <div className="space-y-1"><button onClick={onToggle} className={`w-full flex items-center justify-between px-4 py-3 transition-colors ${darkMode ? 'text-neutral-300 hover:bg-neutral-800' : 'text-neutral-600 hover:bg-neutral-50'} ${isOpen ? (darkMode ? 'bg-neutral-800/50' : 'bg-neutral-50') : ''}`}><div className="flex items-center gap-3"><span className="text-orange-500">{icon}</span><span className="text-sm font-bold">{label}</span></div>{isOpen ? <ChevronDown size={16} /> : <ChevronRight size={16} />}</button>{isOpen && <div className={darkMode ? 'bg-black/20 pb-2' : 'bg-neutral-50/50 pb-2'}>{children}</div>}</div>;
}
function SubNavItem({ label, active, onClick, icon, darkMode }) {
    return <button onClick={onClick} className={`w-full flex items-center justify-between pl-12 pr-4 py-2 text-sm transition-colors ${active ? 'font-medium bg-orange-600/10 border-r-2 border-orange-600 text-orange-700' : darkMode ? 'text-neutral-500 hover:text-neutral-300 hover:bg-neutral-800' : 'text-neutral-500 hover:text-neutral-800 hover:bg-neutral-100'} ${active && darkMode ? 'text-orange-400' : ''}`}><span className="flex items-center gap-2">{icon} {label}</span></button>;
}
