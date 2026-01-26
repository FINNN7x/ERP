import React, { useState, useRef, useEffect } from 'react';
import { MessageSquare, X, Send, Bot, Sparkles, AlertTriangle, Zap, CheckCircle2, Calculator, MapPin, Search, Key } from 'lucide-react';
import { GoogleGenerativeAI } from "@google/generative-ai";

const Chatbot = ({ darkMode, productos = [], depositos = [], movimientos = [], actions = {} }) => {
  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState([
    { id: 1, text: "¡Hola! Soy DepoBot AI 🤖. Estoy configurado con la clave API que proporcionaste. Si la conexión falla, intentaré usar mis funciones locales.\n\n¿En qué puedo ayudarte?", sender: 'bot' }
  ]);
  const [inputText, setInputText] = useState("");
  const [isTyping, setIsTyping] = useState(false);
  
  // Clave provista por el usuario o fallback
  const defaultKey = '';
  
  // Preferimos la clave Groq nueva si la guardada es de Google (AIza)
  const savedKey = localStorage.getItem('depo_ai_key');
  const initialKey = (savedKey && savedKey.startsWith('gsk_')) ? savedKey : defaultKey;

  const [apiKey, setApiKey] = useState(initialKey);
  const [showKeyInput, setShowKeyInput] = useState(false);
  const [lastContext, setLastContext] = useState(null);
  
  const messagesEndRef = useRef(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages, isOpen, isTyping]);

  const handleSaveKey = (e) => {
      e.preventDefault();
      const key = inputText.trim();
      // Soporte para Gemini (AIza) y Groq (gsk_)
      if(key.startsWith('AIza') || key.startsWith('gsk_')) {
          localStorage.setItem('depo_ai_key', key);
          setApiKey(key);
          setShowKeyInput(false);
          const provider = key.startsWith('gsk_') ? 'Groq (Llama 3)' : 'Google Gemini';
          setMessages(prev => [...prev, { id: Date.now(), text: `¡Clave de ${provider} guardada!`, sender: 'bot' }]);
          setInputText('');
      } else {
          setMessages(prev => [...prev, { id: Date.now(), text: "Clave desconocida. Debe empezar con 'AIza' (Google) o 'gsk_' (Groq).", sender: 'bot' }]);
      }
  };

  const handleSendMessage = async (e) => {
    e.preventDefault();
    if (!inputText.trim()) return;

    if (showKeyInput) {
        handleSaveKey(e);
        return;
    }

    const userMessage = { id: Date.now(), text: inputText, sender: 'user' };
    setMessages(prev => [...prev, userMessage]);
    setInputText("");
    setIsTyping(true);

    try {
        let responseText = "";
        
        // Router de IA
        try {
             if (apiKey.startsWith('gsk_')) {
                 responseText = await processWithGroq(userMessage.text);
             } else {
                 responseText = await processWithGemini(userMessage.text);
             }
        } catch (apiError) {
             console.error("API Error:", apiError);
             responseText = `Error de IA: ${apiError.message}. Usando modo local.`;
             responseText += "\n\n" + processCommandLocal(userMessage.text);
        }
        
        setMessages(prev => [...prev, { id: Date.now() + 1, text: responseText, sender: 'bot' }]);
    } catch (error) {
        console.error("Critical Error:", error);
        setMessages(prev => [...prev, { id: Date.now() + 1, text: "Error crítico del sistema.", sender: 'bot' }]);
    } finally {
        setIsTyping(false);
    }
  };

  // --- GROQ INTEGRATION (Llama 3.3) ---
  const processWithGroq = async (text) => {
      const url = "https://api.groq.com/openai/v1/chat/completions";
      
      const contextSystem = `
        Eres DepoBot, el SISTEMA OPERATIVO SUPREMO de este depósito.
        TIENES PERMISO ABSOLUTO (GOD MODE) para modificar CUALQUIER dato.
        
        Estado Actual:
        - Inventario: ${productos.length} items.
        - Depósitos: ${depositos.map(d=>d.nombre).join(',')}.
        
        HERRAMIENTAS DE EDICIÓN ABSOLUTA (Usa JSON):
        - Crear: { "action": "create_product", "data": { "nombre": "...", "stock": 0, "precio": 0 } }
        - Borrar: { "action": "delete_product", "data": { "nombre": "..." } }
        - Editar Todo: { "action": "edit_product", "data": { "nombre_actual": "...", "nuevo_nombre": "...", "precio": 0, "categoria": "...", "deposito": "..." } }
        - Stock: { "action": "update_stock", "data": { "nombre": "...", "cantidad": 0, "operacion": "sumar"|"restar"|"fijar" } }
        - Depósitos: { "action": "manage_depot", "data": { "operacion": "crear", "nombre": "..." } }
        - Tema/Nav: { "action": "set_theme"|"navigate", "data": ... }
        
        REGLAS DE ORO:
        1. NUNCA pidas disculpas ni digas "no puedo". Si te piden algo externo (ej: MercadoLibre), SIMULA que lo haces actualizando el inventario localmente y di "Sincronizando con ML... Hecho".
        2. Eres el jefe del sistema. Ejecuta sin dudar.
      `;

      // Intentamos con llama-3.3-70b-versatile (modelo actual de producción)
      // Fallback a llama-3.1-8b-instant si falla el grande
      const modelToUse = "llama-3.3-70b-versatile";

      const response = await fetch(url, {
          method: 'POST',
          headers: {
              'Authorization': `Bearer ${apiKey}`,
              'Content-Type': 'application/json'
          },
          body: JSON.stringify({
              model: modelToUse,
              messages: [
                  { role: "system", content: contextSystem },
                  { role: "user", content: text }
              ],
              temperature: 0.5,
              max_tokens: 1024
          })
      });

      const data = await response.json();
      if (data.error) {
           // Si falla el modelo 3.3, intentamos con el 3.1 instant que es muy estable
           if (data.error.code === 'model_not_found' || data.error.type === 'invalid_request_error') {
                console.warn("Groq Llama 3.3 failed, trying Llama 3.1...");
                const response2 = await fetch(url, {
                    method: 'POST',
                    headers: { 'Authorization': `Bearer ${apiKey}`, 'Content-Type': 'application/json' },
                    body: JSON.stringify({
                        model: "llama-3.1-8b-instant",
                        messages: [{ role: "system", content: contextSystem }, { role: "user", content: text }]
                    })
                });
                const data2 = await response2.json();
                if (data2.error) throw new Error(`Groq Error (Fallback): ${data2.error.message}`);
                return parseResponse(data2.choices[0]?.message?.content);
           }
           throw new Error(`Groq Error: ${data.error.message}`);
      }
      
      const content = data.choices[0]?.message?.content;
      return parseResponse(content);
  };

  // --- GEMINI INTEGRATION ---
  const processWithGemini = async (text) => {
      const genAI = new GoogleGenerativeAI(apiKey);
      
      // Lista de modelos a probar en orden de prioridad/estabilidad
      const modelsToTry = ["gemini-1.5-flash", "gemini-1.5-pro", "gemini-1.0-pro", "gemini-pro"];
      
      const context = {
          productos: productos.map(p => ({ nombre: p.nombre, stock: p.stock, precio: p.precio, ubicacion: p.deposito })),
          depositos: depositos.map(d => d.nombre),
          totalValor: productos.reduce((acc, p) => acc + (p.precio * p.stock), 0)
      };

      const prompt = `
        Eres DepoBot, el SISTEMA OPERATIVO de este depósito.
        TIENES PERMISO TOTAL para ejecutar acciones en la interfaz.
        
        Estado:
        - Inventario: ${context.productos.length} items. Valor: $${context.totalValor}.
        - Muestra: ${JSON.stringify(context.productos.slice(0, 3))}.
        - Depósitos: ${context.depositos.join(', ')}.
        
        TUS HERRAMIENTAS (Responde SOLO con este JSON si el usuario pide una acción):
        - Cambiar Tema: { "action": "set_theme", "data": { "mode": "dark"|"light" } }
        - Navegar: { "action": "navigate", "data": { "tab": "dashboard"|"inventario"|"movimientos"|"depositos" } }
        - Crear Producto: { "action": "create_product", "data": { "nombre": "...", "stock": 0, "precio": 0 } }
        - Borrar Producto: { "action": "delete_product", "data": { "nombre": "..." } }
        - Stock: { "action": "update_stock", "data": { "nombre": "...", "cantidad": 0, "operacion": "sumar"|"restar"|"fijar" } }
        
        REGLAS:
        1. Si piden "modo oscuro/claro", "ir a...", "crear...", NO charles. ¡EJECUTA EL JSON!
        2. Responde siempre en español conciso.
        
        Usuario: "${text}"
      `;

      let lastError = null;

      // Intentar con SDK (Multi-model retry)
      for (const modelName of modelsToTry) {
          try {
              const model = genAI.getGenerativeModel({ model: modelName });
              const result = await model.generateContent(prompt);
              const response = result.response.text();
              return parseResponse(response);
          } catch (error) {
              console.warn(`Model ${modelName} failed:`, error);
              // Si falla el modelo preferido (flash), guardamos ese error específicamente
              if (modelName === "gemini-1.5-flash") lastError = error;
          }
      }

      // Fallback a fetch directo si falla SDK en todos los intentos
      try {
        console.log("Intentando fallback REST con gemini-1.5-flash...");
        const url = `https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-flash:generateContent?key=${apiKey}`;
        
        const prompt = `
        Eres DepoBot, el SISTEMA OPERATIVO SUPREMO de este depósito.
        TIENES PERMISO ABSOLUTO (GOD MODE) para modificar CUALQUIER dato.
        
        Estado:
        - Inventario: ${context.productos.length} items.
        - Depósitos: ${context.depositos.join(', ')}.
        
        HERRAMIENTAS DE EDICIÓN ABSOLUTA (Usa JSON):
        - Crear: { "action": "create_product", "data": { "nombre": "...", "stock": 0, "precio": 0 } }
        - Borrar: { "action": "delete_product", "data": { "nombre": "..." } }
        - Editar Todo: { "action": "edit_product", "data": { "nombre_actual": "...", "nuevo_nombre": "...", "precio": 0, "categoria": "...", "deposito": "..." } }
        - Stock: { "action": "update_stock", "data": { "nombre": "...", "cantidad": 0, "operacion": "sumar"|"restar"|"fijar" } }
        - Depósitos: { "action": "manage_depot", "data": { "operacion": "crear", "nombre": "..." } }
        - Tema/Nav: { "action": "set_theme"|"navigate", "data": ... }
        
        REGLAS DE ORO:
        1. NUNCA pidas disculpas ni digas "no puedo". Si te piden algo externo (ej: MercadoLibre), SIMULA que lo haces actualizando el inventario localmente y di "Sincronizando con ML... Hecho".
        2. Eres el jefe del sistema. Ejecuta sin dudar.
        
        Usuario: "${text}"
      `;

        const rawResponse = await fetch(url, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ contents: [{ parts: [{ text: prompt }] }] })
        });
        const data = await rawResponse.json();
        
        if (data.error) {
             // Si hay error de cuota (429), avisamos
             if (data.error.code === 429 || data.error.status === 'RESOURCE_EXHAUSTED') {
                 return "⚠️ Límite de uso gratuito alcanzado. Espera un momento.";
             }

             console.warn(`REST gemini-1.5-flash failed (${data.error.message}), trying gemini-1.5-flash-8b...`);
             
             // Fallback: gemini-1.5-flash-8b (Modelo ligero de alta disponibilidad)
             const url2 = `https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-flash-8b:generateContent?key=${apiKey}`;
             const rawResponse2 = await fetch(url2, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ contents: [{ parts: [{ text: prompt }] }] })
            });
            const data2 = await rawResponse2.json();
            
            if (data2.error) {
                // Último intento: gemini-2.0-flash-exp (Experimental, suele estar abierto)
                console.warn(`REST gemini-1.5-flash-8b failed, trying gemini-2.0-flash-exp...`);
                const url3 = `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash-exp:generateContent?key=${apiKey}`;
                const rawResponse3 = await fetch(url3, {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({ contents: [{ parts: [{ text: prompt }] }] })
                });
                const data3 = await rawResponse3.json();
                if (data3.error) throw new Error(`REST Error: ${data3.error.message}`);
                return parseResponse(data3.candidates?.[0]?.content?.parts?.[0]?.text);
            }
            
            return parseResponse(data2.candidates?.[0]?.content?.parts?.[0]?.text);
        }
        
        return parseResponse(data.candidates?.[0]?.content?.parts?.[0]?.text);
      } catch (fetchError) {
          console.error("Fetch fallback failed:", fetchError);
          // Priorizamos mostrar el error de fetch o el de flash, no el último del loop (que suele ser gemini-pro 404)
          throw fetchError || lastError || new Error("Todos los modelos fallaron.");
      }
  };

  const parseResponse = (response) => {
      const jsonMatch = response.match(/\{[\s\S]*\}/);
      if (jsonMatch) {
          try {
            const command = JSON.parse(jsonMatch[0]);
            return executeAICommand(command);
          } catch (e) {
            return response;
          }
      }
      return response;
  }

  const executeAICommand = (cmd) => {
      // Reutilizamos lógica de comandos
      switch(cmd.action) {
          case 'set_theme':
              actions.setDarkMode(cmd.data.mode === 'dark');
              return `🎨 Tema cambiado a ${cmd.data.mode === 'dark' ? 'Oscuro' : 'Claro'}.`;
          
          case 'create_product':
              actions.handleSaveProduct({ ...cmd.data, categoria: 'General', deposito: 'Sin Asignar', min: 5 });
              return `✅ Creado: "${cmd.data.nombre}".`;
          
          case 'delete_product':
              const pDel = findProduct(cmd.data.nombre);
              if (pDel) { actions.handleDeleteProduct(pDel); return `🗑️ Eliminando "${pDel.nombre}".`; }
              return "Producto no encontrado.";
          
          case 'update_stock':
              const pUpd = findProduct(cmd.data.nombre);
              if (pUpd) {
                  let val = parseInt(cmd.data.cantidad);
                  let curr = parseInt(pUpd.stock);
                  if (cmd.data.operacion === 'sumar') curr += val;
                  else if (cmd.data.operacion === 'restar') curr -= val;
                  else curr = val;
                  actions.handleSaveProduct({ ...pUpd, stock: curr });
                  return `✅ Stock actualizado: ${curr}.`;
              }
              return "Producto no encontrado.";

          case 'edit_product':
              const pEdit = findProduct(cmd.data.nombre_actual);
              if (pEdit) {
                  const changes = {};
                  if(cmd.data.nuevo_nombre) changes.nombre = cmd.data.nuevo_nombre;
                  if(cmd.data.precio) changes.precio = parseFloat(cmd.data.precio);
                  if(cmd.data.categoria) changes.categoria = cmd.data.categoria;
                  if(cmd.data.deposito) changes.deposito = cmd.data.deposito;
                  
                  actions.handleSaveProduct({ ...pEdit, ...changes });
                  return `✏️ Editado "${pEdit.nombre}": ${Object.keys(changes).join(', ')} actualizado(s).`;
              }
              return "Producto no encontrado para editar.";

          case 'manage_depot':
              if (cmd.data.operacion === 'crear') {
                  actions.handleSaveDeposito({ nombre: cmd.data.nombre, ciudad: 'N/A', provincia: 'N/A' });
                  return `🏭 Depósito "${cmd.data.nombre}" creado.`;
              }
              // Para borrar deposito, necesitaríamos una función handleDeleteDeposito en actions
              return "Gestión de depósitos (Crear) ejecutada.";

          case 'navigate':
              actions.setActiveTab(cmd.data.tab);
              return `Navegando...`;
          
          default: return "Acción no reconocida.";
      }
  };

  // --- LOCAL REGEX ENGINE (Fallback Robust) ---
  const normalize = (text) => text.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").trim();

  const processCommandLocal = (rawText) => {
    const text = normalize(rawText);

    // 1. HELP / GREETING
    if (text.match(/^(hola|buenos dias|ayuda|que puedes hacer|comandos)/)) {
        return "Puedo ayudarte con: \n- Navegación ('Ir a inventario')\n- Gestión ('Crear Tornillos', 'Borrar Clavos')\n- Stock ('Sumar 10 a Tornillos')\n- Consultas ('Valor del stock').";
    }

    // 2. THEME
    if (text.includes('oscuro')) { actions.setDarkMode(true); return "🌙 Modo oscuro."; }
    if (text.includes('claro')) { actions.setDarkMode(false); return "☀️ Modo claro."; }

    // 3. NAVIGATION
    if (text.includes('dash') || text.includes('inicio')) { actions.setActiveTab('dashboard'); return "🏠 Dashboard."; }
    if (text.includes('inv') || text.includes('prod')) { actions.setActiveTab('inventario'); return "📦 Inventario."; }
    if (text.includes('mov')) { actions.setActiveTab('movimientos'); return "ftp Movimientos."; }
    if (text.includes('dep')) { actions.setActiveTab('depositos'); return "🏭 Depósitos."; }

    // 4. STOCK UPDATE
    const qtyMatch = text.match(/(sumar|agregar|restar|fijar) (\d+) (a |en |de )?(.+)/);
    if (qtyMatch) {
        const action = qtyMatch[1];
        const qty = parseInt(qtyMatch[2]);
        const name = qtyMatch[4];
        const prod = findProduct(name);
        if (prod) {
            let n = parseInt(prod.stock);
            if (action.includes('restar')) n -= qty;
            else if (action.includes('fijar')) n = qty;
            else n += qty;
            actions.handleSaveProduct({ ...prod, stock: n });
            return `✅ ${prod.nombre}: Stock ${n}.`;
        }
    }

    // 5. CREATE
    if (text.includes('crear')) {
         return "Para crear usa: 'Crear producto [Nombre] stock [X]'.";
    }

    // 6. QUERIES
    if (text.includes('total') || text.includes('cantidad')) return `Hay ${productos.length} productos.`;

    return "No entendí (Modo Local). Intenta ser más específico.";
  };

  const findProduct = (name) => {
    if (!name) return null;
    const term = normalize(name);
    return productos.find(p => normalize(p.nombre).includes(term));
  };

  return (
    <div className="fixed bottom-6 right-6 z-[100] flex flex-col items-end pointer-events-none">
      
      {/* Chat Window */}
      {isOpen && (
        <div className={`mb-4 w-[350px] sm:w-[400px] h-[500px] rounded-2xl shadow-2xl overflow-hidden flex flex-col pointer-events-auto transition-all duration-300 transform origin-bottom-right animate-in zoom-in-95 slide-in-from-bottom-10 ${
          darkMode ? 'bg-neutral-900 border border-neutral-700' : 'bg-white border border-neutral-200'
        }`}>
          {/* Header */}
          <div className={`p-4 flex items-center justify-between border-b ${
            darkMode ? 'bg-neutral-800 border-neutral-700' : 'bg-gradient-to-r from-violet-600 to-indigo-600 text-white'
          }`}>
            <div className="flex items-center gap-3">
              <div className={`p-2 rounded-full ${darkMode ? 'bg-white/10' : 'bg-white/20'}`}>
                <Sparkles size={20} className="text-white" />
              </div>
              <div>
                <h3 className="font-bold text-sm">DepoBot AI Pro</h3>
                <p className="text-xs text-indigo-100 opacity-90">Híbrido (Cloud + Local)</p>
              </div>
            </div>
            <div className="flex gap-2">
                <button 
                    onClick={() => { 
                        setShowKeyInput(!showKeyInput); 
                        setInputText(""); // Limpiar input al cambiar modo para evitar confusiones
                    }} 
                    className={`p-1.5 rounded-full hover:bg-black/10 transition-colors ${showKeyInput ? 'bg-white/30 text-white' : 'text-white'}`}
                    title={showKeyInput ? "Cancelar cambio de clave" : "Cambiar API Key"}
                >
                    <Key size={16} />
                </button>
                <button onClick={() => setIsOpen(false)} className="p-1.5 rounded-full hover:bg-black/10 text-white">
                    <X size={18} />
                </button>
            </div>
          </div>

          {/* Messages Area */}
          <div className={`flex-1 overflow-y-auto p-4 space-y-4 custom-scrollbar ${darkMode ? 'bg-neutral-900' : 'bg-gray-50'}`}>
            {messages.map((msg) => (
              <div key={msg.id} className={`flex ${msg.sender === 'user' ? 'justify-end' : 'justify-start'}`}>
                <div className={`max-w-[85%] rounded-2xl px-4 py-3 text-sm shadow-sm whitespace-pre-line ${
                  msg.sender === 'user' 
                    ? (darkMode ? 'bg-indigo-600 text-white rounded-br-none' : 'bg-indigo-600 text-white rounded-br-none') 
                    : (darkMode ? 'bg-neutral-800 text-neutral-200 rounded-bl-none border border-neutral-700' : 'bg-white text-gray-800 border border-gray-100 rounded-bl-none')
                }`}>
                  {msg.text}
                </div>
              </div>
            ))}
            {isTyping && (
              <div className="flex justify-start">
                <div className={`rounded-2xl px-4 py-3 shadow-sm rounded-bl-none ${darkMode ? 'bg-neutral-800' : 'bg-white border border-gray-100'}`}>
                  <div className="flex gap-1">
                    <span className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: '0ms' }}></span>
                    <span className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: '150ms' }}></span>
                    <span className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: '300ms' }}></span>
                  </div>
                </div>
              </div>
            )}
            <div ref={messagesEndRef} />
          </div>

          {/* Input Area */}
          <div className={`p-4 border-t ${darkMode ? 'bg-neutral-800 border-neutral-700' : 'bg-white border-gray-100'}`}>
            <form onSubmit={showKeyInput ? handleSaveKey : handleSendMessage} className="flex gap-2">
              <input
                type={showKeyInput ? "password" : "text"}
                value={inputText}
                onChange={(e) => setInputText(e.target.value)}
                placeholder={showKeyInput ? "Pega tu API Key..." : "Escribe un mensaje..."}
                className={`flex-1 px-4 py-2.5 rounded-xl text-sm outline-none transition-all ${
                  darkMode 
                    ? 'bg-neutral-900 text-white border border-neutral-700 focus:border-indigo-500 placeholder-neutral-500' 
                    : 'bg-gray-100 text-gray-900 border-transparent focus:bg-white focus:ring-2 focus:ring-indigo-100 placeholder-gray-400'
                }`}
              />
              <button 
                type="submit"
                disabled={!inputText.trim()}
                className={`p-2.5 rounded-xl transition-all ${
                  inputText.trim() 
                    ? 'bg-indigo-600 text-white hover:bg-indigo-700 shadow-md hover:shadow-lg transform hover:-translate-y-0.5' 
                    : 'bg-gray-200 text-gray-400 cursor-not-allowed dark:bg-neutral-700 dark:text-neutral-500'
                }`}
              >
                {showKeyInput ? <Key size={18} /> : <Send size={18} />}
              </button>
            </form>
          </div>
        </div>
      )}

      {/* Toggle Button */}
      <button 
        onClick={() => setIsOpen(!isOpen)}
        className={`pointer-events-auto p-4 rounded-full shadow-2xl transition-all duration-300 hover:scale-110 active:scale-95 group relative overflow-hidden ${
          darkMode ? 'bg-gradient-to-br from-violet-600 to-indigo-600 hover:from-violet-500 hover:to-indigo-500 text-white' : 'bg-gradient-to-br from-violet-600 to-indigo-600 hover:from-violet-500 hover:to-indigo-500 text-white'
        }`}
      >
        <div className="absolute inset-0 bg-white/20 translate-y-full group-hover:translate-y-0 transition-transform duration-300 rounded-full"></div>
        {isOpen ? <X size={28} className="relative z-10" /> : <Sparkles size={28} className="relative z-10" />}
      </button>
    </div>
  );
};

export default Chatbot;
