
export type Persona = "hypatia" | "hectae" | "hella";

export type Message = {
    id: string;
    role: "user" | "assistant";
    content: string;
    persona?: Persona;
    isStreaming?: boolean;
};

// Types for the new Character Generation feature
export type CharacterGenerationResult = {
    name: string;
    race: string;
    characterClass: string;
    personality: string;
    backstory: string;
};
