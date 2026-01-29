
import React, { useState, useRef, useEffect } from 'react';
import { generateYamunaAnalysis } from '../services/geminiService';
import { ChatMessage, SensorData, Incident } from '../types';
import { Send, Bot, X, Loader2, Sparkles } from 'lucide-react';

interface ChatProps {
  sensors: SensorData[];
  incidents: Incident[];
  onClose: () => void;
}

const ChatAssistant: React.FC<ChatProps> = ({ sensors, incidents, onClose }) => {
  const [messages, setMessages] = useState<ChatMessage[]>([
    { id: '1', role: 'model', text: "Namaste! I am Yamuna AI. I'm monitoring the river's health 24/7. Ask me about pollution levels, flood risks, or report an incident." }
  ]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages]);

  const handleSend = async () => {
    if (!input.trim()) return;

    const userMsg: ChatMessage = { id: Date.now().toString(), role: 'user', text: input };
    setMessages(prev => [...prev, userMsg]);
    setInput('');
    setLoading(true);

    const analysis = await generateYamunaAnalysis(input, { sensors, incidents });

    const botMsg: ChatMessage = { id: (Date.now() + 1).toString(), role: 'model', text: analysis };
    setMessages(prev => [...prev, botMsg]);
    setLoading(false);
  };

  return (
    <div className="fixed bottom-6 right-6 w-96 h-[600px] bg-white dark:bg-gray-800 rounded-3xl shadow-2xl border border-gray-200 dark:border-gray-700 flex flex-col overflow-hidden z-50 animate-slide-up font-sans">
      {/* Header */}
      <div className="bg-blue-600 dark:bg-blue-700 p-4 flex justify-between items-center text-white">
        <div className="flex items-center gap-3">
          <div className="bg-white/20 p-2 rounded-full backdrop-blur-sm">
             <Sparkles size={20} className="text-yellow-300" />
          </div>
          <div>
            <h3 className="font-bold text-lg">Yamuna AI</h3>
            <p className="text-xs text-blue-100 flex items-center gap-1">
              <span className="w-2 h-2 bg-green-400 rounded-full animate-pulse"></span> Online
            </p>
          </div>
        </div>
        <button onClick={onClose} className="hover:bg-white/10 p-1 rounded-full transition-colors">
          <X size={20} />
        </button>
      </div>

      {/* Chat Area */}
      <div className="flex-1 p-4 overflow-y-auto bg-gray-50 dark:bg-gray-900" ref={scrollRef}>
        {messages.map((msg) => (
          <div key={msg.id} className={`flex mb-4 ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}>
             {msg.role === 'model' && (
               <div className="w-8 h-8 rounded-full bg-blue-100 dark:bg-blue-900/50 flex items-center justify-center mr-2 border border-blue-200 dark:border-blue-800 flex-shrink-0">
                 <Bot size={16} className="text-blue-600 dark:text-blue-400" />
               </div>
             )}
             <div className={`max-w-[80%] p-3 rounded-2xl text-sm shadow-sm ${
               msg.role === 'user' 
               ? 'bg-blue-600 text-white rounded-br-none' 
               : 'bg-white dark:bg-gray-800 text-gray-800 dark:text-gray-200 border border-gray-100 dark:border-gray-700 rounded-bl-none'
             }`}>
               {msg.text}
             </div>
          </div>
        ))}
        {loading && (
          <div className="flex justify-start mb-4">
            <div className="bg-white dark:bg-gray-800 p-3 rounded-2xl rounded-bl-none border border-gray-100 dark:border-gray-700 shadow-sm flex items-center gap-2">
              <Loader2 size={16} className="animate-spin text-blue-600 dark:text-blue-400" />
              <span className="text-xs text-gray-500 dark:text-gray-400">Analyzing sensor data...</span>
            </div>
          </div>
        )}
      </div>

      {/* Input Area */}
      <div className="p-4 bg-white dark:bg-gray-800 border-t border-gray-100 dark:border-gray-700">
         <div className="flex items-center gap-2 bg-gray-100 dark:bg-gray-700 p-2 rounded-full pl-4">
           <input 
             type="text" 
             value={input}
             onChange={(e) => setInput(e.target.value)}
             onKeyDown={(e) => e.key === 'Enter' && handleSend()}
             placeholder="Ask about floods, foam, or quality..."
             className="flex-1 bg-transparent outline-none text-sm text-gray-800 dark:text-gray-100 placeholder-gray-400 dark:placeholder-gray-500"
           />
           <button 
            onClick={handleSend}
            disabled={loading || !input.trim()}
            className="bg-blue-600 text-white p-2 rounded-full hover:bg-blue-700 disabled:opacity-50 transition-colors shadow-md"
           >
             <Send size={16} />
           </button>
         </div>
      </div>
    </div>
  );
};

export default ChatAssistant;