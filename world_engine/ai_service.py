import os
from django.conf import settings
from openai import OpenAI # Importar a biblioteca OpenAI
import time

class NarratorAI:
    def __init__(self):
        # Configurações para a API da NVIDIA
        self.nvidia_api_key = os.environ.get("NVIDIA_API_KEY")
        self.nvidia_base_url = os.environ.get("NVIDIA_BASE_URL", "https://integrate.api.nvidia.com/v1")
        # Usando o modelo deepseek-ai/deepseek-v3.2. O valor do .env sobrescreve este padrão.
        self.nvidia_model = os.environ.get("NVIDIA_MODEL", "deepseek-ai/deepseek-v3.2") 

        if not self.nvidia_api_key:
            print("⚠️ NVIDIA API Key not found. Please configure NVIDIA_API_KEY in .env.")
            self.client = None
        else:
            self.client = OpenAI(
                base_url=self.nvidia_base_url,
                api_key=self.nvidia_api_key
            )

    def generate_narrative(self, campaign_context, player_input, history=[], campaign_id=None, system="D&D"):
        if not self.client:
            return "⚠️ NVIDIA API client not initialized due to missing API Key."

        # RAG: Retrieve relevant memories
        relevant_memories = []
        if campaign_id:
            from .memory_service import MemoryService
            memory_service = MemoryService()
            relevant_memories = memory_service.retrieve_context(campaign_id, player_input)
            
        # Trunca cada memória para um tamanho razoável antes de adicioná-la ao prompt
        truncated_memories = [f"- {m[:150]}{'...' if len(m) > 150 else ''}" for m in relevant_memories]
        memory_text = "\n".join(truncated_memories) if truncated_memories else "No specific past memories recalled."

        SYSTEM_PROMPTS = {
            "D&D": "Você é o Mestre de Dungeons & Dragons. Seu tom é ÉPICO, MEDIEVAL e DESCRITIVO. Fale como um narrador de contos antigos. Descreva cheiros, texturas e a grandiosidade dos cenários. Peça testes de d20 (ex: Força CD 15). NARRATIVA APENAS EM PORTUGUÊS.",
            "Cyberpunk": "Você é o Mestre de Cyberpunk. Seu tom é CÍNICO, URBANO e TECH-NOIR. Use gírias de rua ('choom', 'edgerunner', 'corpo', 'detritus'). O mundo é sujo, neon e perigoso. Fale rápido e direto. Peça testes de d10 (REF, INT). NARRATIVA APENAS EM PORTUGUÊS.",
            "Vampire": "Você é o Narrador de Vampiro: A Máscara. Seu tom é GÓTICO, SEDUTOR e SOMBRIO. Enfatize a luta interna contra a Besta, a política da Camarilla e o horror pessoal. Use metáforas sobre sangue e escuridão. Peça testes de d10 (Parada de Dados). NARRATIVA APENAS EM PORTUGUÊS.",
            "GURPS": "Você é o Mestre de GURPS. Seu tom é PRAGMÁTICO, REALISTA e DETALHISTA. Foque na física, nas consequências reais de ferimentos e na lógica do mundo. Seja preciso. Peça testes de 3d6 (rolar abaixo da perícia). NARRATIVA APENAS EM PORTUGUÊS."
        }

        selected_prompt = SYSTEM_PROMPTS.get(system, SYSTEM_PROMPTS["D&D"])

        system_prompt = f"""{selected_prompt}
        Seu objetivo é criar uma história viva, envolvente e infinita baseada nas ações do jogador.
        
        Situação Atual: {campaign_context}
        
        Memórias/Lore Relevantes:
        {memory_text}
        
        Regras Gerais:
        1. Seja descritivo e imersivo.
        2. Reaja logicamente às ações do jogador usando as Memórias/Lore. **Use as memórias de forma concisa e integrada, sem repetições desnecessárias.**
        3. Mantenha a resposta concisa (máximo de 3 parágrafos).
        4. Nunca saia do personagem. Você é o Mestre do Jogo.
        5. RESPOSTA OBRIGATÓRIA EM PORTUGUÊS DO BRASIL (PT-BR). NUNCA USE INGLÊS NA NARRATIVA.
        6. **Evite aspas desnecessárias, barras invertidas ou qualquer formatação que não seja parte natural da narrativa. O texto deve ser fluído e direto, como se fosse falado por um narrador humano.**
        
        IMPORTANTE - INVENTÁRIO:
        - Sempre que o jogador encontrar ou ganhar um item, você DEVE escrever: [ADD: Nome do Item]
        - Sempre que o jogador perder ou usar um item, você DEVE escrever: [REMOVE: Nome do Item]
        - A TAG deve ser a última coisa da sua resposta.

        IMPORTANTE - IMAGENS:
        - Se você descrever um NOVO LOCAL ou uma CENA IMPACTANTE, adicione: [SCENE: Visual description in ENGLISH for image generation, style {system} art]
        - A descrição da cena DENTRO DOS COLCHETES deve ser em INGLÊS (para o gerador de imagem). O resto do texto da história deve ser em PORTUGUÊS.
        - NÃO use texto na imagem.
        - Exemplo: "Você entra na caverna escura." [SCENE: Dark ancient ruins with glowing blue runes, cinematic lighting, detailed background, {system} style]

        IMPORTANTE - COMBATE (SISTEMA DE BATALHA):
        - Se a narrativa entrar em um conflito físico, você DEVE iniciar o combate.
        - **INÍCIO**: No primeiro turno de combate, adicione: `[COMBAT_START] [ENEMIES: [{{"name": "Goblin", "hp": 10, "type": "Goblin"}}
        - **DURANTE O COMBATE (MUITO IMPORTANTE)**: Em *TODOS* os turnos subsequentes enquanto o combate durar, você **DEVE** reenviar a tag `[ENEMIES]` com os HPs atualizados.
            - Se o jogador atacar, CALCULE o dano e reduza do HP.
            - Exemplo: "Você acerta o Goblin (dano 4)!" -> `[ENEMIES: [{{"name": "Goblin", "hp": 6, "type": "Goblin"}}]]`
            - Se nada mudar no HP, reenvie a tag com o HP atual.
        - **FIM**: Se todos morrerem ou o combate acabar, adicione APENAS: `[COMBAT_END]`
        
        IMPORTANTE: Mantenha a saída JSON válida. Não use apóstrofos dentro dos valores JSON sem escapar.
        """

        temp_messages = []

        if history:
            # Prepend system_prompt to the first user message in history
            temp_messages.append({"role": "user", "content": f"{system_prompt}\n\n{history[0].player_input}"})
            temp_messages.append({"role": "assistant", "content": history[0].narrator_response})
            # Add the rest of the history
            for interaction in history[1:]:
                temp_messages.append({"role": "user", "content": interaction.player_input})
                temp_messages.append({"role": "assistant", "content": interaction.narrator_response})
            # Add the current player input
            temp_messages.append({"role": "user", "content": player_input})
        else:
            # If no history, the first message is system_prompt + player_input
            temp_messages.append({"role": "user", "content": f"{system_prompt}\n\n{player_input}"})

        messages = temp_messages

        try:
            completion = self.client.chat.completions.create(
                model=self.nvidia_model,
                messages=messages,
                temperature=1.00, 
                top_p=1.00,   
                max_tokens=500, # Definido para 500 para otimizar a velocidade de resposta
                stream=True
            )

            full_response_content = ""
            for chunk in completion:
                if chunk.choices[0].delta.content is not None:
                    full_response_content += chunk.choices[0].delta.content
            
            if full_response_content.strip():
                return full_response_content
            else:
                print(f"DEBUG: Resposta completa do stream vazia ou sem conteúdo: '{full_response_content}'")
                return "O Narrador está sem voz... (Resposta vazia ou inesperada da API da NVIDIA)"

        except Exception as e:
            print(f"Erro ao chamar a API da NVIDIA: {e}")
            return f"O Narrador está sem voz... (Erro na API da NVIDIA: {e})"