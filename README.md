# KiteView

Vento, ondas e maré agora nos spots de kitesurf, windsurf e wingfoil do mundo, organizados por continente e país. Irmão do SnowView: mesma base (Next.js 16, sete idiomas, Supabase, GitHub Action).

## Como rodar

Requer Node.js 24 (LTS). Neste Mac ele está em `~/.local/node`; se o comando `node` não for encontrado, rode antes:

```bash
export PATH="$HOME/.local/node/bin:$PATH"
```

```bash
npm install
npm run weather   # busca vento, ondas e maré de todos os spots (≈2 min) e grava data/forecast.json
npm run dev       # abre o site em http://localhost:3000
```

Para manter a previsão atualizada enquanto o site roda, deixe em outro terminal:

```bash
npm run weather:watch
```

## Como funciona

| Parte | Onde | O que faz |
|---|---|---|
| Spots | `data/spots.json` | Nome, país, continente, coordenadas da praia, tipo de água (mar, lagoa, lago, rio), esportes, direções de vento que funcionam, temporada e nível. |
| Previsão | `scripts/update-weather.mjs` → `data/forecast.json` ou Supabase | Busca a previsão **hora a hora** dos próximos ~3 dias: vento, rajada e direção em nós (Open-Meteo) e, nos spots de mar e lagoa, ondas, período e nível do mar com maré (Open-Meteo Marine). O site nunca espera a API. |
| Hora certa | `lib/conditions.ts` | Como o retrato guarda a previsão hora a hora, cada página mostra a hora que é "agora" no spot. Entre uma atualização e outra o site continua andando. |
| Nota | `lib/conditions.ts` | Nota de 0 a 100: força do vento (ideal 16–25 nós), direção certa para o spot, rajadas e tempo. À noite a nota cai pela metade. Também calcula maré (enchendo/vazando, próximas preamar e baixa-mar), horas com vento nos próximos 3 dias e tamanho de pipa sugerido. |
| Site | `app/` | Páginas: visão geral, continente (`/pt/europa`), spot (`/pt/spot/jericoacoara`), busca e favoritos. |
| Lista de spots | `scripts/pipeline/` | Scripts usados para montar e conferir a lista (coordenadas testadas na API de mar). |

Endereços inexistentes devolvem 404 (`proxy.ts`), e o site gera `sitemap.xml` e `robots.txt` para o Google.

## Publicar (Supabase + Vercel + GitHub Action)

O KiteView usa **um projeto Supabase próprio**, separado do SnowView.

1. Crie o projeto no Supabase e rode `supabase/schema.sql` no SQL Editor (cria a tabela `forecast_snapshot`).
2. No GitHub, em Settings → Secrets and variables → Actions, crie `SUPABASE_URL` e `SUPABASE_SECRET_KEY`. A Action `.github/workflows/weather.yml` atualiza a previsão a cada 3 horas.
3. Na Vercel, configure `SUPABASE_URL` e `SUPABASE_PUBLISHABLE_KEY`.

## Configuração

Copie `.env.example` para `.env.local` e ajuste:

- `NEXT_PUBLIC_SITE_URL`: endereço público do site (links canônicos e sitemap).
- `SUPABASE_URL`, `SUPABASE_PUBLISHABLE_KEY`, `SUPABASE_SECRET_KEY`: sem elas o site lê `data/forecast.json`.
- `WEATHER_REFRESH_MINUTES`: intervalo do `weather:watch` (padrão 180).
- `OPEN_METEO_API_KEY`: chave do plano comercial do Open-Meteo.

## Limites conhecidos

- **Open-Meteo gratuito** é só para uso não comercial e aceita cerca de 10.000 chamadas por dia. Cada spot de mar custa 2 chamadas (vento + mar). Com ~320 spots, dá para atualizar a cada 3 horas. Antes de monetizar, assine o plano comercial e atualize de hora em hora.
- **Maré:** vem do modelo oceânico do Open-Meteo (resolução de ~8 km). É boa para planejar a sessão, mas não substitui a tábua oficial; em lagoas e baías fechadas pode não aparecer.
- **Vento de modelo:** os valores vêm de modelos de previsão, não de anemômetros no spot. Efeitos locais (térmico, canalização, venturi) podem dar mais vento que o modelo. Fase 2: ler estações ao vivo (por exemplo, WeatherFlow/Tempest, Windguru stations, Holfuy) onde houver licença.
- **Direções boas e temporada** de cada spot foram preenchidas a partir de conhecimento geral e valem como ponto de partida; vale revisar os spots principais à mão.
