# Blog Leilão Oficial

Blog educativo sobre leilões online, criado com a identidade visual do projeto
`oficial-leiloes-codigo-fonte` (paleta azul-marinho/azul, tipografia Sora + Inter,
botões de cantos retos, cards com borda e header/footer no mesmo padrão).

## Rodar localmente

Na raiz deste projeto:

```powershell
python scripts/serve-local.py
```

Links:

- Início: <http://127.0.0.1:8000/>
- Início pela rota `/br`: <http://127.0.0.1:8000/br>
- FAQ por URL limpa: <http://127.0.0.1:8000/br/faq>
- Artigos: <http://127.0.0.1:8000/artigos.html>

Para outra porta:

```powershell
python scripts/serve-local.py 8080
```

## Páginas

| Rota | Conteúdo |
| --- | --- |
| `/` e `/br` | Home do blog, com guias, artigos, passos e FAQ resumido |
| `/como-funciona` | Guia completo do processo, papéis, tipos de leilão e checklist |
| `/cadastro` | Dados, documentos, habilitação, segurança e checklist interativo |
| `/lances-e-pagamento` | Lances, incremento, prorrogação, custos e exemplo de pagamento |
| `/retirada-e-documentacao` | Pós-arremate, retirada, custos e transferência |
| `/faq` | 25 perguntas com busca e filtros por assunto |
| `/glossario` | 24 termos explicados, com busca |
| `/artigos` | Listagem de artigos com filtros |
| `/artigos/primeiro-leilao` | 7 decisões antes do primeiro lance |
| `/artigos/erros-comuns` | 5 erros de quem arremata pela primeira vez |
| `/artigos/custos-do-arremate` | Como calcular o custo real |
| `/artigos/tipos-de-leilao` | Judicial, extrajudicial e particular |
| `/sobre` | Proposta editorial e avisos |
| `/contato` | Canais de contato e formulário via e-mail |

As URLs sem `.html` também funcionam (`/faq`, `/artigos/...`). O roteamento é
feito por `scripts/serve-local.py`; em produção, o `vercel.json` replica as rotas.

## Estrutura

```
index.html
como-funciona.html
cadastro.html
lances-e-pagamento.html
retirada-e-documentacao.html
faq.html
glossario.html
artigos.html
sobre.html
contato.html
artigos/*.html
css/styles.css
js/site.js
images/...
scripts/serve-local.py
vercel.json
```

## Observações

- As imagens de lotes são ilustrativas e vieram do projeto de referência.
- O conteúdo é educativo. Regras, prazos, taxas e documentos variam conforme o
  edital e a plataforma de cada leilão.
- O formulário de contato usa `mailto:` e abre o aplicativo de e-mail do
  visitante; não há backend.
- O checklist de documentos salva o progresso apenas no `localStorage` do
  navegador.
