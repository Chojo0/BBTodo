import React, { useState } from "react";
import "./chatbot.css";
import { FaComments, FaPaperPlane, FaTimes } from "react-icons/fa";

const ChatBot = () => {
  const [open, setOpen] = useState(false);
  const [messages, setMessages] = useState([
    { sender: "bot", text: "¡Hola! Soy el asistente virtual de la tienda 🍻 ¿En qué puedo ayudarte?" }
  ]);
  const [input, setInput] = useState("");

  // Respuestas quemadas (ejemplo simple)
  const respuestas = {
    hola: "¡Hola! 👋 ¿Quieres saber sobre nuestros productos o promociones?",
    productos: "Actualmente tenemos cervezas, vinos, whiskys, rones y más 🍷🍺.",
    promociones: "Hoy tenemos 2x1 en cervezas artesanales 🍻.",
    envio: "Realizamos envíos en Bucaramanga en menos de 1 hora 🚚.",
    default: "Lo siento, no entendí 😅. Pregúntame por *productos*, *promociones* o *envío*."
  };

  const toggleChat = () => setOpen(!open);

  const handleSend = () => {
    if (!input.trim()) return;
    const newMessage = { sender: "user", text: input };
    setMessages([...messages, newMessage]);

    // Simulación de respuesta bot
    const lower = input.toLowerCase();
    let reply = respuestas.default;
    Object.keys(respuestas).forEach((key) => {
      if (lower.includes(key)) reply = respuestas[key];
    });

    setTimeout(() => {
      setMessages((prev) => [...prev, { sender: "bot", text: reply }]);
    }, 800);

    setInput("");
  };

  return (
    <>
      {/* Botón flotante */}
      <button className="chatbot-button" onClick={toggleChat}>
        {open ? <FaTimes /> : <FaComments />}
      </button>

      {/* Ventana del chat */}
      {open && (
        <div className="chatbot-window">
          <div className="chatbot-header">
            <h4>Asistente Virtual</h4>
          </div>
          <div className="chatbot-messages">
            {messages.map((msg, i) => (
              <div key={i} className={`chatbot-message ${msg.sender}`}>
                {msg.text}
              </div>
            ))}
          </div>
          <div className="chatbot-input">
            <input
              type="text"
              placeholder="Escribe tu mensaje..."
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && handleSend()}
            />
            <button onClick={handleSend}>
              <FaPaperPlane />
            </button>
          </div>
        </div>
      )}
    </>
  );
};

export default ChatBot;
