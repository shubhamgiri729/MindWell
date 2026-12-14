import request from "./client";
import { USE_MOCK } from "./config";

// Student support chatbot. Server picks the student from the login token.
const delay = (v) => new Promise((r) => setTimeout(() => r(v), 250));
let mockChat = [];

function mockRespond(text) {
  const t = text.toLowerCase();
  if (/(suicide|kill myself|hurt myself|end my life|self.harm)/.test(t))
    return ["High", "I'm concerned about what you shared. Please use the Emergency support button or call 112 right now."];
  if (/(hopeless|panic|overwhelmed|depressed|anxious)/.test(t))
    return ["Moderate", "Thank you for sharing this. A counselor can help — you can book one from the Counseling tab."];
  return ["Low", "Thank you for sharing. You can keep journaling, or book a counselor if you would like support."];
}

export async function sendChatMessage(message) {
  if (USE_MOCK) {
    const [concern_level, response] = mockRespond(message);
    const m = { id: Date.now(), message, response, concern_level, created_at: new Date().toISOString() };
    mockChat = [...mockChat, m];
    return delay(m);
  }
  return request("/chat", { method: "POST", body: { message } });
}

export async function getChatHistory() {
  if (USE_MOCK) return delay(mockChat);
  return request("/chat/history");
}
