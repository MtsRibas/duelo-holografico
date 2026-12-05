# Duelo Holográfico — atualizações

Este repositório guarda as atualizações do jogo **Duelo Holográfico** (versão atual: **24**).
O aplicativo para Windows (EXE) e para Android (APK) consulta o arquivo `version.json` daqui ao abrir.
Quando existe uma versão nova, ele baixa sozinho só os arquivos que mudaram (pasta `files/`) e reinicia.
O jogador não precisa baixar outro EXE ou APK.

- `version.json`: versão, novidades e a lista de arquivos com o código de verificação (sha256) de cada um.
- `files/`: os arquivos do jogo (página, sons, texturas, modelos 3D).
- **Baixar o jogo:** página de Releases deste repositório (EXE, APK e versão sem instalar). O app também baixa daí quando o próprio aplicativo muda.


Não edite estes arquivos à mão: um código de verificação errado faz a atualização ser recusada.

## Novidades da versão 24
- Corrigido: inimigos não atacam mais duas vezes seguidas (golpes extras e atordoamento saíram dos Golpes Supremos)
- Jogo mais simples: sem Locais, o dano vem só da carta, dos elementos e do equipamento
- Abas Ataques e Magias no duelo: cada criatura tem 2 magias próprias
- Magias causam pouco dano (5) mas aplicam veneno, queimadura, fraqueza, cegueira (chance de errar), vulnerabilidade ou dreno
- Cada magia pode ser usada uma vez por duelo; a IA também usa as dela
