const API_URL = "http://localhost:8000";

export interface ProjectExplanation {
    what_you_will_learn: string;
    why_it_matches: string;
    improvement_suggestion: string;
}

export interface Project {
    name: string;
    owner: string;
    url: string;
    description: string;
    stars: number;
    language: string;
    difficulty: "Beginner" | "Intermediate" | "Advanced";
    match_score: number;
    is_dead: boolean;
    explanation: ProjectExplanation;
}

export interface ConversationListItem {
    id: string;
    title: string;
    updated_at: string;
}

export interface Message {
    role: "user" | "assistant";
    content: string;
    projects?: Project[];
}

export interface ChatResponse {
    conversation_id: string;
    intent: {
        intent_type: string;
        tech_stack: string[];
        difficulty: string;
        search_query: string;
    };
    projects: Project[];
    assistant_message: string;
}

export async function sendChatMessage(message: string, conversationId?: string): Promise<ChatResponse> {
    const response = await fetch(`${API_URL}/chat`, {
        method: "POST",
        headers: {
            "Content-Type": "application/json",
        },
        body: JSON.stringify({ message, conversation_id: conversationId }),
    });

    if (!response.ok) {
        throw new Error("Failed to fetch projects");
    }

    return response.json();
}

export async function fetchConversations(): Promise<ConversationListItem[]> {
    const response = await fetch(`${API_URL}/conversations`);
    return response.json();
}

export async function fetchConversationDetail(id: string): Promise<{ messages: Message[] }> {
    const response = await fetch(`${API_URL}/conversations/${id}`);
    return response.json();
}

export async function deleteConversation(id: string): Promise<void> {
    await fetch(`${API_URL}/conversations/${id}`, { method: "DELETE" });
}
