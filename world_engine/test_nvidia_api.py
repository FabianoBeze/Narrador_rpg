
from openai import OpenAI 
  
client = OpenAI( 
  base_url = "https://integrate.api.nvidia.com/v1", 
  api_key = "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" 
) 
  
completion = client.chat.completions.create( 
  model="deepseek-ai/deepseek-v3.2", 
  messages=[{"role":"user","content":"Me conte uma breve história sobre um cavaleiro e um dragão."}], 
  temperature=1, 
  top_p=0.95, 
  max_tokens=8192, 
  # Removido extra_body={"chat_template_kwargs": {"thinking":True}},
  stream=True 
) 
  
for chunk in completion: 
  if not getattr(chunk, "choices", None): 
    continue 
  # Não vamos mais verificar reasoning_content aqui, pois esperamos a narrativa no 'content'
  if chunk.choices and chunk.choices[0].delta.content is not None: 
    print(chunk.choices[0].delta.content, end="")