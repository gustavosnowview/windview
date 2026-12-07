# Widget do WindView para sites parceiros

Um cartão pequeno com o vento **ao vivo** de um spot (vento em nós com a seta da direção, rajadas,
ondas e maré quando houver, hora local dos dados) e o link "Ver previsão completa", que abre a página
do spot no WindView numa nova aba. Os números são os mesmos da página do spot e acompanham cada
atualização da previsão.

## Código para colar

```html
<iframe
  src="https://windviewapp.com/embed/prea"
  width="100%" height="220"
  style="border:0; max-width:520px"
  loading="lazy"
  title="Previsão de vento WindView – Preá">
</iframe>
```

Troque `prea` pelo código do spot: é a última parte do endereço da página do spot no WindView
(`https://windviewapp.com/pt/spot/prea` → `prea`).

## Opções

Acrescente ao endereço (`?` na primeira, `&` nas seguintes):

| Opção | Valores | Padrão |
| --- | --- | --- |
| `lang` | `pt`, `en`, `es`, `fr`, `de`, `it`, `ja` | `pt` |
| `theme` | `light` (claro) ou `dark` (escuro) | segue o modo claro/escuro do visitante |

Exemplo em inglês, sempre escuro: `https://windviewapp.com/embed/prea?lang=en&theme=dark`

## Tamanho

- O cartão ocupa toda a largura do `iframe` e funciona a partir de ~300 px de largura.
- Altura recomendada: **220 px** (em larguras abaixo de ~360 px, onde ondas e maré descem para outra
  linha, use 260 px).
- Os cantos são arredondados e o fundo fora do cartão é transparente.

## Bom saber

- Código de spot errado mostra um aviso "Spot não encontrado" (resposta HTTP 404).
- A página do widget é marcada `noindex`: não aparece no Google nem concorre com as páginas dos spots.
- Qualquer site pode incorporar o widget (cabeçalho `Content-Security-Policy: frame-ancestors *`
  só em `/embed/*`; o resto do site continua com as regras padrão).
