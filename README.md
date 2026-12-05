# Duelo Holográfico — atualizações

Este repositório guarda as atualizações do jogo **Duelo Holográfico** (versão atual: **20**).
O aplicativo para Windows (EXE) e para Android (APK) consulta o arquivo `version.json` daqui ao abrir.
Quando existe uma versão nova, ele baixa sozinho só os arquivos que mudaram (pasta `files/`) e reinicia.
O jogador não precisa baixar outro EXE ou APK.

- `version.json`: versão, novidades e a lista de arquivos com o código de verificação (sha256) de cada um.
- `files/`: os arquivos do jogo (página, sons, texturas, modelos 3D).
- **Baixar o jogo:** página de Releases deste repositório (EXE, APK e versão sem instalar). O app também baixa daí quando o próprio aplicativo muda.


Não edite estes arquivos à mão: um código de verificação errado faz a atualização ser recusada.

## Novidades da versão 20
- Novo menu Visual: escolha o fundo das telas e skins para cada criatura
- 11 fundos para a tela inicial e os menus, liberados por nível, vitórias, Torre e Passe
- 6 skins por criatura: Rara (Eclipse, Glacial), Épica com efeitos (Magma, Cristal) e Lendária com efeitos especiais (Holográfica, Dourada)
- Seu rival online vê as suas skins, e a IA também usa skins nos níveis difíceis e nos chefes
- Visual mais limpo: menos textos e botões repetidos no menu, coleção, deck, torre, passe e na batalha
