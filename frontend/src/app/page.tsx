"use client";

import { useState, useRef, useEffect } from "react";
import { sendChatMessage, Project, ChatResponse } from "../lib/api";
import ProjectCard from "../components/ProjectCard";

interface Message {
    role: "user" | "assistant";
    content: string;
    projects?: Project[];
}

export default function Home() {
    const [messages, setMessages] = useState<Message[]>([
        {
            role: "assistant",
            content: "Hello! I'm your AI Project Finder Assistant. Tell me what kind of project you're looking for, and I'll find the best GitHub repositories for you!",
        },
    ]);
    const [input, setInput] = useState("");
    const [isLoading, setIsLoading] = useState(false);
    const messagesEndRef = useRef<HTMLDivElement>(null);

    const scrollToBottom = () => {
        messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
    };

    useEffect(() => {
        scrollToBottom();
    }, [messages]);

    const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
        e.preventDefault();
        if (!input.trim() || isLoading) return;

        const userMessage = input.trim();
        setInput("");
        setMessages((prev) => [...prev, { role: "user", content: userMessage }]);
        setIsLoading(true);

        try {
            const data: ChatResponse = await sendChatMessage(userMessage);

            const assistantContent = `I found ${data.projects.length} relevant projects for your request for "${data.intent.search_query}". I've ranked them based on match score and complexity.`;

            setMessages((prev) => [
                ...prev,
                {
                    role: "assistant",
                    content: assistantContent,
                    projects: data.projects,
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
        <main className="flex flex-col h-screen bg-gray-50">
            {/* Header */}
            <header className="bg-white border-b border-gray-200 py-4 px-6 flex items-center justify-between shadow-sm z-10">
                <div className="flex items-center gap-3">
                    <div className="w-10 h-10 bg-blue-600 rounded-xl flex items-center justify-center text-white text-xl font-bold shadow-lg shadow-blue-200">
                        AI
                    </div>
                    <div>
                        <h1 className="text-xl font-bold text-gray-900">Project Finder Assistant</h1>
                        <p className="text-xs text-green-500 font-medium flex items-center gap-1">
                            <span className="w-2 h-2 bg-green-500 rounded-full animate-pulse"></span>
                            Online & Ready
                        </p>
                    </div>
                </div>
            </header>

            {/* Chat Container */}
            <div className="flex-1 overflow-y-auto p-4 md:p-8 space-y-8">
                <div className="max-w-4xl mx-auto space-y-8">
                    {messages.map((m: Message, i: number) => (
                        <div key={i} className={`flex ${m.role === "user" ? "justify-end" : "justify-start"}`}>
                            <div
                                className={`max-w-[85%] p-4 md:p-6 rounded-3xl shadow-sm ${m.role === "user"
                                    ? "bg-blue-600 text-white rounded-tr-none"
                                    : "bg-white border border-gray-100 text-gray-800 rounded-tl-none"
                                    }`}
                            >
                                <div className="text-sm md:text-base leading-relaxed whitespace-pre-wrap">{m.content}</div>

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
                                <div className="flex space-x-1">
                                    <div className="w-2 h-2 bg-gray-300 rounded-full animate-bounce [animation-delay:-0.3s]"></div>
                                    <div className="w-2 h-2 bg-gray-300 rounded-full animate-bounce [animation-delay:-0.15s]"></div>
                                    <div className="w-2 h-2 bg-gray-300 rounded-full animate-bounce"></div>
                                </div>
                                <span className="text-sm text-gray-400 font-medium">Analyzing GitHub...</span>
                            </div>
                        </div>
                    )}
                    <div ref={messagesEndRef} />
                </div>
            </div>

            {/* Input Area */}
            <div className="bg-white border-t border-gray-200 p-4 md:p-6 shadow-2xl">
                <form onSubmit={handleSubmit} className="max-w-4xl mx-auto flex gap-3">
                    <input
                        type="text"
                        value={input}
                        onChange={(e) => setInput(e.target.value)}
                        placeholder="Search e.g., 'beginner python web scraper' or 'react final year project'"
                        className="flex-1 bg-gray-100 border-none rounded-2xl py-4 px-6 focus:ring-2 focus:ring-blue-500 focus:bg-white transition-all text-gray-800 placeholder-gray-400 outline-none"
                        disabled={isLoading}
                    />
                    <button
                        type="submit"
                        disabled={isLoading || !input.trim()}
                        className="bg-blue-600 text-white px-8 rounded-2xl font-bold hover:bg-blue-700 disabled:bg-gray-200 disabled:text-gray-400 transition-all shadow-lg shadow-blue-200 flex items-center justify-center min-w-[100px]"
                    >
                        {isLoading ? "Searching..." : "Post"}
                    </button>
                </form>
                <p className="text-center text-[10px] text-gray-400 mt-3 uppercase tracking-widest font-bold">
                    Powered by GitHub API & Rule-based Intelligence
                </p>
            </div>
        </main>
    );
}
