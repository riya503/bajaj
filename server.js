require("dotenv").config();
const express = require("express");
const { initializeAI, getAIResponse } = require("./aiService");
const { generateFibonacci, filterPrimes } = require("./utils");
const { calculateLCM, calculateHCF } = require("./math");

const app = express();
const PORT = process.env.PORT || 3000;
const EMAIL = process.env.OFFICIAL_EMAIL || "your_email@chitkara.edu.in";

app.use(express.json());

try {
  initializeAI(process.env.GOOGLE_GEMINI_API_KEY);
} catch (error) {
  console.warn("AI service not initialized");
}

const validatePostRequest = (req, res, next) => {
  const keys = Object.keys(req.body);

  if (keys.length !== 1) {
    return res.status(400).json({
      is_success: false,
      official_email: EMAIL,
      error: "Request must contain exactly one key (fibonacci, prime, lcm, hcf, ai)"
    });
  }

  const key = keys[0];
  const validKeys = ["fibonacci", "prime", "lcm", "hcf", "ai"];

  if (!validKeys.includes(key)) {
    return res.status(400).json({
      is_success: false,
      official_email: EMAIL,
      error: "Invalid operation key"
    });
  }

  next();
};

app.get("/health", (req, res) => {
  res.json({ is_success: true, official_email: EMAIL });
});

app.post("/bfhl", validatePostRequest, async (req, res, next) => {
  const key = Object.keys(req.body)[0];
  const value = req.body[key];

  try {
    if (key === "fibonacci") {
      if (!Number.isInteger(value) || value < 0 || value > 100) {
        return res.status(400).json({
          is_success: false,
          official_email: EMAIL,
          error: "fibonacci must be an integer between 0 and 100"
        });
      }

      return res.json({
        is_success: true,
        official_email: EMAIL,
        data: generateFibonacci(value)
      });
    }

    if (key === "prime") {
      if (!Array.isArray(value) || !value.every(n => Number.isInteger(n) && n >= 0)) {
        return res.status(400).json({
          is_success: false,
          official_email: EMAIL,
          error: "prime must be an array of non-negative integers"
        });
      }

      return res.json({
        is_success: true,
        official_email: EMAIL,
        data: filterPrimes(value)
      });
    }

    if (key === "lcm") {
      if (!Array.isArray(value) || value.length === 0 || !value.every(n => Number.isInteger(n) && n > 0)) {
        return res.status(400).json({
          is_success: false,
          official_email: EMAIL,
          error: "lcm must be a non-empty array of positive integers"
        });
      }

      return res.json({
        is_success: true,
        official_email: EMAIL,
        data: calculateLCM(value)
      });
    }

    if (key === "hcf") {
      if (!Array.isArray(value) || value.length === 0 || !value.every(n => Number.isInteger(n) && n > 0)) {
        return res.status(400).json({
          is_success: false,
          official_email: EMAIL,
          error: "hcf must be a non-empty array of positive integers"
        });
      }

      return res.json({
        is_success: true,
        official_email: EMAIL,
        data: calculateHCF(value)
      });
    }

    if (key === "ai") {
      if (typeof value !== "string" || value.trim().length === 0 || value.length > 500) {
        return res.status(400).json({
          is_success: false,
          official_email: EMAIL,
          error: "ai must be a non-empty string (max 500 chars)"
        });
      }

      try {
        const data = await getAIResponse(value);
        return res.json({
          is_success: true,
          official_email: EMAIL,
          data
        });
      } catch (error) {
        return res.status(503).json({
          is_success: false,
          official_email: EMAIL,
          error: "AI service unavailable"
        });
      }
    }
  } catch (error) {
    next(error);
  }
});

app.use((req, res) => {
  res.status(404).json({
    is_success: false,
    official_email: EMAIL,
    error: "Endpoint not found"
  });
});

app.use((err, req, res, next) => {
  res.status(500).json({
    is_success: false,
    official_email: EMAIL,
    error: "Internal server error"
  });
});

app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});

module.exports = app;
