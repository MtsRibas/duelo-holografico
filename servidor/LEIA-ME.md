# Servidor online do Holobeasts

As partidas online funcionam assim:

1. **Servidor de sinalização (esta pasta):** apresenta um jogador ao outro. Não guarda nada e não vê a partida.
2. **STUN:** descobre como os aparelhos podem se conectar direto. Já vem configurado (Google e Cloudflare, grátis).
3. **TURN (opcional, recomendado):** quando a conexão direta é bloqueada (alguns 4G, redes de escola/empresa), repassa os dados da partida.

Tudo é controlado pelo arquivo **`net.json`** na raiz do repositório. O jogo baixa esse arquivo ao ficar online,
então **trocar de servidor não exige versão nova**: basta editar o `net.json` e fazer commit.

> Com `"host": ""` o jogo usa o servidor público gratuito do PeerJS (`0.peerjs.com`), que funciona mas não tem garantia.

## 1. Colocar o servidor no ar (Render, plano gratuito)

1. Crie uma conta em <https://render.com> entrando com o GitHub.
2. Clique em **New → Blueprint** e escolha o repositório `duelo-holografico`. O arquivo `render.yaml` já tem tudo.
3. Quando terminar, o Render mostra o endereço, algo como `holobeasts-online.onrender.com`.
   Abra `https://SEU-ENDERECO/saude`: deve aparecer `{"ok":true}`.
4. No `net.json`, preencha o host (sem `https://`):
   ```json
   "peer": { "host": "holobeasts-online.onrender.com", "port": 443, "secure": true, "path": "/peerjs" }
   ```
5. Faça commit do `net.json`. Em até ~10 minutos todos os jogadores passam a usar o novo servidor.

**Atenção:** no plano gratuito do Render o servidor "dorme" depois de 15 minutos sem uso e leva cerca de 1 minuto
para acordar. Para evitar isso, cadastre o endereço `/saude` num monitor gratuito (por exemplo UptimeRobot) para
ser acessado a cada 5 minutos, ou use um plano pago. Também funciona em qualquer serviço que rode Docker
(`servidor/Dockerfile`) ou Node 18+ (`npm install && npm start`).

## 2. TURN (para quem não consegue conectar)

1. Crie uma conta num serviço de TURN com plano gratuito (por exemplo Metered, <https://www.metered.ca/stun-turn>,
   ou o TURN da Cloudflare).
2. O serviço mostra uma lista `iceServers` com `urls`, `username` e `credential`.
3. Acrescente essas entradas na lista `"ice"` do `net.json`, mantendo as de STUN. Exemplo:
   ```json
   { "urls": "turn:EXEMPLO.relay.metered.ca:443?transport=tcp", "username": "...", "credential": "..." }
   ```
   Essas credenciais de TURN são feitas para ficar no aplicativo (o jogador consegue vê-las). Use o limite de
   tráfego do painel do serviço para não ter surpresa.

## Testar no computador

```bash
cd servidor && npm install && npm start     # http://localhost:9000/saude
```
