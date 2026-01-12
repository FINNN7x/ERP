import React, { useState } from 'react';
import { Search, Filter, CheckCircle2, AlertCircle, ChevronDown, Check, X } from 'lucide-react';

// --- DATOS DE EJEMPLO ---
const INITIAL_INTEGRATIONS = [
    { id: 'mercadolibre', name: 'Mercado Libre', initials: 'ME', logo: 'https://http2.mlstatic.com/frontend-assets/ui-navigation/5.18.9/mercadolibre/logo__small.png', category: 'marketplace', status: 'disconnected', lastSync: null, description: 'Sincroniza stock, precios y gestiona tus ventas de MeLi directamente.' },
    { id: 'tiendanube', name: 'Tienda Nube', initials: 'TI', logo: 'https://www.google.com/s2/favicons?domain=tiendanube.com&sz=128', category: 'ecommerce', status: 'disconnected', lastSync: null, description: 'Conecta tu tienda online líder en LATAM.' },
    { id: 'fravega', name: 'Frávega Marketplace', initials: 'FR', logo: 'https://www.google.com/s2/favicons?domain=fravega.com&sz=128', category: 'marketplace', status: 'disconnected', lastSync: null, description: 'Publica y gestiona tus productos en uno de los retailers más grandes.' },
    { id: 'shellbox', name: 'Shell Marketplace', initials: 'SH', logo: 'https://www.google.com/s2/favicons?domain=shell.com.ar&sz=128', category: 'marketplace', status: 'disconnected', lastSync: null, description: 'Integra tu catálogo con el ecosistema de beneficios Shell.' },
    { id: 'falabella', name: 'Falabella', initials: 'FA', logo: 'https://www.google.com/s2/favicons?domain=falabella.com.ar&sz=128', category: 'marketplace', status: 'connected', lastSync: 'Hace 5 min', description: 'Integra tu catálogo con el marketplace líder de Latinoamérica.' },
    { id: 'amazon', name: 'Amazon', initials: 'AM', logo: 'https://www.google.com/s2/favicons?domain=amazon.com&sz=128', category: 'marketplace', status: 'disconnected', lastSync: null, description: 'Vende en Amazon globalmente. Gestión de FBA y FBM centralizada.' },
    { id: 'shopify', name: 'Shopify', initials: 'SH', logo: 'https://www.google.com/s2/favicons?domain=shopify.com&sz=128', category: 'ecommerce', status: 'disconnected', lastSync: null, description: 'La plataforma de comercio global.' },
    { id: 'correoargentino', name: 'Correo Argentino', initials: 'CO', logo: 'https://unavatar.io/twitter/CorreoOficialSA', category: 'logistics', status: 'disconnected', lastSync: null, description: 'Generación de etiquetas de envío y tracking automático.' },
    { id: 'andreani', name: 'Andreani', initials: 'AN', logo: '/andreani.jpg', category: 'logistics', status: 'disconnected', lastSync: null, description: 'Gestión logística integral para tus envíos.' },
    { id: 'oca', name: 'OCA', initials: 'OC', logo: 'https://www.google.com/s2/favicons?domain=oca.com.ar&sz=128', category: 'logistics', status: 'disconnected', lastSync: null, description: 'Envíos de paquetería con cobertura nacional.' },
    { id: 'nexoflex', name: 'NexoFlex', initials: 'NE', logo: 'https://www.google.com/s2/favicons?domain=nexoflex.com.ar&sz=128', category: 'logistics', status: 'disconnected', lastSync: null, description: 'Logística inteligente con entrega en el día.' },
    { id: 'moova', name: 'Moova', initials: 'MO', logo: 'https://www.google.com/s2/favicons?domain=moova.io&sz=128', category: 'logistics', status: 'disconnected', lastSync: null, description: 'Tecnología de última milla para envíos rápidos.' },
];

const CATEGORIES = [
    { id: 'all', label: 'Todas' },
    { id: 'marketplace', label: 'Marketplaces' },
    { id: 'ecommerce', label: 'E-commerce' },
    { id: 'logistics', label: 'Logística' },
];

// --- COMPONENTES AUXILIARES ---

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

const StatusBadge = ({ status, lastSync, darkMode }) => {
    const styles = {
        connected: { 
            bg: 'bg-green-100', text: 'text-green-700', 
            darkBg: 'bg-green-900/30', darkText: 'text-green-400', 
            icon: CheckCircle2, label: 'Conectado', border: 'border-green-200 dark:border-green-800'
        },
        disconnected: { 
            bg: 'bg-gray-100', text: 'text-gray-500', 
            darkBg: 'bg-neutral-800', darkText: 'text-neutral-400', 
            icon: null, label: 'Desconectado', border: 'border-gray-200 dark:border-neutral-700'
        },
        error: { 
            bg: 'bg-red-50', text: 'text-red-600', 
            darkBg: 'bg-red-900/20', darkText: 'text-red-400', 
            icon: AlertCircle, label: 'Error', border: 'border-red-100 dark:border-red-800'
        }
    };

    const config = styles[status] || styles.disconnected;
    const Icon = config.icon;

    return (
        <div className="flex flex-col items-end">
            <span className={`inline-flex items-center gap-1 px-3 py-1 rounded-full text-xs font-semibold border ${darkMode ? `${config.darkBg} ${config.darkText} ${config.border}` : `${config.bg} ${config.text} ${config.border}`}`}>
                {Icon && <Icon size={12} className="stroke-[2.5]" />}
                {config.label}
            </span>
            {status === 'connected' && lastSync && (
                <span className={`text-[10px] mt-1 ${darkMode ? 'text-neutral-500' : 'text-gray-400'}`}>
                    Sinc: {lastSync}
                </span>
            )}
        </div>
    );
};

const IntegrationCard = ({ integration, darkMode, onConnect, onConfigure }) => {
    return (
        <div className={`p-6 rounded-2xl border flex flex-col h-full transition-all duration-200 hover:shadow-lg ${darkMode ? 'bg-neutral-800 border-neutral-700 hover:border-neutral-600' : 'bg-white border-gray-100 shadow-sm hover:shadow-md'}`}>
            
            {/* Top Row: Icon Box & Status */}
            <div className="flex justify-between items-start mb-6">
                <div className={`w-14 h-14 rounded-xl flex items-center justify-center text-xl font-bold overflow-hidden ${!integration.logo ? (darkMode ? 'bg-neutral-700 text-neutral-300' : 'bg-gray-100 text-gray-600') : 'bg-white border border-gray-100'}`}>
                    {integration.logo ? (
                        <img src={integration.logo} alt={integration.name} className="w-12 h-12 object-contain" />
                    ) : (
                        integration.initials
                    )}
                </div>
                <StatusBadge status={integration.status} lastSync={integration.lastSync} darkMode={darkMode} />
            </div>

            {/* Middle: Title & Description */}
            <div className="mb-6 flex-1">
                <h3 className={`font-bold text-lg mb-2 ${darkMode ? 'text-white' : 'text-gray-900'}`}>{integration.name}</h3>
                <p className={`text-sm leading-relaxed ${darkMode ? 'text-neutral-400' : 'text-gray-500'}`}>{integration.description}</p>
            </div>

            {/* Bottom: Docs & Action Button */}
            <div className="flex items-center justify-end mt-auto pt-2">
                {integration.status === 'connected' ? (
                    <button 
                        onClick={() => onConfigure(integration)}
                        className={`py-2 px-5 rounded-lg text-sm font-bold border transition-colors ${darkMode ? 'border-neutral-600 hover:bg-neutral-700 text-white' : 'border-gray-200 hover:bg-gray-50 text-gray-800'}`}
                    >
                        Configurar
                    </button>
                ) : (
                    <button 
                        onClick={() => onConnect(integration)}
                        className="py-2 px-6 rounded-lg text-sm font-bold bg-orange-600 text-white hover:bg-orange-700 shadow-sm transition-colors"
                    >
                        Conectar
                    </button>
                )}
            </div>
        </div>
    );
};

export default function IntegrationsView({ darkMode }) {
    const [searchTerm, setSearchTerm] = useState('');
    const [selectedCategory, setSelectedCategory] = useState('all');
    const [integrations, setIntegrations] = useState(INITIAL_INTEGRATIONS);
    const [selectedIntegration, setSelectedIntegration] = useState(null);
    const [isModalOpen, setIsModalOpen] = useState(false);

    const filteredIntegrations = integrations.filter(item => {
        const matchesSearch = item.name.toLowerCase().includes(searchTerm.toLowerCase()) || item.description.toLowerCase().includes(searchTerm.toLowerCase());
        const matchesCategory = selectedCategory === 'all' || item.category === selectedCategory;
        return matchesSearch && matchesCategory;
    });

    const handleOpenModal = (integration) => {
        setSelectedIntegration(integration);
        setIsModalOpen(true);
    };

    const handleCloseModal = () => {
        setIsModalOpen(false);
        setSelectedIntegration(null);
    };

    const handleSaveConfiguration = (e) => {
        e.preventDefault();
        // Simulación de guardado
        if (selectedIntegration) {
            setIntegrations(prev => prev.map(item => 
                item.id === selectedIntegration.id 
                    ? { ...item, status: 'connected', lastSync: 'Ahora mismo' } 
                    : item
            ));
        }
        handleCloseModal();
    };

    const handleDisconnect = () => {
        if (selectedIntegration) {
            setIntegrations(prev => prev.map(item => 
                item.id === selectedIntegration.id 
                    ? { ...item, status: 'disconnected', lastSync: null } 
                    : item
            ));
        }
        handleCloseModal();
    };

    return (
        <div className={`flex flex-col h-full p-2 md:p-6 ${darkMode ? 'text-neutral-200' : 'text-neutral-800'}`}>
            
            {/* Header Section */}
            <div className="mb-10 flex flex-col lg:flex-row gap-6 justify-between items-start lg:items-center">
                <div>
                    <h1 className={`text-3xl font-bold mb-2 ${darkMode ? 'text-white' : 'text-gray-900'}`}>Conecta tus Canales</h1>
                    <p className={`text-base ${darkMode ? 'text-neutral-400' : 'text-gray-500'}`}>Centraliza la operación de tu negocio en un solo lugar.</p>
                </div>
                
                {/* Filters */}
                <div className="flex gap-3 w-full lg:w-auto">
                    {/* Search Input */}
                    <div className="relative flex-1 lg:w-64">
                        <Search size={18} className={`absolute left-3 top-1/2 -translate-y-1/2 ${darkMode ? 'text-neutral-500' : 'text-gray-400'}`} />
                        <input 
                            type="text" 
                            placeholder="Buscar..." 
                            value={searchTerm}
                            onChange={(e) => setSearchTerm(e.target.value)}
                            className={`w-full pl-10 pr-4 py-2.5 rounded-lg text-sm border focus:outline-none focus:ring-2 focus:ring-orange-500/50 ${darkMode ? 'bg-neutral-800 border-neutral-700 text-white placeholder-neutral-500' : 'bg-white border-gray-200 text-gray-800 placeholder-gray-400'}`}
                        />
                    </div>

                    {/* Category Dropdown */}
                    <div className="relative">
                        <select 
                            value={selectedCategory}
                            onChange={(e) => setSelectedCategory(e.target.value)}
                            className={`appearance-none pl-4 pr-10 py-2.5 rounded-lg text-sm font-medium border focus:outline-none focus:ring-2 focus:ring-orange-500/50 cursor-pointer ${darkMode ? 'bg-neutral-800 border-neutral-700 text-white' : 'bg-white border-gray-200 text-gray-700'}`}
                        >
                            {CATEGORIES.map(cat => (
                                <option key={cat.id} value={cat.id}>{cat.label}</option>
                            ))}
                        </select>
                        <ChevronDown size={16} className={`absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none ${darkMode ? 'text-neutral-400' : 'text-gray-500'}`} />
                    </div>
                </div>
            </div>

            {/* Grid de Integraciones */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-3 2xl:grid-cols-4 gap-6">
                {filteredIntegrations.map(integration => (
                    <IntegrationCard 
                        key={integration.id} 
                        integration={integration} 
                        darkMode={darkMode}
                        onConnect={handleOpenModal}
                        onConfigure={handleOpenModal}
                    />
                ))}
            </div>

            {filteredIntegrations.length === 0 && (
                <div className="flex flex-col items-center justify-center py-20 text-neutral-500">
                    <Filter size={48} className="mb-4 opacity-20" />
                    <p className="text-lg font-medium">No se encontraron integraciones</p>
                    <p className="text-sm">Intenta con otra categoría o término de búsqueda.</p>
                </div>
            )}

            {/* Modal de Configuración */}
            <Modal
                isOpen={isModalOpen}
                onClose={handleCloseModal}
                title={`Configurar ${selectedIntegration?.name}`}
                darkMode={darkMode}
            >
                <form onSubmit={handleSaveConfiguration} className="space-y-4">
                    <div>
                        <label className={`block text-sm font-medium mb-1 ${darkMode ? 'text-neutral-300' : 'text-neutral-700'}`}>
                            API Key / Token
                        </label>
                        <input 
                            type="text" 
                            className={`w-full px-3 py-2 rounded-lg border focus:outline-none focus:ring-2 focus:ring-orange-500/50 ${darkMode ? 'bg-neutral-800 border-neutral-700 text-white' : 'bg-white border-neutral-300 text-neutral-900'}`}
                            placeholder="Ingrese su clave de API"
                        />
                    </div>
                    <div>
                        <label className={`block text-sm font-medium mb-1 ${darkMode ? 'text-neutral-300' : 'text-neutral-700'}`}>
                            Client ID (Opcional)
                        </label>
                        <input 
                            type="text" 
                            className={`w-full px-3 py-2 rounded-lg border focus:outline-none focus:ring-2 focus:ring-orange-500/50 ${darkMode ? 'bg-neutral-800 border-neutral-700 text-white' : 'bg-white border-neutral-300 text-neutral-900'}`}
                            placeholder="Ingrese su Client ID"
                        />
                    </div>
                    <div className="flex justify-between items-center mt-6">
                        {selectedIntegration?.status === 'connected' && (
                             <button 
                                type="button"
                                onClick={handleDisconnect}
                                className="px-4 py-2 rounded-lg text-sm font-bold text-red-600 hover:bg-red-50 hover:text-red-700 transition-colors"
                            >
                                Desconectar
                            </button>
                        )}
                        <div className="flex gap-3 ml-auto">
                            <button 
                                type="button"
                                onClick={handleCloseModal}
                                className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${darkMode ? 'text-neutral-400 hover:text-white hover:bg-neutral-800' : 'text-neutral-600 hover:text-neutral-900 hover:bg-neutral-100'}`}
                            >
                                Cancelar
                            </button>
                            <button 
                                type="submit"
                                className="px-4 py-2 rounded-lg text-sm font-bold bg-orange-600 text-white hover:bg-orange-700 shadow-sm transition-colors"
                            >
                                {selectedIntegration?.status === 'connected' ? 'Guardar Cambios' : 'Conectar'}
                            </button>
                        </div>
                    </div>
                </form>
            </Modal>
        </div>
    );
}
