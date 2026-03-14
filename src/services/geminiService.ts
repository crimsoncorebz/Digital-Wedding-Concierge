import { GUEST_LIST } from "../constants";

// The actual AI logic has been moved to /api/chat.ts (Vercel Serverless Function)
// to keep the API key secure and follow Vercel's architecture.

export async function getChatResponse(userMessage: string, history: { role: 'user' | 'model', parts: { text: string }[] }[]) {
  try {
    const response = await fetch('/api/chat', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        message: userMessage,
        history: history,
      }),
    });

    if (!response.ok) {
      const errorData = await response.json();
      throw new Error(errorData.error || 'Failed to fetch response');
    }

    const data = await response.json();
    return data.text;
  } catch (error) {
    console.error("Error calling chat API:", error);
    throw error;
  }
}
