const express = require('express');
const http = require('http');
const { Server } = require('socket.io');
const { WebcastPushConnection } = require('tiktok-live-connector');

const USUARIO = 'madin7lkboo';

const app = express();
const server = http.createServer(app);
const io = new Server(server);
app.use(express.static('public'));

const tiktok = new WebcastPushConnection(USUARIO);

function conectar() {
  tiktok.connect()
    .then(() => console.log('Conectado na live de ' + USUARIO))
    .catch(() => {
      console.log('Live fora do ar, tentando de novo em 15s');
      setTimeout(conectar, 15000);
    });
}
conectar();

tiktok.on('chat', (d) => {
  io.emit('chat', { nome: d.nickname, texto: d.comment });
});

tiktok.on('gift', (d) => {
  if (d.giftType === 1 && !d.repeatEnd) return;
  io.emit('gift', {
    nome: d.nickname,
    presente: d.giftName,
    qtd: d.repeatCount || 1,
    valor: d.diamondCount || 1
  });
});

tiktok.on('like', (d) => {
  io.emit('like', { nome: d.nickname, qtd: d.likeCount });
});

tiktok.on('member', (d) => {
  io.emit('entrou', { nome: d.nickname });
});

tiktok.on('streamEnd', () => {
  console.log('Live acabou, reconectando');
  setTimeout(conectar, 15000);
});

const PORT = process.env.PORT || 3000;
server.listen(PORT, () => console.log('Jogo em http://localhost:' + PORT));
