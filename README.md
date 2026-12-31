# Pavio

Um dia aceso de cada vez. App para manter a constância na leitura da Bíblia.

- Abrir: https://dhiogotomaz.github.io/pavio/
- iPhone: no Safari, Compartilhar, Adicionar à Tela de Início.
- Funciona sem internet. O progresso fica só no aparelho, com cópia de segurança em Eu > Cópia de segurança.

## Mexer no código
Sem build. Depois de mudar qualquer arquivo, rode `python3 ferramentas/gerar-sw.py`, senão os aparelhos não recebem a versão nova. Testes: `node testes/navegador.mjs` (precisa do Playwright).

## Créditos
Texto bíblico: Bíblia Livre, CC BY 3.0 BR. Letras Nunito e Literata, licença SIL OFL 1.1.
