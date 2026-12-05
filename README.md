# Duelo Holográfico — atualizações

Este repositório guarda as atualizações do jogo **Duelo Holográfico** (versão atual: **21**).
O aplicativo para Windows (EXE) e para Android (APK) consulta o arquivo `version.json` daqui ao abrir.
Quando existe uma versão nova, ele baixa sozinho só os arquivos que mudaram (pasta `files/`) e reinicia.
O jogador não precisa baixar outro EXE ou APK.

- `version.json`: versão, novidades e a lista de arquivos com o código de verificação (sha256) de cada um.
- `files/`: os arquivos do jogo (página, sons, texturas, modelos 3D).
- **Baixar o jogo:** página de Releases deste repositório (EXE, APK e versão sem instalar). O app também baixa daí quando o próprio aplicativo muda.


Não edite estes arquivos à mão: um código de verificação errado faz a atualização ser recusada.

## Novidades da versão 21
- Criaturas com nomes novos, curtos e fáceis de falar: Tronco, Zuzu, Cogu, Espinho, Caveirão, Capuz, Ossudo, Bruxa, Asinha, Olhão, Galhudo, Pimenta, Gota, Pinça, Choque e Lulão
- Online: os dois jogadores entram no duelo ao mesmo tempo depois que a busca encontra o rival
- Na arena, a etiqueta VOCÊ aparece em cima da sua criatura e RIVAL em cima da do adversário
- Detalhes da criatura mais compactos: tudo cabe numa tela só, sem rolar
