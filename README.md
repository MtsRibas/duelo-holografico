# Holobeasts — atualizações

Este repositório guarda as atualizações do jogo **Holobeasts** (versão atual: **30**).
O aplicativo para Windows (EXE) e para Android (APK) consulta o arquivo `version.json` daqui ao abrir.
Quando existe uma versão nova, ele baixa sozinho só os arquivos que mudaram (pasta `files/`) e reinicia.
O jogador não precisa baixar outro EXE ou APK.

- `version.json`: versão, novidades e a lista de arquivos com o código de verificação (sha256) de cada um.
- `files/`: os arquivos do jogo (página, sons, texturas, modelos 3D).
- **Site oficial (downloads):** <https://holobeasts.pages.dev/> (espelho: <https://gabriel01dev.github.io/duelo-holografico/>)
- **Jogar no navegador:** <https://holobeasts.pages.dev/jogar/>
- **Relatar um problema ou sugerir algo:** aba *Issues* deste repositório.
- **Servidor online próprio:** veja `servidor/LEIA-ME.md` e `net.json`.
- **Política de privacidade:** <https://gabriel01dev.github.io/duelo-holografico/privacidade.html>
- **Baixar o jogo:** página de Releases deste repositório (EXE, APK e versão sem instalar). O app também baixa daí quando o próprio aplicativo muda.


Não edite estes arquivos à mão: um código de verificação errado faz a atualização ser recusada.

## Novidades da versão 30
- Contas: crie um usuário e senha (ou entre com o Google, quando ativado) e seu progresso fica salvo na nuvem
- Entre na mesma conta no celular e no PC: cartas, decks, nível, passe, cristais e skins vão junto
- Não precisa mais guardar o código de recuperação (ele continua nas opções avançadas)
- Novo botão para apagar a sua conta do servidor (Configurações › Perfil › Opções avançadas)
