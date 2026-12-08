# 🎲 Verdade ou Desafio Online

Jogo multiplayer de **Verdade ou Desafio** que roda direto no navegador, sem cadastro e sem instalar nada. Crie uma sala, mande o código para os amigos e jogue, com ou sem chamada de voz.

🔗 **Jogue agora:** https://verdade-ou-desafio-ioyl.onrender.com

> ⚠️ O servidor está em um plano gratuito e "dorme" quando fica sem acesso. O primeiro acesso pode demorar alguns segundos para acordá-lo.

## ✨ Funcionalidades

- **Sem conta:** basta escolher um apelido e entrar.
- **Salas públicas ou privadas:** salas privadas exigem senha, e as públicas aparecem em uma lista.
- **Mínimo de 3 jogadores** para iniciar a partida.
- **Roleta com flecha:** a base da flecha indica quem pergunta e a ponta indica quem responde. Quem responde escolhe *Verdade* ou *Desafio*, e quem perguntou escolhe o item em uma lista.
- **4 níveis:** Fácil, Médio, Difícil e **HOT 🔥** (temas adultos).
- **Aviso +18 no nível HOT:** janela de confirmação com botão travado por 5 segundos e opção "Não exibir novamente" durante a sessão da sala.
- **Perguntas e desafios personalizados:** qualquer jogador pode adicionar novos itens e escolher em quais níveis eles aparecem.
- **Chat na sala**, para quem não está em uma call.
- **Dono da sala:** altera o nível, renomeia a sala, expulsa jogadores e encerra o jogo.
- **Troca automática de dono:** se o dono sair ou perder a conexão, o próximo jogador por ordem de entrada assume.
- **Reconexão:** quem perde a internet tem 30 segundos para voltar à sala sem ser removido.

## 🛠️ Tecnologias

| Camada | Tecnologia |
|---|---|
| Front-end | React, Vite, HTML e CSS |
| Back-end | Node.js, Express |
| Tempo real | Socket.IO (WebSocket) |
| Hospedagem | Render |

O servidor é a fonte da verdade: ele guarda o estado das salas, sorteia os turnos e valida cada ação, e os clientes apenas exibem o que recebem.

## 📁 Estrutura

```
verdade-ou-desafio/
├── package.json        # scripts de build e start
├── server/
│   ├── index.js        # Express + Socket.IO (salas, turnos, chat)
│   └── items.js        # banco de perguntas e desafios padrão
└── client/
    └── src/
        ├── App.jsx
        ├── socket.js
        └── components/ # Home, Room, Wheel, HotWarning, AddItemModal
```

## 🚀 Como rodar localmente

Pré-requisito: [Node.js](https://nodejs.org) 18 ou superior.

```bash
# 1. Clonar o repositório
git clone https://github.com/Mateus-FS/verdade-ou-desafio.git
cd verdade-ou-desafio

# 2. Instalar as dependências
npm install --prefix server
npm install --prefix client

# 3. Rodar (em dois terminais)
npm run dev:server    # servidor na porta 3000
npm run dev:client    # front na porta 5173
```

Abra `http://localhost:5173`. Para testar sozinho, use 3 abas do navegador.

### Simulando a produção

```bash
npm run build
npm start
```

Acesse `http://localhost:3000`. Nesse modo, o servidor entrega o front já compilado.

## ☁️ Deploy no Render

- **Build Command:** `npm run build`
- **Start Command:** `npm start`
- **Tipo de serviço:** Web Service (Node)

## ⚠️ Limitações atuais

- Salas e perguntas personalizadas ficam **na memória do servidor** e são perdidas quando ele reinicia ou recebe uma atualização.
- O aviso de conteúdo adulto é validado apenas no navegador.

## 🗺️ Próximos passos

-
