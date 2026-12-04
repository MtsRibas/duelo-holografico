# Duelo Holográfico — atualizações

Este repositório guarda as atualizações do jogo **Duelo Holográfico** (versão atual: **16**).
O aplicativo para Windows (EXE) e para Android (APK) consulta o arquivo `version.json` daqui ao abrir.
Quando existe uma versão nova, ele baixa sozinho só os arquivos que mudaram (pasta `files/`) e reinicia.
O jogador não precisa baixar outro EXE ou APK.

- `version.json`: versão, novidades e a lista de arquivos com o código de verificação (sha256) de cada um.
- `files/`: os arquivos do jogo (página, sons, texturas, modelos 3D).
- `app/`: o EXE e o APK divididos em pedaços de 45 MB, usados só quando o próprio aplicativo muda.
  O GitHub não aceita arquivos acima de 100 MB, por isso os pedaços. O app junta e confere sozinho.

Não edite estes arquivos à mão: um código de verificação errado faz a atualização ser recusada.

## Novidades da versão 16
- Deck novo: 6 criaturas, 3 em cima e 3 embaixo, com o seu duelista no centro (arma e vantagem dos lados)
- Toque numa carta da coleção e em "Usar" para trocar por uma do deck; seus decks antigos ganharam a 6ª criatura automaticamente
- Visual mais limpo: menu sem botões repetidos, fundos lisos e coleção com cartas compactas
- Magias, ataques e locais continuam no botão do deck (modo avançado) e são ajustados sozinhos quando você troca uma criatura
