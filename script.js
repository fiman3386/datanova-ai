
// =====================================
// NOVA AI - MAIN JAVASCRIPT
// =====================================

const $ = id => document.getElementById(id);

// Navigation
function openPage(page) {
  document.querySelectorAll(".page").forEach(section => {
    section.classList.remove("active");
  });

  document.querySelectorAll(".nav").forEach(button => {
    button.classList.remove("active");
  });

  const selectedPage = $(page);

  if (!selectedPage) return;

  selectedPage.classList.add("active");

  const navButton = document.querySelector(
    `.nav[data-page="${page}"]`
  );

  if (navButton) navButton.classList.add("active");

  const names = {
    dashboard: "Dashboard",
    chat: "AI Chat Assistant",
    math: "Math Solver",
    summary: "Text Summarizer",
    mcq: "MCQ Generator",
    notes: "Study Notes"
  };

  $("pageName").textContent = names[page];
  $("sidebar").classList.remove("open");
  window.scrollTo(0, 0);
}

document.querySelectorAll(".nav").forEach(button => {
  button.addEventListener("click", () => {
    openPage(button.dataset.page);
  });
});

document.querySelectorAll("[data-open]").forEach(button => {
  button.addEventListener("click", () => {
    openPage(button.dataset.open);
  });
});

// Mobile menu
$("menuButton").addEventListener("click", () => {
  $("sidebar").classList.toggle("open");
});

// Current year
$("year").textContent = new Date().getFullYear();

// Helper functions
function showResult(id, html) {
  const box = $(id);
  box.innerHTML = html;
  box.classList.add("show");
}

function escapeHTML(text) {
  return String(text).replace(/[&<>"']/g, char => ({
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    '"': "&quot;",
    "'": "&#39;"
  })[char]);
}

function getSentences(text) {
  return (text.match(/[^.!?]+[.!?]?/g) || [])
    .map(sentence => sentence.trim())
    .filter(Boolean);
}

function countWords(text) {
  return (text.trim().match(/\S+/g) || []).length;
}

// =====================================
// 1. AI CHAT ASSISTANT
// =====================================

// These are built-in sample answers.
// This is not a live AI model.

function getAIResponse(question) {
  const q = question.toLowerCase();

  if (q.includes("photosynthesis")) {
    return "Photosynthesis is the process by which green plants use sunlight, water and carbon dioxide to make glucose (food). Oxygen is released as a by-product.";
  }

  if (q.includes("machine learning")) {
    return "Machine learning is a branch of artificial intelligence. It allows computers to identify patterns in data and make predictions or decisions.";
  }

  if (q.includes("prime number")) {
    return "A prime number is a whole number greater than 1 that has exactly two factors: 1 and itself. Examples are 2, 3, 5 and 7.";
  }

  if (q.includes("supervised learning")) {
    return "Supervised learning trains a model using labelled data. Each training example contains input information and its correct answer.";
  }

  if (q.includes("unsupervised learning")) {
    return "Unsupervised learning discovers patterns in data without labelled answers. Clustering is a common example.";
  }

  if (q.includes("newton")) {
    return "Newton's laws describe motion. His second law states that force equals mass multiplied by acceleration: F = ma.";
  }

  if (q.includes("fraction")) {
    return "A fraction represents a part of a whole. The numerator is the top number and the denominator is the bottom number. For example, 3/4.";
  }

  if (q.includes("hello") || q.includes("hi")) {
    return "Hello! Welcome to Nova AI. What subject would you like to study today?";
  }

  return "Here is a study tip: first understand the definition, then identify the main points, study an example, and finally explain the topic in your own words. This demo has limited built-in answers. Connect a real AI API for answers to a wider range of questions.";
}

function addChatMessage(message, type) {
  const div = document.createElement("div");

  div.className =
    type === "user" ? "user-message" : "bot-message";

  div.textContent = message;

  $("messages").appendChild(div);

  $("messages").scrollTop = $("messages").scrollHeight;
}

$("chatForm").addEventListener("submit", event => {
  event.preventDefault();

  const question = $("chatInput").value.trim();

  if (!question) return;

  addChatMessage(question, "user");

  $("chatInput").value = "";

  setTimeout(() => {
    const answer = getAIResponse(question);
    addChatMessage(answer, "bot");
  }, 300);
});

// Suggested questions
document.querySelectorAll(".suggestion").forEach(button => {
  button.addEventListener("click", () => {
    $("chatInput").value = button.textContent;
    $("chatForm").requestSubmit();
  });
});

// Clear chat
$("clearChat").addEventListener("click", () => {
  $("messages").innerHTML = "";

  addChatMessage(
    "Hello! I'm Nova. What would you like to study?",
    "bot"
  );
});

// =====================================
// 2. MATHEMATICS SOLVER
// =====================================

// Safe calculator: does not use eval().

function calculate(expression) {
  const clean = expression
    .replace(/×/g, "*")
    .replace(/÷/g, "/")
    .replace(/−/g, "-")
    .replace(/\s/g, "");

  if (!clean || !/^[0-9.+\-*/^()]+$/.test(clean)) {
    throw new Error("Enter a valid mathematical expression.");
  }

  const tokens = clean.match(/\d*\.?\d+|[()+\-*/^]/g) || [];

  if (tokens.join("") !== clean) {
    throw new Error("Please check your expression.");
  }

  let position = 0;

  function primary() {
    const token = tokens[position++];

    if (token === "(") {
      const value = addition();

      if (tokens[position++] !== ")") {
        throw new Error("Missing closing bracket.");
      }

      return value;
    }

    if (token === "+") return primary();
    if (token === "-") return -primary();

    if (token === undefined ||
        !/^(\d+\.?\d*|\.\d+)$/.test(token)) {
      throw new Error("Expected a number.");
    }

    return Number(token);
  }

  function power() {
    let value = primary();

    if (tokens[position] === "^") {
      position++;
      value = Math.pow(value, power());
    }

    return value;
  }

  function multiply() {
    let value = power();

    while (
      tokens[position] === "*" ||
      tokens[position] === "/"
    ) {
      const operator = tokens[position++];
      const next = power();

      if (operator === "/" && next === 0) {
        throw new Error("Cannot divide by zero.");
      }

      value = operator === "*"
        ? value * next
        : value / next;
    }

    return value;
  }

  function addition() {
    let value = multiply();

    while (
      tokens[position] === "+" ||
      tokens[position] === "-"
    ) {
      const operator = tokens[position++];
      const next = multiply();

      value = operator === "+"
        ? value + next
        : value - next;
    }

    return value;
  }

  const answer = addition();

  if (position < tokens.length || !Number.isFinite(answer)) {
    throw new Error("Invalid mathematical expression.");
  }

  return answer;
}

$("solveButton").addEventListener("click", () => {
  const expression = $("mathInput").value.trim();

  if (!expression) {
    showResult("mathResult", "Please enter a mathematical expression.");
    return;
  }

  try {
    const answer = calculate(expression);

    showResult(
      "mathResult",
      `<h3>Mathematical Solution</h3>
       <p><b>Expression:</b> ${escapeHTML(expression)}</p>
       <p><b>Final Answer:</b> ${escapeHTML(Number(answer.toPrecision(12)).toString())}</p>
       <p>Calculated using standard mathematical operator precedence.</p>`
    );

  } catch (error) {
    showResult("mathResult", escapeHTML(error.message));
  }
});

// =====================================
// 3. TEXT SUMMARIZER
// =====================================

$("summaryInput").addEventListener("input", () => {
  $("wordCount").textContent =
    countWords($("summaryInput").value) + " words";
});

$("summaryButton").addEventListener("click", () => {
  const text = $("summaryInput").value.trim();

  if (countWords(text) < 8) {
    showResult(
      "summaryResult",
      "Please enter at least 8 words to generate a summary."
    );
    return;
  }

  const parts = getSentences(text);

  const frequency = {};

  const stopWords = new Set(
    "the a an and or but is are was were of to in on for with by as at from that this it its be has have had".split(" ")
  );

  parts.forEach(sentence => {
    const words = sentence.toLowerCase().match(/[a-z0-9]{3,}/g) || [];

    words.forEach(word => {
      if (!stopWords.has(word)) {
        frequency[word] = (frequency[word] || 0) + 1;
      }
    });
  });

  const ranked = parts.map((sentence, index) => {
    const words = sentence.toLowerCase().match(/[a-z0-9]{3,}/g) || [];

    const score = words.reduce(
      (total, word) => total + (frequency[word] || 0),
      0
    ) / Math.max(1, countWords(sentence));

    return { sentence, index, score };
  });

  const amount = Math.max(
    1,
    Math.min(4, Math.ceil(parts.length * 0.35))
  );

  const selected = ranked
    .sort((a, b) => b.score - a.score)
    .slice(0, amount)
    .sort((a, b) => a.index - b.index);

  const result = selected.map(item =>
    `<p>${escapeHTML(item.sentence)}</p>`
  ).join("");

  showResult(
    "summaryResult",
    `<h3>Your Summary</h3>
     ${result}
     <p class="fine-print">This is a rule-based summary. Review it to ensure important details are preserved.</p>`
  );
});

// =====================================
// 4. MCQ GENERATOR
// =====================================

$("mcqButton").addEventListener("click", () => {
  const text = $("mcqInput").value.trim();

  const facts = getSentences(text).filter(
    sentence => countWords(sentence) >= 5
  );

  if (facts.length < 2) {
    showResult(
      "mcqResult",
      "Please provide at least two factual sentences."
    );
    return;
  }

  const distractors = [
    "A method of measuring distance.",
    "A type of energy transfer.",
    "A process used for entertainment.",
    "A system for organizing unrelated objects.",
    "A method of recording temperature."
  ];

  const questions = facts.slice(0, 5);

  let output = "<h3>Your Practice MCQs</h3>";

  questions.forEach((fact, index) => {
    const answer = fact.replace(/[.!?]+$/, "");

    const options = [
      answer,
      distractors[index % distractors.length],
      distractors[(index + 1) % distractors.length],
      distractors[(index + 2) % distractors.length]
    ];

    // Rotate correct answer position
    const shift = index % 4;

    const shuffled = options
      .slice(shift)
      .concat(options.slice(0, shift));

    const correctLetter = "ABCD"[
      shuffled.indexOf(answer)
    ];

    output += `
      <div style="margin-top:18px;padding-bottom:12px;border-bottom:1px solid #ddd">
        <b>${index + 1}. Which statement matches your study material?</b>
        ${shuffled.map((option, i) =>
          `<p>${"ABCD"[i]}. ${escapeHTML(option)}</p>`
        ).join("")}
        <p style="color:green"><b>Correct Answer: ${correctLetter}</b></p>
      </div>
    `;
  });

  output += `
    <p class="fine-print">
      These are basic sentence-recognition practice questions.
      The distractors are illustrative, not AI-generated.
    </p>
  `;

  showResult("mcqResult", output);
});

// =====================================
// 5. STUDY NOTES GENERATOR
// =====================================

$("notesButton").addEventListener("click", () => {
  const text = $("notesInput").value.trim();

  if (countWords(text) < 3) {
    showResult(
      "notesResult",
      "Please enter a topic or some study material."
    );
    return;
  }

  const sentences = getSentences(text);

  const title = sentences.length > 1
    ? sentences[0].replace(/[.!?]+$/, "")
    : text;

  const points = (
    sentences.length > 1
      ? sentences.slice(1)
      : [text]
  ).slice(0, 12);

  const list = points.map(point =>
    `<li>${escapeHTML(point)}</li>`
  ).join("");

  showResult(
    "notesResult",
    `<h3>${escapeHTML(title)}</h3>
     <p><b>Important Study Points</b></p>
     <ul>${list}</ul>
     <p><b>Revision Task</b></p>
     <p>Explain the main idea in your own words without looking at your notes.</p>
     <button id="copyNotes" class="plain-button">Copy Study Notes</button>`
  );

  $("copyNotes").addEventListener("click", async () => {
    const notes =
      title + "\n\n" +
      points.map(point => "• " + point).join("\n");

    try {
      await navigator.clipboard.writeText(notes);
      $("copyNotes").textContent = "Copied successfully!";
    } catch {
      $("copyNotes").textContent = "Please select and copy the notes manually.";
    }
  });
});

// =====================================
// NOVA AI INITIALIZATION
// =====================================

console.log("Nova AI successfully initialized!");
