const { GoogleGenerativeAI } = require("@google/generative-ai");

let genAI;


function initializeAI(apiKey) {
  if (!apiKey) {
    console.warn("initializeAI: GOOGLE_GEMINI_API_KEY not provided");
    return;
  }
  try {
    console.debug("initializeAI: initializing GoogleGenerativeAI");
    genAI = new GoogleGenerativeAI(apiKey);
    console.debug("initializeAI: GoogleGenerativeAI initialized");
  } catch (err) {
    console.error("initializeAI: failed to initialize AI client", err && err.message ? err.message : err);
    genAI = null;
  }
}


async function getAIResponse(question) {
  if (!genAI) {
    throw new Error("AI service not initialized");
  }

  const model = genAI.getGenerativeModel({ model: "gemini-pro" });
  const prompt = `Answer with ONLY one word: ${question}`;

  try {
    console.debug("getAIResponse: sending prompt to model", { prompt });
    const result = await model.generateContent(prompt);

   
    let text = "";
    try {
      const response = await result.response;
      if (response && typeof response.text === "function") {
        text = (response.text() || "").trim();
      } else if (result && result.output && Array.isArray(result.output) && result.output.length) {
        text = String(result.output[0].content || "").trim();
      }
    } catch (inner) {
     
      try {
        text = String(result || "").trim();
      } catch (coerceErr) {
        text = "";
      }
    }

    console.debug("getAIResponse: model returned", { text });

    if (!text) {
      throw new Error("empty response from AI model");
    }

    const singleWord = text.split(/\s+/)[0];
    return singleWord;
  } catch (err) {
    
    console.error("getAIResponse: error while calling AI provider", err && err.message ? err.message : err, err && err.stack ? err.stack : "");
    
    if (err && err.response) {
      try {
        console.error("getAIResponse: provider response details", err.response);
      } catch (logErr) {
       
      }
    }
    throw err; 
  }
}

module.exports = {
  initializeAI,
  getAIResponse
};