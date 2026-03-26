import React, { useState, useEffect } from 'react';
import { Sun, Moon, Plus, Trash2, History, Settings, Code, Sparkles } from 'lucide-react';
import ChatInterface from './components/ChatInterface';
import Sidebar from './components/Sidebar';

function App() {
  const [darkMode, setDarkMode] = useState(true);
  const [chats, setChats] = useState(() => {
    const saved = localStorage.getItem('ai_code_chats');
    return saved ? JSON.parse(saved) : [{ id: Date.now(), title: 'New Chat', messages: [] }];
  });
  const [activeChatId, setActiveChatId] = useState(chats[0]?.id);

  useEffect(() => {
    localStorage.setItem('ai_code_chats', JSON.stringify(chats));
  }, [chats]);

  useEffect(() => {
    if (darkMode) {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
  }, [darkMode]);

  const activeChat = chats.find(chat => chat.id === activeChatId) || chats[0];

  const createNewChat = () => {
    const newChat = { id: Date.now(), title: 'New Chat', messages: [] };
    setChats([newChat, ...chats]);
    setActiveChatId(newChat.id);
  };

  const deleteChat = (id) => {
    const updatedChats = chats.filter(chat => chat.id !== id);
    if (updatedChats.length === 0) {
      const newChat = { id: Date.now(), title: 'New Chat', messages: [] };
      setChats([newChat]);
      setActiveChatId(newChat.id);
    } else {
      setChats(updatedChats);
      if (activeChatId === id) {
        setActiveChatId(updatedChats[0].id);
      }
    }
  };

  const updateChatMessages = (chatId, messages) => {
    setChats(prevChats => prevChats.map(chat => {
      if (chat.id === chatId) {
        let title = chat.title;
        if (messages.length > 0 && chat.title === 'New Chat') {
          title = messages[0].content.slice(0, 30) + '...';
        }
        return { ...chat, messages, title };
      }
      return chat;
    }));
  };

  return (
    <div className="flex h-screen w-full overflow-hidden bg-background text-foreground transition-colors duration-300">
      {/* Sidebar */}
      <Sidebar 
        chats={chats} 
        activeChatId={activeChatId} 
        onSelectChat={setActiveChatId} 
        onNewChat={createNewChat} 
        onDeleteChat={deleteChat}
      />

      {/* Main Content */}
      <main className="flex flex-1 flex-col overflow-hidden relative">
        {/* Header */}
        <header className="flex h-16 items-center justify-between border-b px-6 sticky top-0 bg-background/80 backdrop-blur-md z-10">
          <div className="flex items-center gap-2">
            <div className="bg-primary/10 p-2 rounded-lg text-primary">
              <Code size={24} />
            </div>
            <h1 className="text-xl font-bold tracking-tight">AI Code Gen <span className="text-primary text-xs ml-1 font-normal bg-primary/10 px-2 py-0.5 rounded-full">v1.0</span></h1>
          </div>
          <button 
            onClick={() => setDarkMode(!darkMode)}
            className="p-2 rounded-full hover:bg-secondary transition-colors"
          >
            {darkMode ? <Sun size={20} className="text-yellow-400" /> : <Moon size={20} />}
          </button>
        </header>

        {/* Chat Area */}
        <ChatInterface 
          chat={activeChat} 
          onUpdateMessages={(msgs) => updateChatMessages(activeChat.id, msgs)} 
        />
      </main>
    </div>
  );
}

export default App;
