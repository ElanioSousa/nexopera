# Diretrizes de Design NexOpera

## Regra absoluta: NUNCA usar gradientes

Gradientes são proibidos em todo o projeto. Produto precisa ser profissional, limpo e corporativo. Gradientes transmitem visual de IA gerada e diminuem credibilidade.

Proibido:
- bg-gradient-to-*
- bg-[radial-gradient...]
- bg-[linear-gradient...]
- background-image: linear-gradient / radial-gradient
- className com "gradient"
- estilização com gradiente via CSS inline

Sempre usar:
- Cores sólidas
- Cores com opacidade via /50, /20 etc
- Bordas e sombras para profundidade

Se precisar de destaque, usar cor sólida da paleta NexOpera: nex-yellow, nex-accent, nex-dark, etc.

Esta regra é inegociável.
