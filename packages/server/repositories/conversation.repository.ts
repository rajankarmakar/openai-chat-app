const conversations = new Map<string, string>();

export const conversationRepository = {
    getConversionId(conversationId: string) {
        return conversations.get(conversationId);
    },
    setConversationId(conversationId: string, requestId: string) {
        conversations.set(conversationId, requestId);
    },
};
