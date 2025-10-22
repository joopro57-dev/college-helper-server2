// api/openai.js
import fetch from "node-fetch";

export default async function handler(req, res) {
  if (req.method !== "POST") {
    return res.status(405).json({ error: "Method not allowed" });
  }

  const OPENAI_KEY = process.env.OPENAI_API_KEY; // لازم نفس الاسم في Vercel

  if (!OPENAI_KEY) {
    console.error("Missing OPENAI_API_KEY");
    return res.status(500).json({ error: "Server configuration error" });
  }

  try {
    const { question, language = "ar" } = req.body;
    const system =
      language === "ar"
        ? "أنت مساعد جامعي مصري تجيب بإيجاز ودقة."
        : "You are an assistant for Egyptian university students.";

    const body = {
      model: "gpt-4o-mini",
      messages: [
        { role: "system", content: system },
        { role: "user", content: question },
      ],
      max_tokens: 800,
      temperature: 0.2,
    };

    const response = await fetch("https://api.openai.com/v1/chat/completions", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${OPENAI_KEY}`,
      },
      body: JSON.stringify(body),
    });

    if (!response.ok) {
      const text = await response.text();
      return res.status(500).json({ error: text });
    }

    const data = await response.json();
    const answer = data.choices?.[0]?.message?.content || "لا توجد إجابة.";
    res.status(200).json({ answer });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: err.toString() });
  }
}
