import { ChatMessage } from "../services/geminiService";

export interface Conversation {
  id: string;
  title: string;
  messages: ChatMessage[];
  timestamp: number;
}

const STORAGE_KEY = 'devassist_history';

export const historyService = {
  getHistory(): Conversation[] {
    const data = localStorage.getItem(STORAGE_KEY);
    return data ? JSON.parse(data) : [];
  },

  saveConversation(conversation: Conversation) {
    const history = this.getHistory();
    const index = history.findIndex(c => c.id === conversation.id);
    
    if (index >= 0) {
      history[index] = conversation;
    } else {
      history.unshift(conversation);
    }
    
    localStorage.setItem(STORAGE_KEY, JSON.stringify(history));
  },

  deleteConversation(id: string) {
    const history = this.getHistory().filter(c => c.id !== id);
    localStorage.setItem(STORAGE_KEY, JSON.stringify(history));
  },

  clearHistory() {
    localStorage.removeItem(STORAGE_KEY);
  }
};
