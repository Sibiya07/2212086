import React, { useState, useEffect } from "react";
import axios from "axios";

function App() {
  const [longUrl, setLongUrl] = useState("");
  const [shortCodeInput, setShortCodeInput] = useState("");
  const [timeLimit, setTimeLimit] = useState("");
  const [urlList, setUrlList] = useState([]);

  const createShortLink = async () => {
    if (!longUrl) return alert("Please enter a URL");
    try {
      const response = await axios.post("http://localhost:5000/api/make", {
        original: longUrl,
        code: shortCodeInput || undefined,
        duration: timeLimit ? parseInt(timeLimit) : undefined,
      });
      setUrlList([response.data, ...urlList]);
      setLongUrl("");
      setShortCodeInput("");
      setTimeLimit("");
    } catch (error) {
      alert("Error: That short code is already taken.");
    }
  };

  const getHistory = async () => {
    const response = await axios.get("http://localhost:5000/api/history");
    setUrlList(response.data);
  };

  useEffect(() => {
    getHistory();
  }, []);

  return (
    <div style={{ maxWidth: "700px", margin: "40px auto", textAlign: "center" }}>
      <h1 style={{ color: "green" }}>Link Shortener</h1>
      <input
        type="text"
        placeholder="Paste long URL..."
        value={longUrl}
        onChange={(e) => setLongUrl(e.target.value)}
        style={{ width: "40%", padding: "8px", marginBottom: "10px" }}
      />
      <input
        type="text"
        placeholder="Custom code (optional)"
        value={shortCodeInput}
        onChange={(e) => setShortCodeInput(e.target.value)}
        style={{ width: "30%", padding: "8px", marginLeft: "5px" }}
      />
      <input
        type="number"
        placeholder="Expiry (minutes)"
        value={timeLimit}
        onChange={(e) => setTimeLimit(e.target.value)}
        style={{ width: "20%", padding: "8px", marginLeft: "5px" }}
      />
      <br />
      <button
        onClick={createShortLink}
        style={{ color: "green", marginTop: "10px", padding: "8px 15px" }}
      >
        Generate
      </button>

      <h2 style={{ marginTop: "30px" }}>Your Links</h2>
      <table border="1" width="100%" style={{ marginTop: "10px", textAlign: "left" }}>
        <thead>
          <tr>
            <th>Original</th>
            <th>Short</th>
            <th>Expiry</th>
            <th>Clicks</th>
          </tr>
        </thead>
        <tbody>
          {urlList.map((row) => (
            <tr key={row._id}>
              <td>{row.originalUrl}</td>
              <td>
                <a
                  href={`http://localhost:5000/${row.shortCode}`}
                  target="_blank"
                  rel="noreferrer"
                >
                  {`http://localhost:5000/${row.shortCode}`}
                </a>
              </td>
              <td>
                {row.expiryDate ? new Date(row.expiryDate).toLocaleString() : "Never"}
              </td>
              <td>{row.clicks}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

export default App;
