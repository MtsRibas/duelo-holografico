# Duelo Holográfico — atualizações

Este repositório guarda as atualizações do jogo **Duelo Holográfico** (versão atual: **23**).
O aplicativo para Windows (EXE) e para Android (APK) consulta o arquivo `version.json` daqui ao abrir.
Quando existe uma versão nova, ele baixa sozinho só os arquivos que mudaram (pasta `files/`) e reinicia.
O jogador não precisa baixar outro EXE ou APK.

- `version.json`: versão, novidades e a lista de arquivos com o código de verificação (sha256) de cada um.
- `files/`: os arquivos do jogo (página, sons, texturas, modelos 3D).
- **Baixar o jogo:** página de Releases deste repositório (EXE, APK e versão sem instalar). O app também baixa daí quando o próprio aplicativo muda.


Não edite estes arquivos à mão: um código de verificação errado faz a atualização ser recusada.

## Novidades da versão 23
- Visual novo de jogo mobile: painéis azuis com contorno, botões brilhantes, títulos com contorno e fonte arredondada
- Barra de abas com ícones coloridos e a aba ativa em destaque
- Passe de Batalha em trilha: recompensas ligadas por uma estrada de níveis, cadeado nas bloqueadas e check nas resgatadas
- Torre, arena, configurações e detalhes no mesmo estilo
