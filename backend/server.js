// server.js
import express from "express";
import cors from "cors";

const app = express();
app.use(cors());
app.use(express.json());

const API_KEY = "AIzaSyAVL1-nPDle2V-762tfMMvjT1FuYx0-Rkk";  // better: store your key in env var

if (!API_KEY) {
  console.error("No GEMINI_API_KEY in env — exiting");
  process.exit(1);
}

app.post("/api/generate", async (req, res) => {
  try {
    const { message } = req.body;
    if (!message) {
      return res.status(400).json({ error: "Missing `message` in request body" });
    }

    const response = await fetch(
      "https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent",
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "x-goog-api-key": API_KEY
        },
        body: JSON.stringify({
          contents: [
            {
              parts: [
                { text: message }
              ]
            }
          ]
        })
      }
    );

    const text = await response.text();
    if (!text) {
      console.error("Empty response from Gemini API");
      return res.status(500).json({ error: "Empty response from Gemini API" });
    }
    let data;
    try {
      data = JSON.parse(text);
    } catch (e) {
      console.error("Failed to parse JSON from Gemini response:", text);
      return res.status(500).json({ error: "Invalid JSON from Gemini API" });
    }

    // If API returned error, pass it along
    if (data.error) {
      console.error("Gemini API error:", data.error);
      return res.status(500).json({ error: data.error });
    }

    res.json(data);

  } catch (err) {
    console.error("Server error:", err);
    res.status(500).json({ error: "Internal server error" });
  }
});

const port = process.env.PORT || 5000;
app.listen(port, () => console.log(`Backend listening on port ${port}`));
