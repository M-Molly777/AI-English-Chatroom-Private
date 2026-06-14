const crypto = require("node:crypto");
const http = require("node:http");
const fs = require("node:fs/promises");
const path = require("node:path");

const rootDir = __dirname;
const port = Number(process.env.PORT || 3000);
const rooms = new Map();

const contentTypes = {
  ".html": "text/html; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".js": "text/javascript; charset=utf-8",
  ".json": "application/json; charset=utf-8",
};

function createRoomCode() {
  let code = "";
  do {
    code = crypto.randomBytes(3).toString("hex").toUpperCase();
  } while (rooms.has(code));
  return code;
}

function getRoomSnapshot(room) {
  return {
    roomCode: room.code,
    users: [...room.clients.values()].map((client) => client.role).sort(),
  };
}

function fakeTranslateChineseToEnglish(text) {
  const normalized = text.replace(/[，。！？、\s]/g, "");
  const dictionary = [
    ["你好", "Hello!"],
    ["早上好", "Good morning!"],
    ["谢谢", "Thank you!"],
    ["我喜欢苹果", "I like apples."],
    ["我喜欢英语", "I like English."],
    ["我想和朋友聊天", "I want to chat with my friend."],
    ["今天很开心", "I am happy today."],
    ["请再说一遍", "Please say it again."],
    ["我准备好了", "I am ready."],
    ["我们一起学习", "Let's learn together."],
  ];

  const match = dictionary.find(([chinese]) => normalized.includes(chinese));
  if (match) {
    return match[1];
  }

  return "Mock translation: I want to practice English with you.";
}

function sendJson(response, statusCode, data) {
  response.writeHead(statusCode, { "Content-Type": "application/json; charset=utf-8" });
  response.end(JSON.stringify(data));
}

function sendWs(socket, data) {
  if (socket.destroyed) {
    return;
  }

  const payload = Buffer.from(JSON.stringify(data));
  let header;

  if (payload.length < 126) {
    header = Buffer.from([0x81, payload.length]);
  } else if (payload.length <= 65535) {
    header = Buffer.alloc(4);
    header[0] = 0x81;
    header[1] = 126;
    header.writeUInt16BE(payload.length, 2);
  } else {
    throw new Error("Payload too large for MVP WebSocket frame.");
  }

  socket.write(Buffer.concat([header, payload]));
}

function parseWsFrame(buffer) {
  const opcode = buffer[0] & 0x0f;
  if (opcode === 0x8) {
    return null;
  }

  const isMasked = (buffer[1] & 0x80) === 0x80;
  let length = buffer[1] & 0x7f;
  let offset = 2;

  if (length === 126) {
    length = buffer.readUInt16BE(offset);
    offset += 2;
  }

  if (!isMasked) {
    return buffer.subarray(offset, offset + length).toString("utf8");
  }

  const mask = buffer.subarray(offset, offset + 4);
  offset += 4;

  const payload = buffer.subarray(offset, offset + length);
  const unmasked = Buffer.alloc(length);
  for (let index = 0; index < length; index += 1) {
    unmasked[index] = payload[index] ^ mask[index % 4];
  }

  return unmasked.toString("utf8");
}

function broadcast(room, data) {
  for (const client of room.clients.values()) {
    sendWs(client.socket, data);
  }
}

function removeClient(client) {
  if (!client.roomCode) {
    return;
  }

  const room = rooms.get(client.roomCode);
  if (!room) {
    return;
  }

  room.clients.delete(client.id);

  if (room.clients.size === 0) {
    rooms.delete(room.code);
    return;
  }

  broadcast(room, {
    type: "room:update",
    room: getRoomSnapshot(room),
    message: `${client.role} left the room.`,
  });
}

function assignRole(room) {
  const roles = new Set([...room.clients.values()].map((client) => client.role));
  if (!roles.has("A")) {
    return "A";
  }
  if (!roles.has("B")) {
    return "B";
  }
  return null;
}

function joinRoom(client, roomCode) {
  const code = String(roomCode || "").trim().toUpperCase();
  const room = rooms.get(code);

  if (!room) {
    sendWs(client.socket, { type: "error", message: "Room not found." });
    return;
  }

  const role = assignRole(room);
  if (!role) {
    sendWs(client.socket, { type: "error", message: "This MVP room already has two users." });
    return;
  }

  client.roomCode = code;
  client.role = role;
  room.clients.set(client.id, client);

  sendWs(client.socket, {
    type: "room:joined",
    role,
    room: getRoomSnapshot(room),
  });

  broadcast(room, {
    type: "room:update",
    room: getRoomSnapshot(room),
    message: `User ${role} joined the room.`,
  });
}

function createRoom(client) {
  const code = createRoomCode();
  rooms.set(code, {
    code,
    clients: new Map(),
  });
  joinRoom(client, code);
}

function handleSpeech(client, text) {
  const room = rooms.get(client.roomCode);
  if (!room || !client.role) {
    sendWs(client.socket, { type: "error", message: "Join a room before speaking." });
    return;
  }

  const chinese = String(text || "").trim();
  if (!chinese) {
    return;
  }

  const translation = fakeTranslateChineseToEnglish(chinese);
  broadcast(room, {
    type: "speech:translated",
    fromRole: client.role,
    toRole: client.role === "A" ? "B" : "A",
    chinese,
    english: translation,
    createdAt: new Date().toISOString(),
  });
}

function handleWsMessage(client, rawMessage) {
  try {
    const message = JSON.parse(rawMessage);

    if (message.type === "room:create") {
      createRoom(client);
      return;
    }

    if (message.type === "room:join") {
      joinRoom(client, message.roomCode);
      return;
    }

    if (message.type === "speech:send") {
      handleSpeech(client, message.text);
      return;
    }

    sendWs(client.socket, { type: "error", message: "Unknown message type." });
  } catch {
    sendWs(client.socket, { type: "error", message: "Invalid message." });
  }
}

function handleWebSocket(request, socket) {
  const key = request.headers["sec-websocket-key"];
  const accept = crypto
    .createHash("sha1")
    .update(`${key}258EAFA5-E914-47DA-95CA-C5AB0DC85B11`)
    .digest("base64");

  socket.write(
    [
      "HTTP/1.1 101 Switching Protocols",
      "Upgrade: websocket",
      "Connection: Upgrade",
      `Sec-WebSocket-Accept: ${accept}`,
      "",
      "",
    ].join("\r\n"),
  );

  const client = {
    id: crypto.randomUUID(),
    role: null,
    roomCode: null,
    socket,
  };

  sendWs(socket, { type: "connection:ready" });

  socket.on("data", (buffer) => {
    const message = parseWsFrame(buffer);
    if (message !== null) {
      handleWsMessage(client, message);
    }
  });

  socket.on("close", () => removeClient(client));
  socket.on("error", () => removeClient(client));
}

async function serveStaticFile(request, response) {
  const requestUrl = new URL(request.url, `http://${request.headers.host}`);
  const cleanPath = path
    .normalize(decodeURIComponent(requestUrl.pathname))
    .replace(/^[/\\]+/, "")
    .replace(/^(\.\.[/\\])+/, "");
  const filePath = path.join(rootDir, cleanPath || "index.html");
  const resolvedPath = path.resolve(filePath);

  if (!resolvedPath.startsWith(rootDir)) {
    response.writeHead(403);
    response.end("Forbidden");
    return;
  }

  try {
    const stats = await fs.stat(resolvedPath);
    const finalPath = stats.isDirectory() ? path.join(resolvedPath, "index.html") : resolvedPath;
    const file = await fs.readFile(finalPath);
    const extension = path.extname(finalPath);
    response.writeHead(200, { "Content-Type": contentTypes[extension] || "application/octet-stream" });
    response.end(file);
  } catch {
    response.writeHead(404, { "Content-Type": "text/plain; charset=utf-8" });
    response.end("Not found");
  }
}

const server = http.createServer((request, response) => {
  if (request.method === "GET") {
    serveStaticFile(request, response);
    return;
  }

  sendJson(response, 405, { error: "Method not allowed" });
});

server.on("upgrade", (request, socket) => {
  if (request.url === "/ws") {
    handleWebSocket(request, socket);
    return;
  }

  socket.destroy();
});

server.listen(port, () => {
  console.log(`AI English Chatroom mock voice MVP is running at http://localhost:${port}`);
});
