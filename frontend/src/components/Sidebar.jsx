import React from 'react';
import { Plus, MessageSquare, Trash2, History } from 'lucide-react';

function Sidebar({ chats, activeChatId, onSelectChat, onNewChat, onDeleteChat }) {
  return (
    <aside className="w-64 flex flex-col h-full border-r bg-secondary/20 backdrop-blur-xl z-20">
      <div className="p-4 border-b">
        <button 
          onClick={onNewChat}
          className="flex w-full items-center justify-center gap-2 rounded-lg bg-primary px-4 py-2 text-primary-foreground hover:bg-primary/90 transition-all font-medium shadow-lg hover:shadow-primary/30"
        >
          <Plus size={18} />
          New Generative Chat
        </button>
      </div>

      <div className="flex-1 overflow-y-auto py-2 p-2">
        <div className="flex items-center gap-2 px-3 py-2 text-xs font-semibold uppercase text-muted-foreground/60 tracking-wider">
          <History size={14} />
          <span>Chat History</span>
        </div>
        <div className="space-y-1 mt-2">
          {chats.map(chat => (
            <div 
              key={chat.id} 
              className={`group flex items-center justify-between rounded-lg px-3 py-2 text-sm transition-all cursor-pointer ${
                activeChatId === chat.id 
                  ? 'bg-primary/10 text-primary font-medium' 
                  : 'hover:bg-secondary/40 text-muted-foreground'
              }`}
              onClick={() => onSelectChat(chat.id)}
            >
              <div className="flex items-center gap-2 overflow-hidden">
                <MessageSquare size={16} />
                <span className="truncate">{chat.title || 'New Chat'}</span>
              </div>
              <button 
                className={`opacity-0 group-hover:opacity-100 p-1 hover:text-red-500 transition-opacity ${activeChatId === chat.id ? 'opacity-100' : ''}`}
                onClick={(e) => {
                  e.stopPropagation();
                  onDeleteChat(chat.id);
                }}
              >
                <Trash2 size={14} />
              </button>
            </div>
          ))}
        </div>
      </div>

      <div className="p-4 border-t border-border mt-auto">
        <div className="flex items-center gap-3 p-3 rounded-xl bg-primary/5 border border-primary/10">
          <div className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center text-primary font-bold">
            KV
          </div>
          <div className="flex-1 overflow-hidden">
            <p className="text-sm font-semibold truncate leading-tight">Y. Vardhan</p>
            <p className="text-xs text-muted-foreground truncate leading-tight">Free Tier Active</p>
          </div>
        </div>
      </div>
    </aside>
  );
}

export default Sidebar;
