# Holobeasts — atualizações

Este repositório guarda as atualizações do jogo **Holobeasts** (versão atual: **29**).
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

## Novidades da versão 29
- Cristais, skins compradas e Passe Premium agora ficam salvos na sua conta (no servidor), não só no aparelho
- Com o código de recuperação (Configurações › Perfil) você recupera tudo em outro aparelho ou depois de limpar os dados
- Compras com cristais e resgates do Passe Premium são conferidos pelo servidor (mais seguro contra trapaças)
- O que você já tinha no aparelho é levado para a conta automaticamente na primeira vez que abrir esta versão
