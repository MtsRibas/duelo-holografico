// Servidor de sinalização do Holobeasts.
// Ele só apresenta os jogadores um ao outro; a partida em si vai direto entre os aparelhos (WebRTC).
// Não guarda nada em disco e não registra endereços IP.
const http = require('http');
const express = require('express');
const { ExpressPeerServer } = require('peer');

const PORT = process.env.PORT || 9000;
const app = express();
app.get('/', (req, res) => res.type('text').send('Holobeasts: servidor online ativo.'));
app.get('/saude', (req, res) => res.json({ ok: true }));

const server = http.createServer(app);
const peer = ExpressPeerServer(server, {
  path: '/',
  key: 'peerjs',
  proxied: true,          // atrás do proxy HTTPS do provedor (Render, Koyeb, etc.)
  allow_discovery: false, // ninguém consegue listar quem está conectado
  alive_timeout: 60000,
  concurrent_limit: 5000,
});
app.use('/peerjs', peer);

server.listen(PORT, () => console.log('Servidor do Holobeasts na porta ' + PORT + ' (caminho /peerjs)'));
