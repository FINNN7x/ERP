import React, { useState, useEffect, useMemo, useRef } from 'react';
import { 
  LayoutDashboard,
  LayoutGrid, 
  Calculator,
  StickyNote,
  Database, 
  FileText,
  Shield,
  Search,
  Save,
  Trash2,
  RefreshCw,
  Download,
  Settings,
  X,
  CheckCircle2,
  AlertTriangle,
  ChevronDown,
  ChevronRight,
  ChevronUp, 
  ChevronLeft, 
  Menu,
  Barcode,
  Copy,
  Check,
  Plus,
  Minus,
  DollarSign,
  Percent,
  ArrowRight,
  Clock,
  PieChart,
  Sun,
  Moon,
  Wallet,
  Activity,
  Archive,
  ShoppingBag, 
  TrendingUp,    
  Globe,
  Edit2,
  Users,
  BarChart3, 
  ArrowUpRight, 
  ArrowDownRight,
  Trophy,
  MoreHorizontal,
  FileSpreadsheet,
  Filter,
  UserPlus,
  UserCog,
  Lock,
  RotateCcw,
  Eye,
  EyeOff,
  UserCheck,
  Key,        
  Power,      
  ShieldCheck,
  Wrench
} from 'lucide-react';

// --- 1. Estilos Globales y Helpers ---

const GlobalStyles = ({ darkMode }) => (
  <style>{`
    .custom-scrollbar::-webkit-scrollbar {
      width: 8px;
      height: 8px;
    }
    .custom-scrollbar::-webkit-scrollbar-track {
      background: transparent;
    }
    .custom-scrollbar::-webkit-scrollbar-thumb {
      background-color: ${darkMode ? 'rgba(255, 255, 255, 0.15)' : 'rgba(156, 163, 175, 0.5)'};
      border-radius: 20px;
      border: ${darkMode ? '2px solid #171717' : '2px solid transparent'};
      background-clip: content-box;
    }
    .custom-scrollbar::-webkit-scrollbar-thumb:hover {
      background-color: ${darkMode ? 'rgba(255, 255, 255, 0.3)' : 'rgba(156, 163, 175, 0.8)'};
    }
    .custom-scrollbar::-webkit-scrollbar-corner {
      background: transparent;
    }
    .kanban-column {
      min-height: 200px;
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

const copyToClipboard = (text) => {
    const textarea = document.createElement('textarea');
    textarea.value = text;
    textarea.style.position = 'fixed'; 
    document.body.appendChild(textarea);
    textarea.select();
    try {
        document.execCommand('copy');
    } catch (err) {
        console.error('Fallback copy failed', err);
    }
    document.body.removeChild(textarea);
};

// --- 2. Componentes UI Base (Definidos ANTES de ser usados) ---

const Card = ({ children, className = "", darkMode, onClick }) => (
  <div 
    onClick={onClick}
    className={`rounded-2xl p-6 transition-all duration-300 ${
    darkMode 
      ? 'bg-neutral-800 text-neutral-200 shadow-lg shadow-black/20 border border-neutral-700' 
      : 'bg-white text-neutral-800 shadow-sm border border-neutral-100'
  } ${className}`}>
    {children}
  </div>
);

const Badge = ({ children, type = "neutral", darkMode }) => {
  const styles = {
    success: darkMode ? "bg-emerald-900/50 text-emerald-400 border-emerald-800" : "bg-emerald-50 text-emerald-600 border-emerald-100",
    warning: darkMode ? "bg-amber-900/50 text-amber-400 border-amber-800" : "bg-amber-50 text-amber-600 border-amber-100",
    danger: darkMode ? "bg-rose-900/50 text-rose-400 border-rose-800" : "bg-rose-50 text-rose-600 border-rose-100",
    neutral: darkMode ? "bg-neutral-700 text-neutral-300 border-neutral-600" : "bg-neutral-50 text-neutral-600 border-neutral-100",
    info: darkMode ? "bg-blue-900/50 text-blue-400 border-blue-800" : "bg-blue-50 text-blue-600 border-blue-100",
  };
  return (
    <span className={`px-3 py-1 rounded-full text-xs font-bold border inline-flex items-center justify-center min-w-[80px] whitespace-nowrap ${styles[type] || styles.neutral}`}>
      {children}
    </span>
  );
};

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

const MinimalStatCard = ({ title, value, icon, darkMode, onClick, color }) => {
    const colorClasses = {
        emerald: { bg: darkMode ? 'bg-emerald-900/10 hover:bg-emerald-900/20' : 'bg-emerald-50 hover:bg-emerald-100', iconBg: darkMode ? 'bg-emerald-900/30 text-emerald-400' : 'bg-emerald-100 text-emerald-600', iconColor: 'text-emerald-500' },
        blue: { bg: darkMode ? 'bg-blue-900/10 hover:bg-blue-900/20' : 'bg-blue-50 hover:bg-blue-100', iconBg: darkMode ? 'bg-blue-900/30 text-blue-400' : 'bg-blue-100 text-blue-600', iconColor: 'text-blue-500' },
        purple: { bg: darkMode ? 'bg-purple-900/10 hover:bg-purple-900/20' : 'bg-purple-50 hover:bg-purple-100', iconBg: darkMode ? 'bg-purple-900/30 text-purple-400' : 'bg-purple-100 text-purple-600', iconColor: 'text-purple-500' },
        orange: { bg: darkMode ? 'bg-orange-900/10 hover:bg-orange-900/20' : 'bg-orange-50 hover:bg-orange-100', iconBg: darkMode ? 'bg-orange-900/30 text-orange-400' : 'bg-orange-100 text-orange-600', iconColor: 'text-orange-500' }
    };
    const currentTheme = colorClasses[color] || colorClasses.blue;

    return (
        <div onClick={onClick} className={`p-6 rounded-2xl flex flex-col justify-between h-full relative overflow-hidden transition-all duration-300 group border border-transparent ${currentTheme.bg} ${onClick ? 'cursor-pointer hover:-translate-y-1 hover:shadow-md' : ''} ${darkMode ? 'text-white' : 'text-neutral-800'}`}>
            <div className="flex justify-between items-start mb-4 relative z-10">
                <div className={`p-3 rounded-xl ${currentTheme.iconBg}`}>{React.cloneElement(icon, { size: 24 })}</div>
            </div>
            <div className="relative z-10">
                <div className="text-3xl font-bold tracking-tight mb-1">{value}</div>
                <p className={`text-sm font-medium opacity-70`}>{title}</p>
            </div>
            <div className={`absolute -right-6 -bottom-6 opacity-10 transform rotate-12 group-hover:scale-110 transition-transform duration-500 ${currentTheme.iconColor}`}>
                {React.cloneElement(icon, { size: 100 })}
            </div>
        </div>
    );
}

// --- 3. Modales y Gráficos (Definidos ANTES de las Vistas) ---

const ConfirmModal = ({ isOpen, onClose, onConfirm, title, message, darkMode }) => {
    if (!isOpen) return null;
    return (
        <div className="fixed inset-0 z-[60] flex items-center justify-center bg-black/50 backdrop-blur-sm p-4 animate-in fade-in duration-200">
            <div className={`w-full max-w-sm rounded-2xl shadow-2xl p-6 transform transition-all scale-100 ${darkMode ? 'bg-neutral-900 border border-neutral-800 text-white' : 'bg-white text-neutral-900'}`}>
                <div className="flex items-center gap-3 mb-3">
                    <div className={`p-2 rounded-full ${darkMode ? 'bg-red-900/30 text-red-500' : 'bg-red-50 text-red-600'}`}>
                        <AlertTriangle size={24} />
                    </div>
                    <h3 className="text-lg font-bold">{title}</h3>
                </div>
                <p className={`text-sm mb-6 ml-1 ${darkMode ? 'text-neutral-400' : 'text-neutral-600'}`}>{message}</p>
                <div className="flex justify-end gap-3">
                    <button onClick={onClose} className={`px-4 py-2 text-sm font-medium border rounded-lg transition-colors ${darkMode ? 'border-neutral-700 hover:bg-neutral-800 text-neutral-300' : 'border-neutral-200 hover:bg-neutral-50 text-neutral-600'}`}>Cancelar</button>
                    <button onClick={onConfirm} className="px-4 py-2 text-sm font-bold text-white bg-red-600 rounded-lg hover:bg-red-700 shadow-lg shadow-red-500/20">Sí, Eliminar</button>
                </div>
            </div>
        </div>
    );
};

const RoleModal = ({ isOpen, onClose, onSave, initialValue, title, darkMode }) => {
    const [roleName, setRoleName] = useState(initialValue || '');
    useEffect(() => {
        setRoleName(initialValue || '');
    }, [initialValue, isOpen]);

    if (!isOpen) return null;

    return (
        <div className="fixed inset-0 z-[80] flex items-center justify-center bg-black/50 backdrop-blur-sm p-4 animate-in fade-in zoom-in-95">
            <div className={`w-full max-w-sm rounded-2xl shadow-2xl p-6 ${darkMode ? 'bg-neutral-900 border border-neutral-800 text-white' : 'bg-white text-neutral-900'}`}>
                <div className="flex justify-between items-center mb-4">
                    <h3 className="text-lg font-bold">{title}</h3>
                    <button onClick={onClose}><X size={20}/></button>
                </div>
                <div className="space-y-4">
                    <div>
                        <label className="block text-xs font-bold uppercase mb-1 opacity-70">Nombre del Rol</label>
                        <input 
                            type="text" 
                            className={`w-full p-2 rounded-lg border outline-none ${darkMode ? 'bg-neutral-800 border-neutral-700' : 'bg-white border-neutral-300'}`} 
                            value={roleName} 
                            onChange={e => setRoleName(e.target.value)}
                            autoFocus
                            placeholder="Ej. Supervisor"
                        />
                    </div>
                </div>
                <div className="flex justify-end gap-2 mt-6 pt-4 border-t border-opacity-10 border-white">
                    <button onClick={onClose} className="px-4 py-2 text-sm font-medium border rounded-lg">Cancelar</button>
                    <button onClick={() => { if(roleName.trim()) onSave(roleName); }} className="px-4 py-2 text-sm font-bold text-white bg-orange-600 rounded-lg hover:bg-orange-700 disabled:opacity-50" disabled={!roleName.trim()}>Guardar</button>
                </div>
            </div>
        </div>
    );
};

const SalesDetailModal = ({ isOpen, onClose, darkMode, products = [] }) => {
    const [currentPage, setCurrentPage] = useState(1);
    const [searchTerm, setSearchTerm] = useState('');
    const [sortConfig, setSortConfig] = useState({ key: 'sold', direction: 'desc' });
    const itemsPerPage = 10; 

    useEffect(() => {
        if (isOpen) setCurrentPage(1);
    }, [isOpen, searchTerm]);

    const handleSort = (key) => {
        let direction = 'asc';
        if (sortConfig.key === key && sortConfig.direction === 'asc') {
            direction = 'desc';
        }
        setSortConfig({ key, direction });
    };

    const processedProducts = useMemo(() => {
        if (!isOpen) return []; 
        let data = [...products];
        if (searchTerm) {
            const lowerTerm = searchTerm.toLowerCase();
            data = data.filter(p => p.name.toLowerCase().includes(lowerTerm) || p.sku.toLowerCase().includes(lowerTerm));
        }
        if (sortConfig.key) {
            data.sort((a, b) => {
                let aVal = a[sortConfig.key];
                let bVal = b[sortConfig.key];
                if (typeof aVal === 'string' && aVal.includes('$')) aVal = parseFloat(aVal.replace(/\./g, '').replace('$', '')); 
                if (typeof bVal === 'string' && bVal.includes('$')) bVal = parseFloat(bVal.replace(/\./g, '').replace('$', ''));
                if (typeof aVal === 'string' && typeof bVal === 'string') { aVal = aVal.toLowerCase(); bVal = bVal.toLowerCase(); } 
                else { aVal = Number(aVal); bVal = Number(bVal); }
                if (aVal < bVal) return sortConfig.direction === 'asc' ? -1 : 1;
                if (aVal > bVal) return sortConfig.direction === 'asc' ? 1 : -1;
                return 0;
            });
        }
        return data;
    }, [products, searchTerm, sortConfig, isOpen]);

    const totalPages = Math.ceil(processedProducts.length / itemsPerPage);
    const currentProducts = processedProducts.slice((currentPage - 1) * itemsPerPage, currentPage * itemsPerPage);

    const handleExportToSheets = () => {
        const headers = ",PRODUCTO,SKU,UNIDADES,INGRESOS,% CONV.\n";
        const rows = processedProducts.map(prod => {
            return `,"${prod.name}","${prod.sku}",${prod.sold},"${prod.revenue}","${Number(prod.conversion).toFixed(2)}%"`;
        }).join("\n");
        const blob = new Blob([headers + rows], { type: 'text/csv;charset=utf-8;' });
        const url = window.URL.createObjectURL(blob);
        const a = document.createElement('a'); a.href = url; a.download = `reporte_ventas_${new Date().toISOString().slice(0,10)}.csv`; document.body.appendChild(a); a.click(); document.body.removeChild(a);
    };

    const SortIcon = ({ columnKey }) => {
        if (sortConfig.key !== columnKey) return <div className="w-4 h-4 opacity-20"><MoreHorizontal size={14}/></div>;
        return sortConfig.direction === 'asc' ? <ChevronUp size={14}/> : <ChevronDown size={14}/>;
    };

    if (!isOpen) return null;

    return (
        <div className="fixed inset-0 z-[60] flex items-center justify-center bg-black/50 backdrop-blur-sm p-4 animate-in fade-in duration-200">
             <div className={`w-full max-w-4xl rounded-2xl shadow-2xl p-6 relative flex flex-col max-h-[90vh] ${darkMode ? 'bg-neutral-900 border border-neutral-800 text-white' : 'bg-white text-neutral-900'}`}>
                <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-6 gap-4">
                    <div>
                        <h3 className="text-xl font-bold">Detalle de Ventas</h3>
                        <p className="text-neutral-500 text-sm">Analiza el rendimiento por producto.</p>
                    </div>
                    <div className="flex items-center gap-3 w-full md:w-auto">
                        <div className="relative flex-1 md:w-64">
                            <Search className={`absolute left-3 top-1/2 -translate-y-1/2 ${darkMode ? 'text-neutral-500' : 'text-neutral-400'}`} size={16}/>
                            <input type="text" placeholder="Buscar por Nombre o SKU..." value={searchTerm} onChange={(e) => setSearchTerm(e.target.value)} className={`w-full pl-9 pr-4 py-2 border rounded-lg text-sm outline-none ${darkMode ? 'bg-neutral-800 border-neutral-700 text-white placeholder-neutral-500' : 'bg-white border-neutral-200 placeholder-neutral-400'}`} />
                        </div>
                        <button onClick={onClose} className="text-neutral-500 hover:text-red-500 transition-colors p-2"><X size={20}/></button>
                    </div>
                </div>
                <div className={`flex-1 overflow-auto custom-scrollbar rounded-xl border mb-4 ${darkMode ? 'border-neutral-700' : 'border-neutral-200'}`}>
                    <table className="w-full text-sm text-left relative">
                        <thead className={`text-xs uppercase font-semibold sticky top-0 z-10 backdrop-blur-md ${darkMode ? 'bg-neutral-800/75 text-neutral-400' : 'bg-neutral-50/75 text-neutral-500'}`}>
                            <tr>
                                <th onClick={() => handleSort('name')} className="px-4 py-3 cursor-pointer hover:bg-black/5 dark:hover:bg-white/5 transition-colors group"><div className="flex items-center gap-1">Producto <SortIcon columnKey="name"/></div></th>
                                <th onClick={() => handleSort('sku')} className="px-4 py-3 cursor-pointer hover:bg-black/5 dark:hover:bg-white/5 transition-colors"><div className="flex items-center gap-1">SKU <SortIcon columnKey="sku"/></div></th>
                                <th onClick={() => handleSort('sold')} className="px-4 py-3 text-right cursor-pointer hover:bg-black/5 dark:hover:bg-white/5 transition-colors"><div className="flex items-center justify-end gap-1">Unidades <SortIcon columnKey="sold"/></div></th>
                                <th onClick={() => handleSort('revenue')} className="px-4 py-3 text-right cursor-pointer hover:bg-black/5 dark:hover:bg-white/5 transition-colors"><div className="flex items-center justify-end gap-1">Ingresos <SortIcon columnKey="revenue"/></div></th>
                                <th onClick={() => handleSort('conversion')} className="px-4 py-3 text-center cursor-pointer hover:bg-black/5 dark:hover:bg-white/5 transition-colors"><div className="flex items-center justify-center gap-1">% Conv. <SortIcon columnKey="conversion"/></div></th>
                            </tr>
                        </thead>
                        <tbody className={`divide-y ${darkMode ? 'divide-neutral-700' : 'divide-neutral-100'}`}>
                            {currentProducts.length > 0 ? (
                                currentProducts.map((prod, idx) => (
                                    <tr key={prod.sku} className={`${darkMode ? 'bg-neutral-900 hover:bg-neutral-800/50' : 'bg-white hover:bg-neutral-50'}`}>
                                        <td className={`px-4 py-3 font-medium ${darkMode ? 'text-white' : 'text-neutral-800'}`}><div className="flex items-center gap-2"><span className={`text-xs w-6 h-6 flex-shrink-0 flex items-center justify-center rounded font-mono ${darkMode ? 'bg-neutral-800 text-neutral-500' : 'bg-neutral-100 text-neutral-400'}`}>{(currentPage - 1) * itemsPerPage + idx + 1}</span><span className="truncate max-w-[200px]" title={prod.name}>{prod.name}</span></div></td>
                                        <td className="px-4 py-3 text-xs font-mono text-neutral-500">{prod.sku}</td>
                                        <td className="px-4 py-3 text-right text-neutral-500">{prod.sold}</td>
                                        <td className={`px-4 py-3 text-right font-bold ${darkMode ? 'text-emerald-400' : 'text-emerald-600'}`}>{prod.revenue}</td>
                                        <td className="px-4 py-3 text-center"><span className={`inline-flex items-center text-xs font-bold px-2 py-0.5 rounded-full ${prod.conversion >= 2.0 ? (darkMode ? 'bg-emerald-900/30 text-emerald-400' : 'bg-emerald-50 text-emerald-600') : (darkMode ? 'bg-orange-900/30 text-orange-400' : 'bg-orange-50 text-orange-600')}`}>{prod.conversion}%</span></td>
                                    </tr>
                                ))
                            ) : (
                                <tr><td colSpan="5" className="px-4 py-12 text-center text-neutral-500">No se encontraron productos que coincidan con la búsqueda.</td></tr>
                            )}
                        </tbody>
                    </table>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-3 items-center gap-4 pt-4 border-t border-neutral-200 dark:border-neutral-800">
                    <div className="flex justify-center md:justify-start order-2 md:order-1"><button onClick={handleExportToSheets} className={`flex items-center gap-2 px-4 py-2 text-sm font-bold rounded-lg transition-colors ${darkMode ? 'bg-emerald-900/20 text-emerald-400 border border-emerald-800 hover:bg-emerald-900/40' : 'bg-emerald-50 text-emerald-700 border border-emerald-200 hover:bg-emerald-100'}`}><FileSpreadsheet size={18} /><span className="hidden sm:inline">Exportar a Sheets</span><span className="sm:hidden">Exportar</span></button></div>
                    <div className="flex justify-center order-1 md:order-2">{totalPages > 1 && (<div className={`flex items-center gap-1 rounded-xl p-1 shadow-sm ${darkMode ? 'bg-neutral-800 border border-neutral-700' : 'bg-white border border-neutral-200'}`}><button onClick={() => setCurrentPage(p => Math.max(1, p - 1))} disabled={currentPage === 1} className={`p-2 rounded-lg transition-colors ${currentPage === 1 ? 'opacity-30 cursor-not-allowed text-neutral-500' : darkMode ? 'hover:bg-neutral-700 text-white' : 'hover:bg-neutral-100 text-neutral-800'}`}><ChevronLeft size={16} /></button><div className={`px-4 text-xs font-bold font-mono ${darkMode ? 'text-neutral-400' : 'text-neutral-500'}`}>{currentPage} <span className="opacity-40">/</span> {totalPages}</div><button onClick={() => setCurrentPage(p => Math.min(totalPages, p + 1))} disabled={currentPage === totalPages} className={`p-2 rounded-lg transition-colors ${currentPage === totalPages ? 'opacity-30 cursor-not-allowed text-neutral-500' : darkMode ? 'hover:bg-neutral-700 text-white' : 'hover:bg-neutral-100 text-neutral-800'}`}><ChevronRight size={16} /></button></div>)}</div>
                    <div className="flex justify-center md:justify-end order-3"><button onClick={onClose} className={`px-6 py-2 text-sm font-medium rounded-lg border transition-colors ${darkMode ? 'border-neutral-700 hover:bg-neutral-800 text-neutral-300' : 'border-neutral-200 hover:bg-neutral-50 text-neutral-700'}`}>Cerrar</button></div>
                </div>
            </div>
        </div>
    );
};

const WaveChart = ({ data, labels, darkMode }) => {
    const [hoverIndex, setHoverIndex] = useState(null);
    const containerRef = useRef(null);
    const height = 200;
    const width = 600; 
    const padding = 20;
    const maxVal = Math.max(...data) * 1.2; 
    const getCoordinates = (index) => {
        const x = (index / (data.length - 1)) * (width - padding * 2) + padding;
        const y = height - (data[index] / maxVal) * (height - padding * 2) - padding;
        return { x, y };
    };
    const generatePath = () => {
        if (data.length === 0) return "";
        let d = `M ${getCoordinates(0).x} ${getCoordinates(0).y}`;
        for (let i = 0; i < data.length - 1; i++) {
            const current = getCoordinates(i);
            const next = getCoordinates(i + 1);
            const controlPointX = (next.x - current.x) / 2;
            d += ` C ${current.x + controlPointX} ${current.y}, ${next.x - controlPointX} ${next.y}, ${next.x} ${next.y}`;
        }
        return d;
    };
    const generateAreaPath = () => {
        const linePath = generatePath();
        return `${linePath} L ${width - padding} ${height} L ${padding} ${height} Z`;
    };
    const pathD = useMemo(() => generatePath(), [data]);
    const areaD = useMemo(() => generateAreaPath(), [data]);

    return (
        <div className="w-full h-64 relative" ref={containerRef} onMouseLeave={() => setHoverIndex(null)}>
            <svg viewBox={`0 0 ${width} ${height}`} className="w-full h-full overflow-visible" preserveAspectRatio="none">
                <defs>
                    <linearGradient id="gradient" x1="0" x2="0" y1="0" y2="1">
                        <stop offset="0%" stopColor="#f97316" stopOpacity="0.4" />
                        <stop offset="100%" stopColor="#f97316" stopOpacity="0" />
                    </linearGradient>
                </defs>
                {[0, 0.25, 0.5, 0.75, 1].map((tick) => {
                    const y = height - padding - (tick * (height - padding * 2));
                    return (<line key={tick} x1={padding} y1={y} x2={width - padding} y2={y} stroke={darkMode ? "#333" : "#eee"} strokeWidth="1" strokeDasharray="4 4"/>);
                })}
                <path d={areaD} fill="url(#gradient)" />
                <path d={pathD} fill="none" stroke="#f97316" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" className="drop-shadow-md"/>
                {data.map((val, i) => {
                    const { x, y } = getCoordinates(i);
                    const isHovered = hoverIndex === i;
                    return (
                        <g key={i} onMouseEnter={() => setHoverIndex(i)}>
                            <rect x={x - (width/data.length)/2} y={0} width={width/data.length} height={height} fill="transparent" />
                            {isHovered && <line x1={x} y1={padding} x2={x} y2={height - padding} stroke={darkMode ? "#555" : "#ccc"} strokeWidth="1" strokeDasharray="2 2"/>}
                            <circle cx={x} cy={y} r={isHovered ? 4 : 0} fill="#f97316" stroke={darkMode ? "#171717" : "#fff"} strokeWidth="2" className="transition-all duration-200"/>
                        </g>
                    );
                })}
            </svg>
            {hoverIndex !== null && (
                <div className={`absolute pointer-events-none transform -translate-x-1/2 -translate-y-full px-3 py-2 rounded-lg shadow-xl text-xs font-bold z-20 transition-all ${darkMode ? 'bg-neutral-800 text-white border border-neutral-700' : 'bg-white text-neutral-800 border border-neutral-100'}`} style={{ left: `${(hoverIndex / (data.length - 1)) * 100}%`, top: '10%' }}>
                    <div className="text-center">
                        <span className="block text-[10px] opacity-70 mb-0.5 uppercase tracking-wide">{labels[hoverIndex]}</span>
                        <span className="text-lg text-orange-500">{data[hoverIndex]}</span>
                        <span className="ml-1 opacity-70">ventas</span>
                    </div>
                    <div className={`absolute bottom-0 left-1/2 -translate-x-1/2 translate-y-1/2 w-2 h-2 rotate-45 ${darkMode ? 'bg-neutral-800 border-r border-b border-neutral-700' : 'bg-white border-r border-b border-neutral-100'}`}></div>
                </div>
            )}
            <div className="flex justify-between px-2 mt-2 relative">
                {labels.map((label, i) => (
                    <div key={i} className="flex-1 text-center">
                         <span className={`text-[10px] uppercase font-bold ${(labels.length > 12 && i % 4 !== 0) ? 'hidden' : 'block'} ${darkMode ? 'text-neutral-500' : 'text-neutral-400'}`}>{label}</span>
                    </div>
                ))}
            </div>
        </div>
    );
};

// --- 4. Componentes de Funcionalidad (Vistas) ---

export const EanGeneratorView = ({ darkMode }) => {
    const [type, setType] = useState(13); 
    const [currentEan, setCurrentEan] = useState('');
    const [history, setHistory] = useState([]);
    const [generatedSet, setGeneratedSet] = useState(new Set()); 
    const [copied, setCopied] = useState(false);

    const generate = () => {
        const generateDigit = () => Math.floor(Math.random() * 10);
        const calculateCheckDigit = (digits) => {
            let sum = 0;
            for (let i = 0; i < digits.length; i++) {
                let weight = (digits.length === 12) ? (i % 2 === 0 ? 1 : 3) : (i % 2 === 0 ? 3 : 1);
                sum += digits[i] * weight;
            }
            return (10 - (sum % 10)) % 10;
        };
        let newEan = '', isUnique = false, attempts = 0;
        while (!isUnique && attempts < 100) {
            const length = type === 13 ? 12 : 7;
            const digits = Array.from({ length }, generateDigit);
            const check = calculateCheckDigit(digits);
            newEan = digits.join('') + check;
            if (!generatedSet.has(newEan)) isUnique = true;
            attempts++;
        }
        if (isUnique) {
            setCurrentEan(newEan);
            setGeneratedSet(prev => new Set(prev).add(newEan));
            setHistory(prev => [newEan, ...prev].slice(0, 8)); 
            setCopied(false);
        }
    };
    const handleCopy = () => {
        if (currentEan) {
            copyToClipboard(currentEan);
            setCopied(true);
            setTimeout(() => setCopied(false), 2000);
        }
    };
    return (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 animate-in fade-in zoom-in-95 duration-300">
            <Card darkMode={darkMode}>
                <h3 className={`text-lg font-bold mb-6 ${darkMode ? 'text-white' : 'text-neutral-800'}`}>Generar Nuevo Código</h3>
                <div className="flex gap-4 mb-8 justify-center">
                    {[13, 8].map(t => (
                        <button key={t} onClick={() => setType(t)} className={`px-4 py-2 rounded-lg border transition-all ${type === t ? 'bg-orange-600 text-white border-orange-600' : darkMode ? 'bg-neutral-900 border-neutral-700 text-neutral-400' : 'bg-white border-neutral-200 text-neutral-600'}`}>EAN-{t}</button>
                    ))}
                </div>
                <div className={`rounded-xl p-8 text-center border mb-8 relative ${darkMode ? 'bg-neutral-900 border-neutral-700' : 'bg-neutral-50 border-neutral-200'}`}>
                    {currentEan ? (
                        <>
                            <div className="text-xs text-neutral-500 mb-1 font-mono tracking-wider uppercase">Código Generado</div>
                            <div className={`text-4xl font-bold font-mono tracking-[0.2em] break-all ${darkMode ? 'text-white' : 'text-neutral-900'}`}>{currentEan}</div>
                            <div className="text-xs text-emerald-500 mt-2 flex items-center justify-center gap-1"><CheckCircle2 size={12}/> Válido</div>
                        </>
                    ) : (
                        <div className="text-neutral-500 py-4 opacity-50">Listo para generar</div>
                    )}
                </div>
                <div className="flex gap-3">
                    <button onClick={generate} className="flex-1 py-3 bg-orange-600 text-white font-bold rounded-xl hover:bg-orange-700 transition-colors flex items-center justify-center gap-2"><RefreshCw size={20}/> Generar</button>
                    <button onClick={handleCopy} disabled={!currentEan} className={`px-6 py-3 font-medium rounded-xl border transition-colors flex items-center justify-center gap-2 ${darkMode ? 'border-neutral-600 hover:bg-neutral-700 text-white' : 'border-neutral-300 hover:bg-neutral-50 text-neutral-700'}`}>{copied ? <Check size={20}/> : <Copy size={20}/>}</button>
                </div>
            </Card>
            <Card darkMode={darkMode} className="flex flex-col">
                <h4 className={`text-sm font-bold uppercase tracking-wider mb-4 flex justify-between ${darkMode ? 'text-neutral-400' : 'text-neutral-500'}`}>
                    Historial <span className={`px-2 py-0.5 rounded-full text-xs ${darkMode ? 'bg-neutral-700 text-neutral-300' : 'bg-neutral-100 text-neutral-600'}`}>{history.length}</span>
                </h4>
                {history.length > 0 ? (
                    <div className="space-y-2 overflow-y-auto custom-scrollbar flex-1">
                        {history.map((code, idx) => (
                            <div key={idx} className={`p-3 rounded-lg border flex justify-between items-center group ${darkMode ? 'bg-neutral-900 border-neutral-700 hover:border-orange-500/50' : 'bg-neutral-50 border-neutral-100 hover:border-orange-200'}`}>
                                <span className={`font-mono font-medium ${darkMode ? 'text-neutral-300' : 'text-neutral-600'}`}>{code}</span>
                                <button onClick={() => copyToClipboard(code)} className="text-neutral-400 hover:text-orange-500 opacity-0 group-hover:opacity-100 transition-opacity"><Copy size={14}/></button>
                            </div>
                        ))}
                    </div>
                ) : (
                    <div className="flex-1 flex flex-col items-center justify-center text-neutral-500 opacity-50"><Barcode size={48} className="mb-2"/><p>Sin historial</p></div>
                )}
            </Card>
        </div>
    );
};

export const ProfitCalculatorView = ({ darkMode }) => {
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
        return { cost, price, totalFixed, totalPercent, totalExpenses, profit, margin };
    }, [baseCost, salePrice, fixedCosts, percentageCosts]);
    
    const inputClass = `w-full px-4 py-2 border rounded-lg outline-none focus:ring-2 focus:ring-orange-500/20 focus:border-orange-500 ${darkMode ? 'bg-neutral-900 border-neutral-700 text-white' : 'bg-white border-neutral-200'}`;
    
    return (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 animate-in fade-in zoom-in-95 duration-300">
            <div className="lg:col-span-7 space-y-6">
                <Card darkMode={darkMode}>
                    <h4 className={`text-lg font-bold mb-4 ${darkMode ? 'text-white' : 'text-neutral-800'}`}>Datos del Producto</h4>
                    <div className="grid grid-cols-2 gap-4 mb-6">
                        <div><label className="block text-sm font-medium mb-1 text-neutral-500">Costo Base</label><input type="number" className={inputClass} value={baseCost} onChange={e => setBaseCost(e.target.value)} placeholder="0.00"/></div>
                        <div><label className="block text-sm font-medium mb-1 text-neutral-500">Precio Venta</label><input type="number" className={`${inputClass} text-emerald-500 font-bold`} value={salePrice} onChange={e => setSalePrice(e.target.value)} placeholder="0.00"/></div>
                    </div>
                    <div className="space-y-6">
                        <div className="border-t pt-4 dark:border-neutral-700">
                            <div className="flex justify-between items-center mb-2"><span className="text-sm font-bold text-neutral-500">Gastos Fijos</span><button onClick={() => addRow(setFixedCosts, fixedCosts)} className="text-xs text-orange-600 hover:underline">+ Agregar</button></div>
                            {fixedCosts.map(c => (
                                <div key={c.id} className="flex gap-2 mb-2"><input placeholder="Nombre" className={inputClass} value={c.name} onChange={e => updateRow(setFixedCosts, fixedCosts, c.id, 'name', e.target.value)} /><input type="number" placeholder="0.00" className={`w-32 ${inputClass} text-right`} value={c.value} onChange={e => updateRow(setFixedCosts, fixedCosts, c.id, 'value', e.target.value)} /><button onClick={() => removeRow(setFixedCosts, fixedCosts, c.id)} className="text-neutral-400 hover:text-red-500"><Trash2 size={16}/></button></div>
                            ))}
                        </div>
                        <div className="border-t pt-4 dark:border-neutral-700">
                            <div className="flex justify-between items-center mb-2"><span className="text-sm font-bold text-neutral-500">Impuestos (%)</span><button onClick={() => addRow(setPercentageCosts, percentageCosts)} className="text-xs text-orange-600 hover:underline">+ Agregar</button></div>
                            {percentageCosts.map(c => (
                                <div key={c.id} className="flex gap-2 mb-2"><input placeholder="Nombre" className={inputClass} value={c.name} onChange={e => updateRow(setPercentageCosts, percentageCosts, c.id, 'name', e.target.value)} /><input type="number" placeholder="%" className={`w-32 ${inputClass} text-right`} value={c.value} onChange={e => updateRow(setPercentageCosts, percentageCosts, c.id, 'value', e.target.value)} /><button onClick={() => removeRow(setPercentageCosts, percentageCosts, c.id)} className="text-neutral-400 hover:text-red-500"><Trash2 size={16}/></button></div>
                            ))}
                        </div>
                    </div>
                </Card>
            </div>
            <div className="lg:col-span-5 space-y-6">
                <div className={`p-6 rounded-2xl shadow-lg transition-all border ${results.profit >= 0 ? (darkMode ? 'bg-neutral-800 border-neutral-700 text-white' : 'bg-white border-neutral-200 text-neutral-800') : 'bg-rose-600 border-rose-600 text-white'}`}>
                    <div className="flex justify-between items-start mb-8">
                        <div><p className={`text-sm font-medium mb-1 ${results.profit < 0 ? 'text-rose-100' : (darkMode ? 'text-neutral-400' : 'text-neutral-500')}`}>Ganancia Neta</p><h2 className={`text-4xl font-bold ${results.profit >= 0 ? (darkMode ? 'text-emerald-400' : 'text-emerald-600') : 'text-white'}`}>${results.profit.toFixed(2)}</h2></div>
                        <div className="text-right"><p className={`text-sm font-medium mb-1 ${results.profit < 0 ? 'text-rose-100' : (darkMode ? 'text-neutral-400' : 'text-neutral-500')}`}>Margen</p><div className={`text-2xl font-bold px-3 py-1 rounded-lg inline-block ${results.profit >= 0 ? (darkMode ? 'bg-emerald-500/20 text-emerald-400' : 'bg-emerald-50 text-emerald-600 border border-emerald-100') : 'bg-white/20 text-white'}`}>{results.margin.toFixed(1)}%</div></div>
                    </div>
                    <div className="space-y-3 text-sm">
                        <div className={`flex justify-between ${results.profit < 0 ? 'text-rose-100' : (darkMode ? 'text-neutral-400' : 'text-neutral-500')}`}><span>Venta Total</span><span className={`font-medium ${results.profit < 0 ? 'text-white' : (darkMode ? 'text-white' : 'text-neutral-800')}`}>${results.price.toFixed(2)}</span></div>
                        <div className={`flex justify-between ${results.profit < 0 ? 'text-rose-100' : (darkMode ? 'text-neutral-400' : 'text-neutral-500')}`}><span>Costo Producto</span><span className={`font-medium ${results.profit < 0 ? 'text-white' : (darkMode ? 'text-white' : 'text-neutral-800')}`}>-${results.cost.toFixed(2)}</span></div>
                        <div className={`flex justify-between ${results.profit < 0 ? 'text-rose-100' : (darkMode ? 'text-neutral-400' : 'text-neutral-500')}`}><span>Gastos Fijos</span><span className={`font-medium ${results.profit < 0 ? 'text-white' : (darkMode ? 'text-white' : 'text-neutral-800')}`}>-${results.totalFixed.toFixed(2)}</span></div>
                        <div className={`flex justify-between ${results.profit < 0 ? 'text-rose-100' : (darkMode ? 'text-neutral-400' : 'text-neutral-500')}`}><span>Impuestos</span><span className={`font-medium ${results.profit < 0 ? 'text-white' : (darkMode ? 'text-white' : 'text-neutral-800')}`}>-${results.totalPercent.toFixed(2)}</span></div>
                    </div>
                </div>
            </div>
        </div>
    );
};

export const KanbanBoardView = ({ darkMode, setToast }) => {
    const [columns, setColumns] = useState([
        { id: 'todo', title: 'Pendiente', cards: [{ id: '1', title: 'Revisar stock', description: 'Impresoras térmicas', tag: 'high', assignedTo: null }, { id: '2', title: 'Llamar a Logística', description: 'Confirmar envío #123', tag: 'medium', assignedTo: { id: 'u2', name: 'Juan Perez', avatar: 'JP' } }] },
        { id: 'process', title: 'En Proceso', cards: [{ id: '3', title: 'Actualizar precios', description: 'Lista de Octubre', tag: 'low', assignedTo: { id: 'u1', name: 'Admin User', avatar: 'AU' } }] },
        { id: 'done', title: 'Completado', cards: [] }
    ]);
    const [draggingCard, setDraggingCard] = useState(null);
    const [isCardModalOpen, setIsCardModalOpen] = useState(false);
    const [currentCard, setCurrentCard] = useState(null);
    const [targetColumnId, setTargetColumnId] = useState(null);
    const [isAssignModalOpen, setIsAssignModalOpen] = useState(false);
    const [cardToAssign, setCardToAssign] = useState(null);
    const [columnOfCardToAssign, setColumnOfCardToAssign] = useState(null);
    const [isAddColumnModalOpen, setIsAddColumnModalOpen] = useState(false);
    const [newColumnTitle, setNewColumnTitle] = useState('');
    
    // Estados para eliminación
    const [isDeleteConfirmOpen, setIsDeleteConfirmOpen] = useState(false);
    const [cardToDelete, setCardToDelete] = useState(null);

    const users = [{ id: 'u1', name: 'Admin User', role: 'Soporte', avatar: 'AU' }, { id: 'u2', name: 'Juan Perez', role: 'Ventas', avatar: 'JP' }, { id: 'u3', name: 'Maria Garcia', role: 'Logística', avatar: 'MG' }, { id: 'u4', name: 'Carlos Lopez', role: 'Almacén', avatar: 'CL' }];

    const handleAddColumn = (e) => {
        e.preventDefault();
        if (newColumnTitle.trim()) {
            setColumns([...columns, { id: Date.now().toString(), title: newColumnTitle, cards: [] }]);
            setNewColumnTitle('');
            setIsAddColumnModalOpen(false);
        }
    };

    const handleDragStart = (e, card, sourceColId) => { setDraggingCard({ ...card, sourceColId }); e.dataTransfer.effectAllowed = 'move'; };
    const handleDragOver = (e) => { e.preventDefault(); };
    const handleDrop = (e, destColId) => {
        e.preventDefault();
        if (!draggingCard || draggingCard.sourceColId === destColId) return;
        setColumns(prev => prev.map(col => {
            if (col.id === draggingCard.sourceColId) return { ...col, cards: col.cards.filter(c => c.id !== draggingCard.id) };
            if (col.id === destColId) return { ...col, cards: [...col.cards, { id: draggingCard.id, title: draggingCard.title, description: draggingCard.description, tag: draggingCard.tag, assignedTo: draggingCard.assignedTo }] };
            return col;
        }));
        setDraggingCard(null);
    };
    const openAddCard = (colId) => { setCurrentCard({ id: null, title: '', description: '', tag: 'medium', assignedTo: null }); setTargetColumnId(colId); setIsCardModalOpen(true); };
    const openEditCard = (card, colId) => { setCurrentCard({ ...card }); setTargetColumnId(colId); setIsCardModalOpen(true); };
    
    const saveCard = () => {
        if (!currentCard.title.trim()) return;
        setColumns(prev => prev.map(col => {
            if (col.id === targetColumnId) {
                if (currentCard.id) return { ...col, cards: col.cards.map(c => c.id === currentCard.id ? currentCard : c) };
                else return { ...col, cards: [...col.cards, { ...currentCard, id: Date.now().toString() }] };
            }
            return col;
        }));
        setIsCardModalOpen(false);
    };

    // Función para solicitar eliminación desde la tarjeta
    const promptDeleteCard = (e, card, colId) => {
        e.stopPropagation();
        setCardToDelete({ ...card, colId });
        setIsDeleteConfirmOpen(true);
    };

    // Función para confirmar eliminación
    const confirmDeleteCard = () => {
        if (!cardToDelete) return;
        setColumns(prev => prev.map(col => { 
            if (col.id === cardToDelete.colId) {
                return { ...col, cards: col.cards.filter(c => c.id !== cardToDelete.id) }; 
            }
            return col; 
        }));
        setIsDeleteConfirmOpen(false);
        setCardToDelete(null);
        if (setToast) setToast({ message: "Tarea eliminada correctamente", type: 'success' });
        
        // Si el modal de edición estaba abierto para esta tarjeta, ciérralo
        if (isCardModalOpen && currentCard?.id === cardToDelete.id) {
            setIsCardModalOpen(false);
        }
    };

    // Función para eliminar desde el modal de edición
    const deleteCardFromModal = () => {
        if (!currentCard.id) return;
        setCardToDelete({ ...currentCard, colId: targetColumnId });
        setIsCardModalOpen(false);
        setIsDeleteConfirmOpen(true);
    };

    const openAssignModal = (e, card, colId) => { e.stopPropagation(); setCardToAssign(card); setColumnOfCardToAssign(colId); setIsAssignModalOpen(true); };
    const handleAssignUser = (user) => {
        if (!cardToAssign || !columnOfCardToAssign) return;
        setColumns(prev => prev.map(col => {
            if (col.id === columnOfCardToAssign) return { ...col, cards: col.cards.map(c => c.id === cardToAssign.id ? { ...c, assignedTo: user } : c) };
            return col;
        }));
        setIsAssignModalOpen(false); setCardToAssign(null); setColumnOfCardToAssign(null);
    };
    const getTagColor = (tag) => {
        switch(tag) { case 'high': return 'bg-red-50 text-red-600 border-red-100'; case 'medium': return 'bg-orange-50 text-orange-600 border-orange-100'; case 'low': return 'bg-blue-50 text-blue-600 border-blue-100'; default: return 'bg-neutral-50 text-neutral-600 border-neutral-100'; }
    };
    return (
        <div className="flex flex-col h-full space-y-6">
            <div className="flex gap-4 overflow-x-auto pb-4 h-full custom-scrollbar">
                {columns.map(col => (
                    <Card key={col.id} darkMode={darkMode} className={`min-w-[320px] w-[320px] flex flex-col p-0 overflow-hidden border-2 ${darkMode ? 'border-neutral-700' : 'border-neutral-200'}`}>
                        <div className={`p-4 border-b font-bold flex justify-between items-center ${darkMode ? 'bg-neutral-800 border-neutral-700 text-white' : 'bg-neutral-50 border-neutral-200 text-neutral-800'}`}>
                            <span className="text-lg">{col.title}</span>
                            <span className={`text-xs font-bold px-2.5 py-1 rounded-full ${darkMode ? 'bg-neutral-700 text-neutral-300' : 'bg-white border border-neutral-200 text-neutral-600'}`}>{col.cards.length}</span>
                        </div>
                        <div className="flex-1 p-3 space-y-3 overflow-y-auto custom-scrollbar kanban-column bg-opacity-50" onDragOver={handleDragOver} onDrop={(e) => handleDrop(e, col.id)}>
                            {col.cards.map(card => (
                                <div key={card.id} draggable onDragStart={(e) => handleDragStart(e, card, col.id)} onClick={() => openEditCard(card, col.id)} className={`p-4 rounded-xl border shadow-sm cursor-grab active:cursor-grabbing hover:shadow-md transition-all group relative ${darkMode ? 'bg-neutral-900 border-neutral-700 hover:border-orange-500' : 'bg-white border-neutral-200 hover:border-orange-400'}`}>
                                    <div className="flex justify-between items-start mb-3">
                                        <span className={`text-[10px] uppercase font-bold px-2 py-0.5 rounded border tracking-wider ${getTagColor(card.tag)}`}>{card.tag === 'high' ? 'Alta' : card.tag === 'medium' ? 'Media' : 'Baja'}</span>
                                        <div className="flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                                            <button onClick={(e) => openAssignModal(e, card, col.id)} className={`p-1.5 rounded hover:bg-orange-100 hover:text-orange-600 transition-colors ${darkMode ? 'text-neutral-400 hover:bg-neutral-700' : 'text-neutral-400'}`} title="Asignar a..."><UserPlus size={14}/></button>
                                            <button onClick={(e) => { e.stopPropagation(); openEditCard(card, col.id); }} className={`p-1.5 rounded hover:bg-neutral-100 transition-colors ${darkMode ? 'text-neutral-500 hover:text-white hover:bg-neutral-700' : 'text-neutral-400 hover:text-neutral-800'}`} title="Editar"><Edit2 size={14}/></button>
                                            <button onClick={(e) => promptDeleteCard(e, card, col.id)} className={`p-1.5 rounded hover:bg-red-100 hover:text-red-600 transition-colors ${darkMode ? 'text-neutral-500 hover:text-white hover:bg-neutral-700' : 'text-neutral-400 hover:text-neutral-800'}`} title="Eliminar"><Trash2 size={14}/></button>
                                        </div>
                                    </div>
                                    <h4 className={`font-bold text-sm mb-2 leading-tight ${darkMode ? 'text-neutral-100' : 'text-neutral-800'}`}>{card.title}</h4>
                                    <div className="flex justify-between items-end mt-2">
                                        {card.description ? <p className={`text-xs ${darkMode ? 'text-neutral-500' : 'text-neutral-500'} line-clamp-2 flex-1 mr-2`}>{card.description}</p> : <div className="flex-1"></div>}
                                        {card.assignedTo && <div className="w-6 h-6 rounded-full bg-orange-600 text-white flex items-center justify-center text-[10px] font-bold border-2 border-white dark:border-neutral-800 shadow-sm" title={`Asignado a: ${card.assignedTo.name}`}>{card.assignedTo.avatar}</div>}
                                    </div>
                                </div>
                            ))}
                        </div>
                        <div className={`p-4 border-t ${darkMode ? 'border-neutral-700' : 'border-neutral-200'}`}>
                            <button onClick={() => openAddCard(col.id)} className={`w-full py-2.5 rounded-xl flex items-center justify-center gap-2 text-sm font-bold transition-all shadow-sm ${darkMode ? 'bg-orange-600 text-white hover:bg-orange-500' : 'bg-orange-600 text-white hover:bg-orange-700 hover:shadow-md'}`}><Plus size={18}/> Añadir Tarjeta</button>
                        </div>
                    </Card>
                ))}
                <div className="min-w-[60px] flex items-start pt-4">
                     <button onClick={() => setIsAddColumnModalOpen(true)} className={`p-4 rounded-2xl border-2 border-dashed transition-colors hover:scale-105 active:scale-95 ${darkMode ? 'border-neutral-700 text-neutral-500 hover:text-white hover:border-white bg-neutral-800' : 'border-neutral-300 text-neutral-400 hover:text-orange-600 hover:border-orange-600 bg-white'}`} title="Añadir Columna"><Plus size={24}/></button>
                </div>
            </div>
            {isAddColumnModalOpen && (
                <div className="fixed inset-0 z-[70] flex items-center justify-center bg-black/50 backdrop-blur-sm p-4 animate-in fade-in zoom-in-95">
                    <div className={`w-full max-w-sm rounded-2xl shadow-2xl p-6 ${darkMode ? 'bg-neutral-900 border border-neutral-800 text-white' : 'bg-white text-neutral-900'}`}>
                        <div className="flex justify-between items-center mb-4"><h3 className="text-lg font-bold">Nueva Columna</h3><button onClick={() => setIsAddColumnModalOpen(false)}><X size={20}/></button></div>
                        <form onSubmit={handleAddColumn} className="space-y-4">
                            <div>
                                <label className={`block text-xs font-bold uppercase mb-1 ${darkMode ? 'text-neutral-500' : 'text-neutral-500'}`}>Título</label>
                                <input autoFocus type="text" value={newColumnTitle} onChange={e => setNewColumnTitle(e.target.value)} className={`w-full p-2 rounded-lg border outline-none focus:ring-2 focus:ring-orange-500/50 ${darkMode ? 'bg-neutral-800 border-neutral-700 text-white' : 'bg-white border-neutral-200'}`} placeholder="Ej: En revisión"/>
                            </div>
                            <div className="flex justify-end gap-2 pt-2">
                                <button type="button" onClick={() => setIsAddColumnModalOpen(false)} className={`px-4 py-2 text-sm font-medium rounded-lg border ${darkMode ? 'border-neutral-700 hover:bg-neutral-800' : 'border-neutral-200 hover:bg-neutral-50'}`}>Cancelar</button>
                                <button type="submit" className="px-4 py-2 text-sm font-bold text-white bg-orange-600 rounded-lg hover:bg-orange-700">Crear</button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
            {isCardModalOpen && (
                <div className="fixed inset-0 z-[70] flex items-center justify-center bg-black/50 backdrop-blur-sm p-4 animate-in fade-in zoom-in-95">
                    <div className={`w-full max-w-md rounded-2xl shadow-2xl p-6 ${darkMode ? 'bg-neutral-900 border border-neutral-800 text-white' : 'bg-white text-neutral-900'}`}>
                        <div className="flex justify-between items-center mb-4"><h3 className="text-lg font-bold">{currentCard.id ? 'Editar Tarjeta' : 'Nueva Tarjeta'}</h3><button onClick={() => setIsCardModalOpen(false)}><X size={20}/></button></div>
                        <div className="space-y-4">
                            <div><label className={`block text-xs font-bold uppercase mb-1 ${darkMode ? 'text-neutral-500' : 'text-neutral-500'}`}>Título</label><input autoFocus type="text" value={currentCard.title} onChange={e => setCurrentCard({...currentCard, title: e.target.value})} className={`w-full p-2 rounded-lg border outline-none focus:ring-2 focus:ring-orange-500/50 ${darkMode ? 'bg-neutral-800 border-neutral-700 text-white' : 'bg-white border-neutral-200'}`}/></div>
                            <div><label className={`block text-xs font-bold uppercase mb-1 ${darkMode ? 'text-neutral-500' : 'text-neutral-500'}`}>Descripción</label><textarea rows="3" value={currentCard.description} onChange={e => setCurrentCard({...currentCard, description: e.target.value})} className={`w-full p-2 rounded-lg border outline-none focus:ring-2 focus:ring-orange-500/50 ${darkMode ? 'bg-neutral-800 border-neutral-700 text-white' : 'bg-white border-neutral-200'}`}/></div>
                            <div><label className={`block text-xs font-bold uppercase mb-1 ${darkMode ? 'text-neutral-500' : 'text-neutral-500'}`}>Prioridad</label><div className="flex gap-2">{['low', 'medium', 'high'].map(p => (<button key={p} onClick={() => setCurrentCard({...currentCard, tag: p})} className={`px-3 py-1 rounded-full text-xs font-bold border transition-all ${currentCard.tag === p ? (p==='high' ? (darkMode ? 'bg-red-900/50 text-red-400 border-red-800' : 'bg-red-50 text-red-600 border-red-100') : p==='medium' ? (darkMode ? 'bg-orange-900/50 text-orange-400 border-orange-800' : 'bg-orange-50 text-orange-600 border-orange-100') : (darkMode ? 'bg-blue-900/50 text-blue-400 border-blue-800' : 'bg-blue-50 text-blue-600 border-blue-100')) : (darkMode ? 'bg-neutral-800 border-neutral-700 text-neutral-400 hover:bg-neutral-700' : 'bg-white border-neutral-200 text-neutral-600 hover:bg-neutral-50')}`}>{p === 'high' ? 'Alta' : p === 'medium' ? 'Media' : 'Baja'}</button>))}</div></div>
                        </div>
                        <div className="flex justify-between items-center mt-6 pt-4 border-t border-neutral-200 dark:border-neutral-800">
                            {currentCard.id ? (<button onClick={deleteCardFromModal} className="text-red-500 hover:text-red-600 text-sm font-medium flex items-center gap-1"><Trash2 size={16}/> Eliminar</button>) : <div></div>}
                            <div className="flex gap-2"><button onClick={() => setIsCardModalOpen(false)} className={`px-4 py-2 text-sm font-medium rounded-lg border ${darkMode ? 'border-neutral-700 hover:bg-neutral-800' : 'border-neutral-200 hover:bg-neutral-50'}`}>Cancelar</button><button onClick={saveCard} className="px-4 py-2 text-sm font-bold text-white bg-orange-600 rounded-lg hover:bg-orange-700">Guardar</button></div>
                        </div>
                    </div>
                </div>
            )}
            {isAssignModalOpen && (
                <div className="fixed inset-0 z-[80] flex items-center justify-center bg-black/50 backdrop-blur-sm p-4 animate-in fade-in zoom-in-95">
                    <div className={`w-full max-w-sm rounded-2xl shadow-2xl p-6 ${darkMode ? 'bg-neutral-900 border border-neutral-800 text-white' : 'bg-white text-neutral-900'}`}>
                        <div className="flex justify-between items-center mb-4"><h3 className="text-lg font-bold">Asignar Responsable</h3><button onClick={() => setIsAssignModalOpen(false)}><X size={20}/></button></div>
                        <p className={`text-sm mb-4 ${darkMode ? 'text-neutral-400' : 'text-neutral-500'}`}>Selecciona quién se encargará de esta tarea.</p>
                        <div className="space-y-2 max-h-60 overflow-y-auto custom-scrollbar">
                            {users.map(user => (
                                <button key={user.id} onClick={() => handleAssignUser(user)} className={`w-full p-3 rounded-xl border flex items-center gap-3 transition-all hover:scale-[1.02] ${darkMode ? 'bg-neutral-800 border-neutral-700 hover:border-orange-500' : 'bg-white border-neutral-100 hover:border-orange-300 shadow-sm'}`}>
                                    <div className="w-8 h-8 rounded-full bg-orange-100 text-orange-600 flex items-center justify-center font-bold text-xs">{user.avatar}</div>
                                    <div className="text-left"><p className={`font-bold text-sm ${darkMode ? 'text-white' : 'text-neutral-800'}`}>{user.name}</p><p className="text-xs text-neutral-500">{user.role}</p></div>
                                    {cardToAssign?.assignedTo?.id === user.id && <CheckCircle2 size={16} className="ml-auto text-emerald-500"/>}
                                </button>
                            ))}
                             <button onClick={() => handleAssignUser(null)} className={`w-full p-2 text-xs text-center text-red-500 hover:underline mt-2`}>Desasignar (Dejar libre)</button>
                        </div>
                    </div>
                </div>
            )}

            {/* Modal de Confirmación de Eliminación */}
            <ConfirmModal 
                isOpen={isDeleteConfirmOpen}
                onClose={() => setIsDeleteConfirmOpen(false)}
                onConfirm={confirmDeleteCard}
                title="Eliminar Tarea"
                message={`¿Estás seguro de que deseas eliminar la tarea "${cardToDelete?.title}"? Esta acción no se puede deshacer.`}
                darkMode={darkMode}
            />
        </div>
    );
};

export const UserManagementView = ({ darkMode, setToast }) => {
    // Estado principal de navegación (Nivel 1)
    const [mainTab, setMainTab] = useState('config'); // 'config' | 'audit'
    // Estado secundario de navegación (Nivel 2)
    const [configTab, setConfigTab] = useState('profiles'); // 'profiles' | 'roles'
    const [auditTab, setAuditTab] = useState('logs'); // 'logs' | 'trash'
    
    // --- ESTADOS DE DATOS ---
    
    // 1. Usuarios (Perfiles)
    const [users, setUsers] = useState([
        { id: 1, name: 'Admin User', role: 'Administrador', email: 'admin@erp.com', status: 'active', lastLogin: 'Hace 5 min', department: 'IT', employeeId: 'EMP-001', avatar: 'AU', phone: '+54 11 1234 5678', location: 'Buenos Aires' }, 
        { id: 2, name: 'Juan Perez', role: 'Ventas', email: 'juan@erp.com', status: 'active', lastLogin: 'Ayer', department: 'Comercial', employeeId: 'EMP-002', avatar: 'JP', phone: '+54 11 8765 4321', location: 'Córdoba' }, 
        { id: 3, name: 'Maria Garcia', role: 'Logística', email: 'maria@erp.com', status: 'inactive', lastLogin: 'Hace 1 semana', department: 'Operaciones', employeeId: 'EMP-003', avatar: 'MG', phone: '+54 11 1122 3344', location: 'Rosario' }
    ]);

    // 2. Roles y Permisos
    const [roles, setRoles] = useState(['Administrador', 'Ventas', 'Logística', 'Soporte']);
    const [selectedRoleForPerms, setSelectedRoleForPerms] = useState('Ventas');
    // Matriz de permisos detallada
    const [rolePermissions, setRolePermissions] = useState({
        'Administrador': [
            { module: 'Ventas', ver: true, crear: true, editar: true, eliminar: true, exportar: true, restricted: false },
            { module: 'Inventario', ver: true, crear: true, editar: true, eliminar: true, exportar: true, restricted: false },
            { module: 'Herramientas', ver: true, crear: true, editar: true, eliminar: true, exportar: true, restricted: false },
            { module: 'Usuarios', ver: true, crear: true, editar: true, eliminar: true, exportar: true, restricted: false },
            { module: 'Finanzas', ver: true, crear: true, editar: true, eliminar: true, exportar: true, restricted: false },
            { module: 'Depósito', ver: true, crear: true, editar: true, eliminar: true, exportar: true, restricted: false },
            { module: 'Recursos Humanos', ver: true, crear: true, editar: true, eliminar: true, exportar: true, restricted: false }
        ],
        'Ventas': [
            { module: 'Ventas', ver: true, crear: true, editar: true, eliminar: false, exportar: true, restricted: false },
            { module: 'Inventario', ver: true, crear: false, editar: false, eliminar: false, exportar: false, restricted: true },
            { module: 'Herramientas', ver: true, crear: false, editar: false, eliminar: false, exportar: false, restricted: true },
            { module: 'Usuarios', ver: false, crear: false, editar: false, eliminar: false, exportar: false, restricted: true },
            { module: 'Finanzas', ver: false, crear: false, editar: false, eliminar: false, exportar: false, restricted: true },
            { module: 'Depósito', ver: true, crear: false, editar: false, eliminar: false, exportar: false, restricted: true },
            { module: 'Recursos Humanos', ver: false, crear: false, editar: false, eliminar: false, exportar: false, restricted: true }
        ],
        'Logística': [
            { module: 'Ventas', ver: true, crear: false, editar: false, eliminar: false, exportar: false, restricted: true },
            { module: 'Inventario', ver: true, crear: true, editar: true, eliminar: false, exportar: true, restricted: false },
            { module: 'Herramientas', ver: false, crear: false, editar: false, eliminar: false, exportar: false, restricted: true },
            { module: 'Usuarios', ver: false, crear: false, editar: false, eliminar: false, exportar: false, restricted: true },
            { module: 'Finanzas', ver: false, crear: false, editar: false, eliminar: false, exportar: false, restricted: true },
            { module: 'Depósito', ver: true, crear: true, editar: true, eliminar: true, exportar: true, restricted: false },
            { module: 'Recursos Humanos', ver: false, crear: false, editar: false, eliminar: false, exportar: false, restricted: true }
        ],
        'Soporte': [
             { module: 'Ventas', ver: true, crear: false, editar: false, eliminar: false, exportar: false, restricted: true },
            { module: 'Inventario', ver: true, crear: false, editar: false, eliminar: false, exportar: false, restricted: true },
            { module: 'Herramientas', ver: true, crear: false, editar: false, eliminar: false, exportar: false, restricted: true },
            { module: 'Usuarios', ver: false, crear: false, editar: false, eliminar: false, exportar: false, restricted: true },
            { module: 'Finanzas', ver: false, crear: false, editar: false, eliminar: false, exportar: false, restricted: true },
            { module: 'Depósito', ver: true, crear: false, editar: false, eliminar: false, exportar: false, restricted: true },
            { module: 'Recursos Humanos', ver: false, crear: false, editar: false, eliminar: false, exportar: false, restricted: true }
        ]
    });

    // 3. Auditoría y Logs
    const [logs, setLogs] = useState([
        { id: 1, user: 'Juan Perez', role: 'Ventas', module: 'Inventario', action: 'Actualizar', detail: 'Editó stock: Taladro Percutor (ID: 452) de 10 a 8.', severity: 'info', time: 'Hace 10 min', ip: '192.168.1.10' },
        { id: 2, user: 'Admin User', role: 'Administrador', module: 'Usuarios', action: 'Crear', detail: 'Creó perfil de usuario: Maria Garcia (Logística).', severity: 'success', time: 'Hace 1 hora', ip: '192.168.1.5' },
        { id: 3, user: 'Maria Garcia', role: 'Logística', module: 'Envíos', action: 'Eliminar', detail: 'Eliminó orden de despacho #442 (Cancelada).', severity: 'warning', time: 'Hace 3 horas', ip: '192.168.1.12' },
        { id: 4, user: 'Sistema', role: 'System', module: 'Seguridad', action: 'Login Fallido', detail: 'Intento de acceso fallido.', severity: 'error', time: 'Ayer, 23:40', ip: '192.168.1.55' },
        { id: 5, user: 'Admin User', role: 'Administrador', module: 'Configuración', action: 'Editar', detail: 'Modificó permisos del rol Ventas.', severity: 'info', time: 'Ayer, 14:30', ip: '192.168.1.5' }
    ]);

    // 4. Papelera
    const [trashUsers, setTrashUsers] = useState([
        { id: 99, name: 'Empleado Anterior', role: 'Ventas', email: 'ex@erp.com', deletedAt: '10/01/2026', avatar: 'EA', deletedBy: 'Admin User' }
    ]);

    // --- MODALES ---
    const [isUserModalOpen, setIsUserModalOpen] = useState(false);
    const [currentUser, setCurrentUser] = useState(null);
    const [isRoleModalOpen, setIsRoleModalOpen] = useState(false);
    const [roleToEdit, setRoleToEdit] = useState(null); // null = creating, string = editing
    const [isDeleteRoleModalOpen, setIsDeleteRoleModalOpen] = useState(false); // Estado para modal de eliminar rol

    // --- LÓGICA DE NEGOCIO ---

    // Gestión de Usuarios
    const handleSaveUser = () => {
        if (!currentUser.name || !currentUser.email) return; 

        if (currentUser.id) {
            // Editar
            setUsers(users.map(u => u.id === currentUser.id ? { ...currentUser, avatar: currentUser.name.substring(0,2).toUpperCase() } : u));
            addLog('Editar', 'Usuarios', `Editó perfil de ${currentUser.name}`);
        } else {
            // Crear
            const newUser = { 
                ...currentUser, 
                id: Date.now(), 
                status: 'active', 
                lastLogin: 'Nunca',
                avatar: currentUser.name.substring(0,2).toUpperCase() 
            };
            setUsers([...users, newUser]);
            addLog('Crear', 'Usuarios', `Creó nuevo usuario: ${currentUser.name}`);
        }
        setIsUserModalOpen(false);
        setCurrentUser(null);
    };

    const handleToggleStatus = (userId) => {
        const user = users.find(u => u.id === userId);
        const newStatus = user.status === 'active' ? 'inactive' : 'active';
        setUsers(users.map(u => u.id === userId ? { ...u, status: newStatus } : u));
        addLog('Actualizar', 'Usuarios', `Cambió estado de ${user.name} a ${newStatus}`);
    };

    const handleDeleteUser = (user) => {
        if(window.confirm(`¿Mover a ${user.name} a la papelera?`)) {
            setTrashUsers([...trashUsers, { ...user, deletedAt: new Date().toLocaleDateString(), deletedBy: 'Admin User' }]);
            setUsers(users.filter(u => u.id !== user.id));
            addLog('Eliminar', 'Usuarios', `Movió a papelera: ${user.name}`);
        }
    };

    const handleRestoreUser = (user) => {
        setUsers([...users, { ...user, status: 'active', deletedAt: undefined, deletedBy: undefined }]);
        setTrashUsers(trashUsers.filter(u => u.id !== user.id));
        addLog('Restaurar', 'Usuarios', `Restauró desde papelera: ${user.name}`);
    };

    const handlePermanentDelete = (user) => {
        if(window.confirm(`¿Eliminar PERMANENTEMENTE a ${user.name}? Esta acción no se puede deshacer.`)) {
            setTrashUsers(trashUsers.filter(u => u.id !== user.id));
            addLog('Eliminar', 'Papelera', `Eliminó permanentemente: ${user.name}`, 'warning');
        }
    };

    // Gestión de Roles
    const openCreateRoleModal = () => {
        setRoleToEdit(null);
        setIsRoleModalOpen(true);
    };

    const openEditRoleModal = () => {
        setRoleToEdit(selectedRoleForPerms);
        setIsRoleModalOpen(true);
    };

    const handleSaveRole = (newRoleName) => {
        if (roleToEdit) {
            // Edit Mode
            if (roleToEdit === newRoleName) {
                 setIsRoleModalOpen(false);
                 return;
            }
            if (roles.includes(newRoleName)) {
                alert('Ya existe un rol con ese nombre');
                return;
            }
            
            // Update roles list
            setRoles(roles.map(r => r === roleToEdit ? newRoleName : r));
            
            // Update permissions object key
            const newPerms = { ...rolePermissions };
            newPerms[newRoleName] = newPerms[roleToEdit];
            delete newPerms[roleToEdit];
            setRolePermissions(newPerms);

            // Update selected role if it was the one being edited
            if (selectedRoleForPerms === roleToEdit) {
                setSelectedRoleForPerms(newRoleName);
            }
            
            // Update users who had this role
            setUsers(users.map(u => u.role === roleToEdit ? { ...u, role: newRoleName } : u));

            addLog('Editar', 'Roles', `Renombró rol ${roleToEdit} a ${newRoleName}`);

        } else {
            // Create Mode
            if (roles.includes(newRoleName)) {
                alert('El rol ya existe');
                return;
            }
            setRoles([...roles, newRoleName]);
            setRolePermissions(prev => ({
                ...prev,
                [newRoleName]: [
                    { module: 'Ventas', ver: false, crear: false, editar: false, eliminar: false, exportar: false, restricted: true },
                    { module: 'Inventario', ver: false, crear: false, editar: false, eliminar: false, exportar: false, restricted: true },
                    { module: 'Herramientas', ver: false, crear: false, editar: false, eliminar: false, exportar: false, restricted: true },
                    { module: 'Usuarios', ver: false, crear: false, editar: false, eliminar: false, exportar: false, restricted: true },
                    { module: 'Finanzas', ver: false, crear: false, editar: false, eliminar: false, exportar: false, restricted: true },
                    { module: 'Depósito', ver: false, crear: false, editar: false, eliminar: false, exportar: false, restricted: true },
                    { module: 'Recursos Humanos', ver: false, crear: false, editar: false, eliminar: false, exportar: false, restricted: true }
                ]
            }));
            setSelectedRoleForPerms(newRoleName);
            addLog('Crear', 'Roles', `Creó nuevo rol: ${newRoleName}`);
        }
        setIsRoleModalOpen(false);
    };

    const handleDeleteRole = () => {
        if (roles.length <= 1) {
            setToast({ message: "Debe existir al menos un rol.", type: 'error' });
            return;
        }
        if (selectedRoleForPerms === 'Administrador') {
            setToast({ message: "No se puede eliminar el rol de Administrador.", type: 'error' });
            return;
        }

        // Check if users are assigned
        const usersWithRole = users.filter(u => u.role === selectedRoleForPerms);
        if (usersWithRole.length > 0) {
            setToast({ message: `No se puede eliminar "${selectedRoleForPerms}" porque hay ${usersWithRole.length} usuarios asignados.`, type: 'error' });
            return;
        }
        
        setIsDeleteRoleModalOpen(true);
    };

    const confirmDeleteRole = () => {
        const roleToDelete = selectedRoleForPerms;
        
        // Remove from roles list
        const newRoles = roles.filter(r => r !== roleToDelete);
        setRoles(newRoles);
        
        // Remove from permissions
        const newPerms = { ...rolePermissions };
        delete newPerms[roleToDelete];
        setRolePermissions(newPerms);
        
        // Select another role
        setSelectedRoleForPerms(newRoles[0]);
        
        addLog('Eliminar', 'Roles', `Eliminó el rol: ${roleToDelete}`);
        setIsDeleteRoleModalOpen(false);
        setToast({ message: `Rol "${roleToDelete}" eliminado correctamente.`, type: 'success' });
    };

    const handlePermissionToggle = (role, moduleIndex, field) => {
        setRolePermissions(prev => {
            const updatedRolePerms = [...prev[role]];
            updatedRolePerms[moduleIndex] = {
                ...updatedRolePerms[moduleIndex],
                [field]: !updatedRolePerms[moduleIndex][field]
            };
            return { ...prev, [role]: updatedRolePerms };
        });
        // Nota: No logueamos cada click para no saturar, idealmente loguear al "Guardar" cambios, pero aquí es inmediato.
    };

    // Helper para Logs
    const addLog = (action, module, detail, severity = 'info') => {
        const newLog = {
            id: Date.now(),
            user: 'Admin User', // Simulado
            role: 'Administrador',
            module,
            action,
            detail,
            severity,
            time: 'Ahora',
            ip: '127.0.0.1'
        };
        setLogs([newLog, ...logs]);
    };

    // --- COMPONENTES INTERNOS ---

    const ProfilesTab = () => {
        const [userSearch, setUserSearch] = useState('');
        
        const filteredUsers = users.filter(u => 
            u.name.toLowerCase().includes(userSearch.toLowerCase()) ||
            u.email.toLowerCase().includes(userSearch.toLowerCase()) ||
            u.role.toLowerCase().includes(userSearch.toLowerCase()) ||
            (u.department && u.department.toLowerCase().includes(userSearch.toLowerCase()))
        );

        return (
            <div className="space-y-6 animate-in fade-in zoom-in-95 duration-300">
                <div className="flex flex-col md:flex-row justify-between items-center gap-4 mb-4">
                    <div>
                        <h3 className={`text-lg font-bold ${darkMode ? 'text-white' : 'text-neutral-800'}`}>Directorio de Usuarios</h3>
                        <p className={`text-sm ${darkMode ? 'text-neutral-400' : 'text-neutral-500'}`}>Gestiona el acceso y los perfiles de los empleados.</p>
                    </div>
                    <div className="flex gap-2 w-full md:w-auto">
                         <div className="relative flex-1 md:w-64">
                            <Search className={`absolute left-3 top-1/2 -translate-y-1/2 ${darkMode ? 'text-neutral-500' : 'text-neutral-400'}`} size={16}/>
                            <input 
                                type="text" 
                                placeholder="Buscar usuario..." 
                                value={userSearch}
                                onChange={(e) => setUserSearch(e.target.value)}
                                className={`w-full pl-9 pr-4 py-2 border rounded-lg text-sm outline-none ${darkMode ? 'bg-neutral-800 border-neutral-700 text-white' : 'bg-white border-neutral-200'}`} 
                            />
                        </div>
                        <button 
                            onClick={() => { setCurrentUser({ name: '', role: 'Ventas', email: '', department: '', employeeId: '', phone: '', location: '' }); setIsUserModalOpen(true); }} 
                            className="px-4 py-2 bg-orange-600 text-white rounded-lg hover:bg-orange-700 flex items-center gap-2 font-medium shadow-lg shadow-orange-500/20 whitespace-nowrap"
                        >
                            <Plus size={18}/> Nuevo Usuario
                        </button>
                    </div>
                </div>

                <div className={`rounded-xl border overflow-hidden ${darkMode ? 'border-neutral-700 bg-neutral-900' : 'border-neutral-200 bg-white'}`}>
                    <table className="w-full text-sm text-left">
                        <thead className={`text-xs uppercase font-semibold ${darkMode ? 'bg-neutral-800 text-neutral-400 border-b border-neutral-700' : 'bg-neutral-50 text-neutral-500 border-b border-neutral-200'}`}>
                            <tr>
                                <th className="px-6 py-4">Usuario</th>
                                <th className="px-6 py-4">Rol / Dept.</th>
                                <th className="px-6 py-4 text-center">Estado</th>
                                <th className="px-6 py-4">Último Acceso</th>
                                <th className="px-6 py-4 text-right">Acciones</th>
                            </tr>
                        </thead>
                        <tbody className={`divide-y ${darkMode ? 'divide-neutral-800' : 'divide-neutral-100'}`}>
                            {filteredUsers.map(user => (
                                <tr key={user.id} className={`group ${darkMode ? 'hover:bg-neutral-800/50' : 'hover:bg-neutral-50'}`}>
                                    <td className="px-6 py-4">
                                        <div className="flex items-center gap-3">
                                            <div className={`w-10 h-10 rounded-full flex items-center justify-center font-bold text-sm ${darkMode ? 'bg-neutral-800 text-neutral-300' : 'bg-orange-50 text-orange-600'}`}>
                                                {user.avatar}
                                            </div>
                                            <div>
                                                <div className={`font-bold ${darkMode ? 'text-white' : 'text-neutral-900'}`}>{user.name}</div>
                                                <div className="text-xs text-neutral-500">{user.email}</div>
                                                <div className="text-xs text-neutral-500">{user.phone}</div>
                                            </div>
                                        </div>
                                    </td>
                                    <td className="px-6 py-4">
                                        <div className={`font-medium ${darkMode ? 'text-neutral-300' : 'text-neutral-700'}`}>{user.role}</div>
                                        <div className="text-xs text-neutral-500">{user.department}</div>
                                    </td>
                                    <td className="px-6 py-4 text-center">
                                        <button 
                                            onClick={() => handleToggleStatus(user.id)}
                                            className={`px-3 py-1 rounded-full text-xs font-bold border transition-all ${
                                                user.status === 'active' 
                                                    ? 'bg-emerald-50 text-emerald-600 border-emerald-100 hover:bg-emerald-100' 
                                                    : 'bg-neutral-50 text-neutral-600 border-neutral-100 hover:bg-neutral-100'
                                            }`}
                                        >
                                            {user.status === 'active' ? 'Activo' : 'Inactivo'}
                                        </button>
                                    </td>
                                    <td className={`px-6 py-4 text-neutral-500`}>{user.lastLogin}</td>
                                    <td className="px-6 py-4 text-right">
                                        <div className="flex justify-end gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                                            <button onClick={() => { setCurrentUser(user); setIsUserModalOpen(true); }} className={`p-1.5 rounded hover:bg-orange-100 hover:text-orange-600 ${darkMode ? 'text-neutral-400 hover:bg-neutral-700' : 'text-neutral-400'}`} title="Editar"><Edit2 size={16}/></button>
                                            <button onClick={() => handleDeleteUser(user)} className={`p-1.5 rounded hover:bg-red-100 hover:text-red-600 ${darkMode ? 'text-neutral-400 hover:bg-neutral-700' : 'text-neutral-400'}`} title="Eliminar"><Trash2 size={16}/></button>
                                        </div>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                    {filteredUsers.length === 0 && <div className="text-center py-10 text-neutral-500">No se encontraron usuarios.</div>}
                </div>
            </div>
        );
    };

    const PermissionsTab = () => {
        const currentPerms = rolePermissions[selectedRoleForPerms] || [];

        return (
            <div className="space-y-6 animate-in fade-in zoom-in-95 duration-300">
                <div className="flex items-center justify-between mb-6">
                    <div className="flex items-center gap-4">
                        <label className={`font-medium ${darkMode ? 'text-neutral-300' : 'text-neutral-700'}`}>Rol a configurar:</label>
                        <div className="flex gap-2">
                            <select 
                                value={selectedRoleForPerms} 
                                onChange={(e) => setSelectedRoleForPerms(e.target.value)} 
                                className={`px-4 py-2 rounded-lg border outline-none cursor-pointer min-w-[200px] ${darkMode ? 'bg-neutral-800 border-neutral-700 text-white' : 'bg-white border-neutral-200 text-neutral-900'}`}
                            >
                                {roles.map(r => <option key={r} value={r}>{r}</option>)}
                            </select>
                            <button onClick={openEditRoleModal} className={`p-2 rounded-lg border flex items-center justify-center hover:bg-orange-50 dark:hover:bg-neutral-700 transition-colors ${darkMode ? 'border-neutral-700 text-neutral-300' : 'border-neutral-200 text-neutral-600'}`} title="Editar Nombre del Rol"><Edit2 size={16}/></button>
                            <button onClick={handleDeleteRole} className={`p-2 rounded-lg border flex items-center justify-center hover:bg-red-50 dark:hover:bg-red-900/20 transition-colors ${darkMode ? 'border-neutral-700 text-red-400' : 'border-neutral-200 text-red-600'}`} title="Eliminar Rol"><Trash2 size={16}/></button>
                            <div className="w-px bg-neutral-300 dark:bg-neutral-700 mx-1"></div>
                            <button onClick={openCreateRoleModal} className={`px-3 py-2 rounded-lg border flex items-center gap-2 hover:bg-orange-50 dark:hover:bg-neutral-700 transition-colors ${darkMode ? 'border-neutral-700 text-neutral-300' : 'border-neutral-200 text-neutral-600'}`} title="Crear Nuevo Rol"><Plus size={16}/> Nuevo</button>
                        </div>
                    </div>
                    <div className={`text-xs px-3 py-1.5 rounded-full border flex items-center gap-2 ${darkMode ? 'bg-blue-900/20 text-blue-300 border-blue-800' : 'bg-blue-50 text-blue-600 border-blue-100'}`}>
                        <ShieldCheck size={14}/> Los cambios se guardan automáticamente
                    </div>
                </div>

                <div className={`rounded-xl border overflow-hidden ${darkMode ? 'border-neutral-700' : 'border-neutral-200'}`}>
                    <table className="w-full text-sm text-left">
                        <thead className={`text-xs uppercase font-semibold ${darkMode ? 'bg-neutral-800 text-neutral-400' : 'bg-neutral-50 text-neutral-500'}`}>
                            <tr>
                                <th className="px-6 py-4">Módulo</th>
                                <th className="px-6 py-4 text-center w-24">Ver</th>
                                <th className="px-6 py-4 text-center w-24">Crear</th>
                                <th className="px-6 py-4 text-center w-24">Editar</th>
                                <th className="px-6 py-4 text-center w-24">Eliminar</th>
                                <th className="px-6 py-4 text-center w-24">Exportar</th>
                                <th className="px-6 py-4 text-center w-32">Restricciones</th>
                            </tr>
                        </thead>
                        <tbody className={`divide-y ${darkMode ? 'divide-neutral-700' : 'divide-neutral-100'}`}>
                            {currentPerms.map((mod, idx) => (
                                <tr key={idx} className={`${darkMode ? 'bg-neutral-900' : 'bg-white'} hover:bg-opacity-50`}>
                                    <td className={`px-6 py-4 font-bold ${darkMode ? 'text-white' : 'text-neutral-800'}`}>
                                        <div className="flex items-center gap-2">{mod.module}</div>
                                    </td>
                                    {['ver', 'crear', 'editar', 'eliminar', 'exportar'].map(action => (
                                        <td key={action} className="px-6 py-4 text-center">
                                            <div className="flex justify-center">
                                                <input 
                                                    type="checkbox" 
                                                    checked={mod[action] || false} 
                                                    onChange={() => handlePermissionToggle(selectedRoleForPerms, idx, action)} 
                                                    className="w-5 h-5 rounded border-gray-300 text-orange-600 focus:ring-orange-500 cursor-pointer accent-orange-600"
                                                />
                                            </div>
                                        </td>
                                    ))}
                                    <td className="px-6 py-4 text-center">
                                        <div className="flex justify-center">
                                            <input 
                                                type="checkbox" 
                                                checked={mod.restricted || false} 
                                                onChange={() => handlePermissionToggle(selectedRoleForPerms, idx, 'restricted')} 
                                                className="w-5 h-5 rounded border-gray-300 text-red-600 focus:ring-red-500 cursor-pointer accent-red-600"
                                            />
                                        </div>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            </div>
        );
    };

    const AuditLogsTab = () => {
        const [logSearch, setLogSearch] = useState('');

        const filteredLogs = logs.filter(log => 
            log.user.toLowerCase().includes(logSearch.toLowerCase()) ||
            log.action.toLowerCase().includes(logSearch.toLowerCase()) ||
            log.module.toLowerCase().includes(logSearch.toLowerCase()) ||
            log.detail.toLowerCase().includes(logSearch.toLowerCase()) ||
            log.role.toLowerCase().includes(logSearch.toLowerCase())
        );

        const handleExportLogs = () => {
            const headers = "ID,Tiempo,Usuario,Rol,Modulo,Accion,Detalle,Severidad,IP\n";
            const rows = filteredLogs.map(l => `${l.id},${l.time},${l.user},${l.role},${l.module},${l.action},"${l.detail.replace(/"/g, '""')}",${l.severity},${l.ip}`).join("\n");
            const blob = new Blob([headers + rows], { type: 'text/csv;charset=utf-8;' });
            const url = window.URL.createObjectURL(blob);
            const a = document.createElement('a');
            a.href = url;
            a.download = `auditoria_logs_${new Date().toISOString().slice(0,10)}.csv`;
            document.body.appendChild(a);
            a.click();
            document.body.removeChild(a);
        };

        return (
            <div className="space-y-4 animate-in fade-in zoom-in-95 duration-300">
                <div className="flex gap-2 mb-4">
                    <div className="relative flex-1">
                        <Search className={`absolute left-3 top-1/2 -translate-y-1/2 ${darkMode ? 'text-neutral-500' : 'text-neutral-400'}`} size={16}/>
                        <input 
                            type="text" 
                            placeholder="Buscar por usuario, acción, módulo..." 
                            className={`w-full pl-9 pr-4 py-2 border rounded-lg text-sm outline-none ${darkMode ? 'bg-neutral-800 border-neutral-700 text-white' : 'bg-white border-neutral-200'}`} 
                            value={logSearch}
                            onChange={(e) => setLogSearch(e.target.value)}
                        />
                    </div>
                    {/* <button className={`px-3 py-2 border rounded-lg flex items-center gap-2 text-sm ${darkMode ? 'border-neutral-700 text-neutral-300' : 'border-neutral-200 text-neutral-600'}`}><Filter size={16}/> Filtrar</button> */}
                    <button onClick={handleExportLogs} className={`px-3 py-2 border rounded-lg flex items-center gap-2 text-sm ${darkMode ? 'border-neutral-700 text-neutral-300' : 'border-neutral-200 text-neutral-600'}`}><Download size={16}/> Exportar CSV</button>
                </div>

                <div className={`rounded-xl border overflow-hidden ${darkMode ? 'border-neutral-700' : 'border-neutral-200'}`}>
                    <table className="w-full text-sm text-left">
                        <thead className={`text-xs uppercase font-semibold ${darkMode ? 'bg-neutral-800 text-neutral-400' : 'bg-neutral-50 text-neutral-500'}`}>
                            <tr>
                                <th className="px-6 py-4">Tiempo</th>
                                <th className="px-6 py-4">Usuario / Rol</th>
                                <th className="px-6 py-4">Acción / Módulo</th>
                                <th className="px-6 py-4">Detalles</th>
                                <th className="px-6 py-4 text-right">IP</th>
                            </tr>
                        </thead>
                        <tbody className={`divide-y ${darkMode ? 'divide-neutral-700' : 'divide-neutral-100'}`}>
                            {filteredLogs.map((log) => (
                                <tr key={log.id} className={`${darkMode ? 'bg-neutral-900 hover:bg-neutral-800/50' : 'bg-white hover:bg-neutral-50'}`}>
                                    <td className={`px-6 py-4 font-mono text-xs ${darkMode ? 'text-neutral-400' : 'text-neutral-500'}`}>{log.time}</td>
                                    <td className="px-6 py-4">
                                        <div className={`font-medium ${darkMode ? 'text-white' : 'text-neutral-900'}`}>{log.user}</div>
                                        <div className="text-xs text-neutral-500">{log.role}</div>
                                    </td>
                                    <td className="px-6 py-4">
                                        <Badge type={log.severity === 'error' ? 'danger' : log.severity === 'warning' ? 'warning' : 'neutral'} darkMode={darkMode}>{log.action}</Badge>
                                        <div className="text-xs text-neutral-500 mt-1">{log.module}</div>
                                    </td>
                                    <td className={`px-6 py-4 ${darkMode ? 'text-neutral-300' : 'text-neutral-700'}`}>{log.detail}</td>
                                    <td className={`px-6 py-4 text-right text-xs ${darkMode ? 'text-neutral-500' : 'text-neutral-400'}`}>{log.ip}</td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                    {filteredLogs.length === 0 && <div className="text-center py-10 text-neutral-500">No se encontraron registros.</div>}
                </div>
            </div>
        );
    };

    const TrashTab = () => (
        <div className="space-y-4 animate-in fade-in zoom-in-95 duration-300">
             <div className={`p-4 rounded-lg border border-l-4 border-l-orange-500 mb-6 ${darkMode ? 'bg-orange-900/10 border-orange-900/30 text-orange-200' : 'bg-orange-50 border-orange-200 text-orange-800'}`}><div className="flex items-center gap-2"><AlertTriangle size={18}/><span className="text-sm font-medium">Los elementos en la papelera se eliminarán permanentemente después de 30 días.</span></div></div>
            {trashUsers.length === 0 ? (<div className="text-center py-12 text-neutral-500 opacity-50 border-2 border-dashed rounded-xl"><Trash2 size={48} className="mx-auto mb-2"/><p>Papelera vacía</p></div>) : (
                <div className="grid gap-3">{trashUsers.map(user => (<Card key={user.id} darkMode={darkMode} className="flex items-center justify-between py-4"><div><h4 className={`font-bold ${darkMode ? 'text-white' : 'text-neutral-900'}`}>{user.name} <span className="text-sm font-normal text-neutral-500">({user.role})</span></h4><p className="text-xs text-neutral-400">Eliminado el: {user.deletedAt} por {user.deletedBy}</p></div><div className="flex gap-2"><button onClick={() => handleRestoreUser(user)} className={`px-3 py-1.5 text-sm font-medium border rounded-lg flex items-center gap-2 transition-colors ${darkMode ? 'border-neutral-600 hover:bg-neutral-700 text-neutral-300' : 'border-neutral-300 hover:bg-neutral-50 text-neutral-700'}`}><RotateCcw size={14}/> Restaurar</button><button onClick={() => handlePermanentDelete(user)} className="px-3 py-1.5 text-sm font-medium bg-red-600 text-white rounded-lg hover:bg-red-700">Eliminar</button></div></Card>))}</div>
            )}
        </div>
    );

    return (
        <div className="space-y-6">
            {/* Header y Navegación Principal */}
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-8">
                <div>
                    <h2 className={`text-3xl font-bold tracking-tight ${darkMode ? 'text-white' : 'text-neutral-900'}`}>Gestión de Usuarios</h2>
                    <p className={`mt-1 ${darkMode ? 'text-neutral-400' : 'text-neutral-500'}`}>Administra perfiles, roles y auditoría del sistema.</p>
                </div>
                <div className={`flex p-1 rounded-xl ${darkMode ? 'bg-neutral-800/50 border border-neutral-700' : 'bg-neutral-100 border border-neutral-200'}`}>
                    <button 
                        onClick={() => setMainTab('config')} 
                        className={`px-4 py-2 rounded-lg text-sm font-bold flex items-center gap-2 transition-all ${mainTab === 'config' ? (darkMode ? 'bg-neutral-700 text-orange-400 shadow-sm' : 'bg-white text-orange-600 shadow-sm') : 'text-neutral-500 hover:text-neutral-700'}`}
                    >
                        <Settings size={16}/> Configuración
                    </button>
                    <button 
                        onClick={() => setMainTab('audit')} 
                        className={`px-4 py-2 rounded-lg text-sm font-bold flex items-center gap-2 transition-all ${mainTab === 'audit' ? (darkMode ? 'bg-neutral-700 text-orange-400 shadow-sm' : 'bg-white text-orange-600 shadow-sm') : 'text-neutral-500 hover:text-neutral-700'}`}
                    >
                        <Shield size={16}/> Auditoría y Logs
                    </button>
                </div>
            </div>

            {/* Sub-Navegación y Contenido */}
            {mainTab === 'config' ? (
                <>
                    <div className={`flex gap-6 border-b ${darkMode ? 'border-neutral-800' : 'border-neutral-200'}`}>
                        <button onClick={() => setConfigTab('profiles')} className={`pb-3 text-sm font-medium border-b-2 transition-all ${configTab === 'profiles' ? 'border-orange-500 text-orange-600' : 'border-transparent text-neutral-500 hover:text-neutral-700'}`}>Perfiles de Trabajo</button>
                        <button onClick={() => setConfigTab('permissions')} className={`pb-3 text-sm font-medium border-b-2 transition-all ${configTab === 'permissions' ? 'border-orange-500 text-orange-600' : 'border-transparent text-neutral-500 hover:text-neutral-700'}`}>Permisos y Roles</button>
                    </div>
                    <div className="mt-6">
                        {configTab === 'profiles' && <ProfilesTab />}
                        {configTab === 'permissions' && <PermissionsTab />}
                    </div>
                </>
            ) : (
                <>
                    <div className={`flex gap-6 border-b ${darkMode ? 'border-neutral-800' : 'border-neutral-200'}`}>
                        <button onClick={() => setAuditTab('logs')} className={`pb-3 text-sm font-medium border-b-2 transition-all ${auditTab === 'logs' ? 'border-orange-500 text-orange-600' : 'border-transparent text-neutral-500 hover:text-neutral-700'}`}>Tabla de Actividad</button>
                        <button onClick={() => setAuditTab('trash')} className={`pb-3 text-sm font-medium border-b-2 transition-all ${auditTab === 'trash' ? 'border-orange-500 text-orange-600' : 'border-transparent text-neutral-500 hover:text-neutral-700'}`}>Papelera</button>
                    </div>
                    <div className="mt-6">
                        {auditTab === 'logs' && <AuditLogsTab />}
                        {auditTab === 'trash' && <TrashTab />}
                    </div>
                </>
            )}

            {/* Modal de Usuario */}
            {isUserModalOpen && (
                <div className="fixed inset-0 z-[80] flex items-center justify-center bg-black/50 backdrop-blur-sm p-4 animate-in fade-in zoom-in-95">
                    <div className={`w-full max-w-md rounded-2xl shadow-2xl p-6 ${darkMode ? 'bg-neutral-900 border border-neutral-800 text-white' : 'bg-white text-neutral-900'}`}>
                        <div className="flex justify-between items-center mb-4"><h3 className="text-lg font-bold">{currentUser?.id ? 'Editar Perfil' : 'Nuevo Perfil'}</h3><button onClick={() => setIsUserModalOpen(false)}><X size={20}/></button></div>
                        <div className="space-y-4">
                            <div><label className="block text-xs font-bold uppercase mb-1 opacity-70">Nombre Completo</label><input type="text" className={`w-full p-2 rounded-lg border outline-none ${darkMode ? 'bg-neutral-800 border-neutral-700' : 'bg-white border-neutral-300'}`} value={currentUser?.name || ''} onChange={e => setCurrentUser({...currentUser, name: e.target.value})} /></div>
                            <div><label className="block text-xs font-bold uppercase mb-1 opacity-70">Email</label><input type="email" className={`w-full p-2 rounded-lg border outline-none ${darkMode ? 'bg-neutral-800 border-neutral-700' : 'bg-white border-neutral-300'}`} value={currentUser?.email || ''} onChange={e => setCurrentUser({...currentUser, email: e.target.value})} /></div>
                            <div><label className="block text-xs font-bold uppercase mb-1 opacity-70">Teléfono</label><input type="tel" className={`w-full p-2 rounded-lg border outline-none ${darkMode ? 'bg-neutral-800 border-neutral-700' : 'bg-white border-neutral-300'}`} value={currentUser?.phone || ''} onChange={e => setCurrentUser({...currentUser, phone: e.target.value})} placeholder="+54 ..."/></div>
                            <div className="grid grid-cols-2 gap-4">
                                <div>
                                    <label className="block text-xs font-bold uppercase mb-1 opacity-70">Rol Asignado</label>
                                    <select className={`w-full p-2 rounded-lg border outline-none ${darkMode ? 'bg-neutral-800 border-neutral-700' : 'bg-white border-neutral-300'}`} value={currentUser?.role || roles[0]} onChange={e => setCurrentUser({...currentUser, role: e.target.value})}>
                                        {roles.map(r => <option key={r} value={r}>{r}</option>)}
                                    </select>
                                </div>
                                <div><label className="block text-xs font-bold uppercase mb-1 opacity-70">ID Empleado</label><input type="text" className={`w-full p-2 rounded-lg border outline-none ${darkMode ? 'bg-neutral-800 border-neutral-700' : 'bg-white border-neutral-300'}`} value={currentUser?.employeeId || ''} onChange={e => setCurrentUser({...currentUser, employeeId: e.target.value})} placeholder="EMP-000"/></div>
                            </div>
                            <div><label className="block text-xs font-bold uppercase mb-1 opacity-70">Departamento</label><input type="text" className={`w-full p-2 rounded-lg border outline-none ${darkMode ? 'bg-neutral-800 border-neutral-700' : 'bg-white border-neutral-300'}`} value={currentUser?.department || ''} onChange={e => setCurrentUser({...currentUser, department: e.target.value})} placeholder="Ej. Ventas"/></div>
                             <div><label className="block text-xs font-bold uppercase mb-1 opacity-70">Ubicación / Oficina</label><input type="text" className={`w-full p-2 rounded-lg border outline-none ${darkMode ? 'bg-neutral-800 border-neutral-700' : 'bg-white border-neutral-300'}`} value={currentUser?.location || ''} onChange={e => setCurrentUser({...currentUser, location: e.target.value})} placeholder="Ej. Buenos Aires"/></div>
                        </div>
                        <div className="flex justify-end gap-2 mt-6 pt-4 border-t border-opacity-10 border-white">
                            <button onClick={() => setIsUserModalOpen(false)} className="px-4 py-2 text-sm font-medium border rounded-lg">Cancelar</button>
                            <button onClick={handleSaveUser} className="px-4 py-2 text-sm font-bold text-white bg-orange-600 rounded-lg hover:bg-orange-700">Guardar Perfil</button>
                        </div>
                    </div>
                </div>
            )}

            {/* Modal de Rol */}
            <RoleModal 
                isOpen={isRoleModalOpen} 
                onClose={() => setIsRoleModalOpen(false)} 
                onSave={handleSaveRole} 
                initialValue={roleToEdit || ''}
                title={roleToEdit ? 'Editar Nombre del Rol' : 'Crear Nuevo Rol'}
                darkMode={darkMode}
            />

            {/* Modal de Confirmación de Eliminación de Rol */}
            <ConfirmModal 
                isOpen={isDeleteRoleModalOpen}
                onClose={() => setIsDeleteRoleModalOpen(false)}
                onConfirm={confirmDeleteRole}
                title="Eliminar Rol"
                message={`¿Estás seguro de que deseas eliminar el rol "${selectedRoleForPerms}"? Esta acción no se puede deshacer.`}
                darkMode={darkMode}
            />
        </div>
    );
};

export const GeneralMetricsView = ({ darkMode }) => {
    const [timeRange, setTimeRange] = useState('weekly');
    const [showSalesModal, setShowSalesModal] = useState(false); // Estado para el modal

    // Datos Ficticios para Simular Dinamismo (HORA POR HORA en daily)
    const chartDataMap = {
        daily: {
            title: 'Ventas de Hoy (Por Hora)',
            avgText: 'Promedio por hora: 12 ventas',
            labels: Array.from({length: 24}, (_, i) => `${i.toString().padStart(2, '0')}:00`), // 00:00 a 23:00
            values: [5, 3, 2, 1, 0, 0, 2, 8, 15, 25, 35, 45, 60, 55, 40, 45, 50, 65, 85, 70, 50, 40, 30, 15] // Datos simulados 24h
        },
        weekly: {
            title: 'Ventas de la Semana',
            avgText: 'Promedio diario: 67 ventas',
            labels: ['Lun', 'Mar', 'Mié', 'Jue', 'Vie', 'Sáb', 'Dom'],
            values: [45, 60, 75, 50, 80, 95, 70]
        },
        monthly: {
            title: 'Ventas del Mes',
            avgText: 'Promedio diario: 72 ventas',
            labels: ['1', '5', '10', '15', '20', '25', '30'],
            values: [60, 75, 50, 85, 90, 65, 80]
        },
        yearly: {
            title: 'Ventas del Año',
            avgText: 'Promedio mensual: 2100 ventas',
            labels: ['Ene', 'Feb', 'Mar', 'Abr', 'May', 'Jun', 'Jul', 'Ago', 'Sep', 'Oct', 'Nov', 'Dic'],
            values: [40, 50, 45, 70, 65, 80, 90, 75, 60, 85, 95, 100]
        }
    };

    const currentData = chartDataMap[timeRange];

    // Generamos más datos para probar la paginación (simulamos 30 productos con SKU y Conversión)
    const allProducts = useMemo(() => {
        const base = [
            { name: 'Taladro Percutor', sold: 120, revenue: '$450.000', trend: 12, sku: 'TAL-001', conversion: 4.5 },
            { name: 'Set de Llaves', sold: 85, revenue: '$120.000', trend: 5, sku: 'SET-002', conversion: 3.2 },
            { name: 'Lijadora Orbital', sold: 60, revenue: '$180.000', trend: 8, sku: 'LIJ-003', conversion: 2.8 },
            { name: 'Amoladora Angular', sold: 55, revenue: '$210.000', trend: -2, sku: 'AMO-004', conversion: 1.9 },
            { name: 'Sierra Circular', sold: 48, revenue: '$320.000', trend: 15, sku: 'SIE-005', conversion: 5.1 },
            { name: 'Compresor de Aire', sold: 30, revenue: '$150.000', trend: 4, sku: 'COM-006', conversion: 2.1 },
            { name: 'Juego de Destornilladores', sold: 25, revenue: '$45.000', trend: 1, sku: 'DST-007', conversion: 6.0 },
            { name: 'Nivel Láser', sold: 20, revenue: '$80.000', trend: 10, sku: 'NIV-008', conversion: 3.5 },
        ];
        // Rellenar con datos genéricos
        for (let i = 9; i <= 35; i++) {
            base.push({
                name: `Herramienta Genérica #${i}`,
                sold: Math.floor(Math.random() * 40) + 1,
                revenue: `$${(Math.floor(Math.random() * 50) + 10) * 1000}`,
                trend: Math.floor(Math.random() * 20) - 10,
                sku: `GEN-${i.toString().padStart(3, '0')}`,
                // Conversion as a number now
                conversion: parseFloat((Math.random() * 5).toFixed(1)) 
            });
        }
        return base.sort((a, b) => b.sold - a.sold); // Ordenar por ventas
    }, []);

    // Top 3 para la vista previa en la tarjeta
    const topProductsPreview = allProducts.slice(0, 3);

    // Datos de Canales Actualizados
    const channels = [
        { name: 'MercadoLibre', val: 65, color: 'bg-yellow-400', isLeader: true },
        { name: 'TiendaNube', val: 25, color: 'bg-blue-500' },
        { name: 'Amazon', val: 10, color: 'bg-orange-500' },
    ];

    const kpis = [
        { title: "Ganancias Totales", value: "$450.000", change: "+12%", trend: "up" }, // Nuevo primer item
        { title: "Ticket Promedio", value: "$15.400", change: "+5%", trend: "up" },
        { title: "Tasa Conversión", value: "3.2%", change: "+0.4%", trend: "up" },
        { title: "Devoluciones", value: "1.5%", change: "-0.2%", trend: "down" },
    ];

    // Total de ventas (simulado)
    const totalSalesAmount = "$1.250.000";

    return (
        <div className="space-y-6 animate-in fade-in zoom-in-95 duration-300">
            {/* Header KPI Cards */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                {kpis.map((kpi, idx) => (
                    <Card key={idx} darkMode={darkMode} className="p-4 flex flex-col justify-between h-full">
                        <div className="flex justify-between items-start mb-2">
                            <span className="text-sm text-neutral-500">{kpi.title}</span>
                            <span className={`text-xs font-bold px-2 py-0.5 rounded-full flex items-center gap-1 ${
                                kpi.trend === 'up' ? 'bg-emerald-50 text-emerald-600 dark:bg-emerald-900/30 dark:text-emerald-400' : 
                                kpi.trend === 'down' ? 'bg-blue-50 text-blue-600 dark:bg-blue-900/30 dark:text-blue-400' : // Blue for reduction in returns (good)
                                'bg-neutral-50 text-neutral-600 dark:bg-neutral-800 dark:text-neutral-400'
                            }`}>
                                {kpi.trend === 'up' && <ArrowUpRight size={10}/>}
                                {kpi.trend === 'down' && <ArrowDownRight size={10}/>}
                                {kpi.change}
                            </span>
                        </div>
                        <div className={`text-2xl font-bold ${darkMode ? 'text-white' : 'text-neutral-800'}`}>{kpi.value}</div>
                    </Card>
                ))}
            </div>

            {/* Main Charts Area (REORDENADO: Canales a la izquierda, Gráfico grande a la derecha) */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                
                {/* Left Column: Channels & Top Products */}
                <div className="space-y-6">
                    {/* Channel Breakdown (MEJORADO) */}
                    <Card darkMode={darkMode}>
                        <div className="mb-6">
                            <h4 className={`text-sm font-medium uppercase tracking-wider mb-3 ${darkMode ? 'text-neutral-400' : 'text-neutral-500'}`}>Distribución de Ventas</h4>
                            
                            {/* Total del Mes en recuadro */}
                            <div className={`p-4 rounded-xl border flex items-center justify-between ${darkMode ? 'bg-neutral-900/50 border-neutral-700' : 'bg-neutral-50 border-neutral-100'}`}>
                                <div>
                                    <span className={`text-xs font-semibold uppercase tracking-wide block mb-1 ${darkMode ? 'text-neutral-500' : 'text-neutral-400'}`}>Total del Mes</span>
                                    <span className={`text-2xl font-bold ${darkMode ? 'text-white' : 'text-neutral-900'}`}>{totalSalesAmount}</span>
                                </div>
                                <div className={`p-2 rounded-lg ${darkMode ? 'bg-neutral-800 text-emerald-500' : 'bg-white text-emerald-600 shadow-sm'}`}>
                                    <TrendingUp size={20} />
                                </div>
                            </div>
                        </div>

                        <div className="space-y-6">
                            {channels.map((ch, i) => (
                                <div key={i} className="relative">
                                    <div className="flex justify-between items-end mb-2">
                                        <div className="flex flex-col">
                                            <div className="flex items-center gap-2 mb-0.5">
                                                <span className={`font-bold ${darkMode ? 'text-neutral-200' : 'text-neutral-700'}`}>{ch.name}</span>
                                                {ch.isLeader && (
                                                    <span className="flex items-center gap-1 text-[10px] font-bold text-amber-600 bg-amber-50 dark:bg-amber-900/30 dark:text-amber-400 px-2 py-0.5 rounded-full border border-amber-100 dark:border-amber-800 shadow-sm animate-pulse">
                                                        <Trophy size={10}/> Líder
                                                    </span>
                                                )}
                                            </div>
                                            <span className={`text-xs ${darkMode ? 'text-neutral-500' : 'text-neutral-400'}`}>
                                                {ch.isLeader 
                                                    ? `${ch.val}% del volumen total de ventas` 
                                                    : `Representa el ${ch.val}% de las ventas`}
                                            </span>
                                        </div>
                                        <span className={`text-lg font-bold ${darkMode ? 'text-white' : 'text-neutral-800'}`}>{ch.val}%</span>
                                    </div>
                                    {/* Barra de progreso mejorada */}
                                    <div className={`h-3 w-full rounded-full overflow-hidden ${darkMode ? 'bg-neutral-700 shadow-inner' : 'bg-neutral-100 shadow-inner'}`}>
                                        <div 
                                            className={`h-full rounded-full ${ch.color} transition-all duration-1000 ease-out relative`} 
                                            style={{ width: `${ch.val}%` }}
                                        >
                                            <div className="absolute inset-0 bg-white/20"></div> {/* Brillo */}
                                        </div>
                                    </div>
                                </div>
                            ))}
                        </div>
                    </Card>

                    {/* Top Products - Botón Modificado */}
                    <Card darkMode={darkMode}>
                        <div className="flex justify-between items-center mb-4">
                            <h4 className={`font-bold ${darkMode ? 'text-white' : 'text-neutral-800'}`}>Más Vendidos</h4>
                            <button 
                                onClick={() => setShowSalesModal(true)} 
                                className={`p-2 rounded-lg transition-colors bg-orange-600 text-white hover:bg-orange-700 shadow-md shadow-orange-500/20`}
                                title="Ver detalles completos"
                            >
                                <ArrowUpRight size={16}/>
                            </button>
                        </div>
                        <div className="space-y-4">
                            {topProductsPreview.map((prod, i) => (
                                <div key={i} className="flex items-center gap-3 group">
                                    <div className={`w-8 h-8 rounded-lg flex items-center justify-center font-bold text-xs ${i===0 ? 'bg-amber-50 text-amber-600' : (darkMode ? 'bg-neutral-800 text-neutral-400' : 'bg-neutral-50 text-neutral-500')}`}>
                                        {i+1}
                                    </div>
                                    <div className="flex-1 min-w-0">
                                        <p className={`text-sm font-medium truncate ${darkMode ? 'text-neutral-200' : 'text-neutral-800'}`}>{prod.name}</p>
                                        <p className="text-xs text-neutral-500">{prod.sold} unidades</p>
                                    </div>
                                    <div className={`text-sm font-bold ${darkMode ? 'text-emerald-400' : 'text-emerald-600'}`}>
                                        {prod.revenue}
                                    </div>
                                </div>
                            ))}
                        </div>
                    </Card>
                </div>

                {/* Sales Chart (Dynamic) - Ahora a la derecha - ONDAS SUAVES */}
                <div className="lg:col-span-2">
                    <Card darkMode={darkMode} className="h-full flex flex-col">
                        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center mb-8 gap-4">
                            <div>
                                <h3 className={`font-bold text-lg ${darkMode ? 'text-white' : 'text-neutral-800'}`}>{currentData.title}</h3>
                                <p className="text-sm text-neutral-500 flex items-center gap-1 mt-1">
                                    <span className="w-2 h-2 rounded-full bg-orange-500"></span> {currentData.avgText}
                                </p>
                            </div>
                            <select 
                                value={timeRange} 
                                onChange={(e) => setTimeRange(e.target.value)}
                                className={`text-sm border rounded px-3 py-1.5 outline-none cursor-pointer ${darkMode ? 'bg-neutral-900 border-neutral-700 text-neutral-300 hover:bg-neutral-800' : 'bg-white border-neutral-200 text-neutral-600 hover:bg-neutral-50'}`}
                            >
                                <option value="daily">Hoy (Horas)</option>
                                <option value="weekly">Esta Semana</option>
                                <option value="monthly">Este Mes</option>
                                <option value="yearly">Este Año</option>
                            </select>
                        </div>
                        
                        {/* WAVE CHART COMPONENT */}
                        <WaveChart 
                            data={currentData.values} 
                            labels={currentData.labels}
                            darkMode={darkMode}
                        />
                    </Card>
                </div>
            </div>

            {/* Modal de Detalle de Ventas */}
            <SalesDetailModal 
                isOpen={showSalesModal} 
                onClose={() => setShowSalesModal(false)} 
                darkMode={darkMode} 
                products={allProducts}
            />
        </div>
    );
};

// 5. Dashboard de Herramientas (ACTUALIZADO: Sin Backups)
export const ToolsDashboard = ({ setTab, darkMode }) => {
    const activeChannels = 6; 
    const ecomMetrics = [
        { title: "Trabajadores en Línea", value: "4", icon: <Users/>, color: "emerald", subtext: "Activos ahora" },
        { title: "Ventas del Mes", value: "245", icon: <ShoppingBag/>, color: "orange", subtext: "Órdenes concretadas" },
        { title: "Canales Activos", value: (<div className="flex items-center gap-3"><div className={`w-4 h-4 rounded-full transition-all duration-500 ${activeChannels > 0 ? 'bg-emerald-500 shadow-[0_0_12px_rgba(16,185,129,0.6)]' : 'bg-red-500 shadow-[0_0_12px_rgba(239,68,68,0.6)]'}`}></div><span>{activeChannels}</span></div>), icon: <Globe/>, color: "blue", subtext: activeChannels > 0 ? "Tiendas sincronizadas" : "Sin conexión" },
        { title: "Canal Líder", value: <span className="text-xl md:text-2xl truncate block" title="MercadoLibre">MercadoLibre</span>, icon: <TrendingUp/>, color: "purple", subtext: "65% del volumen" }
    ];

    return (
        <div className="space-y-8 animate-in fade-in zoom-in-95 duration-300">
            <div>
                <div className="flex items-center gap-3 mb-4"><div className={`p-2 rounded-lg ${darkMode ? 'bg-neutral-800 text-orange-500' : 'bg-orange-50 text-orange-600'}`}><LayoutGrid size={20} /></div><h3 className={`text-lg font-bold ${darkMode ? 'text-white' : 'text-neutral-800'}`}>Tablero Principal</h3></div>
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">{ecomMetrics.map((metric, i) => (<MinimalStatCard key={i} title={metric.title} value={metric.value} icon={metric.icon} darkMode={darkMode} color={metric.color} />))}</div>
            </div>
            <div className="border-t border-neutral-200 dark:border-neutral-800 my-2"></div>
            <div>
                <div className="flex items-center gap-3 mb-4"><div className={`p-2 rounded-lg ${darkMode ? 'bg-neutral-800 text-orange-500' : 'bg-orange-50 text-orange-600'}`}><Wrench size={20} /></div><h3 className={`text-lg font-bold ${darkMode ? 'text-white' : 'text-neutral-800'}`}>Herramientas</h3></div>
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                    <button onClick={() => setTab('ean')} className={`p-6 rounded-2xl border text-left group transition-all hover:-translate-y-1 hover:shadow-md ${darkMode ? 'bg-neutral-800 border-neutral-700 hover:border-orange-500' : 'bg-white border-neutral-200 hover:border-orange-200'}`}><div className="w-12 h-12 rounded-xl bg-orange-600 text-white flex items-center justify-center mb-4 group-hover:scale-110 transition-transform"><Barcode size={24}/></div><h4 className={`font-bold mb-1 ${darkMode ? 'text-white' : 'text-neutral-800'}`}>Generador EAN</h4><p className="text-sm text-neutral-500">Crear códigos de barra únicos.</p></button>
                    <button onClick={() => setTab('calculator')} className={`p-6 rounded-2xl border text-left group transition-all hover:-translate-y-1 hover:shadow-md ${darkMode ? 'bg-neutral-800 border-neutral-700 hover:border-orange-500' : 'bg-white border-neutral-200 hover:border-orange-200'}`}><div className="w-12 h-12 rounded-xl bg-emerald-600 text-white flex items-center justify-center mb-4 group-hover:scale-110 transition-transform"><Calculator size={24}/></div><h4 className={`font-bold mb-1 ${darkMode ? 'text-white' : 'text-neutral-800'}`}>Calculadora Rentabilidad</h4><p className="text-sm text-neutral-500">Márgenes, IVA y costos.</p></button>
                    <button onClick={() => setTab('notes')} className={`p-6 rounded-2xl border text-left group transition-all hover:-translate-y-1 hover:shadow-md ${darkMode ? 'bg-neutral-800 border-neutral-700 hover:border-orange-500' : 'bg-white border-neutral-200 hover:border-orange-200'}`}><div className="w-12 h-12 rounded-xl bg-purple-600 text-white flex items-center justify-center mb-4 group-hover:scale-110 transition-transform"><StickyNote size={24}/></div><h4 className={`font-bold mb-1 ${darkMode ? 'text-white' : 'text-neutral-800'}`}>Organizador Tareas</h4><p className="text-sm text-neutral-500">Tablero Kanban</p></button>
                </div>
            </div>
        </div>
    );
};

// --- LAYOUT PRINCIPAL (Basado en el código del usuario) ---

function NavItem({ icon, label, active, onClick, expanded, darkMode }) { return <button onClick={onClick} className={`w-full flex items-center gap-3 px-4 py-3 transition-colors relative group ${active ? 'bg-orange-600/10 text-orange-600 border-r-2 border-orange-600' : darkMode ? 'text-neutral-400 hover:bg-neutral-800 hover:text-white' : 'text-neutral-500 hover:bg-neutral-100 hover:text-neutral-900'}`}><span className={active ? 'text-orange-600' : 'group-hover:text-current'}>{icon}</span>{expanded && <span className="text-sm font-medium">{label}</span>}</button>; }
function NavGroup({ icon, label, isOpen, onToggle, children, expanded, darkMode }) { if (!expanded) return <NavItem icon={icon} label={label} onClick={onToggle} expanded={false} darkMode={darkMode} />; return <div className="space-y-1"><button onClick={onToggle} className={`w-full flex items-center justify-between px-4 py-3 transition-colors ${darkMode ? 'text-neutral-300 hover:bg-neutral-800' : 'text-neutral-600 hover:bg-neutral-50'} ${isOpen ? (darkMode ? 'bg-neutral-800/50' : 'bg-neutral-50') : ''}`}><div className="flex items-center gap-3"><span className="text-orange-500">{icon}</span><span className="text-sm font-bold">{label}</span></div>{isOpen ? <ChevronDown size={16} /> : <ChevronRight size={16} />}</button>{isOpen && <div className={darkMode ? 'bg-black/20 pb-2' : 'bg-neutral-50/50 pb-2'}>{children}</div>}</div>; }
function SubNavItem({ label, active, onClick, icon, darkMode }) { return <button onClick={onClick} className={`w-full flex items-center justify-between pl-12 pr-4 py-2 text-sm transition-colors ${active ? 'font-medium bg-orange-600/10 border-r-2 border-orange-600 text-orange-700' : darkMode ? 'text-neutral-500 hover:text-neutral-300 hover:bg-neutral-800' : 'text-neutral-500 hover:text-neutral-800 hover:bg-neutral-100'} ${active && darkMode ? 'text-orange-400' : ''}`}><span className="flex items-center gap-2">{icon} {label}</span></button>; }

export default function ToolsApp({ onBackToDeposito }) {
  const [activeTab, setActiveTab] = useState('dashboard');
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [toolsMenuOpen, setToolsMenuOpen] = useState(true);
  const [darkMode, setDarkMode] = useState(false);
  const [toast, setToast] = useState(null);

  const renderContent = () => {
      const props = { darkMode, setToast }; // Pasar setToast a las vistas
      switch (activeTab) {
          case 'dashboard': return <ToolsDashboard setTab={setActiveTab} {...props} />;
          case 'metrics': return <GeneralMetricsView {...props} />; 
          case 'ean': return <EanGeneratorView {...props} />;
          case 'calculator': return <ProfitCalculatorView {...props} />;
          case 'notes': return <KanbanBoardView {...props} />;
          case 'users': return <UserManagementView {...props} />; 
          default: return <ToolsDashboard setTab={setActiveTab} {...props} />;
      }
  };

  const getPageTitle = (tab) => {
      const titles = { 
          'dashboard': 'Tablero Principal',
          'metrics': 'Métricas Generales',
          'ean': 'Generador de EAN', 
          'calculator': 'Calculadora de Rentabilidad', 
          'notes': 'Tareas', 
          'users': 'Gestión de Usuarios' 
      };
      return titles[tab] || 'Herramientas';
  };

  return (
    <div className={`flex h-screen font-sans overflow-hidden transition-colors duration-300 ${darkMode ? 'bg-neutral-900 text-neutral-100' : 'bg-neutral-100 text-neutral-800'}`}>
      <GlobalStyles darkMode={darkMode} />
      <aside className={`${sidebarOpen ? 'w-72' : 'w-20'} transition-all duration-300 flex flex-col shadow-xl z-20 border-r ${darkMode ? 'bg-black border-neutral-800 text-neutral-400' : 'bg-white border-neutral-200 text-neutral-600'}`}>
        <div className={`p-4 flex items-center justify-between border-b h-16 ${darkMode ? 'border-neutral-800' : 'border-neutral-100'}`}>
          {sidebarOpen && <div className="flex items-center gap-2"><div className="w-8 h-8 bg-orange-600 rounded-lg flex items-center justify-center font-bold text-white shadow-lg"><Settings size={20}/></div><span className={`text-lg font-bold ${darkMode ? 'text-white' : 'text-neutral-800'}`}>ERP <span className="text-orange-500">Tools</span></span></div>}
          <button onClick={() => setSidebarOpen(!sidebarOpen)} className="p-1.5 hover:bg-opacity-10 hover:bg-gray-500 rounded">{sidebarOpen ? <X size={20} /> : <Menu size={20} />}</button>
        </div>
        <nav className="flex-1 py-6 space-y-2 overflow-y-auto custom-scrollbar">
            <NavGroup icon={<Settings size={20} />} label="Herramientas" expanded={sidebarOpen} isOpen={toolsMenuOpen} onToggle={() => setToolsMenuOpen(!toolsMenuOpen)} darkMode={darkMode}>
                <SubNavItem label="Tablero Principal" active={activeTab === 'dashboard'} onClick={() => setActiveTab('dashboard')} icon={<LayoutGrid size={14} />} darkMode={darkMode} />
                <SubNavItem label="Métricas" active={activeTab === 'metrics'} onClick={() => setActiveTab('metrics')} icon={<BarChart3 size={14} />} darkMode={darkMode} />
                <SubNavItem label="Generador EAN" active={activeTab === 'ean'} onClick={() => setActiveTab('ean')} icon={<Barcode size={14}/>} darkMode={darkMode} />
                <SubNavItem label="Calculadora" active={activeTab === 'calculator'} onClick={() => setActiveTab('calculator')} icon={<Calculator size={14} />} darkMode={darkMode} />
                <SubNavItem label="Tareas" active={activeTab === 'notes'} onClick={() => setActiveTab('notes')} icon={<StickyNote size={14} />} darkMode={darkMode} />
                <SubNavItem label="Gestión de Usuarios" active={activeTab === 'users'} onClick={() => setActiveTab('users')} icon={<UserCog size={14} />} darkMode={darkMode} />
            </NavGroup>
        </nav>
        <div className={`p-4 border-t ${darkMode ? 'border-neutral-800 bg-neutral-900' : 'border-neutral-200 bg-neutral-50'}`}>
            {sidebarOpen && (
                <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-full bg-orange-100 flex items-center justify-center text-orange-600 font-bold">A</div>
                    <div className="flex-1 overflow-hidden">
                        <p className={`text-sm font-medium truncate ${darkMode ? 'text-neutral-200' : 'text-neutral-700'}`}>Admin User</p>
                        <p className="text-xs text-neutral-500 truncate">Soporte Técnico</p>
                    </div>
                </div>
            )}
        </div>
      </aside>

      <main className={`flex-1 flex flex-col h-screen overflow-hidden ${darkMode ? 'bg-neutral-900' : 'bg-neutral-50'}`}>
        <header className={`h-16 border-b flex items-center justify-between px-6 shadow-sm z-10 transition-colors ${darkMode ? 'bg-neutral-800 border-neutral-700' : 'bg-white border-neutral-200'}`}>
          <div className="flex items-center gap-4">
            <span className={`px-4 py-1.5 rounded-full text-sm font-bold capitalize border transition-colors ${darkMode ? 'bg-orange-500/20 text-orange-400 border-orange-500/30' : 'bg-orange-50 text-orange-600 border-orange-100'}`}>
                {getPageTitle(activeTab)}
            </span>
          </div>
          <div className="flex items-center gap-4">
              <button onClick={() => setDarkMode(!darkMode)} className={`p-2 rounded-full transition-colors ${darkMode ? 'hover:bg-neutral-700 bg-neutral-800 text-yellow-400' : 'hover:bg-neutral-200 bg-neutral-100 text-neutral-600'}`}>{darkMode ? <Sun size={20} /> : <Moon size={20} />}</button>
          </div>
        </header>
        <div className="flex-1 overflow-auto p-6 relative custom-scrollbar"><div className="max-w-7xl mx-auto pb-10">{renderContent()}</div></div>
        {toast && <Toast message={toast.message} type={toast.type} onClose={() => setToast(null)} darkMode={darkMode} />}
      </main>
    </div>
  );
}