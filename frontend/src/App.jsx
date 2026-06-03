import { useState } from "react";

const API_BASE = "http://localhost:5000";

export default function App() {
  const [originalUrl, setOriginalUrl] = useState("");
  const [shortCode, setShortCode] = useState("");
  const [shortUrl, setShortUrl] = useState("");
  const [resolvedUrl, setResolvedUrl] = useState("");
  const [error, setError] = useState("");

  const handleShorten = async () => {
    setError("");
    setShortUrl("");
    setResolvedUrl("");

    try {
      const response = await fetch(`${API_BASE}/shorten`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ originalUrl }),
      });

      if (!response.ok) {
        const message = await response.json();
        throw new Error(message.message || "Failed to shorten");
      }

      const data = await response.json();
      setShortUrl(data.shortUrl);
    } catch (err) {
      setError(err.message);
    }
  };

  const handleResolve = async () => {
    setError("");
    setResolvedUrl("");

    try {
      // Extract shortCode from full URL if provided
      let code = shortCode.trim();
      if (code.includes("/")) {
        const parts = code.split("/");
        code = parts[parts.length - 1];
      }

      const response = await fetch(`${API_BASE}/api/resolve/${code}`, {
        method: "GET",
      });

      if (!response.ok) {
        const message = await response.json();
        throw new Error(message.message || "Failed to resolve");
      }

      const data = await response.json();
      setResolvedUrl(data.originalUrl);
    } catch (err) {
      setError(err.message);
    }
  };

  return (
    <div className="container">
      <header>
        <h1>URL Shortener</h1>
        <p>Fast links with PostgreSQL, Redis, and Kafka.</p>
      </header>

      <section className="card">
        <h2>Create short URL</h2>
        <input
          type="url"
          placeholder="https://example.com"
          value={originalUrl}
          onChange={(event) => setOriginalUrl(event.target.value)}
        />
        <button onClick={handleShorten}>Shorten</button>
        {shortUrl && (
          <div className="result">
            <span>Short URL:</span>
            <a href={shortUrl} target="_blank" rel="noreferrer">
              {shortUrl}
            </a>
          </div>
        )}
      </section>

      <section className="card">
        <h2>Resolve short code</h2>
        <input
          type="text"
          placeholder="abc123 or http://localhost:5000/abc123"
          value={shortCode}
          onChange={(event) => setShortCode(event.target.value)}
        />
        <button onClick={handleResolve}>Fetch original URL</button>
        {resolvedUrl && (
          <div className="result">
            <span>Original URL:</span>
            <a href={resolvedUrl} target="_blank" rel="noreferrer">
              {resolvedUrl}
            </a>
          </div>
        )}
      </section>

      {error && <p className="error">{error}</p>}
    </div>
  );
}
