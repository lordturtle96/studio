export type Persona = "hypatia" | "hectae" | "hella";

export type Message = {
    id: string;
    role: "user" | "assistant";
    content: string;
    persona?: Persona;
    isStreaming?: boolean;
};
