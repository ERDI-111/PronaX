'use client';

import React, { useState, useEffect, useRef } from 'react';
import Header from '@/components/Header';
import Footer from '@/components/Footer';
import Link from 'next/link';
import { MessageSquare, Send, User, ArrowRight } from 'lucide-react';

interface ThreadMessage {
  id: string;
  sender: 'buyer' | 'seller';
  text: string;
  timestamp: string;
}

interface Conversation {
  id: string;             // contact_message id
  userName: string;
  userEmail?: string;
  userPhone?: string;
  propertyTitle: string;
  lastMessage: string;
  unread: boolean;
  messages: ThreadMessage[];
}

export default function MessagesPage() {
  const [conversations, setConversations] = useState<Conversation[]>([]);
  const [loading, setLoading] = useState(true);
  const [activeConvId, setActiveConvId] = useState<string>('');
  const [inputText, setInputText] = useState('');
  const [sending, setSending] = useState(false);
  const [sendStatus, setSendStatus] = useState<'idle' | 'sent' | 'error'>('idle');
  const bottomRef = useRef<HTMLDivElement>(null);

  const fetchConversations = async () => {
    try {
      const res = await fetch('/api/messages');
      const data = res.ok ? await res.json() : null;
      if (data?.messages && Array.isArray(data.messages)) {
        const convs: Conversation[] = data.messages.map((m: any) => {
          // Build thread: original message first, then all replies
          const thread: ThreadMessage[] = [
            {
              id: `orig-${m.id}`,
              sender: 'buyer',
              text: m.message,
              timestamp: new Date(m.created_at).toLocaleTimeString('sq-AL', {
                hour: '2-digit',
                minute: '2-digit',
              }),
            },
          ];
          if (Array.isArray(m.replies)) {
            for (const r of m.replies) {
              thread.push({
                id: r.id,
                sender: 'seller',
                text: r.reply_text,
                timestamp: new Date(r.created_at).toLocaleTimeString('sq-AL', {
                  hour: '2-digit',
                  minute: '2-digit',
                }),
              });
            }
          }
          return {
            id: m.id,
            userName: m.name,
            userEmail: m.email,
            userPhone: m.phone,
            propertyTitle: m.property_title || m.subject || 'Pyetje e përgjithshme',
            lastMessage: thread[thread.length - 1]?.text || m.message,
            unread: !m.is_read,
            messages: thread,
          };
        });
        setConversations(convs);
        if (convs.length > 0 && !activeConvId) setActiveConvId(convs[0].id);
      }
    } catch {
      setConversations([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchConversations();
    // Poll every 15 seconds so new replies appear automatically
    const interval = setInterval(fetchConversations, 15000);
    return () => clearInterval(interval);
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Scroll to bottom when active conversation changes or new messages arrive
  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [activeConvId, conversations]);

  const activeConv = conversations.find((c) => c.id === activeConvId) || conversations[0];

  const handleSend = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!inputText.trim() || !activeConv || sending) return;

    const text = inputText.trim();
    const newMsg: ThreadMessage = {
      id: `m-${Date.now()}`,
      sender: 'buyer',
      text,
      timestamp: new Date().toLocaleTimeString('sq-AL', { hour: '2-digit', minute: '2-digit' }),
    };

    // Optimistic update
    setConversations((prev) =>
      prev.map((c) =>
        c.id === activeConvId
          ? { ...c, lastMessage: text, messages: [...c.messages, newMsg] }
          : c
      )
    );
    setInputText('');
    setSending(true);
    setSendStatus('idle');

    try {
      // Buyer sending a follow-up message goes to contact API
      const res = await fetch('/api/contact', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: activeConv.userName,
          email: activeConv.userEmail,
          phone: activeConv.userPhone,
          subject: `Vazhdim bisede: ${activeConv.propertyTitle}`,
          message: text,
        }),
      });
      const data = await res.json();
      setSendStatus(data.success ? 'sent' : 'error');
    } catch {
      setSendStatus('error');
    } finally {
      setSending(false);
      setTimeout(() => setSendStatus('idle'), 4000);
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-slate-50 text-slate-900">
      <Header />

      <main className="flex-1 max-w-6xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-10">
        <div className="mb-6">
          <div className="flex items-center gap-2 text-xs font-semibold text-emerald-600 uppercase tracking-wider mb-1">
            <span>Paneli i Përdoruesit</span>
            <span>/</span>
            <span>Komunikimi</span>
          </div>
          <h1 className="text-3xl font-black text-[#0B192C] tracking-tight">
            Mesazhet e Mia
          </h1>
          <p className="text-sm text-slate-600 mt-1">
            Shih bisedat me stafin e PronaX dhe pronarët e pronave.
          </p>
        </div>

        {loading ? (
          <div className="bg-white rounded-3xl border border-slate-200/80 shadow-sm p-16 flex flex-col items-center justify-center">
            <div className="w-10 h-10 border-4 border-emerald-500 border-t-transparent rounded-full animate-spin mb-3" />
            <span className="text-xs text-slate-500">Duke ngarkuar mesazhet...</span>
          </div>
        ) : conversations.length === 0 ? (
          <div className="bg-white rounded-3xl border border-slate-200/80 shadow-sm p-16 flex flex-col items-center justify-center text-center">
            <div className="w-16 h-16 rounded-full bg-slate-100 flex items-center justify-center mb-4">
              <MessageSquare className="w-8 h-8 text-slate-400" />
            </div>
            <h3 className="text-lg font-black text-[#0B192C] mb-2">Ende nuk keni mesazhe</h3>
            <p className="text-xs text-slate-500 max-w-md mb-6 leading-relaxed">
              Kur dërgoni një pyetje ose kontaktoni pronarë, bisedat do të shfaqen këtu.
            </p>
            <div className="flex flex-wrap items-center justify-center gap-3">
              <Link
                href="/blej-prone"
                className="px-5 py-2.5 rounded-xl font-bold text-xs text-slate-700 bg-slate-100 hover:bg-slate-200 transition-colors"
              >
                Shfleto Pronat
              </Link>
              <Link
                href="/kontakti"
                className="px-5 py-2.5 rounded-xl font-bold text-xs text-white bg-emerald-600 hover:bg-emerald-500 transition-colors flex items-center gap-1.5 shadow-sm"
              >
                <span>Na Kontaktoni</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </div>
          </div>
        ) : (
          <div className="bg-white rounded-3xl border border-slate-200/80 shadow-sm overflow-hidden grid grid-cols-1 md:grid-cols-12 min-h-[540px]">
            {/* Left sidebar — conversation list */}
            <div className="md:col-span-4 border-r border-slate-100 overflow-y-auto">
              <div className="p-3 border-b border-slate-100">
                <span className="text-[11px] font-bold text-slate-500 uppercase tracking-wider">
                  Bisedat Aktive ({conversations.length})
                </span>
              </div>
              {conversations.map((conv) => (
                <button
                  key={conv.id}
                  onClick={() => setActiveConvId(conv.id)}
                  className={`w-full text-left p-3.5 border-b border-slate-50 hover:bg-slate-50 transition-colors flex items-start gap-3 ${
                    conv.id === activeConvId ? 'bg-emerald-50 border-l-2 border-l-emerald-500' : ''
                  }`}
                >
                  <div className="w-8 h-8 rounded-full bg-emerald-100 text-emerald-700 font-black text-xs flex items-center justify-center flex-shrink-0 mt-0.5">
                    {conv.userName.slice(0, 2).toUpperCase()}
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-1.5">
                      <span className="font-bold text-xs text-slate-900 truncate">{conv.userName}</span>
                      {conv.unread && (
                        <span className="w-2 h-2 rounded-full bg-emerald-500 flex-shrink-0" />
                      )}
                    </div>
                    <span className="text-[11px] text-emerald-600 font-semibold block truncate">
                      {conv.propertyTitle}
                    </span>
                    <span className="text-[11px] text-slate-400 truncate block mt-0.5">
                      {conv.lastMessage}
                    </span>
                  </div>
                </button>
              ))}
            </div>

            {/* Right — active conversation */}
            <div className="md:col-span-8 flex flex-col">
              {activeConv ? (
                <>
                  {/* Conversation header */}
                  <div className="p-4 border-b border-slate-100 flex items-center gap-3 bg-slate-50/50">
                    <div className="w-9 h-9 rounded-full bg-emerald-100 text-emerald-700 font-black text-xs flex items-center justify-center">
                      {activeConv.userName.slice(0, 2).toUpperCase()}
                    </div>
                    <div>
                      <div className="font-bold text-sm text-slate-900">{activeConv.userName}</div>
                      <div className="text-[11px] text-slate-500">{activeConv.userEmail}</div>
                    </div>
                    <div className="ml-auto text-right">
                      <span className="text-[10px] font-semibold text-emerald-600 bg-emerald-50 px-2 py-1 rounded-lg">
                        {activeConv.propertyTitle}
                      </span>
                    </div>
                  </div>

                  {/* Messages thread */}
                  <div className="flex-1 overflow-y-auto p-4 space-y-3 bg-slate-50/30">
                    {activeConv.messages.map((m) => (
                      <div
                        key={m.id}
                        className={`flex flex-col ${m.sender === 'seller' ? 'items-end' : 'items-start'}`}
                      >
                        {m.sender === 'seller' && (
                          <span className="text-[10px] text-slate-400 mb-0.5 px-1">PronaX</span>
                        )}
                        <div
                          className={`max-w-[75%] px-3.5 py-2.5 rounded-2xl text-xs leading-relaxed ${
                            m.sender === 'seller'
                              ? 'bg-emerald-600 text-white rounded-br-sm'
                              : 'bg-white border border-slate-200 text-slate-800 rounded-bl-sm shadow-sm'
                          }`}
                        >
                          {m.text}
                        </div>
                        <span className="text-[10px] text-slate-400 mt-1 px-1">{m.timestamp}</span>
                      </div>
                    ))}
                    <div ref={bottomRef} />
                  </div>

                  {/* Send status toast */}
                  {sendStatus !== 'idle' && (
                    <div
                      className={`mx-3 mb-2 px-3 py-2 rounded-xl text-xs font-semibold flex items-center gap-2 ${
                        sendStatus === 'sent'
                          ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                          : 'bg-red-50 text-red-700 border border-red-200'
                      }`}
                    >
                      {sendStatus === 'sent'
                        ? '✓ Mesazhi u dërgua!'
                        : '✗ Dërgimi dështoi — provo sërish'}
                    </div>
                  )}

                  {/* Input */}
                  <form onSubmit={handleSend} className="p-3 border-t border-slate-100 bg-white flex gap-2">
                    <input
                      type="text"
                      value={inputText}
                      onChange={(e) => setInputText(e.target.value)}
                      placeholder="Shkruaj pyetjen tënde..."
                      disabled={sending}
                      className="flex-1 px-4 py-2.5 rounded-xl border border-slate-200 text-xs focus:outline-none focus:ring-2 focus:ring-emerald-500 bg-slate-50 disabled:opacity-60"
                    />
                    <button
                      type="submit"
                      disabled={!inputText.trim() || sending}
                      className="px-4 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 disabled:opacity-50 text-white font-bold text-xs transition-colors flex items-center gap-1.5"
                    >
                      {sending ? (
                        <div className="w-3.5 h-3.5 border-2 border-white border-t-transparent rounded-full animate-spin" />
                      ) : (
                        <Send className="w-3.5 h-3.5" />
                      )}
                      <span>{sending ? 'Duke dërguar...' : 'Dërgo'}</span>
                    </button>
                  </form>
                </>
              ) : (
                <div className="flex-1 flex items-center justify-center p-8 text-center text-slate-400 text-xs">
                  <div className="flex flex-col items-center gap-2">
                    <User className="w-8 h-8 text-slate-200" />
                    <span>Zgjidhni një bisedë nga kolona majtas</span>
                  </div>
                </div>
              )}
            </div>
          </div>
        )}
      </main>

      <Footer />
    </div>
  );
}
