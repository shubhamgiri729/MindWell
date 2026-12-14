import request from "../api/client";


// --------------------------------------------------------------------
// Send a message to the AI chatbot
// --------------------------------------------------------------------

export async function sendChatMessage(conversation) {

  return request(
    "/chat/",
    {
      method: "POST",

      body: {
        conversation,
      },
    }
  );
}


// --------------------------------------------------------------------
// Analyze the completed conversation
//
// IMPORTANT:
// We do NOT send student_id.
//
// The Django backend identifies the student using:
//
//     request.user
//
// The authentication token is automatically added by
// src/api/client.js.
// --------------------------------------------------------------------

export async function analyzeConversation(
  conversation
) {

  return request(
    "/analyze-conversation/",
    {
      method: "POST",

      body: {
        conversation,
      },
    }
  );
}