# Regras de Negócio - RPG Narrado

## 1. Visão Geral
O **RPG Narrado** é uma plataforma que combina sistemas clássicos de RPG (D&D, Cyberpunk, GURPS, etc.) com a narrativa dinâmica gerada por Inteligência Artificial. O objetivo é permitir que jogadores joguem aventuras solo ou em grupo onde a IA atua como Mestre (Narrator), gerenciando a história, o combate e as consequências das ações.

## 2. Entidades Principais

### 2.1. Usuário (User)
- O sistema utiliza o modelo de autenticação padrão do Django.
- Cada usuário pode ter múltiplas campanhas.

### 2.2. Campanha (Campaign)
- Representa uma aventura ativa de um jogador.
- **Campos Importantes**:
  - `system`: Define o sistema de regras (ex: D&D 5e, Cyberpunk Red).
  - `is_active`: Indica se a campanha está em andamento.
  - `current_context`: Resumo narrativo mantido pela IA para consistência.
  - `combat_state`: Persistência do estado de combate (inimigos, turnos, HP).

### 2.3. Personagem (Character)
- Vinculado 1:1 com uma Campanha (nesta versão).
- **Atributos Flexíveis**:
  - `stats`: JSONField que armazena atributos variáveis dependendo do sistema (ex: Força, Destreza para D&D; Inteligência, Reflexos para Cyberpunk).
  - `inventory`: Lista de itens carregados pelo personagem.
  - `backstory`: História de fundo usada pela IA para personalizar a narrativa.

### 2.4. Interação (Interaction)
- Registra o histórico de turnos entre Jogador e Narrador (IA).
- Preserva o contexto da conversa para que a IA "lembre" dos eventos passados.
- Armazena tokens de consumo para análise de custos.

## 3. Mecânicas de Jogo

### 3.1. Narrativa IA
- A IA atua como Mestre de Jogo (GM).
- O jogador envia uma ação (texto livre ou comando).
- A IA processa a ação considerando:
  1. O sistema de regras escolhido.
  2. O contexto atual da história.
  3. A ficha do personagem.
  4. O resultado de rolagens de dados (se houver).
- A resposta descreve o resultado e avança a história.

### 3.2. Combate Tático
- O combate pode ser iniciado narrativamente ou explicitamente.
- O estado do combate é persistido no banco de dados (`combat_state`), permitindo que o jogador saia e volte sem perder o progresso.
- O frontend (`CombatOverlay`) renderiza inimigos, HP e iniciativa com base nesse estado.

### 3.3. Adaptação de Sistemas
- O sistema é agnóstico a regras rígidas no backend (schema flexível via JSON), permitindo fácil adição de novos sistemas de RPG apenas ajustando o frontend e o prompt da IA.

## 4. Tecnologias Envolvidas
- **Frontend**: React, TypeScript, TailwindCSS, Vite.
- **Backend**: Django Rest Framework (DRF), Python.
- **Banco de Dados**: SQLite (Desenvolvimento).
- **IA**: Integração com modelos de linguagem (via API externa, ex: OpenRouter/OpenAI).
