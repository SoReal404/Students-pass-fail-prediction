import { useState } from "react";

export default function App() {
  const [formData, setFormData] = useState({
    hours_studied: "",
    sleep_hours: "",
    attendance_percent: "",
    previous_scores: "",
    exam_score: "",
  });
  const [result, setResult] = useState(null);

  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState("");

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  // Handle prediction
  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const res = await fetch("http://127.0.0.1:5000/predict", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          hours_studied: parseFloat(formData.hours_studied),
          sleep_hours: parseFloat(formData.sleep_hours),
          attendance_percent: parseFloat(formData.attendance_percent),
          previous_scores: parseFloat(formData.previous_scores),
          exam_score: parseFloat(formData.exam_score),
        }),
      });
      const data = await res.json();
      setResult(data.result);
    } catch (err) {
      console.error(err);
      setResult("Error in prediction");
    }
  };

  const handleSend = async (e) => {
    e.preventDefault();
    if (!input.trim()) return;

    const newMessage = { role: "user", text: input };
    setMessages([...messages, newMessage]);
    setInput("");

    try {
      const res = await fetch("http://127.0.0.1:5000/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ message: input }),
      });
      const data = await res.json();

      const botMessage = {
        role: "bot",
        text: data.reply || "Error fetching reply",
      };
      setMessages((prev) => [...prev, botMessage]);
    } catch (err) {
      console.error(err);
      setMessages((prev) => [
        ...prev,
        { role: "bot", text: "Error connecting to chatbot" },
      ]);
    }
  };

  return (
    <div className="flex flex-col items-center justify-center min-h-screen bg-gray-100 p-6">
      {/* Prediction Form */}
      <form
        onSubmit={handleSubmit}
        className="bg-white shadow-lg rounded-2xl p-6 w-full max-w-md mb-6"
      >
        <h1 className="text-2xl font-bold mb-4 text-center">
          Student Success Predictor
        </h1>

        {Object.keys(formData).map((key) => (
          <div key={key} className="mb-3">
            <label className="block font-medium mb-1 capitalize">
              {key.replace("_", " ")}
            </label>
            <input
              type="number"
              name={key}
              value={formData[key]}
              onChange={handleChange}
              className="w-full border rounded-lg p-2"
              required
            />
          </div>
        ))}

        <button
          type="submit"
          className="w-full bg-blue-500 text-white rounded-lg py-2 hover:bg-blue-600"
        >
          Predict
        </button>

        {result && (
          <div className="mt-4 text-center text-lg font-semibold">
            Result:{" "}
            <span
              className={result === "Success" ? "text-green-600" : "text-red-600"}
            >
              {result}
            </span>
          </div>
        )}
      </form>

      {/* Chatbot */}
      <div className="bg-white shadow-lg rounded-2xl p-6 w-full max-w-md">
        <h2 className="text-xl font-bold mb-4 text-center">Ask the Chatbot</h2>
        <div className="h-64 overflow-y-auto border p-3 rounded-lg mb-3 bg-gray-50">
          {messages.map((msg, idx) => (
            <div
              key={idx}
              className={`mb-2 ${
                msg.role === "user" ? "text-blue-600 text-right" : "text-gray-800"
              }`}
            >
              <span className="font-semibold">
                {msg.role === "user" ? "You: " : "Bot: "}
              </span>
              {msg.text}
            </div>
          ))}
        </div>
        <form onSubmit={handleSend} className="flex">
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            className="flex-grow border rounded-l-lg p-2"
            placeholder="Type a message..."
          />
          <button
            type="submit"
            className="bg-blue-500 text-white px-4 rounded-r-lg hover:bg-blue-600"
          >
            Send
          </button>
        </form>
      </div>
    </div>
  );
}
