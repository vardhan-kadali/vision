import React, { useState, useRef, useEffect } from 'react';
import { Send, Loader2, Sparkles, Wand2, Bug, Zap, Globe } from 'lucide-react';
import MessageBubble from './MessageBubble';
import { generateCode } from '../services/api';

const ACTIONS = [
  { id: 'generate', name: 'Generate', icon: <Sparkles size={16} />, color: 'bg-blue-500/10 text-blue-500' },
  { id: 'explain', name: 'Explain', icon: <Wand2 size={16} />, color: 'bg-purple-500/10 text-purple-500' },
  { id: 'debug', name: 'Debug', icon: <Bug size={16} />, color: 'bg-red-500/10 text-red-500' },
  { id: 'optimize', name: 'Optimize', icon: <Zap size={16} />, color: 'bg-yellow-500/10 text-yellow-400' },
  { id: 'convert', name: 'Convert', icon: <Globe size={16} />, color: 'bg-green-500/10 text-green-500' },
];

const LANGUAGES = ['React', 'JavaScript', 'Python', 'C++', 'Java', 'HTML/CSS', 'Go', 'Rust'];

function ChatInterface({ chat, onUpdateMessages }) {
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [selectedAction, setSelectedAction] = useState('generate');
  const [selectedLanguage, setSelectedLanguage] = useState('React');
  const messagesEndRef = useRef(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [chat.messages, loading]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!input.trim() || loading) return;

    const userMessage = { role: 'user', content: input, action: selectedAction, language: selectedLanguage };
    const newMessages = [...chat.messages, userMessage];
    onUpdateMessages(newMessages);
    setInput('');
    setLoading(true);

    try {
      let assistantContent = "";
      const assistantMessage = { role: 'assistant', content: "" };
      const updatedMessagesWithAssistant = [...newMessages, assistantMessage];
      onUpdateMessages(updatedMessagesWithAssistant);

      await generateCode(input, chat.messages, selectedAction, selectedLanguage, (chunk) => {
        assistantContent += chunk;
        const currentMessages = [...newMessages, { role: 'assistant', content: assistantContent }];
        onUpdateMessages(currentMessages);
      });

    } catch (error) {
      console.error("Chat error:", error);
      const errorMsg = { role: 'assistant', content: "Error: Failed to generate code. Please check if the backend is running and your HF_TOKEN is valid." };
      onUpdateMessages([...newMessages, errorMsg]);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex flex-1 flex-col h-full bg-background overflow-hidden">
      {/* Messages */}
      <div className="flex-1 overflow-y-auto px-4 py-8 space-y-6">
        {chat.messages.length === 0 ? (
          <div className="flex flex-col items-center justify-center h-full text-center max-w-2xl mx-auto space-y-6">
            <div className="p-4 bg-primary/10 rounded-full text-primary scale-125">
              <Sparkles size={48} />
            </div>
            <div className="space-y-2">
              <h2 className="text-3xl font-bold tracking-tight">How can I help you today?</h2>
              <p className="text-muted-foreground">Ask me to generate a React component, debug some code, or optimize an algorithm. I'm trained for clean and error-free output.</p>
            </div>
            <div className="grid grid-cols-2 gap-4 w-full pt-8">
              <button 
                onClick={() => setInput("Create a responsive login page in React with Tailwind CSS")}
                className="p-4 rounded-xl border border-border bg-card/50 hover:bg-primary/5 hover:border-primary/30 transition-all text-left group"
              >
                <p className="font-semibold text-sm group-hover:text-primary transition-colors">Login Page</p>
                <p className="text-xs text-muted-foreground">React + Tailwind</p>
              </button>
              <button 
                onClick={() => setInput("Explain how this Javascript closure works...")}
                className="p-4 rounded-xl border border-border bg-card/50 hover:bg-primary/5 hover:border-primary/30 transition-all text-left group"
              >
                <p className="font-semibold text-sm group-hover:text-primary transition-colors">Explain Closure</p>
                <p className="text-xs text-muted-foreground">In Javascript</p>
              </button>
            </div>
          </div>
        ) : (
          chat.messages.map((msg, index) => (
            <MessageBubble key={index} message={msg} />
          ))
        )}
        <div ref={messagesEndRef} />
      </div>

      {/* Input Area */}
      <div className="p-4 bg-background/50 border-t backdrop-blur-lg">
        <form onSubmit={handleSubmit} className="max-w-4xl mx-auto space-y-4">
          <div className="flex flex-wrap gap-2 items-center">
            <div className="flex bg-secondary/30 p-1 rounded-lg border">
              {ACTIONS.map(action => (
                <button
                  key={action.id}
                  type="button"
                  onClick={() => setSelectedAction(action.id)}
                  className={`flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-semibold transition-all ${
                    selectedAction === action.id ? action.color + ' shadow-sm' : 'text-muted-foreground hover:bg-secondary/50'
                  }`}
                >
                  {action.icon}
                  {action.name}
                </button>
              ))}
            </div>
            
            {selectedAction === 'convert' && (
              <select 
                value={selectedLanguage} 
                onChange={(e) => setSelectedLanguage(e.target.value)}
                className="bg-secondary/30 text-xs font-semibold px-3 py-1.5 rounded-lg border outline-none focus:ring-1 focus:ring-primary h-[34px]"
              >
                {LANGUAGES.map(lang => (
                  <option key={lang} value={lang}>{lang}</option>
                ))}
              </select>
            )}
          </div>

          <div className="relative group">
            <textarea
              className="w-full bg-secondary/20 border border-border focus:border-primary/50 focus:ring-4 focus:ring-primary/10 rounded-2xl px-5 py-4 pr-16 outline-none transition-all placeholder:text-muted-foreground/50 min-h-[120px] resize-none"
              placeholder={`Ask anything about code... (${selectedAction === 'generate' ? 'Describe the code' : 'Paste the code here'})`}
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter' && !e.shiftKey) {
                  e.preventDefault();
                  handleSubmit(e);
                }
              }}
            />
            <button
              type="submit"
              disabled={loading || !input.trim()}
              className="absolute bottom-4 right-4 p-2 bg-primary text-primary-foreground rounded-xl hover:bg-primary/90 disabled:opacity-50 disabled:cursor-not-allowed transition-all shadow-lg hover:shadow-primary/30"
            >
              {loading ? <Loader2 size={24} className="animate-spin" /> : <Send size={24} />}
            </button>
          </div>
          <p className="text-[10px] text-muted-foreground/60 text-center uppercase tracking-widest font-bold">
            Powered by DeepSeek Coder V2 (Free Open Source)
          </p>
        </form>
      </div>
    </div>
  );
}

export default ChatInterface;
