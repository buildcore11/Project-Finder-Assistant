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
    stars: number;
    language: string;
    difficulty: "Beginner" | "Intermediate" | "Advanced";
    match_score: number;
    is_dead: boolean;
    explanation: ProjectExplanation;
}

export interface ChatResponse {
    intent: {
        tech_stack: string[];
        difficulty: string;
        search_query: string;
    };
    projects: Project[];
}

export async function sendChatMessage(message: string): Promise<ChatResponse> {
    const response = await fetch(`${API_URL}/chat`, {
        method: "POST",
        headers: {
            "Content-Type": "application/json",
        },
        body: JSON.stringify({ message }),
    });

    if (!response.ok) {
        throw new Error("Failed to fetch projects");
    }

    return response.json();
}
