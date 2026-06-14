const createRoomButton = document.querySelector("#create-room");
const joinRoomButton = document.querySelector("#join-room");
const roomCodeInput = document.querySelector("#room-code");
const currentRoom = document.querySelector("#current-room");
const currentRole = document.querySelector("#current-role");
const connectionStatus = document.querySelector("#connection-status");
const chineseInput = document.querySelector("#chinese-input");
const englishOutput = document.querySelector("#english-output");
const speakButton = document.querySelector("#speak-button");
const sendButton = document.querySelector("#send-button");
const practiceStatus = document.querySelector("#practice-status");
const transcript = document.querySelector("#transcript");

const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
let socket;
let role = null;
let roomCode = null;
let recognition = null;
let isListening = false;

function connectSocket() {
  const protocol = window.location.protocol === "https:" ? "wss" : "ws";
  socket = new WebSocket(`${protocol}://${window.location.host}/ws`);

  socket.addEventListener("open", () => {
    connectionStatus.textContent = "Connected";
    setControlsEnabled(true);
  });

  socket.addEventListener("close", () => {
    connectionStatus.textContent = "Disconnected";
    setControlsEnabled(false);
  });

  socket.addEventListener("message", (event) => {
    const message = JSON.parse(event.data);
    handleServerMessage(message);
  });
}

function setControlsEnabled(enabled) {
  createRoomButton.disabled = !enabled;
  joinRoomButton.disabled = !enabled;
  sendButton.disabled = !enabled;
  speakButton.disabled = !enabled;
}

function sendSocketMessage(message) {
  if (!socket || socket.readyState !== WebSocket.OPEN) {
    practiceStatus.textContent = "Socket offline";
    return;
  }

  socket.send(JSON.stringify(message));
}

function handleServerMessage(message) {
  if (message.type === "connection:ready") {
    return;
  }

  if (message.type === "room:joined") {
    role = message.role;
    roomCode = message.room.roomCode;
    currentRole.textContent = `User ${role}`;
    currentRoom.textContent = roomCode;
    roomCodeInput.value = roomCode;
    practiceStatus.textContent = "Room ready";
    addTranscript("System", `Joined room ${roomCode} as User ${role}.`);
    return;
  }

  if (message.type === "room:update") {
    currentRoom.textContent = message.room.roomCode;
    addTranscript("System", message.message);
    return;
  }

  if (message.type === "speech:translated") {
    showTranslatedSpeech(message);
    return;
  }

  if (message.type === "error") {
    practiceStatus.textContent = "Error";
    addTranscript("Error", message.message);
  }
}

function showTranslatedSpeech(message) {
  englishOutput.textContent = message.english;
  englishOutput.classList.add("active");
  practiceStatus.textContent = message.fromRole === role ? "Sent" : "Incoming";

  addTranscript(
    `User ${message.fromRole}`,
    `${message.chinese} -> ${message.english}`,
  );

  if (message.fromRole !== role) {
    speakEnglish(message.english);
  }
}

function addTranscript(author, text) {
  const item = document.createElement("article");
  item.className = "transcript-item";
  item.innerHTML = `<strong>${escapeHtml(author)}</strong><p>${escapeHtml(text)}</p>`;
  transcript.prepend(item);
}

function escapeHtml(value) {
  return String(value)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#039;");
}

function speakEnglish(text) {
  if (!("speechSynthesis" in window)) {
    practiceStatus.textContent = "Read aloud";
    return;
  }

  window.speechSynthesis.cancel();
  const utterance = new SpeechSynthesisUtterance(text);
  utterance.lang = "en-US";
  utterance.rate = 0.9;
  window.speechSynthesis.speak(utterance);
  utterance.onend = () => {
    practiceStatus.textContent = "Ready";
  };
}

function sendChineseText(text) {
  const chinese = text.trim();
  if (!roomCode || !role) {
    practiceStatus.textContent = "Join room first";
    return;
  }

  if (!chinese) {
    practiceStatus.textContent = "Type first";
    chineseInput.focus();
    return;
  }

  practiceStatus.textContent = "Sending";
  sendSocketMessage({
    type: "speech:send",
    text: chinese,
  });
}

function setupSpeechRecognition() {
  if (!SpeechRecognition) {
    speakButton.textContent = "Speech Not Supported";
    speakButton.disabled = true;
    return;
  }

  recognition = new SpeechRecognition();
  recognition.lang = "zh-CN";
  recognition.continuous = false;
  recognition.interimResults = false;

  recognition.addEventListener("start", () => {
    isListening = true;
    speakButton.textContent = "Listening...";
    practiceStatus.textContent = "Listening";
  });

  recognition.addEventListener("result", (event) => {
    const result = event.results[0][0].transcript;
    chineseInput.value = result;
    sendChineseText(result);
  });

  recognition.addEventListener("end", () => {
    isListening = false;
    speakButton.textContent = "Start Speaking";
  });

  recognition.addEventListener("error", (event) => {
    isListening = false;
    speakButton.textContent = "Start Speaking";
    practiceStatus.textContent = event.error === "not-allowed" ? "Mic blocked" : "Speech error";
  });
}

createRoomButton.addEventListener("click", () => {
  sendSocketMessage({ type: "room:create" });
});

joinRoomButton.addEventListener("click", () => {
  sendSocketMessage({
    type: "room:join",
    roomCode: roomCodeInput.value,
  });
});

sendButton.addEventListener("click", () => {
  sendChineseText(chineseInput.value);
});

speakButton.addEventListener("click", () => {
  if (!recognition || isListening) {
    return;
  }

  recognition.start();
});

setControlsEnabled(false);
setupSpeechRecognition();
connectSocket();
