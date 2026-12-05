# Duelo Holográfico — atualizações

Este repositório guarda as atualizações do jogo **Duelo Holográfico** (versão atual: **22**).
O aplicativo para Windows (EXE) e para Android (APK) consulta o arquivo `version.json` daqui ao abrir.
Quando existe uma versão nova, ele baixa sozinho só os arquivos que mudaram (pasta `files/`) e reinicia.
O jogador não precisa baixar outro EXE ou APK.

- `version.json`: versão, novidades e a lista de arquivos com o código de verificação (sha256) de cada um.
- `files/`: os arquivos do jogo (página, sons, texturas, modelos 3D).
- **Baixar o jogo:** página de Releases deste repositório (EXE, APK e versão sem instalar). O app também baixa daí quando o próprio aplicativo muda.


Não edite estes arquivos à mão: um código de verificação errado faz a atualização ser recusada.

## Novidades da versão 22
- Tabuleiro bem maior (43 casas, antes 16): mais espaço para planejar a movimentação
- Terreno estratégico: Rochas bloqueiam a passagem, Fontes curam 8 de energia no início do turno e o Altar no centro dá +5 de dano em cada golpe
- Toque numa casa especial para ver o que ela faz; a IA também disputa o Altar e as Fontes
- Combate polido: a barra de energia deixa um rastro do dano, golpes fortes e super efetivos saltam na tela e a energia baixa pisca
