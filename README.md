# RPG Narrado

Plataforma de RPG Solo com Narrador IA, suportando múltiplos sistemas (D&D, Cyberpunk, GURPS) e combate tático visual.

## 🚀 Tecnologias Utilizadas

### Backend
- **Python 3.10+**
- **Django 5.2.9** & **Django Rest Framework**
- **SQLite** (Banco de dados padrão)
- **python-dotenv** (Gerenciamento de variáveis de ambiente)
- **CORS Headers** (Integração Frontend-Backend)
- **OpenRouter API** (Integração com LLMs)

### Frontend
- **React 18** (via Vite)
- **TypeScript**
- **TailwindCSS** (Estilização)
- **Axios** (Requisições HTTP)
- **Lucide React** (Ícones)
- **React Markdown** (Renderização de texto rico)

## 🤖 Modelo de Inteligência Artificial

O projeto utiliza a API do **OpenRouter** para se conectar a diversos Modelos de Linguagem (LLMs).

- **Modelo Padrão**: `openrouter/free` (Modelos gratuitos disponíveis no OpenRouter, como Mistral 7B, Gemma, etc.).
- **Configuração**: O modelo pode ser alterado facilmente através da variável de ambiente `OPENROUTER_MODEL` no arquivo `.env`.
- **Flexibilidade**: O sistema suporta qualquer modelo compatível com a API do OpenRouter (GPT-4, Claude 3.5 Sonnet, Llama 3, etc.).
- **Sistema de Prompts**: Os prompts são dinamicamente ajustados com base no sistema de RPG escolhido (D&D, Cyberpunk, Vampiro, GURPS), garantindo que a IA adote a "persona" correta do narrador.

## 📂 Estrutura do Repositório

```text
RPG Solo/
├── rpg_backend/            # Backend Django
│   ├── rpg_backend/        # Configurações do projeto (settings, urls)
│   ├── world_engine/       # App principal (models, views, ai_service)
│   ├── manage.py           # Script de gerenciamento Django
│   └── tests/              # Testes automatizados
│
├── rpg-frontend/           # Frontend React + Vite
│   ├── src/
│   │   ├── components/     # Componentes React (CharacterSheet, CombatOverlay, etc.)
│   │   ├── utils/          # Utilitários (sound.ts, api.ts)
│   │   ├── App.tsx         # Componente principal
│   │   └── main.tsx        # Ponto de entrada
│   ├── public/             # Assets estáticos (imagens, sons)
│   └── index.html          # HTML principal
│
├── requirements.txt        # Dependências Python
├── BUSINESS_RULES.md       # Documentação de Regras de Negócio
├── README.md               # Documentação Principal
└── .env                    # Variáveis de Ambiente (NÃO COMITADO)
```

## 📋 Pré-requisitos

- Node.js (v16+)
- Python (v3.10+)
- Git

## 🛠️ Instalação e Configuração

### 1. Backend (Django)

```bash
# Navegue até a pasta raiz
cd rpg_backend

# (Opcional) Crie e ative um ambiente virtual
python -m venv venv
# Windows:
.\venv\Scripts\activate
# Linux/Mac:
source venv/bin/activate

# Instale as dependências
pip install -r requirements.txt
# Caso não tenha o arquivo, instale manualmente:
# pip install django djangorestframework django-cors-headers python-dotenv requests

# Realize as migrações do banco de dados
python manage.py migrate

# Inicie o servidor
python manage.py runserver
```

### 2. Frontend (React)

```bash
# Em um novo terminal, navegue até a pasta do frontend
cd rpg-frontend

# Instale as dependências
npm install

# Inicie o servidor de desenvolvimento
npm run dev
```

O frontend estará rodando em `http://localhost:5173` e o backend em `http://127.0.0.1:8000`.

## 📚 Funcionalidades

- **Criação de Personagens**: Fichas adaptáveis para diferentes sistemas.
- **Narrador IA**: Mestre de jogo inteligente que responde às ações do jogador.
- **Sistema de Combate**: Interface visual para gerenciar combates, iniciativa e HP.
- **Histórico de Aventura**: Registro de todas as interações e eventos.

## 📄 Licença

Este projeto está sob a licença MIT.
