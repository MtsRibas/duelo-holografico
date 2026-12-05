# Duelo Holográfico — atualizações

Este repositório guarda as atualizações do jogo **Duelo Holográfico** (versão atual: **19**).
O aplicativo para Windows (EXE) e para Android (APK) consulta o arquivo `version.json` daqui ao abrir.
Quando existe uma versão nova, ele baixa sozinho só os arquivos que mudaram (pasta `files/`) e reinicia.
O jogador não precisa baixar outro EXE ou APK.

- `version.json`: versão, novidades e a lista de arquivos com o código de verificação (sha256) de cada um.
- `files/`: os arquivos do jogo (página, sons, texturas, modelos 3D).
- **Baixar o jogo:** página de Releases deste repositório (EXE, APK e versão sem instalar). O app também baixa daí quando o próprio aplicativo muda.


Não edite estes arquivos à mão: um código de verificação errado faz a atualização ser recusada.

## Novidades da versão 19
- Cada carta agora tem arte própria: ataques, magias, locais, equipamentos e armas ganharam ilustrações novas
- As artes aparecem na coleção, no zoom das cartas, na mão da batalha, nas magias e no tabuleiro
- Nova aba Créditos em Configurações, com autores e licenças de músicas, sons, modelos 3D, fontes e software
- Nova aba Privacidade em Configurações, explicando quais dados o jogo usa, com botão para apagar todos os dados do aparelho
