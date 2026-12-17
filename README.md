# Brasileirão FC 2026

Site web responsivo para navegador de celular e computador. O servidor Express entrega a página e usa Socket.IO para salas multiplayer experimentais.

## Rodar localmente
1. Instale Node.js 18 ou superior.
2. Extraia os arquivos.
3. No terminal, entre na pasta do projeto e execute `npm install`.
4. Execute `npm start`.
5. Abra `http://localhost:3000`.

## Publicar
O projeto inclui `render.yaml` para facilitar a publicação como Web Service no Render:
1. Envie o conteúdo desta pasta para um repositório GitHub.
2. No Render, crie um Blueprint e conecte o repositório.
3. Aguarde a publicação e abra o endereço `.onrender.com`.

## Limitações
Este é um protótipo inicial: a interface é responsiva e a conexão por sala é experimental. A partida ainda não possui simulação completa de futebol, animações/IA de jogadores ou câmera 3D isométrica. O estado do jogo é mantido em memória, então reiniciar o servidor encerra as salas.
