import { useState, useRef, useEffect } from "react";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";

export default function App() {
  const initialAssistant = {
    role: "assistant",
    content: "Hello ! How can I help you today? 😊"
  };

  const [messages, setMessages] = useState([initialAssistant]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const messagesEndRef = useRef(null);
  const containerRef = useRef(null);

  // Scroll to bottom when messages change
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  // Create a new chat (clear conversation)
  const handleNewChat = () => {
    setMessages([initialAssistant]);
    setInput("");
    // small timeout to ensure DOM update then scroll
    setTimeout(() => {
      messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
    }, 50);
  };

  // Send message to API (kept simple, uses updatedMessages)
  const sendMessage = async () => {
    if (!input.trim() || loading) return;

    const userMsg = { role: "user", content: input.trim() };
    const updatedMessages = [...messages, userMsg];

    setMessages(updatedMessages);
    setInput("");
    setLoading(true);

    try {
      const res = await fetch("https://api.groq.com/openai/v1/chat/completions", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${import.meta.env.VITE_GROQ_API_KEY}`
        },
        body: JSON.stringify({
          model: "llama-3.3-70b-versatile",
          messages: updatedMessages,
          temperature: 0.7,
          max_tokens: 2048
        })
      });

      if (!res.ok) {
        throw new Error("API Error");
      }

      const data = await res.json();
      const reply = data?.choices?.[0]?.message?.content || "error,try again .";

      setMessages((prev) => [...prev, { role: "assistant", content: reply }]);
    } catch (err) {
      setMessages((prev) => [
        ...prev,
        { role: "assistant", content: " API error!" }
      ]);
    } finally {
      setLoading(false);
    }
  };

  // Handle Enter to send (Shift+Enter = new line)
  const handleKeyDown = (e) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      if (!loading) sendMessage();
    }
  };

  return (
    <div className="h-screen flex bg-gray-100 text-gray-900">
      {/* LEFT SIDEBAR */}
      <aside className="hidden md:flex flex-col w-72 bg-white border-r p-6 shadow-sm">
        <div>
          <h1 className="text-2xl font-extrabold text-blue-700 mb-2">AI ChatBot</h1>
     
        </div>

        <div className="mt-8 flex flex-col gap-3">
          <button
            onClick={handleNewChat}
            className="w-full py-3 bg-blue-600 text-white rounded-lg font-semibold shadow hover:bg-blue-700 transition"
          >
            New Chat
          </button>

          <button
            onClick={() => alert("Settings coming soon")}
            className="w-full py-3 bg-gray-100 text-gray-700 rounded-lg font-medium hover:bg-gray-200 transition"
          >
            Settings
          </button>
        </div>

        <div className="mt-auto text-xs text-gray-400">
          Tip: Press <span className="font-medium">Enter</span> to send, <span className="font-medium">Shift+Enter</span> for a new line.
        </div>
      </aside>

      {/* MAIN CHAT AREA */}
      <main className="flex-1 flex flex-col">
        {/* Header */}
        <header className="hidden md:flex items-center justify-between px-6 py-4 border-b bg-white shadow-sm">
          <div className="flex items-center gap-4">
            <h2 className="text-lg font-semibold">Conversation</h2>
            <span className="text-sm text-gray-500">Active chat</span>
          </div>
          <div>
      
          </div>
        </header>

        {/* Messages scroll area */}
        <div
          ref={containerRef}
          className="flex-1 overflow-y-auto p-6"
        >
          {/* center the conversation */}
          <div className="mx-auto w-full max-w-3xl space-y-6">
            {messages.map((msg, idx) => {
              const isUser = msg.role === "user";
              return (
                <div
                  key={idx}
                  className={`flex ${isUser ? "justify-end" : "justify-start"}`}
                >
                  <div
                    className={`px-6 py-4 rounded-2xl shadow-sm max-w-[75%] break-words
                      ${isUser
                        ? "bg-blue-600 text-white rounded-br-2xl rounded-bl-2xl rounded-tl-2xl rounded-tr-none"
                        : "bg-white border border-gray-200 text-gray-800 rounded-bl-2xl rounded-br-2xl rounded-tl-none"
                      }`}
                  >
                    <ReactMarkdown
                      remarkPlugins={[remarkGfm]}
                      components={{
                        pre: ({ children }) => (
                          <pre className="bg-gray-900 text-white p-3 rounded-md overflow-x-auto my-2">{children}</pre>
                        ),
                        code: ({ inline, children }) =>
                          inline ? (
                            <code className="bg-gray-200 px-1 py-0.5 rounded text-sm">{children}</code>
                          ) : (
                            <code className="block bg-gray-900 text-white p-3 rounded-md">{children}</code>
                          )
                      }}
                    >
                      {msg.content}
                    </ReactMarkdown>
                  </div>
                </div>
              );
            })}

            {/* Loading indicator */}
            {loading && (
              <div className="flex justify-start">
                <div className="bg-white border px-4 py-3 rounded-2xl shadow-sm">
                  <div className="flex items-center gap-2">
                    <span className="w-2.5 h-2.5 bg-gray-500 rounded-full animate-bounce"></span>
                    <span className="w-2.5 h-2.5 bg-gray-500 rounded-full animate-bounce delay-150"></span>
                    <span className="w-2.5 h-2.5 bg-gray-500 rounded-full animate-bounce delay-300"></span>
                  </div>
                </div>
              </div>
            )}

            <div ref={messagesEndRef} />
          </div>
        </div>

        {/* Input bar - sticky bottom */}
        <div className="border-t bg-white p-4">
          <div className="mx-auto max-w-3xl">
            <form
              onSubmit={(e) => {
                e.preventDefault();
                if (!loading) sendMessage();
              }}
              className="flex items-center gap-3"
            >
              <textarea
                value={input}
                onChange={(e) => setInput(e.target.value)}
                onKeyDown={handleKeyDown}
                placeholder="Type a message..."
                rows={1}
                className="flex-1 resize-none px-4 py-3 rounded-2xl border focus:outline-none focus:ring-2 focus:ring-blue-300 text-sm"
              />

              <button
                type="submit"
                disabled={loading || !input.trim()}
                className="px-5 py-3 bg-blue-600 text-white font-semibold rounded-2xl hover:bg-blue-700 disabled:opacity-50 transition"
              >
                {loading ? "Sending..." : "Send"}
              </button>
            </form>
          </div>
        </div>
      </main>
    </div>
  );
}
