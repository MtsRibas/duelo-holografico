# Duelo Holográfico — atualizações

Este repositório guarda as atualizações do jogo **Duelo Holográfico** (versão atual: **18**).
O aplicativo para Windows (EXE) e para Android (APK) consulta o arquivo `version.json` daqui ao abrir.
Quando existe uma versão nova, ele baixa sozinho só os arquivos que mudaram (pasta `files/`) e reinicia.
O jogador não precisa baixar outro EXE ou APK.

- `version.json`: versão, novidades e a lista de arquivos com o código de verificação (sha256) de cada um.
- `files/`: os arquivos do jogo (página, sons, texturas, modelos 3D).
- `app/`: o EXE e o APK inteiros (um arquivo cada), usados só quando o próprio aplicativo muda.

Não edite estes arquivos à mão: um código de verificação errado faz a atualização ser recusada.

## Novidades da versão 18
- A batalha agora cabe inteira na tela, no celular e no computador: ataques, magias e informações sem precisar rolar
- O tabuleiro também cabe na tela; no celular os painéis viram abas (Scanner, Local, Mão, Magias e Registro)
- Ao tocar numa criatura do tabuleiro, a aba Scanner abre sozinha
- Texturas do chão de volta à qualidade original
- O EXE do Windows agora é um arquivo só
