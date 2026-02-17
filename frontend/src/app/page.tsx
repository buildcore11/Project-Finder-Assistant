"use client";

import { useState, useRef, useEffect, useCallback } from "react";
import {
    sendChatMessage,
    Project,
    ChatResponse,
    ConversationListItem,
    fetchConversations,
    fetchConversationDetail,
    deleteConversation,
    Message
} from "../lib/api";
import ProjectCard from "../components/ProjectCard";
import Sidebar from "../components/Sidebar";

const WELCOME_MESSAGE: Message = {
    role: "assistant",
    content: "Hello! I'm your AI Project Finder Assistant. Tell me what kind of project you're looking for (e.g., 'Python AI projects' or 'React web app'), and I'll find the best GitHub repositories for you!",
};

export default function Home() {
    const [messages, setMessages] = useState<Message[]>([WELCOME_MESSAGE]);
    const [input, setInput] = useState("");
    const [isLoading, setIsLoading] = useState(false);
    const [conversations, setConversations] = useState<ConversationListItem[]>([]);
    const [activeConversationId, setActiveConversationId] = useState<string | null>(null);
    const [isSidebarOpen, setIsSidebarOpen] = useState(true);

    const messagesEndRef = useRef<HTMLDivElement>(null);

    const scrollToBottom = () => {
        messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
    };

    const loadConversations = useCallback(async () => {
        try {
            const list = await fetchConversations();
            setConversations(list);
        } catch (error) {
            console.error("Failed to load history", error);
        }
    }, []);

    useEffect(() => {
        loadConversations();
    }, [loadConversations]);

    useEffect(() => {
        scrollToBottom();
    }, [messages]);

    const handleNewChat = () => {
        setActiveConversationId(null);
        setMessages([WELCOME_MESSAGE]);
    };

    const handleSelectConversation = async (id: string) => {
        setActiveConversationId(id);
        setIsLoading(true);
        try {
            const detail = await fetchConversationDetail(id);
            setMessages(detail.messages);
        } catch (error) {
            console.error("Failed to fetch chat detail", error);
        } finally {
            setIsLoading(false);
        }
    };

    const handleDeleteConversation = async (id: string) => {
        try {
            await deleteConversation(id);
            if (activeConversationId === id) {
                handleNewChat();
            }
            loadConversations();
        } catch (error) {
            console.error("Failed to delete chat", error);
        }
    };

    const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
        e.preventDefault();
        if (!input.trim() || isLoading) return;

        const userMessage = input.trim();
        setInput("");
        setMessages((prev) => [...prev, { role: "user", content: userMessage }]);
        setIsLoading(true);

        try {
            const data: ChatResponse = await sendChatMessage(userMessage, activeConversationId || undefined);

            if (!activeConversationId) {
                setActiveConversationId(data.conversation_id);
                loadConversations();
            }

            setMessages((prev) => [
                ...prev,
                {
                    role: "assistant",
                    content: data.assistant_message,
                    projects: data.projects && data.projects.length > 0 ? data.projects : undefined,
                },
            ]);
        } catch (_error) {
            setMessages((prev) => [
                ...prev,
                {
                    role: "assistant",
                    content: "Sorry, I had trouble finding projects for you. Please check if the backend is running.",
                },
            ]);
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <div className="flex h-screen bg-gray-50 overflow-hidden font-sans">
            {/* Sidebar toggle for mobile */}
            <div className={`fixed inset-0 z-40 transition-opacity bg-black/50 lg:hidden ${isSidebarOpen ? "opacity-100" : "opacity-0 pointer-events-none"}`} onClick={() => setIsSidebarOpen(false)}></div>

            <aside className={`fixed lg:static inset-y-0 left-0 z-50 transition-transform transform ${isSidebarOpen ? "translate-x-0" : "-translate-x-full lg:hidden"} lg:translate-x-0`}>
                <Sidebar
                    conversations={conversations}
                    activeId={activeConversationId}
                    onSelect={handleSelectConversation}
                    onNewChat={handleNewChat}
                    onDelete={handleDeleteConversation}
                />
            </aside>

            <main className="flex-1 flex flex-col h-full min-w-0">
                {/* Header */}
                <header className="bg-white border-b border-gray-200 py-3 px-6 flex items-center justify-between shadow-sm z-10 h-[72px]">
                    <div className="flex items-center gap-4">
                        <button
                            onClick={() => setIsSidebarOpen(!isSidebarOpen)}
                            className="p-2 hover:bg-gray-100 rounded-xl transition-all"
                            aria-label="Toggle Sidebar"
                            title="Toggle Sidebar"
                        >
                            <svg xmlns="http://www.w3.org/2000/svg" className="w-6 h-6 text-gray-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16m-7 6h7" />
                            </svg>
                        </button>
                        <div className="flex items-center gap-3">
                            <div className="w-9 h-9 bg-blue-600 rounded-xl flex items-center justify-center text-white text-lg font-bold shadow-lg shadow-blue-200">
                                AI
                            </div>
                            <div>
                                <h1 className="text-lg font-bold text-gray-900 leading-tight">Project Finder</h1>
                                <p className="text-[10px] text-green-500 font-bold uppercase tracking-wider flex items-center gap-1">
                                    <span className="w-1.5 h-1.5 bg-green-500 rounded-full animate-pulse"></span>
                                    Rule-Engine Active
                                </p>
                            </div>
                        </div>
                    </div>
                </header>

                {/* Chat Container */}
                <div className="flex-1 overflow-y-auto p-4 md:p-8 space-y-8 scroll-smooth lg:px-20">
                    <div className="max-w-4xl mx-auto space-y-8">
                        {messages.map((m: Message, i: number) => (
                            <div key={i} className={`flex ${m.role === "user" ? "justify-end" : "justify-start animate-in fade-in slide-in-from-bottom-2 duration-300"}`}>
                                <div
                                    className={`max-w-[90%] p-5 md:p-6 rounded-3xl shadow-sm ${m.role === "user"
                                        ? "bg-blue-600 text-white rounded-tr-none shadow-blue-100"
                                        : "bg-white border border-gray-100 text-gray-800 rounded-tl-none"
                                        }`}
                                >
                                    <div className="text-sm md:text-[15px] leading-relaxed whitespace-pre-wrap">{m.content}</div>

                                    {m.projects && m.projects.length > 0 && (
                                        <div className="mt-8 grid grid-cols-1 md:grid-cols-2 gap-6">
                                            {m.projects.map((project: Project, idx: number) => (
                                                <ProjectCard key={idx} project={project} />
                                            ))}
                                        </div>
                                    )}
                                </div>
                            </div>
                        ))}
                        {isLoading && (
                            <div className="flex justify-start">
                                <div className="bg-white border border-gray-100 p-6 rounded-3xl rounded-tl-none shadow-sm flex items-center gap-3">
                                    <div className="flex space-x-1.5">
                                        <div className="w-2 h-2 bg-blue-500 rounded-full animate-bounce [animation-delay:-0.3s]"></div>
                                        <div className="w-2 h-2 bg-blue-400 rounded-full animate-bounce [animation-delay:-0.15s]"></div>
                                        <div className="w-2 h-2 bg-blue-300 rounded-full animate-bounce"></div>
                                    </div>
                                    <span className="text-xs text-gray-400 font-bold uppercase tracking-widest">Processing Intent</span>
                                </div>
                            </div>
                        )}
                        <div ref={messagesEndRef} />
                    </div>
                </div>

                {/* Input Area */}
                <div className="bg-white border-t border-gray-200 p-4 md:p-6 lg:px-20 h-[100px] flex items-center">
                    <form onSubmit={handleSubmit} className="max-w-4xl mx-auto flex gap-3 w-full">
                        <div className="flex-1 relative">
                            <input
                                type="text"
                                value={input}
                                onChange={(e) => setInput(e.target.value)}
                                placeholder="E.g., 'beginner python web scraper'..."
                                className="w-full bg-gray-100 border-none rounded-2xl py-4 pl-6 pr-12 focus:ring-2 focus:ring-blue-500 focus:bg-white transition-all text-gray-800 placeholder-gray-400 outline-none"
                                disabled={isLoading}
                            />
                            <div className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-400">
                                <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor">
                                    <path fillRule="evenodd" d="M8 4a4 4 0 100 8 4 4 0 000-8zM2 8a6 6 0 1110.89 3.476l4.817 4.817a1 1 0 01-1.414 1.414l-4.816-4.816A6 6 0 012 8z" clipRule="evenodd" />
                                </svg>
                            </div>
                        </div>
                        <button
                            type="submit"
                            disabled={isLoading || !input.trim()}
                            className="bg-blue-600 text-white px-8 rounded-2xl font-bold hover:bg-blue-700 disabled:bg-gray-200 disabled:text-gray-400 transition-all shadow-lg shadow-blue-200 min-w-[120px]"
                        >
                            {isLoading ? "Thinking" : "Send"}
                        </button>
                    </form>
                </div>
            </main>
        </div>
    );
}
