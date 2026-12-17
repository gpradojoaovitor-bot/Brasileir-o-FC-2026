const express = require("express");
const http = require("http");
const { Server } = require("socket.io");
const path = require("path");

const app = express();
const server = http.createServer(app);
const io = new Server(server);
app.use(express.static(path.join(__dirname, "public")));
app.get("/health", (_req, res) => res.status(200).send("ok"));

const rooms = new Map();
const clubs = ["Flamengo","Fluminense","Palmeiras","Corinthians","São Paulo","Santos","Vasco","Botafogo","Grêmio","Internacional","Cruzeiro","Atlético-MG","Bahia","Vitória","Athletico-PR","Coritiba","Chapecoense","Mirassol","Red Bull Bragantino","Remo"];

function freshRoom(code) {
  return { code, players: {}, ball: {x:0,y:0,vx:0,vy:0}, score:[0,0], started:false, time:180 };
}
io.on("connection", socket => {
  socket.on("joinRoom", ({code, name, club}) => {
    code = String(code || "").toUpperCase().replace(/[^A-Z0-9]/g,"").slice(0,8);
    if (!code) return socket.emit("notice","Digite um código de sala.");
    if (!clubs.includes(club)) return socket.emit("notice","Selecione um clube válido.");
    let room = rooms.get(code) || freshRoom(code);
    const side = Object.keys(room.players).length;
    if (side > 1) return socket.emit("notice","Esta sala já está cheia.");
    if (Object.values(room.players).some(p => p.club === club)) return socket.emit("notice","Os dois jogadores precisam escolher clubes diferentes.");
    room.players[socket.id] = {
      id: socket.id, side, name: String(name || (side ? "Jogador 2" : "Jogador 1")).slice(0,18),
      club, x: side ? 235 : -235, y: 0, dir: side ? -1 : 1, action: ""
    };
    rooms.set(code, room);
    socket.join(code);
    socket.data.room = code;
    socket.emit("joined", {code, side, players: Object.values(room.players)});
    io.to(code).emit("state", room);
  });

  socket.on("input", input => {
    const code = socket.data.room, room = rooms.get(code);
    if (!room || !room.players[socket.id]) return;
    const p = room.players[socket.id];
    p.x = Math.max(-390, Math.min(390, Number(input.x) || p.x));
    p.y = Math.max(-220, Math.min(220, Number(input.y) || p.y));
    p.dir = input.dir === -1 ? -1 : 1;
    if (input.action === "pass" || input.action === "shoot") {
      room.ball.vx = (p.dir * (input.action === "shoot" ? 11 : 6));
      room.ball.vy = Math.max(-5, Math.min(5, (Number(input.aimY)||0) * (input.action === "shoot" ? 8 : 4)));
      room.ball.x = p.x + p.dir * 28;
      room.ball.y = p.y;
    }
    if (input.action === "switch") p.action = "switch";
    io.to(code).emit("state", room);
  });

  socket.on("startMatch", () => {
    const room = rooms.get(socket.data.room);
    if (!room || Object.keys(room.players).length !== 2) return socket.emit("notice","Aguardando o segundo jogador.");
    room.started = true;
    io.to(room.code).emit("state", room);
  });

  socket.on("disconnect", () => {
    const code = socket.data.room, room = rooms.get(code);
    if (!room) return;
    delete room.players[socket.id];
    io.to(code).emit("state", room);
    if (!Object.keys(room.players).length) rooms.delete(code);
  });
});

setInterval(() => {
  for (const room of rooms.values()) {
    if (!room.started) continue;
    room.ball.x += room.ball.vx; room.ball.y += room.ball.vy;
    room.ball.vx *= .985; room.ball.vy *= .985;
    if (Math.abs(room.ball.y) > 245) room.ball.vy *= -0.8;
    if (Math.abs(room.ball.x) > 425) {
      const scoringSide = room.ball.x > 0 ? 0 : 1;
      room.score[scoringSide]++;
      room.ball = {x:0,y:0,vx:0,vy:0};
      io.to(room.code).emit("goal", {score:room.score});
    }
    io.to(room.code).emit("state", room);
  }
}, 50);

const PORT = process.env.PORT || 3000;
server.listen(PORT, "0.0.0.0", () => console.log(`Brasileirão FC rodando na porta ${PORT}`));