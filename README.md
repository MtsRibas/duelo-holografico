# Duelo Holográfico — atualizações

Este repositório guarda as atualizações do jogo **Duelo Holográfico** (versão atual: **17**).
O aplicativo para Windows (EXE) e para Android (APK) consulta o arquivo `version.json` daqui ao abrir.
Quando existe uma versão nova, ele baixa sozinho só os arquivos que mudaram (pasta `files/`) e reinicia.
O jogador não precisa baixar outro EXE ou APK.

- `version.json`: versão, novidades e a lista de arquivos com o código de verificação (sha256) de cada um.
- `files/`: os arquivos do jogo (página, sons, texturas, modelos 3D).
- `app/`: o EXE e o APK divididos em pedaços de 45 MB, usados só quando o próprio aplicativo muda.
  O GitHub não aceita arquivos acima de 100 MB, por isso os pedaços. O app junta e confere sozinho.

Não edite estes arquivos à mão: um código de verificação errado faz a atualização ser recusada.

## Novidades da versão 17
- Cartas novas: cada criatura e cada duelista agora aparece no seu próprio cenário (floresta, pântano, cripta, recife, torres...), no deck e na coleção
- Ao remover uma criatura fica um + no mesmo lugar: toque nele e escolha quem entra
- Trocar ficou mais fácil: toque numa carta da coleção e ela vai direto para o espaço vazio, ou arraste as cartas (no celular, segure um instante e arraste)
- Arraste uma carta do deck para a coleção para tirá-la; arraste entre os espaços do deck para mudar a posição
- Animações nas trocas: a carta voa até o lugar, gira ao trocar de posição e brilha ao entrar
