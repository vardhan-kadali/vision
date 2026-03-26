import React, { useState } from 'react';
import ReactMarkdown from 'react-markdown';
import { Prism as SyntaxHighlighter } from 'react-syntax-highlighter';
import { vscDarkPlus } from 'react-syntax-highlighter/dist/esm/styles/prism/index.js';
import { Copy, Check, User, Bot, Download } from 'lucide-react';

function MessageBubble({ message }) {
  const isUser = message.role === 'user';
  const [copied, setCopied] = useState(false);

  const copyToClipboard = (text) => {
    navigator.clipboard.writeText(text);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const downloadCode = (text, lang) => {
    const blob = new Blob([text], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `generated_code.${lang || 'txt'}`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  return (
    <div className={`flex w-full group ${isUser ? 'justify-end' : 'justify-start'} animate-in fade-in slide-in-from-bottom-2 duration-300`}>
      <div className={`flex max-w-[90%] gap-4 ${isUser ? 'flex-row-reverse' : 'flex-row'}`}>
        <div className={`flex h-10 w-10 shrink-0 select-none items-center justify-center rounded-xl shadow-md border ${
          isUser ? 'bg-primary text-primary-foreground border-primary/20' : 'bg-secondary text-secondary-foreground border-border'
        }`}>
          {isUser ? <User size={20} /> : <Bot size={20} />}
        </div>
        
        <div className={`flex flex-col gap-2 rounded-2xl px-5 py-4 shadow-sm border ${
          isUser ? 'bg-primary/5 border-primary/20' : 'bg-card border-border'
        }`}>
          {!isUser && (
            <div className="flex items-center gap-2 mb-1">
              <span className="text-[10px] font-bold uppercase tracking-widest text-primary/70">AI Response</span>
              <div className="h-1.5 w-1.5 rounded-full bg-primary animate-pulse" />
            </div>
          )}
          
          <div className="prose prose-sm dark:prose-invert max-w-none prose-pre:bg-transparent prose-pre:p-0">
            <ReactMarkdown
              components={{
                code(props) {
                  const { children, className, node, ...rest } = props;
                  const match = /language-(\w+)/.exec(className || '');
                  const codeContent = String(children).replace(/\n$/, '');
                  
                  return match ? (
                    <div className="relative group/code my-4 overflow-hidden rounded-xl border border-border bg-[#1e1e1e] shadow-xl">
                      <div className="flex items-center justify-between border-b border-white/5 bg-white/5 px-4 py-2">
                        <div className="flex items-center gap-2">
                          <div className="flex gap-1.5">
                            <div className="h-2.5 w-2.5 rounded-full bg-red-500/30" />
                            <div className="h-2.5 w-2.5 rounded-full bg-yellow-500/30" />
                            <div className="h-2.5 w-2.5 rounded-full bg-green-500/30" />
                          </div>
                          <span className="text-[10px] font-bold uppercase tracking-widest text-slate-400">
                            {match[1]}
                          </span>
                        </div>
                        <div className="flex items-center gap-1">
                          <button
                            onClick={() => copyToClipboard(codeContent)}
                            className="p-1.5 transition-all hover:bg-white/10 rounded-md text-slate-400 hover:text-white"
                            title="Copy Code"
                          >
                            {copied ? <Check size={14} className="text-green-400" /> : <Copy size={14} />}
                          </button>
                          <button
                            onClick={() => downloadCode(codeContent, match[1])}
                            className="p-1.5 transition-all hover:bg-white/10 rounded-md text-slate-400 hover:text-white"
                            title="Download Code"
                          >
                            <Download size={14} />
                          </button>
                        </div>
                      </div>
                      <SyntaxHighlighter
                        style={vscDarkPlus}
                        language={match[1]}
                        PreTag="div"
                        className="!m-0 !bg-transparent !p-4"
                        {...rest}
                      >
                        {codeContent}
                      </SyntaxHighlighter>
                    </div>
                  ) : (
                    <code className="bg-primary/10 rounded px-1.5 py-0.5 font-mono text-primary text-xs" {...rest}>
                      {children}
                    </code>
                  );
                },
              }}
            >
              {message.content}
            </ReactMarkdown>
          </div>
        </div>
      </div>
    </div>
  );
}

export default MessageBubble;
