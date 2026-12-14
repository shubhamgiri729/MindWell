import React, { useState } from "react";
import {
  sendChatMessage,
  analyzeConversation,
} from "../../services/api";

const initialMessage = {
  id: 1,
  sender: "bot",
  text:
    "Hi! I'm MindWell. You can tell me what's been on your mind lately. I'm here to listen. Let's talk about what's been happening.",
};

export default function Chatbot({ user }) {
  const [input, setInput] = useState("");
  const [messages, setMessages] = useState([initialMessage]);

  const [loading, setLoading] = useState(false);
  const [analyzing, setAnalyzing] = useState(false);

  const [error, setError] = useState("");
  const [result, setResult] = useState(null);

  /*
   * Convert frontend messages into the format
   * expected by Django.
   */
  function getConversation() {
    return messages
      .filter((message) => message.sender === "student" ||
                           message.sender === "bot")
      .map((message) => ({
        role:
          message.sender === "student"
            ? "student"
            : "assistant",

        content: message.text,
      }));
  }

  /*
   * Send student's message to Gemini/OpenAI
   * through Django.
   */
  async function sendMessage(event) {
    event.preventDefault();

    const text = input.trim();

    if (!text || loading || analyzing) {
      return;
    }

    setInput("");
    setError("");

    const studentMessage = {
      id: Date.now(),
      sender: "student",
      text,
    };

    /*
     * Add student's message to the conversation.
     */
    const updatedMessages = [
      ...messages,
      studentMessage,
    ];

    setMessages(updatedMessages);
    setLoading(true);

    try {
      /*
       * Convert the complete conversation
       * to API format.
       */
      const conversation = updatedMessages.map(
        (message) => ({
          role:
            message.sender === "student"
              ? "student"
              : "assistant",

          content: message.text,
        })
      );

      /*
       * Call Gemini/OpenAI chatbot API.
       */
      const response = await sendChatMessage(
        conversation
      );

      /*
       * Add AI response.
       */
      setMessages((previous) => [
        ...previous,
        {
          id: Date.now() + 1,
          sender: "bot",
          text: response.response,
        },
      ]);
    } catch (err) {
      console.error("Chatbot error:", err);

      setError(
        "I couldn't connect to the AI service. Please make sure the Django server is running."
      );

      setMessages((previous) => [
        ...previous,
        {
          id: Date.now() + 1,
          sender: "bot",
          text:
            "I'm having trouble connecting right now. Please try again in a moment.",
        },
      ]);
    } finally {
      setLoading(false);
    }
  }

  /*
   * Finish the conversation.
   *
   * THIS is where RoBERTa-Large analyzes
   * the complete conversation.
   */
  async function finishConversation() {
    if (messages.length <= 1 || analyzing) {
      return;
    }

    setError("");
    setAnalyzing(true);

    try {
 const conversation = getConversation();

const analysis =
  await analyzeConversation(
    conversation
  );

setResult(analysis);

    } catch (err) {
      console.error(
        "Conversation analysis failed:",
        err
      );

      setError(
        "I couldn't analyze the conversation. Please try again."
      );
    } finally {
      setAnalyzing(false);
    }
  }

  /*
   * Start a completely new conversation.
   */
  function startNewConversation() {
    setMessages([initialMessage]);
    setResult(null);
    setError("");
    setInput("");
  }

  return (
    <div className="mx-auto max-w-3xl px-5 py-10">

      {/* Header */}
      <div>
        <h1 className="text-3xl font-bold text-slate-900">
          MindWell AI Support
        </h1>

        <p className="mt-2 text-sm text-slate-500">
          A supportive space to talk about how you're feeling.
        </p>

        <p className="mt-1 text-xs text-slate-400">
          AI guidance is not a medical diagnosis.
        </p>
      </div>


      {/* Chat area */}
      <div className="mt-6 min-h-[500px] rounded-2xl border bg-white p-5 shadow-sm">

        {messages.map((message) => (
          <div
            key={message.id}
            className={`mb-5 flex ${
              message.sender === "student"
                ? "justify-end"
                : "justify-start"
            }`}
          >

            <div
              className={`max-w-[80%] rounded-2xl p-4 ${
                message.sender === "student"
                  ? "bg-indigo-600 text-white"
                  : "bg-slate-100 text-slate-800"
              }`}
            >
              <div className="text-sm leading-6">
                {message.text}
              </div>
            </div>

          </div>
        ))}


        {/* Chatbot loading */}
        {loading && (
          <div className="mb-5 flex justify-start">
            <div className="rounded-2xl bg-slate-100 px-4 py-3 text-sm text-slate-500">
              MindWell is thinking...
            </div>
          </div>
        )}

      </div>


      {/* Error */}
      {error && (
        <div className="mt-3 rounded-xl bg-red-50 p-3 text-sm text-red-700">
          {error}
        </div>
      )}


      {/* Final RoBERTa result */}
      {result && (
        <div className="mt-5 rounded-2xl border bg-white p-5 shadow-sm">

          <h2 className="text-xl font-bold text-slate-900">
            Conversation Analysis
          </h2>

          <p className="mt-2 text-sm text-slate-500">
            Based on your complete conversation, the
            AI stress analysis produced the following
            result.
          </p>


          <div className="mt-5 rounded-xl bg-slate-50 p-4">

            <div className="text-sm text-slate-500">
              Final Stress Level
            </div>

            <div className="mt-1 text-2xl font-bold text-slate-900">
              {result.stress_level}
            </div>


            {typeof result.confidence === "number" && (
              <div className="mt-3 text-sm text-slate-600">
                Model confidence:{" "}
                <strong>
                  {(result.confidence * 100).toFixed(1)}%
                </strong>
              </div>
            )}

          </div>


          <p className="mt-4 text-xs text-slate-400">
            This result is an AI-based stress classification
            and is not a medical diagnosis.
          </p>


          <button
            onClick={startNewConversation}
            className="mt-5 rounded-xl bg-indigo-600 px-5 py-3 font-bold text-white"
          >
            Start New Conversation
          </button>

        </div>
      )}


      {/* Input */}
      {!result && (
        <>
          <form
            onSubmit={sendMessage}
            className="mt-4 flex gap-2"
          >

            <input
              value={input}
              onChange={(event) =>
                setInput(event.target.value)
              }
              disabled={
                loading || analyzing
              }
              placeholder="Share what's on your mind..."
              className="flex-1 rounded-xl border p-3 outline-none focus:border-indigo-500"
            />


            <button
              type="submit"
              disabled={
                loading ||
                analyzing ||
                !input.trim()
              }
              className="rounded-xl bg-indigo-600 px-5 font-bold text-white disabled:cursor-not-allowed disabled:opacity-50"
            >
              {loading ? "..." : "Send"}
            </button>

          </form>


          {/* Finish conversation */}
          <button
            onClick={finishConversation}
            disabled={
              messages.length <= 1 ||
              loading ||
              analyzing
            }
            className="mt-3 w-full rounded-xl border border-indigo-600 px-5 py-3 font-semibold text-indigo-600 disabled:cursor-not-allowed disabled:opacity-40"
          >
            {analyzing
              ? "Analyzing Conversation..."
              : "Finish Conversation & Analyze"}
          </button>
        </>
      )}

    </div>
  );
}