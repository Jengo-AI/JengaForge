// Opt in only after hosted chat and workflow synthesis pass smoke tests.
export const isAiAssistantEnabled = import.meta.env.VITE_ENABLE_AI_ASSISTANT === 'true';
