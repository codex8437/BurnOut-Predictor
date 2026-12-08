import { useState } from "react";
import API_URL from "../../../backend/config/api";
import {
  ExpandOutlined,
  CloseOutlined,
  FullscreenOutlined,
  FullscreenExitOutlined,
} from "@ant-design/icons";

const Chatbot = () => {
  const [messages, setMessages] = useState([
    {
      sender: "bot",
      text: "Hi! I'm here to help with your work and well-being. How are you feeling today?",
    },
  ]);

  const [input, setInput] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [expanded, setExpanded] = useState(false);
  const [fullscreen, setFullscreen] = useState(false);

  const handleSend = async (messageText = input) => {
    if (!messageText.trim() || isLoading) return;

    const userMessage = {
      sender: "user",
      text: messageText,
    };

    setMessages((prev) => [...prev, userMessage]);
    setInput("");
    setIsLoading(true);

    try {
      const token = sessionStorage.getItem("token");

      const response = await fetch(
        `${API_URL}/api/employee-ai/chat`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify({
            message: messageText,
          }),
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Unable to get a response.");
      }

      setMessages((prev) => [
        ...prev,
        {
          sender: "bot",
          text: data.reply,
        },
      ]);
    } catch (error) {
      setMessages((prev) => [
        ...prev,
        {
          sender: "bot",
          text: error.message || "Something went wrong. Please try again.",
        },
      ]);
    } finally {
      setIsLoading(false);
    }
  };

  const handleKeyDown = (e) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  const renderChatbox = (large = false) => (
    <div className="h-full min-h-0 flex flex-col overflow-hidden">
      <div className="p-5 border-b border-white/10">
        <div className="flex items-center gap-3">
          <div className="h-10 w-10 rounded-full bg-cyan-400/10 flex items-center justify-center">
            💬
          </div>

          <div>
            <h2 className="text-lg font-semibold text-white">
              Well-being Assistant
            </h2>

            <p className="text-xs text-gray-400">
              Here to listen and support you
            </p>
          </div>
        </div>
      </div>

      <div className="flex-1 min-h-0 p-4 overflow-y-auto space-y-4 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
        {messages.map((message, index) => (
          <div
            key={index}
            className={`flex ${
              message.sender === "user" ? "justify-end" : "justify-start"
            }`}
          >
            <div
              className={`max-w-[80%] rounded-2xl px-4 py-3 text-sm whitespace-pre-wrap ${
                message.sender === "user"
                  ? "bg-cyan-400 text-black rounded-br-md"
                  : "bg-white/10 text-gray-200 rounded-bl-md"
              }`}
            >
              {message.text}
            </div>
          </div>
        ))}

        {isLoading && (
          <div className="flex justify-start">
            <div className="bg-white/10 rounded-2xl rounded-bl-md px-4 py-3 flex items-center gap-2">
              <span className="text-sm text-gray-300">
                AI is thinking
              </span>

              <div className="flex gap-1">
                <span className="h-1.5 w-1.5 bg-cyan-400 rounded-full animate-bounce"></span>
                <span className="h-1.5 w-1.5 bg-cyan-400 rounded-full animate-bounce [animation-delay:150ms]"></span>
                <span className="h-1.5 w-1.5 bg-cyan-400 rounded-full animate-bounce [animation-delay:300ms]"></span>
              </div>
            </div>
          </div>
        )}
      </div>

      <div className="px-4 pb-3 flex gap-2 overflow-x-auto">
        <button
          onClick={() =>
            handleSend(
              "Please explain my latest check-in, including my risk score, contributing parameters, and practical suggestions to improve them."
            )
          }
          disabled={isLoading}
          className="whitespace-nowrap rounded-full bg-white/10 border border-white/10 px-3 py-1.5 text-xs text-gray-300 hover:bg-white/15 disabled:opacity-50"
        >
          Talk about my latest check-in
        </button>

        <button
          onClick={() => setInput("I am feeling stressed")}
          className="whitespace-nowrap rounded-full bg-white/10 border border-white/10 px-3 py-1.5 text-xs text-gray-300 hover:bg-white/15"
        >
          I'm feeling stressed
        </button>

        <button
          onClick={() => setInput("I need a break")}
          className="whitespace-nowrap rounded-full bg-white/10 border border-white/10 px-3 py-1.5 text-xs text-gray-300 hover:bg-white/15"
        >
          I need a break
        </button>
      </div>

      <div className="p-4 border-t border-white/10">
        <div className="flex gap-2">
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder="Tell me how you're feeling..."
            className="flex-1 min-w-0 rounded-lg bg-white/10 border border-white/10 px-4 py-2.5 text-sm text-white placeholder:text-gray-500 outline-none focus:border-cyan-400"
          />

          <button
            onClick={() => handleSend()}
            disabled={isLoading || !input.trim()}
            className="h-10 w-10 shrink-0 rounded-lg bg-cyan-400 text-black hover:bg-cyan-300 transition flex items-center justify-center disabled:opacity-50"
          >
            ➤
          </button>
        </div>
      </div>
    </div>
  );

  return (
    <>
      <div className="h-[600px] min-h-[500px] rounded-2xl bg-white/10 border border-white/10 flex flex-col overflow-hidden">
        <div className="px-5 pt-4 flex items-center justify-between">
          <h2 className="text-lg font-semibold text-white">
            Well-being Assistant
          </h2>

          <button
            onClick={() => setExpanded(true)}
            className="text-gray-400 hover:text-cyan-400 text-lg"
            title="Expand chat"
          >
            <ExpandOutlined />
          </button>
        </div>

        {renderChatbox()}
      </div>

      {expanded && (
        <div
          className={`fixed inset-0 z-[1000] bg-black/80 flex items-center justify-center ${
            fullscreen ? "p-0" : "p-4"
          }`}
        >
          <div
            className={`relative bg-[#111c30] border border-white/10 shadow-2xl flex flex-col ${
              fullscreen
                ? "fixed inset-0 w-screen h-screen rounded-none p-4"
                : "w-full max-w-6xl h-[85vh] rounded-2xl p-4"
            }`}
          >
            <div className="flex items-center justify-between mb-3">
              <h2 className="text-lg font-semibold text-white">
                Well-being Assistant
              </h2>

              <div className="flex items-center gap-4">
                <button
                  onClick={() => setFullscreen(!fullscreen)}
                  className="text-gray-400 hover:text-cyan-400 text-xl"
                  title={fullscreen ? "Exit fullscreen" : "Fullscreen"}
                >
                  {fullscreen ? (
                    <FullscreenExitOutlined />
                  ) : (
                    <FullscreenOutlined />
                  )}
                </button>

                <button
                  onClick={() => {
                    setExpanded(false);
                    setFullscreen(false);
                  }}
                  className="text-gray-400 hover:text-white text-xl"
                  title="Close"
                >
                  <CloseOutlined />
                </button>
              </div>
            </div>

            <div className="flex-1 min-h-0 rounded-xl overflow-hidden">
              {renderChatbox(true)}
            </div>
          </div>
        </div>
      )}
    </>
  );
};

export default Chatbot;
