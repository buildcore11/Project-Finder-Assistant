import React from "react";
import { ConversationListItem } from "../lib/api";

interface SidebarProps {
    conversations: ConversationListItem[];
    activeId: string | null;
    onSelect: (id: string) => void;
    onNewChat: () => void;
    onDelete: (id: string) => void;
}

const Sidebar: React.FC<SidebarProps> = ({
    conversations,
    activeId,
    onSelect,
    onNewChat,
    onDelete,
}) => {
    return (
        <div className="w-80 h-full bg-gray-900 text-white flex flex-col border-r border-gray-800 shadow-xl overflow-hidden">
            {/* Sidebar Header */}
            <div className="p-4">
                <button
                    onClick={onNewChat}
                    className="w-full flex items-center gap-3 px-4 py-3 rounded-xl border border-gray-700 bg-gray-800 hover:bg-gray-750 transition-all font-semibold shadow-lg shadow-black/20 group"
                >
                    <span className="w-6 h-6 flex items-center justify-center bg-white text-gray-900 rounded-lg text-xl font-bold group-hover:scale-110 transition-transform">
                        +
                    </span>
                    New Chat
                </button>
            </div>

            {/* Conversation List */}
            <div className="flex-1 overflow-y-auto px-3 space-y-2 custom-scrollbar py-2">
                <h2 className="px-3 text-[10px] font-bold uppercase tracking-widest text-gray-500 mb-2">
                    History
                </h2>
                {conversations.length === 0 ? (
                    <div className="px-3 py-6 text-center text-sm text-gray-600 italic">
                        No history yet
                    </div>
                ) : (
                    conversations
                        .sort((a, b) => new Date(b.updated_at).getTime() - new Date(a.updated_at).getTime())
                        .map((conv) => (
                            <div
                                key={conv.id}
                                className={`group flex items-center justify-between p-3 rounded-xl cursor-pointer transition-all ${activeId === conv.id
                                        ? "bg-blue-600/20 text-blue-400 border border-blue-600/30"
                                        : "hover:bg-gray-800 text-gray-400 border border-transparent"
                                    }`}
                                onClick={() => onSelect(conv.id)}
                            >
                                <div className="flex flex-col flex-1 min-w-0 pr-2">
                                    <span className="text-sm font-medium truncate">
                                        {conv.title || "Untitled Chat"}
                                    </span>
                                    <span className="text-[10px] text-gray-600 font-mono">
                                        {new Date(conv.updated_at).toLocaleDateString([], { month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' })}
                                    </span>
                                </div>
                                <button
                                    onClick={(e) => {
                                        e.stopPropagation();
                                        onDelete(conv.id);
                                    }}
                                    className="opacity-0 group-hover:opacity-100 p-1.5 hover:bg-red-500/20 hover:text-red-500 rounded-lg transition-all"
                                    title="Delete Chat"
                                >
                                    <svg xmlns="http://www.w3.org/2000/svg" className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                                        <polyline points="3 6 5 6 21 6"></polyline>
                                        <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"></path>
                                        <line x1="10" y1="11" x2="10" y2="17"></line>
                                        <line x1="14" y1="11" x2="14" y2="17"></line>
                                    </svg>
                                </button>
                            </div>
                        ))
                )}
            </div>

            {/* Sidebar Footer */}
            <div className="p-4 border-t border-gray-800 bg-gray-900/50">
                <div className="flex items-center gap-3 px-2">
                    <div className="w-8 h-8 rounded-full bg-gradient-to-tr from-blue-600 to-indigo-600 flex items-center justify-center text-xs font-bold ring-2 ring-gray-800">
                        UI
                    </div>
                    <div className="flex flex-col">
                        <span className="text-sm font-bold text-gray-200">User Profile</span>
                        <span className="text-[10px] text-gray-500 font-medium">Free Tier</span>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default Sidebar;
