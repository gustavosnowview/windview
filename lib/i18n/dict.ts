// All interface text, per language. Country names come from Intl.DisplayNames, not from here.
import type { Compass, ContinentId, Level, QualityKey, Sport, SpotView, Water } from '../types';
import type { Locale } from './locales';
import type { WindBand } from '../scene';
import type { PartnerKind } from '../partners';

type Fn1 = (a: string) => string;
/** Second argument, where present: the Portuguese "no Preá" / "em Jeri" form (lib/i18n/place-pt.ts). */
type Fn2 = (a: string, b: string) => string;

export type Dict = {
  meta: {
    siteTitle: string; siteDescription: string;
    continentTitle: Fn1; continentDescription: Fn1;
    spotTitle: Fn1; spotDescription: Fn2;
    favoritesTitle: string; searchTitle: string; notFoundTitle: string;
  };
  continents: Record<ContinentId, string>;
  nav: { home: string; overview: string; favorites: string; searchPlaceholder: string; continentsAria: string; language: string };
  common: {
    inSeason: string; offSeason: string; spots: (n: number) => string; countries: (n: number) => string;
    loadingSpots: string; loadingSpot: string; loading: string; searching: string; loadError: string;
    /** short unit after a wind speed: "18 nós", "18 kn" */
    kn: string; night: string; icon: string;
  };
  home: {
    eyebrow: (n: string, c: number) => string; title: string; lede: string;
    /** windyNow(count, "12"): spots with at least that many knots right now */
    windyNow: (n: number, kn: string) => string; upTo: Fn1; bestNow: string; windiestNow: string; score: (n: number) => string; noneNow: string;
    rankingEyebrow: string; rankingTitle: string; rankingNote: string;
  };
  continent: { eyebrow: string; lede: (n: number, countries: string) => string; bestNow: string };
  browser: {
    all: string; filterAria: string; more: (n: number) => string; fewer: string; sort: string;
    sortFame: string; sortScore: string; sortWind: string; sortFcst: string; sortWarm: string; sortName: string;
    count: (shown: number, total: number) => string; showMore: (n: number) => string; showMorePlain: string; empty: string;
  };
  card: { open: Fn1; favoriteAria: Fn1; favorite: string; favorited: string; wind: string; gust: string; waves: string; tide: string; flat: string };
  quality: Record<QualityKey, string>;
  detail: {
    crumbsAria: string; sceneNote: Fn1; mapLink: string;
    nowTitle: string; from: Fn1; gusts: Fn1; spread: Fn2; air: string; water: string; waves: string; wavesValue: Fn2; flat: string;
    dirFit: Record<SpotView['dirFit'], string>;
    kiteSize: string; kiteSizeNote: string;
    tideTitle: string; tideRising: string; tideFalling: string; tideHigh: string; tideLow: string; tideRange: Fn1; tideNote: string; noTide: string;
    scoreTitle: string;
    hoursTitle: string; hoursNote: string; hourWind: string; hourGust: string; hourWave: string; hourTide: string; hourRain: string; rainChance: Fn1;
    daysTitle: string; daysNote: string; today: string; rideHours: (n: number) => string;
    aboutTitle: string; goodDirs: string; season: string; waterType: string; sports: string; level: string;
    unavailable: string;
    /** small line above the spot name in the page heading */
    h1Kicker: string;
    /** forecast paragraph (lib/summary.ts): w, g, p are formatted knots, d a full compass name */
    sumNow: (n: string, w: string, d: string, g: string) => string;
    sumToday: (a: number, b: number, p: string) => string;
    sumTodayLight: (p: string) => string;
    sumTomorrow: (w: string, d: string, h: number) => string;
  };
  water: Record<Water, string>;
  sports: Record<Sport, string>;
  level: Record<Level, string>;
  compass: Record<Compass, string>;
  /** full names, for "from the East" */
  compassFull: Record<Compass, string>;
  scale: { title: string } & Record<WindBand, string>;
  explain: {
    night: string; offSeason: Fn1; calm: string; light: Fn1; ideal: Fn1; strong: Fn1; storm: string;
    gusty: string; dirGood: string; dirBad: string; rain: string; fog: string; fcst: (n: number) => string;
  };
  advertise: {
    metaTitle: string; metaDescription: string; eyebrow: string; title: string; lede: string;
    points: [string, string][]; sampleLabel: string; sampleKind: string; sampleName: string; sampleText: string; sampleOffer: string;
    launch: string; cta: string; noContact: string; waMessage: (spot?: string, inPt?: string) => string;
    spotCardEyebrow: string; spotCardTitle: Fn2; spotCardText: string; spotCardCta: string; spotCardMore: string; footerLink: string;
  };
  partners: { label: string; title: Fn2; kinds: Record<PartnerKind, string>; whatsapp: string; site: string };
  share: { button: string; invite: string; home: Fn1; spot: (name: string, wind: string, url: string) => string };
  updated: Fn1;
  search: { eyebrow: string; results: (n: number, q: string) => string; empty: string };
  favorites: { eyebrow: string; title: string; lede: string; empty: string };
  notFound: { eyebrow: string; title: string; lede: string; cta: string };
  footer: { data: string; safety: string; follow: string };
  /** windFrom(compassFull[x]): "Vento leste", "East wind", "Ostwind"… (the direction it blows FROM) */
  scene: { local: string; windFrom: Fn1 };
  wmo: Record<number, string>;
};

const pt: Dict = {
  meta: {
    siteTitle: 'WindView: vento, ondas e maré nos spots de kitesurf do mundo',
    siteDescription: 'Vento agora, rajadas, direção, ondas e maré em centenas de spots de kitesurf, windsurf e wingfoil. Previsão hora a hora e ranking dos melhores spots do momento.',
    continentTitle: (c) => `Spots de kitesurf: ${c}, vento agora`,
    continentDescription: (c) => `Vento, rajadas, ondas e maré nos spots de kitesurf, windsurf e wingfoil (${c}), por país, com previsão hora a hora.`,
    spotTitle: (n) => `Previsão de vento em ${n} hoje: vento agora, rajadas e maré`,
    spotDescription: (n, c) => `Vento agora em ${n} (${c}): nós, rajadas, direção, ondas, maré, tamanho de pipa sugerido e previsão hora a hora para os próximos dias.`,
    favoritesTitle: 'Favoritos', searchTitle: 'Busca', notFoundTitle: 'Página não encontrada',
  },
  continents: { sul: 'América do Sul', norte: 'América do Norte e Caribe', europa: 'Europa', asia: 'Ásia', oceania: 'Oceania', africa: 'África' },
  nav: { home: 'WindView, início', overview: 'Visão geral', favorites: 'Favoritos', searchPlaceholder: 'Buscar spot ou país', continentsAria: 'Continentes', language: 'Idioma' },
  common: {
    inSeason: 'Temporada de vento', offSeason: 'Fora da temporada',
    spots: (n) => (n === 1 ? 'spot' : 'spots'), countries: (n) => (n === 1 ? 'país' : 'países'),
    loadingSpots: 'Carregando spots…', loadingSpot: 'Carregando spot…', loading: 'Carregando…', searching: 'Buscando…',
    loadError: 'Não foi possível carregar os spots. Recarregue a página para tentar de novo.',
    kn: 'nós', night: 'noite', icon: 'Ícone',
  },
  home: {
    eyebrow: (n, c) => `${n} spots · ${c} países`,
    title: 'Onde está ventando agora',
    lede: 'Escolha um continente para ver o vento de cada spot, filtrar por país e comparar rajadas, direção, ondas e maré.',
    windyNow: (n, k) => `${n} ${n === 1 ? 'spot' : 'spots'} com ${k}+ nós agora`, upTo: (x) => `até ${x}`, bestNow: 'Melhor agora', windiestNow: 'Mais vento agora', score: (n) => `nota ${n}`,
    noneNow: 'Nenhum spot com condição boa neste momento.',
    rankingEyebrow: 'Ranking mundial', rankingTitle: 'Melhores condições agora',
    rankingNote: 'Nota de 0 a 100 que soma força do vento (ideal entre 16 e 25 nós), direção certa para o spot, rajadas e tempo. Só spots com luz do dia.',
  },
  continent: { eyebrow: 'Continente', lede: (n, c) => `${n} spots de kitesurf, windsurf e wingfoil em ${c}.`, bestNow: 'Melhores agora' },
  browser: {
    all: 'Todos', filterAria: 'Filtrar por país', more: (n) => `+${n} países`, fewer: 'Menos países', sort: 'Ordenar',
    sortFame: 'Mais famosos', sortScore: 'Melhor condição', sortWind: 'Mais vento agora', sortFcst: 'Mais horas de vento (3 dias)', sortWarm: 'Água mais quente', sortName: 'Nome',
    count: (s, t) => `${s} de ${t} spots`, showMore: (n) => `Mostrar mais ${n} spots`, showMorePlain: 'Mostrar mais', empty: 'Nenhum spot aqui.',
  },
  card: { open: (n) => `Abrir ${n}`, favoriteAria: (n) => `Favoritar ${n}`, favorite: 'Favoritar', favorited: 'Favorito', wind: 'Vento', gust: 'Rajada', waves: 'Ondas', tide: 'Maré', flat: 'flat' },
  quality: { epic: 'Épico', good: 'Bom', fair: 'Regular', poor: 'Fraco', storm: 'Perigoso' },
  detail: {
    crumbsAria: 'Você está em', sceneNote: (t) => `Ilustração das condições das ${t} (hora local): a cor mostra a força do vento e a seta, para onde ele sopra.`, mapLink: 'Ver no mapa',
    nowTitle: 'Agora no spot', from: (d) => `de ${d}`, gusts: (g) => `rajadas de ${g}`, spread: (a, b) => `modelos: ${a}–${b} nós`, air: 'Ar', water: 'Água', waves: 'Ondas', wavesValue: (h, p) => `${h} · ${p}`, flat: 'Mar flat',
    dirFit: { good: 'Direção boa para o spot', ok: 'Direção aceitável', bad: 'Direção ruim para o spot', unknown: 'Direção' },
    kiteSize: 'Pipa sugerida', kiteSizeNote: 'Para quem pesa 75 kg, com pipa de freestyle. Mais leve, uma pipa menor; mais pesado, maior.',
    tideTitle: 'Maré', tideRising: 'Enchendo', tideFalling: 'Vazando', tideHigh: 'Maré alta', tideLow: 'Maré baixa', tideRange: (x) => `amplitude de ${x} nas próximas 24 h`,
    tideNote: 'Maré do modelo oceânico (Open-Meteo, resolução de ~8 km). Serve para planejar, não para navegação: confira a tábua oficial do porto mais próximo.',
    noTide: 'Sem maré relevante aqui (lago, rio ou mar fechado).',
    scoreTitle: 'Nota WindView',
    hoursTitle: 'Hora a hora', hoursNote: 'Próximas 48 horas na hora local do spot. Horas de noite aparecem mais claras.',
    hourWind: 'Vento', hourGust: 'Rajada', hourWave: 'Onda', hourTide: 'Maré', hourRain: 'Chuva', rainChance: (p) => `${p} de chance de chuva`,
    daysTitle: 'Próximos dias', daysNote: 'Média do vento com luz do dia, maior rajada e horas com vento entre 14 e 35 nós.', today: 'hoje',
    rideHours: (n) => (n === 1 ? '1 h com vento' : `${n} h com vento`),
    aboutTitle: 'Sobre o spot', goodDirs: 'Direções boas', season: 'Temporada de vento', waterType: 'Água', sports: 'Esportes', level: 'Nível',
    unavailable: 'A previsão deste spot não está disponível agora. Tente de novo em alguns minutos.',
    h1Kicker: 'Previsão de vento',
    sumNow: (n, w, d, g) => `Agora em ${n}: vento de ${w} do ${d.toLowerCase()}, com rajadas de ${g}.`,
    sumToday: (a, b, p) => `Hoje o vento fica entre 14 e 35 nós das ${a}h às ${b}h e chega a ${p}.`,
    sumTodayLight: (p) => `No resto do dia o vento não passa de ${p}.`,
    sumTomorrow: (w, d, h) => `Amanhã, média de ${w} do ${d.toLowerCase()} e ${h ? `${h} h com vento entre 14 e 35 nós` : 'nenhuma hora com vento entre 14 e 35 nós'}.`,
  },
  water: { ocean: 'Mar', lagoon: 'Lagoa', lake: 'Lago', river: 'Rio' },
  sports: { kite: 'Kitesurf', wind: 'Windsurf', wing: 'Wingfoil' },
  level: { beginner: 'Iniciante', intermediate: 'Intermediário', advanced: 'Avançado' },
  compass: { N: 'N', NE: 'NE', E: 'L', SE: 'SE', S: 'S', SW: 'SO', W: 'O', NW: 'NO' },
  compassFull: { N: 'Norte', NE: 'Nordeste', E: 'Leste', SE: 'Sudeste', S: 'Sul', SW: 'Sudoeste', W: 'Oeste', NW: 'Noroeste' },
  scale: { title: 'Força do vento (nós)', calm: 'Calmo', light: 'Fraco', moderate: 'Moderado', good: 'Bom', strong: 'Forte', veryStrong: 'Muito forte', extreme: 'Extremo' },
  explain: {
    night: 'É noite no spot agora.', offSeason: (s) => `Fora da temporada de vento (${s}).`,
    calm: 'Pouco vento para velejar.', light: (x) => `Vento fraco (${x}): dá para wing ou foil, kite só com pipa grande.`,
    ideal: (x) => `Vento na medida (${x}).`, strong: (x) => `Vento forte (${x}): pipa pequena e só para quem tem experiência.`,
    storm: 'Trovoada ou vento extremo: não entre na água.',
    gusty: 'Vento com muita rajada.', dirGood: 'A direção é a que funciona neste spot.', dirBad: 'A direção não é boa para este spot (pode estar terral ou bloqueada).',
    rain: 'Chuva no momento.', fog: 'Neblina reduz a visibilidade.', fcst: (n) => `${n} h de vento bom previstas nos próximos 3 dias.`,
  },
  advertise: {
    metaTitle: 'Anuncie no WindView', metaDescription: 'Escolas de kite, pousadas, restaurantes e lojas: apareçam para quem consulta o vento do seu spot.',
    eyebrow: 'Para escolas, pousadas, restaurantes e lojas', title: 'Anuncie no WindView',
    lede: 'Quem abre o WindView está decidindo onde e quando velejar. Apareça para essas pessoas na página do seu spot.',
    points: [
      ['Na página do seu spot', 'Seu negócio aparece para quem consulta o vento, a maré e a previsão daquele lugar.'],
      ['O público certo', 'Kitesurfistas, windsurfistas e praticantes de wingfoil, do Brasil e de fora, em 7 idiomas.'],
      ['Simples de começar', 'Um cartão com nome, descrição, oferta e link para reserva ou WhatsApp. A gente monta para você.'],
    ],
    sampleLabel: 'Exemplo de cartão', sampleKind: 'Escola', sampleName: 'Sua escola de kite', sampleText: 'Aulas para iniciantes, downwinders e aluguel de equipamento.', sampleOffer: '10% off para quem vem do WindView',
    launch: 'Estamos começando agora: condições especiais para os primeiros parceiros.',
    cta: 'Falar no WhatsApp', noContact: 'Em breve você poderá falar com a gente por aqui.',
    waMessage: (spot, em) => `Olá! Tenho interesse em anunciar meu negócio${em ? ` ${em}` : spot ? ` em ${spot}` : ''}.`,
    spotCardEyebrow: 'Anuncie aqui', spotCardTitle: (_n, em) => `Seu negócio na frente de quem vai velejar ${em}`,
    spotCardText: 'Escolas de kite, pousadas, restaurantes, lojas e aluguel de equipamento: quem abre esta página está planejando a próxima sessão. Seja a primeira opção.', spotCardCta: 'Quero anunciar', spotCardMore: 'Como funciona',
    footerLink: 'Anuncie no WindView',
  },
  partners: { label: 'Parceiro', title: (_n, em) => `Onde ficar, comer e aprender ${em}`, kinds: { school: 'Escola', stay: 'Hospedagem', food: 'Restaurante', rental: 'Aluguel', shop: 'Loja' }, whatsapp: 'WhatsApp', site: 'Site' },
  share: {
    button: 'Compartilhar no WhatsApp', invite: 'Compartilhe o WindView com um amigo',
    home: (url) => `Vento, ondas e maré agora nos spots de kite do mundo: ${url}`,
    spot: (n, w, url) => `${n} agora: ${w}. Previsão hora a hora e maré no WindView: ${url}`,
  },
  updated: (d) => `Previsão atualizada em ${d}`,
  search: { eyebrow: 'Busca', results: (n, q) => `${n} ${n === 1 ? 'resultado' : 'resultados'} para “${q}”`, empty: 'Nenhum spot encontrado. Tente o nome do país, da região ou parte do nome do spot.' },
  favorites: { eyebrow: 'Seus spots', title: 'Favoritos', lede: 'Os spots que você marcou com a estrela. Por enquanto ficam salvos só neste navegador.', empty: 'Nenhum favorito ainda. Toque na estrela de um spot para guardá-lo aqui.' },
  notFound: { eyebrow: 'Página não encontrada', title: 'Esse spot sumiu no horizonte', lede: 'O endereço pode ter mudado ou o spot saiu da lista. Volte para a visão geral e escolha um continente.', cta: 'Ver todos os spots' },
  footer: {
    data: 'Vento: Open-Meteo. Ondas, temperatura da água e maré: Open-Meteo Marine. Os valores vêm de modelos de previsão, não de estações no spot.',
    safety: 'Kitesurf, windsurf e wingfoil têm riscos. Confira as condições no local, respeite as regras do spot e nunca veleje sozinho com vento terral.',
    follow: 'Siga o WindView no Instagram',
  },
  scene: { local: 'LOCAL', windFrom: (d) => `Vento ${d.toLowerCase()}` },
  wmo: {
    0: 'Céu limpo', 1: 'Quase limpo', 2: 'Parcialmente nublado', 3: 'Encoberto', 45: 'Neblina', 48: 'Neblina com geada',
    51: 'Garoa fraca', 53: 'Garoa', 55: 'Garoa forte', 56: 'Garoa congelante', 57: 'Garoa congelante',
    61: 'Chuva fraca', 63: 'Chuva', 65: 'Chuva forte', 66: 'Chuva congelante', 67: 'Chuva congelante',
    71: 'Neve fraca', 73: 'Nevando', 75: 'Neve forte', 77: 'Grãos de neve', 80: 'Pancadas', 81: 'Pancadas', 82: 'Pancadas fortes',
    85: 'Pancadas de neve', 86: 'Pancadas de neve fortes', 95: 'Trovoada', 96: 'Trovoada com granizo', 99: 'Trovoada com granizo',
  },
};

const en: Dict = {
  meta: {
    siteTitle: 'WindView: wind, waves and tide at the world’s kitesurf spots',
    siteDescription: 'Live wind, gusts, direction, waves and tide at hundreds of kitesurf, windsurf and wingfoil spots. Hour-by-hour forecast and a ranking of the best spots right now.',
    continentTitle: (c) => `Kitesurf spots in ${c}: wind right now`,
    continentDescription: (c) => `Wind, gusts, waves and tide at kitesurf, windsurf and wingfoil spots in ${c}, by country, with an hour-by-hour forecast.`,
    spotTitle: (n) => `${n} wind forecast today: live wind, gusts and tide`,
    spotDescription: (n, c) => `Wind right now at ${n} (${c}): knots, gusts, direction, waves, tide, suggested kite size and an hour-by-hour forecast for the coming days.`,
    favoritesTitle: 'Favorites', searchTitle: 'Search', notFoundTitle: 'Page not found',
  },
  continents: { sul: 'South America', norte: 'North America & Caribbean', europa: 'Europe', asia: 'Asia', oceania: 'Oceania', africa: 'Africa' },
  nav: { home: 'WindView, home', overview: 'Overview', favorites: 'Favorites', searchPlaceholder: 'Search spot or country', continentsAria: 'Continents', language: 'Language' },
  common: {
    inSeason: 'Windy season', offSeason: 'Off-season',
    spots: (n) => (n === 1 ? 'spot' : 'spots'), countries: (n) => (n === 1 ? 'country' : 'countries'),
    loadingSpots: 'Loading spots…', loadingSpot: 'Loading spot…', loading: 'Loading…', searching: 'Searching…',
    loadError: 'The spots could not be loaded. Reload the page to try again.',
    kn: 'kn', night: 'night', icon: 'Icon',
  },
  home: {
    eyebrow: (n, c) => `${n} spots · ${c} countries`,
    title: 'Where it’s windy right now',
    lede: 'Pick a continent to see the wind at every spot, filter by country and compare gusts, direction, waves and tide.',
    windyNow: (n, k) => `${n} ${n === 1 ? 'spot' : 'spots'} with ${k}+ knots now`, upTo: (x) => `up to ${x}`, bestNow: 'Best right now', windiestNow: 'Windiest right now', score: (n) => `score ${n}`,
    noneNow: 'No spot has good conditions at the moment.',
    rankingEyebrow: 'World ranking', rankingTitle: 'Best conditions right now',
    rankingNote: 'A 0–100 score combining wind strength (ideal 16–25 knots), the right direction for the spot, gusts and weather. Daylight spots only.',
  },
  continent: { eyebrow: 'Continent', lede: (n, c) => `${n} kitesurf, windsurf and wingfoil spots in ${c}.`, bestNow: 'Best right now' },
  browser: {
    all: 'All', filterAria: 'Filter by country', more: (n) => `+${n} countries`, fewer: 'Fewer countries', sort: 'Sort',
    sortFame: 'Most famous', sortScore: 'Best conditions', sortWind: 'Windiest now', sortFcst: 'Most hours of wind (3 days)', sortWarm: 'Warmest water', sortName: 'Name',
    count: (s, t) => `${s} of ${t} spots`, showMore: (n) => `Show ${n} more spots`, showMorePlain: 'Show more', empty: 'No spots here.',
  },
  card: { open: (n) => `Open ${n}`, favoriteAria: (n) => `Save ${n} to favorites`, favorite: 'Save', favorited: 'Saved', wind: 'Wind', gust: 'Gust', waves: 'Waves', tide: 'Tide', flat: 'flat' },
  quality: { epic: 'Epic', good: 'Good', fair: 'Fair', poor: 'Poor', storm: 'Dangerous' },
  detail: {
    crumbsAria: 'You are here', sceneNote: (t) => `Illustration of conditions at ${t} (local time): the color shows wind strength and the arrow shows where it’s blowing.`, mapLink: 'View on map',
    nowTitle: 'At the spot now', from: (d) => `from ${d}`, gusts: (g) => `gusts ${g}`, spread: (a, b) => `models: ${a}–${b} kn`, air: 'Air', water: 'Water', waves: 'Waves', wavesValue: (h, p) => `${h} · ${p}`, flat: 'Flat water',
    dirFit: { good: 'Good direction for this spot', ok: 'Workable direction', bad: 'Poor direction for this spot', unknown: 'Direction' },
    kiteSize: 'Suggested kite', kiteSizeNote: 'For a 75 kg rider on a freestyle kite. Lighter riders go smaller, heavier riders bigger.',
    tideTitle: 'Tide', tideRising: 'Rising', tideFalling: 'Falling', tideHigh: 'High', tideLow: 'Low', tideRange: (x) => `${x} range over the next 24 h`,
    tideNote: 'Tide from the ocean model (Open-Meteo, ~8 km resolution). Good for planning, not for navigation: check the official tide table for the nearest port.',
    noTide: 'No meaningful tide here (lake, river or enclosed sea).',
    scoreTitle: 'WindView score',
    hoursTitle: 'Hour by hour', hoursNote: 'Next 48 hours in the spot’s local time. Night hours are dimmed.',
    hourWind: 'Wind', hourGust: 'Gust', hourWave: 'Wave', hourTide: 'Tide', hourRain: 'Rain', rainChance: (p) => `${p} chance of rain`,
    daysTitle: 'Next few days', daysNote: 'Average daylight wind, strongest gust and hours with 14–35 knots.', today: 'today',
    rideHours: (n) => (n === 1 ? '1 windy hour' : `${n} windy hours`),
    aboutTitle: 'About the spot', goodDirs: 'Good directions', season: 'Windy season', waterType: 'Water', sports: 'Sports', level: 'Level',
    unavailable: 'The forecast for this spot is not available right now. Try again in a few minutes.',
    h1Kicker: 'Wind forecast',
    sumNow: (n, w, d, g) => `Right now at ${n}: ${w} from the ${d.toLowerCase()}, gusting ${g}.`,
    sumToday: (a, b, p) => `Today the wind stays between 14 and 35 knots from ${a}:00 to ${b}:00, peaking at ${p}.`,
    sumTodayLight: (p) => `For the rest of the day the wind stays at or below ${p}.`,
    sumTomorrow: (w, d, h) => `Tomorrow: ${w} on average from the ${d.toLowerCase()}, with ${h ? `${h} h of 14–35 knots` : 'no hours of 14–35 knots'}.`,
  },
  water: { ocean: 'Sea', lagoon: 'Lagoon', lake: 'Lake', river: 'River' },
  sports: { kite: 'Kitesurfing', wind: 'Windsurfing', wing: 'Wingfoiling' },
  level: { beginner: 'Beginner', intermediate: 'Intermediate', advanced: 'Advanced' },
  compass: { N: 'N', NE: 'NE', E: 'E', SE: 'SE', S: 'S', SW: 'SW', W: 'W', NW: 'NW' },
  compassFull: { N: 'North', NE: 'Northeast', E: 'East', SE: 'Southeast', S: 'South', SW: 'Southwest', W: 'West', NW: 'Northwest' },
  scale: { title: 'Wind strength (knots)', calm: 'Calm', light: 'Light', moderate: 'Moderate', good: 'Good', strong: 'Strong', veryStrong: 'Very strong', extreme: 'Extreme' },
  explain: {
    night: 'It’s nighttime at the spot.', offSeason: (s) => `Outside the windy season (${s}).`,
    calm: 'Not enough wind to ride.', light: (x) => `Light wind (${x}): fine for wing or foil; kiting needs a big kite.`,
    ideal: (x) => `Wind in the sweet spot (${x}).`, strong: (x) => `Strong wind (${x}): small kite, experienced riders only.`,
    storm: 'Thunderstorm or extreme wind: stay out of the water.',
    gusty: 'Very gusty wind.', dirGood: 'The wind direction works for this spot.', dirBad: 'The direction is poor for this spot (it may be offshore or blocked).',
    rain: 'Raining right now.', fog: 'Fog reduces visibility.', fcst: (n) => `${n} h of good wind forecast over the next 3 days.`,
  },
  advertise: {
    metaTitle: 'Advertise on WindView', metaDescription: 'Kite schools, hotels, restaurants and shops: reach riders checking the wind at your spot.',
    eyebrow: 'For schools, hotels, restaurants and shops', title: 'Advertise on WindView',
    lede: 'People who open WindView are deciding where and when to ride. Reach them on your spot’s page.',
    points: [
      ['On your spot’s page', 'Your business shows up for riders checking the wind, tide and forecast at that spot.'],
      ['The right audience', 'Kitesurfers, windsurfers and wingfoilers from around the world, in 7 languages.'],
      ['Easy to start', 'A card with your name, description, offer and a booking or WhatsApp link. We set it up for you.'],
    ],
    sampleLabel: 'Sample card', sampleKind: 'School', sampleName: 'Your kite school', sampleText: 'Beginner lessons, downwinders and gear rental.', sampleOffer: '10% off for WindView riders',
    launch: 'We’re just getting started: special terms for our first partners.',
    cta: 'Message us on WhatsApp', noContact: 'Soon you’ll be able to contact us here.',
    waMessage: (spot) => `Hi! I’m interested in advertising my business${spot ? ` in ${spot}` : ''}.`,
    spotCardEyebrow: 'Advertise here', spotCardTitle: (n) => `Put your business in front of riders heading to ${n}`,
    spotCardText: 'Kite schools, hotels, restaurants, shops and gear rentals: people on this page are planning their next session. Be their first choice.', spotCardCta: 'I want to advertise', spotCardMore: 'How it works',
    footerLink: 'Advertise on WindView',
  },
  partners: { label: 'Partner', title: (n) => `Where to stay, eat and learn in ${n}`, kinds: { school: 'School', stay: 'Stay', food: 'Restaurant', rental: 'Rental', shop: 'Shop' }, whatsapp: 'WhatsApp', site: 'Website' },
  share: {
    button: 'Share on WhatsApp', invite: 'Share WindView with a friend',
    home: (url) => `Live wind, waves and tide at kite spots worldwide: ${url}`,
    spot: (n, w, url) => `${n} right now: ${w}. Hourly forecast and tide on WindView: ${url}`,
  },
  updated: (d) => `Forecast updated ${d}`,
  search: { eyebrow: 'Search', results: (n, q) => `${n} ${n === 1 ? 'result' : 'results'} for “${q}”`, empty: 'No spots found. Try a country, a region or part of the spot name.' },
  favorites: { eyebrow: 'Your spots', title: 'Favorites', lede: 'The spots you starred. For now they are saved in this browser only.', empty: 'No favorites yet. Tap the star on a spot to keep it here.' },
  notFound: { eyebrow: 'Page not found', title: 'This spot drifted away', lede: 'The address may have changed or the spot was removed from the list. Go back to the overview and pick a continent.', cta: 'See all spots' },
  footer: {
    data: 'Wind: Open-Meteo. Waves, water temperature and tide: Open-Meteo Marine. Values come from forecast models, not from stations at the spot.',
    safety: 'Kitesurfing, windsurfing and wingfoiling are risky. Check conditions on site, follow local rules and never ride alone in offshore wind.',
    follow: 'Follow WindView on Instagram',
  },
  scene: { local: 'LOCAL', windFrom: (d) => `${d} wind` },
  wmo: {
    0: 'Clear sky', 1: 'Mostly clear', 2: 'Partly cloudy', 3: 'Overcast', 45: 'Fog', 48: 'Freezing fog',
    51: 'Light drizzle', 53: 'Drizzle', 55: 'Heavy drizzle', 56: 'Freezing drizzle', 57: 'Freezing drizzle',
    61: 'Light rain', 63: 'Rain', 65: 'Heavy rain', 66: 'Freezing rain', 67: 'Freezing rain',
    71: 'Light snow', 73: 'Snowing', 75: 'Heavy snow', 77: 'Snow grains', 80: 'Showers', 81: 'Showers', 82: 'Heavy showers',
    85: 'Snow showers', 86: 'Heavy snow showers', 95: 'Thunderstorm', 96: 'Thunderstorm with hail', 99: 'Thunderstorm with hail',
  },
};

const es: Dict = {
  meta: {
    siteTitle: 'WindView: viento, olas y marea en los spots de kitesurf del mundo',
    siteDescription: 'Viento en directo, rachas, dirección, olas y marea en cientos de spots de kitesurf, windsurf y wingfoil. Previsión hora a hora y ranking de los mejores spots del momento.',
    continentTitle: (c) => `Spots de kitesurf en ${c}: viento ahora`,
    continentDescription: (c) => `Viento, rachas, olas y marea en los spots de kitesurf, windsurf y wingfoil de ${c}, por país, con previsión hora a hora.`,
    spotTitle: (n) => `Previsión de viento en ${n} hoy: viento ahora, rachas y marea`,
    spotDescription: (n, c) => `Viento ahora en ${n} (${c}): nudos, rachas, dirección, olas, marea, tamaño de kite recomendado y previsión hora a hora para los próximos días.`,
    favoritesTitle: 'Favoritos', searchTitle: 'Búsqueda', notFoundTitle: 'Página no encontrada',
  },
  continents: { sul: 'Sudamérica', norte: 'Norteamérica y el Caribe', europa: 'Europa', asia: 'Asia', oceania: 'Oceanía', africa: 'África' },
  nav: { home: 'WindView, inicio', overview: 'Vista general', favorites: 'Favoritos', searchPlaceholder: 'Buscar spot o país', continentsAria: 'Continentes', language: 'Idioma' },
  common: {
    inSeason: 'Temporada de viento', offSeason: 'Fuera de temporada',
    spots: (n) => (n === 1 ? 'spot' : 'spots'), countries: (n) => (n === 1 ? 'país' : 'países'),
    loadingSpots: 'Cargando spots…', loadingSpot: 'Cargando spot…', loading: 'Cargando…', searching: 'Buscando…',
    loadError: 'No se pudieron cargar los spots. Recarga la página para intentarlo de nuevo.',
    kn: 'nudos', night: 'noche', icon: 'Icónico',
  },
  home: {
    eyebrow: (n, c) => `${n} spots · ${c} países`,
    title: 'Dónde hay viento ahora',
    lede: 'Elige un continente para ver el viento en cada spot, filtrar por país y comparar rachas, dirección, olas y marea.',
    windyNow: (n, k) => `${n} ${n === 1 ? 'spot' : 'spots'} con ${k}+ nudos ahora`, upTo: (x) => `hasta ${x}`, bestNow: 'El mejor ahora', windiestNow: 'Más viento ahora', score: (n) => `nota ${n}`,
    noneNow: 'Ningún spot tiene buenas condiciones en este momento.',
    rankingEyebrow: 'Ranking mundial', rankingTitle: 'Mejores condiciones ahora',
    rankingNote: 'Nota de 0 a 100 que combina la fuerza del viento (ideal entre 16 y 25 nudos), la dirección adecuada para el spot, las rachas y el tiempo. Solo spots con luz del día.',
  },
  continent: { eyebrow: 'Continente', lede: (n, c) => `${n} spots de kitesurf, windsurf y wingfoil en ${c}.`, bestNow: 'Los mejores ahora' },
  browser: {
    all: 'Todos', filterAria: 'Filtrar por país', more: (n) => `+${n} países`, fewer: 'Menos países', sort: 'Ordenar',
    sortFame: 'Más famosos', sortScore: 'Mejores condiciones', sortWind: 'Más viento ahora', sortFcst: 'Más horas de viento (3 días)', sortWarm: 'Agua más cálida', sortName: 'Nombre',
    count: (s, t) => `${s} de ${t} spots`, showMore: (n) => `Mostrar ${n} spots más`, showMorePlain: 'Mostrar más', empty: 'No hay spots aquí.',
  },
  card: { open: (n) => `Abrir ${n}`, favoriteAria: (n) => `Guardar ${n} en favoritos`, favorite: 'Guardar', favorited: 'Guardado', wind: 'Viento', gust: 'Racha', waves: 'Olas', tide: 'Marea', flat: 'plano' },
  quality: { epic: 'Épico', good: 'Bueno', fair: 'Regular', poor: 'Flojo', storm: 'Peligroso' },
  detail: {
    crumbsAria: 'Estás aquí', sceneNote: (t) => `Ilustración de las condiciones a las ${t} (hora local): el color indica la fuerza del viento y la flecha, hacia dónde sopla.`, mapLink: 'Ver en el mapa',
    nowTitle: 'Ahora en el spot', from: (d) => `del ${d}`, gusts: (g) => `rachas de ${g}`, spread: (a, b) => `modelos: ${a}–${b} nudos`, air: 'Aire', water: 'Agua', waves: 'Olas', wavesValue: (h, p) => `${h} · ${p}`, flat: 'Agua plana',
    dirFit: { good: 'Buena dirección para el spot', ok: 'Dirección aceptable', bad: 'Mala dirección para el spot', unknown: 'Dirección' },
    kiteSize: 'Kite recomendado', kiteSizeNote: 'Para un rider de 75 kg con kite de freestyle. Si pesas menos, un kite más pequeño; si pesas más, uno más grande.',
    tideTitle: 'Marea', tideRising: 'Subiendo', tideFalling: 'Bajando', tideHigh: 'Pleamar', tideLow: 'Bajamar', tideRange: (x) => `amplitud de ${x} en las próximas 24 h`,
    tideNote: 'Marea del modelo oceánico (Open-Meteo, resolución de ~8 km). Sirve para planificar, no para navegar: consulta la tabla de mareas oficial del puerto más cercano.',
    noTide: 'Sin marea relevante aquí (lago, río o mar cerrado).',
    scoreTitle: 'Nota WindView',
    hoursTitle: 'Hora a hora', hoursNote: 'Próximas 48 horas en la hora local del spot. Las horas nocturnas aparecen atenuadas.',
    hourWind: 'Viento', hourGust: 'Racha', hourWave: 'Ola', hourTide: 'Marea', hourRain: 'Lluvia', rainChance: (p) => `${p} de probabilidad de lluvia`,
    daysTitle: 'Próximos días', daysNote: 'Viento medio con luz del día, racha máxima y horas con viento entre 14 y 35 nudos.', today: 'hoy',
    rideHours: (n) => (n === 1 ? '1 h con viento' : `${n} h con viento`),
    aboutTitle: 'Sobre el spot', goodDirs: 'Direcciones buenas', season: 'Temporada de viento', waterType: 'Agua', sports: 'Deportes', level: 'Nivel',
    unavailable: 'La previsión de este spot no está disponible ahora. Inténtalo de nuevo en unos minutos.',
    h1Kicker: 'Previsión de viento',
    sumNow: (n, w, d, g) => `Ahora en ${n}: viento de ${w} del ${d.toLowerCase()}, con rachas de ${g}.`,
    sumToday: (a, b, p) => `Hoy el viento se mantiene entre 14 y 35 nudos de las ${a} h a las ${b} h y llega a ${p}.`,
    sumTodayLight: (p) => `En lo que queda del día el viento no pasa de ${p}.`,
    sumTomorrow: (w, d, h) => `Mañana, media de ${w} del ${d.toLowerCase()} y ${h ? `${h} h con viento entre 14 y 35 nudos` : 'ninguna hora con viento entre 14 y 35 nudos'}.`,
  },
  water: { ocean: 'Mar', lagoon: 'Laguna', lake: 'Lago', river: 'Río' },
  sports: { kite: 'Kitesurf', wind: 'Windsurf', wing: 'Wingfoil' },
  level: { beginner: 'Principiante', intermediate: 'Intermedio', advanced: 'Avanzado' },
  compass: { N: 'N', NE: 'NE', E: 'E', SE: 'SE', S: 'S', SW: 'SO', W: 'O', NW: 'NO' },
  compassFull: { N: 'Norte', NE: 'Noreste', E: 'Este', SE: 'Sureste', S: 'Sur', SW: 'Suroeste', W: 'Oeste', NW: 'Noroeste' },
  scale: { title: 'Fuerza del viento (nudos)', calm: 'Calma', light: 'Flojo', moderate: 'Moderado', good: 'Bueno', strong: 'Fuerte', veryStrong: 'Muy fuerte', extreme: 'Extremo' },
  explain: {
    night: 'Ahora es de noche en el spot.', offSeason: (s) => `Fuera de la temporada de viento (${s}).`,
    calm: 'Poco viento para navegar.', light: (x) => `Viento flojo (${x}): vale para wing o foil; con kite, solo con uno grande.`,
    ideal: (x) => `Viento perfecto (${x}).`, strong: (x) => `Viento fuerte (${x}): kite pequeño y solo para riders con experiencia.`,
    storm: 'Tormenta o viento extremo: no entres al agua.',
    gusty: 'Viento muy racheado.', dirGood: 'La dirección es la que funciona en este spot.', dirBad: 'La dirección no es buena para este spot (puede ser terral o estar bloqueada).',
    rain: 'Está lloviendo ahora.', fog: 'La niebla reduce la visibilidad.', fcst: (n) => `${n} h de buen viento previstas en los próximos 3 días.`,
  },
  advertise: {
    metaTitle: 'Anúnciate en WindView', metaDescription: 'Escuelas de kite, alojamientos, restaurantes y tiendas: llega a quienes miran el viento de tu spot.',
    eyebrow: 'Para escuelas, alojamientos, restaurantes y tiendas', title: 'Anúnciate en WindView',
    lede: 'Quien abre WindView está decidiendo dónde y cuándo navegar. Llega a esas personas en la página de tu spot.',
    points: [
      ['En la página de tu spot', 'Tu negocio aparece ante quienes consultan el viento, la marea y el pronóstico de ese lugar.'],
      ['El público adecuado', 'Kitesurfistas, windsurfistas y practicantes de wingfoil de todo el mundo, en 7 idiomas.'],
      ['Fácil de empezar', 'Una tarjeta con nombre, descripción, oferta y enlace de reserva o WhatsApp. Nosotros la preparamos.'],
    ],
    sampleLabel: 'Tarjeta de ejemplo', sampleKind: 'Escuela', sampleName: 'Tu escuela de kite', sampleText: 'Clases para principiantes, downwinds y alquiler de equipo.', sampleOffer: '10% de descuento si vienes de WindView',
    launch: 'Estamos empezando: condiciones especiales para los primeros socios.',
    cta: 'Escríbenos por WhatsApp', noContact: 'Pronto podrás contactarnos por aquí.',
    waMessage: (spot) => `¡Hola! Me interesa anunciar mi negocio${spot ? ` en ${spot}` : ''}.`,
    spotCardEyebrow: 'Anúnciate aquí', spotCardTitle: (n) => `Tu negocio frente a quienes van a navegar en ${n}`,
    spotCardText: 'Escuelas de kite, alojamientos, restaurantes, tiendas y alquiler de equipo: quien abre esta página está planeando su próxima sesión. Sé su primera opción.', spotCardCta: 'Quiero anunciarme', spotCardMore: 'Cómo funciona',
    footerLink: 'Anúnciate en WindView',
  },
  partners: { label: 'Socio', title: (n) => `Dónde alojarse, comer y aprender en ${n}`, kinds: { school: 'Escuela', stay: 'Alojamiento', food: 'Restaurante', rental: 'Alquiler', shop: 'Tienda' }, whatsapp: 'WhatsApp', site: 'Web' },
  share: {
    button: 'Compartir por WhatsApp', invite: 'Comparte WindView con un amigo',
    home: (url) => `Viento, olas y marea en directo en los spots de kite del mundo: ${url}`,
    spot: (n, w, url) => `${n} ahora: ${w}. Pronóstico por horas y marea en WindView: ${url}`,
  },
  updated: (d) => `Previsión actualizada el ${d}`,
  search: { eyebrow: 'Búsqueda', results: (n, q) => `${n} ${n === 1 ? 'resultado' : 'resultados'} para «${q}»`, empty: 'No se encontraron spots. Prueba con un país, una región o parte del nombre del spot.' },
  favorites: { eyebrow: 'Tus spots', title: 'Favoritos', lede: 'Los spots que marcaste con la estrella. Por ahora solo se guardan en este navegador.', empty: 'Aún no tienes favoritos. Toca la estrella de un spot para guardarlo aquí.' },
  notFound: { eyebrow: 'Página no encontrada', title: 'Este spot se perdió en el horizonte', lede: 'Puede que la dirección haya cambiado o que el spot ya no esté en la lista. Vuelve a la vista general y elige un continente.', cta: 'Ver todos los spots' },
  footer: {
    data: 'Viento: Open-Meteo. Olas, temperatura del agua y marea: Open-Meteo Marine. Los valores proceden de modelos de previsión, no de estaciones en el spot.',
    safety: 'El kitesurf, el windsurf y el wingfoil tienen riesgos. Comprueba las condiciones in situ, respeta las normas locales y nunca navegues solo con viento terral.',
    follow: 'Sigue a WindView en Instagram',
  },
  scene: { local: 'LOCAL', windFrom: (d) => `Viento del ${d.toLowerCase()}` },
  wmo: {
    0: 'Despejado', 1: 'Casi despejado', 2: 'Parcialmente nublado', 3: 'Cubierto', 45: 'Niebla', 48: 'Niebla helada',
    51: 'Llovizna débil', 53: 'Llovizna', 55: 'Llovizna intensa', 56: 'Llovizna helada', 57: 'Llovizna helada',
    61: 'Lluvia débil', 63: 'Lluvia', 65: 'Lluvia intensa', 66: 'Lluvia helada', 67: 'Lluvia helada',
    71: 'Nieve débil', 73: 'Nevando', 75: 'Nieve intensa', 77: 'Granos de nieve', 80: 'Chubascos', 81: 'Chubascos', 82: 'Chubascos fuertes',
    85: 'Chubascos de nieve', 86: 'Chubascos de nieve fuertes', 95: 'Tormenta', 96: 'Tormenta con granizo', 99: 'Tormenta con granizo',
  },
};

/** French "from the east": d’est, d’ouest, de nord… */
const deFr = (d: string) => (/^[aeiouy]/i.test(d) ? `d’${d.toLowerCase()}` : `de ${d.toLowerCase()}`);

const fr: Dict = {
  meta: {
    siteTitle: 'WindView : vent, vagues et marée sur les spots de kitesurf du monde',
    siteDescription: 'Vent en direct, rafales, direction, vagues et marée sur des centaines de spots de kitesurf, windsurf et wingfoil. Prévisions heure par heure et classement des meilleurs spots du moment.',
    continentTitle: (c) => `Spots de kitesurf, ${c} : le vent en ce moment`,
    continentDescription: (c) => `Vent, rafales, vagues et marée sur les spots de kitesurf, windsurf et wingfoil (${c}), par pays, avec prévisions heure par heure.`,
    spotTitle: (n) => `Prévisions de vent à ${n} aujourd’hui : vent en direct, rafales et marée`,
    spotDescription: (n, c) => `Le vent en ce moment à ${n} (${c}) : nœuds, rafales, direction, vagues, marée, taille d’aile conseillée et prévisions heure par heure pour les prochains jours.`,
    favoritesTitle: 'Favoris', searchTitle: 'Recherche', notFoundTitle: 'Page introuvable',
  },
  continents: { sul: 'Amérique du Sud', norte: 'Amérique du Nord et Caraïbes', europa: 'Europe', asia: 'Asie', oceania: 'Océanie', africa: 'Afrique' },
  nav: { home: 'WindView, accueil', overview: 'Vue d’ensemble', favorites: 'Favoris', searchPlaceholder: 'Chercher un spot ou un pays', continentsAria: 'Continents', language: 'Langue' },
  common: {
    inSeason: 'Saison du vent', offSeason: 'Hors saison',
    spots: (n) => (n === 1 ? 'spot' : 'spots'), countries: (n) => (n === 1 ? 'pays' : 'pays'),
    loadingSpots: 'Chargement des spots…', loadingSpot: 'Chargement du spot…', loading: 'Chargement…', searching: 'Recherche…',
    loadError: 'Impossible de charger les spots. Rechargez la page pour réessayer.',
    kn: 'nds', night: 'nuit', icon: 'Mythique',
  },
  home: {
    eyebrow: (n, c) => `${n} spots · ${c} pays`,
    title: 'Où ça souffle en ce moment',
    lede: 'Choisissez un continent pour voir le vent sur chaque spot, filtrer par pays et comparer rafales, direction, vagues et marée.',
    windyNow: (n, k) => `${n} ${n === 1 ? 'spot' : 'spots'} à ${k} nœuds ou plus`, upTo: (x) => `jusqu’à ${x}`, bestNow: 'Le meilleur en ce moment', windiestNow: 'Le plus venté en ce moment', score: (n) => `note ${n}`,
    noneNow: 'Aucun spot n’offre de bonnes conditions pour le moment.',
    rankingEyebrow: 'Classement mondial', rankingTitle: 'Meilleures conditions du moment',
    rankingNote: 'Une note de 0 à 100 qui combine la force du vent (idéal entre 16 et 25 nœuds), la bonne orientation pour le spot, les rafales et la météo. Uniquement les spots où il fait jour.',
  },
  continent: { eyebrow: 'Continent', lede: (n, c) => `${n} spots de kitesurf, windsurf et wingfoil (${c}).`, bestNow: 'Les meilleurs en ce moment' },
  browser: {
    all: 'Tous', filterAria: 'Filtrer par pays', more: (n) => `+${n} pays`, fewer: 'Moins de pays', sort: 'Trier',
    sortFame: 'Les plus connus', sortScore: 'Meilleures conditions', sortWind: 'Les plus ventés en ce moment', sortFcst: 'Plus d’heures ventées (3 jours)', sortWarm: 'Eau la plus chaude', sortName: 'Nom',
    count: (s, t) => `${s} spots sur ${t}`, showMore: (n) => `Afficher ${n} spots de plus`, showMorePlain: 'Afficher plus', empty: 'Aucun spot ici.',
  },
  card: { open: (n) => `Ouvrir ${n}`, favoriteAria: (n) => `Ajouter ${n} aux favoris`, favorite: 'Ajouter', favorited: 'Favori', wind: 'Vent', gust: 'Rafale', waves: 'Vagues', tide: 'Marée', flat: 'plat' },
  quality: { epic: 'Épique', good: 'Bon', fair: 'Moyen', poor: 'Faible', storm: 'Dangereux' },
  detail: {
    crumbsAria: 'Vous êtes ici', sceneNote: (t) => `Illustration des conditions à ${t} (heure locale) : la couleur indique la force du vent et la flèche, sa direction.`, mapLink: 'Voir sur la carte',
    nowTitle: 'En ce moment sur le spot', from: (d) => `de ${d}`, gusts: (g) => `rafales à ${g}`, spread: (a, b) => `modèles : ${a}–${b} nœuds`, air: 'Air', water: 'Eau', waves: 'Vagues', wavesValue: (h, p) => `${h} · ${p}`, flat: 'Plan d’eau plat',
    dirFit: { good: 'Bonne orientation pour le spot', ok: 'Orientation correcte', bad: 'Mauvaise orientation pour le spot', unknown: 'Direction' },
    kiteSize: 'Aile conseillée', kiteSizeNote: 'Pour un rider de 75 kg avec une aile freestyle. Plus léger, une aile plus petite ; plus lourd, une plus grande.',
    tideTitle: 'Marée', tideRising: 'Montante', tideFalling: 'Descendante', tideHigh: 'Pleine mer', tideLow: 'Basse mer', tideRange: (x) => `marnage de ${x} sur les prochaines 24 h`,
    tideNote: 'Marée issue du modèle océanique (Open-Meteo, résolution ~8 km). Utile pour planifier, pas pour naviguer : consultez l’annuaire officiel des marées du port le plus proche.',
    noTide: 'Pas de marée significative ici (lac, rivière ou mer fermée).',
    scoreTitle: 'Note WindView',
    hoursTitle: 'Heure par heure', hoursNote: 'Les 48 prochaines heures, à l’heure locale du spot. Les heures de nuit sont atténuées.',
    hourWind: 'Vent', hourGust: 'Rafale', hourWave: 'Vague', hourTide: 'Marée', hourRain: 'Pluie', rainChance: (p) => `${p} de risque de pluie`,
    daysTitle: 'Prochains jours', daysNote: 'Vent moyen en journée, plus forte rafale et heures avec 14 à 35 nœuds.', today: 'aujourd’hui',
    rideHours: (n) => (n === 1 ? '1 h ventée' : `${n} h ventées`),
    aboutTitle: 'À propos du spot', goodDirs: 'Bonnes orientations', season: 'Saison du vent', waterType: 'Eau', sports: 'Sports', level: 'Niveau',
    unavailable: 'Les prévisions de ce spot ne sont pas disponibles pour le moment. Réessayez dans quelques minutes.',
    h1Kicker: 'Prévisions de vent',
    sumNow: (n, w, d, g) => `En ce moment à ${n} : ${w} ${deFr(d)}, rafales à ${g}.`,
    sumToday: (a, b, p) => `Aujourd’hui, le vent reste entre 14 et 35 nœuds de ${a} h à ${b} h, avec un maximum de ${p}.`,
    sumTodayLight: (p) => `Pour le reste de la journée, le vent ne dépasse pas ${p}.`,
    sumTomorrow: (w, d, h) => `Demain : ${w} en moyenne, ${deFr(d)}, ${h ? `avec ${h} h de vent entre 14 et 35 nœuds` : 'sans heure de vent entre 14 et 35 nœuds'}.`,
  },
  water: { ocean: 'Mer', lagoon: 'Lagune', lake: 'Lac', river: 'Rivière' },
  sports: { kite: 'Kitesurf', wind: 'Windsurf', wing: 'Wingfoil' },
  level: { beginner: 'Débutant', intermediate: 'Intermédiaire', advanced: 'Confirmé' },
  compass: { N: 'N', NE: 'NE', E: 'E', SE: 'SE', S: 'S', SW: 'SO', W: 'O', NW: 'NO' },
  compassFull: { N: 'Nord', NE: 'Nord-Est', E: 'Est', SE: 'Sud-Est', S: 'Sud', SW: 'Sud-Ouest', W: 'Ouest', NW: 'Nord-Ouest' },
  scale: { title: 'Force du vent (nœuds)', calm: 'Calme', light: 'Faible', moderate: 'Modéré', good: 'Bon', strong: 'Fort', veryStrong: 'Très fort', extreme: 'Extrême' },
  explain: {
    night: 'Il fait nuit sur le spot.', offSeason: (s) => `Hors de la saison du vent (${s}).`,
    calm: 'Pas assez de vent pour naviguer.', light: (x) => `Vent faible (${x}) : bon pour le wing ou le foil, en kite il faut une grande aile.`,
    ideal: (x) => `Vent idéal (${x}).`, strong: (x) => `Vent fort (${x}) : petite aile, riders expérimentés uniquement.`,
    storm: 'Orage ou vent extrême : restez hors de l’eau.',
    gusty: 'Vent très rafaleux.', dirGood: 'C’est la direction qui fonctionne sur ce spot.', dirBad: 'La direction n’est pas bonne pour ce spot (vent de terre ou déventé).',
    rain: 'Il pleut en ce moment.', fog: 'Le brouillard réduit la visibilité.', fcst: (n) => `${n} h de bon vent prévues sur les 3 prochains jours.`,
  },
  advertise: {
    metaTitle: 'Faites de la publicité sur WindView', metaDescription: 'Écoles de kite, hébergements, restaurants et boutiques : touchez ceux qui consultent le vent de votre spot.',
    eyebrow: 'Pour les écoles, hébergements, restaurants et boutiques', title: 'Faites de la publicité sur WindView',
    lede: 'Ceux qui ouvrent WindView choisissent où et quand naviguer. Touchez-les sur la page de votre spot.',
    points: [
      ['Sur la page de votre spot', 'Votre établissement apparaît pour ceux qui consultent le vent, la marée et les prévisions de ce spot.'],
      ['Le bon public', 'Kitesurfeurs, véliplanchistes et adeptes du wingfoil du monde entier, en 7 langues.'],
      ['Simple pour commencer', 'Une carte avec nom, description, offre et lien de réservation ou WhatsApp. Nous la préparons pour vous.'],
    ],
    sampleLabel: 'Exemple de carte', sampleKind: 'École', sampleName: 'Votre école de kite', sampleText: 'Cours débutants, downwinds et location de matériel.', sampleOffer: '−10 % pour les riders WindView',
    launch: 'Nous démarrons : conditions spéciales pour nos premiers partenaires.',
    cta: 'Nous écrire sur WhatsApp', noContact: 'Bientôt, vous pourrez nous contacter ici.',
    waMessage: (spot) => `Bonjour ! Je souhaite faire de la publicité pour mon établissement${spot ? ` à ${spot}` : ''}.`,
    spotCardEyebrow: 'Votre pub ici', spotCardTitle: (n) => `Votre établissement devant ceux qui viennent naviguer à ${n}`,
    spotCardText: 'Écoles de kite, hébergements, restaurants, boutiques et loueurs de matériel : ceux qui ouvrent cette page préparent leur prochaine session. Soyez leur premier choix.', spotCardCta: 'Je veux apparaître ici', spotCardMore: 'Comment ça marche',
    footerLink: 'Publicité sur WindView',
  },
  partners: { label: 'Partenaire', title: (n) => `Où dormir, manger et apprendre à ${n}`, kinds: { school: 'École', stay: 'Hébergement', food: 'Restaurant', rental: 'Location', shop: 'Boutique' }, whatsapp: 'WhatsApp', site: 'Site web' },
  share: {
    button: 'Partager sur WhatsApp', invite: 'Partagez WindView avec un ami',
    home: (url) => `Vent, vagues et marée en direct sur les spots de kite du monde entier : ${url}`,
    spot: (n, w, url) => `${n} en ce moment : ${w}. Prévisions heure par heure et marée sur WindView : ${url}`,
  },
  updated: (d) => `Prévisions mises à jour le ${d}`,
  search: { eyebrow: 'Recherche', results: (n, q) => `${n} ${n === 1 ? 'résultat' : 'résultats'} pour « ${q} »`, empty: 'Aucun spot trouvé. Essayez un pays, une région ou une partie du nom du spot.' },
  favorites: { eyebrow: 'Vos spots', title: 'Favoris', lede: 'Les spots que vous avez marqués d’une étoile. Pour l’instant, ils ne sont enregistrés que dans ce navigateur.', empty: 'Pas encore de favoris. Touchez l’étoile d’un spot pour le retrouver ici.' },
  notFound: { eyebrow: 'Page introuvable', title: 'Ce spot a dérivé au large', lede: 'L’adresse a peut-être changé ou le spot a quitté la liste. Revenez à la vue d’ensemble et choisissez un continent.', cta: 'Voir tous les spots' },
  footer: {
    data: 'Vent : Open-Meteo. Vagues, température de l’eau et marée : Open-Meteo Marine. Les valeurs proviennent de modèles de prévision, pas de stations sur le spot.',
    safety: 'Le kitesurf, le windsurf et le wingfoil comportent des risques. Vérifiez les conditions sur place, respectez les règles locales et ne naviguez jamais seul par vent de terre.',
    follow: 'Suivez WindView sur Instagram',
  },
  scene: { local: 'LOCAL', windFrom: (d) => (/^[EO]/.test(d) ? `Vent d’${d.toLowerCase()}` : d.includes('-') ? `Vent de ${d.toLowerCase()}` : `Vent du ${d.toLowerCase()}`) },
  wmo: {
    0: 'Ciel dégagé', 1: 'Peu nuageux', 2: 'Partiellement nuageux', 3: 'Couvert', 45: 'Brouillard', 48: 'Brouillard givrant',
    51: 'Bruine faible', 53: 'Bruine', 55: 'Bruine forte', 56: 'Bruine verglaçante', 57: 'Bruine verglaçante',
    61: 'Pluie faible', 63: 'Pluie', 65: 'Pluie forte', 66: 'Pluie verglaçante', 67: 'Pluie verglaçante',
    71: 'Neige faible', 73: 'Il neige', 75: 'Neige forte', 77: 'Grains de neige', 80: 'Averses', 81: 'Averses', 82: 'Fortes averses',
    85: 'Averses de neige', 86: 'Fortes averses de neige', 95: 'Orage', 96: 'Orage avec grêle', 99: 'Orage avec grêle',
  },
};

const de: Dict = {
  meta: {
    siteTitle: 'WindView: Wind, Wellen und Gezeiten an den Kitesurf-Spots der Welt',
    siteDescription: 'Live-Wind, Böen, Richtung, Wellen und Gezeiten an Hunderten Kitesurf-, Windsurf- und Wingfoil-Spots. Stündliche Vorhersage und ein Ranking der aktuell besten Spots.',
    continentTitle: (c) => `Kitesurf-Spots in ${c}: aktueller Wind`,
    continentDescription: (c) => `Wind, Böen, Wellen und Gezeiten an Kitesurf-, Windsurf- und Wingfoil-Spots in ${c}, nach Ländern, mit stündlicher Vorhersage.`,
    spotTitle: (n) => `Windvorhersage ${n} heute: Wind aktuell, Böen und Gezeiten`,
    spotDescription: (n, c) => `Aktueller Wind in ${n} (${c}): Knoten, Böen, Richtung, Wellen, Gezeiten, empfohlene Kitegröße und stündliche Vorhersage für die nächsten Tage.`,
    favoritesTitle: 'Favoriten', searchTitle: 'Suche', notFoundTitle: 'Seite nicht gefunden',
  },
  continents: { sul: 'Südamerika', norte: 'Nordamerika & Karibik', europa: 'Europa', asia: 'Asien', oceania: 'Ozeanien', africa: 'Afrika' },
  nav: { home: 'WindView, Startseite', overview: 'Übersicht', favorites: 'Favoriten', searchPlaceholder: 'Spot oder Land suchen', continentsAria: 'Kontinente', language: 'Sprache' },
  common: {
    inSeason: 'Windsaison', offSeason: 'Nebensaison',
    spots: (n) => (n === 1 ? 'Spot' : 'Spots'), countries: (n) => (n === 1 ? 'Land' : 'Länder'),
    loadingSpots: 'Spots werden geladen…', loadingSpot: 'Spot wird geladen…', loading: 'Wird geladen…', searching: 'Suche läuft…',
    loadError: 'Die Spots konnten nicht geladen werden. Lade die Seite neu, um es noch einmal zu versuchen.',
    kn: 'kn', night: 'Nacht', icon: 'Legendär',
  },
  home: {
    eyebrow: (n, c) => `${n} Spots · ${c} Länder`,
    title: 'Wo es gerade bläst',
    lede: 'Wähle einen Kontinent, um den Wind an jedem Spot zu sehen, nach Land zu filtern und Böen, Richtung, Wellen und Gezeiten zu vergleichen.',
    windyNow: (n, k) => `${n} ${n === 1 ? 'Spot' : 'Spots'} mit ${k}+ Knoten gerade`, upTo: (x) => `bis ${x}`, bestNow: 'Jetzt am besten', windiestNow: 'Gerade am meisten Wind', score: (n) => `Score ${n}`,
    noneNow: 'Gerade hat kein Spot gute Bedingungen.',
    rankingEyebrow: 'Weltranking', rankingTitle: 'Die besten Bedingungen jetzt',
    rankingNote: 'Ein Score von 0 bis 100 aus Windstärke (ideal 16–25 Knoten), passender Richtung für den Spot, Böen und Wetter. Nur Spots bei Tageslicht.',
  },
  continent: { eyebrow: 'Kontinent', lede: (n, c) => `${n} Kitesurf-, Windsurf- und Wingfoil-Spots in ${c}.`, bestNow: 'Jetzt am besten' },
  browser: {
    all: 'Alle', filterAria: 'Nach Land filtern', more: (n) => `+${n} Länder`, fewer: 'Weniger Länder', sort: 'Sortieren',
    sortFame: 'Bekannteste', sortScore: 'Beste Bedingungen', sortWind: 'Stärkster Wind jetzt', sortFcst: 'Meiste Windstunden (3 Tage)', sortWarm: 'Wärmstes Wasser', sortName: 'Name',
    count: (s, t) => `${s} von ${t} Spots`, showMore: (n) => `${n} weitere Spots anzeigen`, showMorePlain: 'Mehr anzeigen', empty: 'Hier gibt es keine Spots.',
  },
  card: { open: (n) => `${n} öffnen`, favoriteAria: (n) => `${n} zu Favoriten hinzufügen`, favorite: 'Merken', favorited: 'Gemerkt', wind: 'Wind', gust: 'Böe', waves: 'Wellen', tide: 'Tide', flat: 'flach' },
  quality: { epic: 'Episch', good: 'Gut', fair: 'Mäßig', poor: 'Schwach', storm: 'Gefährlich' },
  detail: {
    crumbsAria: 'Du bist hier', sceneNote: (t) => `Illustration der Bedingungen um ${t} (Ortszeit): Die Farbe zeigt die Windstärke, der Pfeil, wohin der Wind weht.`, mapLink: 'Auf der Karte ansehen',
    nowTitle: 'Jetzt am Spot', from: (d) => `aus ${d}`, gusts: (g) => `Böen ${g}`, spread: (a, b) => `Modelle: ${a}–${b} kn`, air: 'Luft', water: 'Wasser', waves: 'Wellen', wavesValue: (h, p) => `${h} · ${p}`, flat: 'Flachwasser',
    dirFit: { good: 'Gute Richtung für den Spot', ok: 'Brauchbare Richtung', bad: 'Schlechte Richtung für den Spot', unknown: 'Richtung' },
    kiteSize: 'Empfohlener Kite', kiteSizeNote: 'Für 75 kg Körpergewicht mit einem Freestyle-Kite. Leichtere Rider nehmen einen kleineren, schwerere einen größeren.',
    tideTitle: 'Gezeiten', tideRising: 'Steigend', tideFalling: 'Fallend', tideHigh: 'Hochwasser', tideLow: 'Niedrigwasser', tideRange: (x) => `Tidenhub ${x} in den nächsten 24 h`,
    tideNote: 'Gezeiten aus dem Ozeanmodell (Open-Meteo, ~8 km Auflösung). Zur Planung, nicht zur Navigation: Prüfe die offizielle Gezeitentafel des nächsten Hafens.',
    noTide: 'Hier gibt es keine nennenswerten Gezeiten (See, Fluss oder Binnenmeer).',
    scoreTitle: 'WindView-Score',
    hoursTitle: 'Stündlich', hoursNote: 'Die nächsten 48 Stunden in Ortszeit des Spots. Nachtstunden sind abgedunkelt.',
    hourWind: 'Wind', hourGust: 'Böe', hourWave: 'Welle', hourTide: 'Tide', hourRain: 'Regen', rainChance: (p) => `Regenwahrscheinlichkeit ${p}`,
    daysTitle: 'Nächste Tage', daysNote: 'Durchschnittlicher Wind bei Tageslicht, stärkste Böe und Stunden mit 14–35 Knoten.', today: 'heute',
    rideHours: (n) => (n === 1 ? '1 Windstunde' : `${n} Windstunden`),
    aboutTitle: 'Über den Spot', goodDirs: 'Gute Richtungen', season: 'Windsaison', waterType: 'Wasser', sports: 'Sportarten', level: 'Level',
    unavailable: 'Die Vorhersage für diesen Spot ist gerade nicht verfügbar. Versuch es in ein paar Minuten noch einmal.',
    h1Kicker: 'Windvorhersage',
    sumNow: (n, w, d, g) => `Jetzt in ${n}: ${w} aus ${d}, Böen bis ${g}.`,
    sumToday: (a, b, p) => `Heute weht es von ${a} bis ${b} Uhr mit 14 bis 35 Knoten, in der Spitze ${p}.`,
    sumTodayLight: (p) => `Für den Rest des Tages bleibt der Wind bei höchstens ${p}.`,
    sumTomorrow: (w, d, h) => `Morgen: im Schnitt ${w} aus ${d}, ${h ? `${h} Std. mit 14 bis 35 Knoten` : 'keine Stunde mit 14 bis 35 Knoten'}.`,
  },
  water: { ocean: 'Meer', lagoon: 'Lagune', lake: 'See', river: 'Fluss' },
  sports: { kite: 'Kitesurfen', wind: 'Windsurfen', wing: 'Wingfoilen' },
  level: { beginner: 'Anfänger', intermediate: 'Fortgeschrittene', advanced: 'Experten' },
  compass: { N: 'N', NE: 'NO', E: 'O', SE: 'SO', S: 'S', SW: 'SW', W: 'W', NW: 'NW' },
  compassFull: { N: 'Nord', NE: 'Nordost', E: 'Ost', SE: 'Südost', S: 'Süd', SW: 'Südwest', W: 'West', NW: 'Nordwest' },
  scale: { title: 'Windstärke (Knoten)', calm: 'Flaute', light: 'Schwach', moderate: 'Mäßig', good: 'Gut', strong: 'Stark', veryStrong: 'Sehr stark', extreme: 'Extrem' },
  explain: {
    night: 'Am Spot ist es gerade Nacht.', offSeason: (s) => `Außerhalb der Windsaison (${s}).`,
    calm: 'Zu wenig Wind zum Fahren.', light: (x) => `Leichter Wind (${x}): gut für Wing oder Foil, beim Kiten nur mit großem Schirm.`,
    ideal: (x) => `Wind genau richtig (${x}).`, strong: (x) => `Starkwind (${x}): kleiner Kite, nur für Erfahrene.`,
    storm: 'Gewitter oder extremer Wind: Bleib aus dem Wasser.',
    gusty: 'Sehr böiger Wind.', dirGood: 'Die Windrichtung passt zu diesem Spot.', dirBad: 'Die Richtung passt nicht zu diesem Spot (evtl. ablandig oder abgedeckt).',
    rain: 'Es regnet gerade.', fog: 'Nebel schränkt die Sicht ein.', fcst: (n) => `${n} h guter Wind in den nächsten 3 Tagen vorhergesagt.`,
  },
  advertise: {
    metaTitle: 'Werben auf WindView', metaDescription: 'Kiteschulen, Unterkünfte, Restaurants und Shops: Erreiche alle, die den Wind an deinem Spot checken.',
    eyebrow: 'Für Schulen, Unterkünfte, Restaurants und Shops', title: 'Werben auf WindView',
    lede: 'Wer WindView öffnet, entscheidet gerade, wo und wann er aufs Wasser geht. Erreiche diese Leute auf der Seite deines Spots.',
    points: [
      ['Auf der Seite deines Spots', 'Dein Betrieb erscheint bei allen, die Wind, Gezeiten und Vorhersage an diesem Spot checken.'],
      ['Die richtige Zielgruppe', 'Kitesurfer, Windsurfer und Wingfoiler aus aller Welt, in 7 Sprachen.'],
      ['Einfacher Start', 'Eine Karte mit Name, Beschreibung, Angebot und Buchungs- oder WhatsApp-Link. Wir richten sie für dich ein.'],
    ],
    sampleLabel: 'Beispielkarte', sampleKind: 'Schule', sampleName: 'Deine Kiteschule', sampleText: 'Anfängerkurse, Downwinder und Materialverleih.', sampleOffer: '10 % Rabatt für WindView-Rider',
    launch: 'Wir fangen gerade an: Sonderkonditionen für unsere ersten Partner.',
    cta: 'Per WhatsApp schreiben', noContact: 'Bald kannst du uns hier kontaktieren.',
    waMessage: (spot) => `Hallo! Ich möchte für meinen Betrieb${spot ? ` in ${spot}` : ''} werben.`,
    spotCardEyebrow: 'Hier werben', spotCardTitle: (n) => `Dein Betrieb vor allen, die in ${n} aufs Wasser wollen`,
    spotCardText: 'Kiteschulen, Unterkünfte, Restaurants, Shops und Materialverleih: Wer diese Seite öffnet, plant gerade die nächste Session. Sei die erste Wahl.', spotCardCta: 'Jetzt werben', spotCardMore: 'So funktioniert’s',
    footerLink: 'Werben auf WindView',
  },
  partners: { label: 'Partner', title: (n) => `Übernachten, essen und lernen in ${n}`, kinds: { school: 'Schule', stay: 'Unterkunft', food: 'Restaurant', rental: 'Verleih', shop: 'Shop' }, whatsapp: 'WhatsApp', site: 'Website' },
  share: {
    button: 'Per WhatsApp teilen', invite: 'Teile WindView mit Freunden',
    home: (url) => `Wind, Wellen und Gezeiten live an Kitespots weltweit: ${url}`,
    spot: (n, w, url) => `${n} gerade: ${w}. Stündliche Vorhersage und Gezeiten auf WindView: ${url}`,
  },
  updated: (d) => `Vorhersage aktualisiert: ${d}`,
  search: { eyebrow: 'Suche', results: (n, q) => `${n} ${n === 1 ? 'Ergebnis' : 'Ergebnisse'} für „${q}“`, empty: 'Keine Spots gefunden. Versuch es mit einem Land, einer Region oder einem Teil des Spotnamens.' },
  favorites: { eyebrow: 'Deine Spots', title: 'Favoriten', lede: 'Die Spots, die du mit einem Stern markiert hast. Vorerst werden sie nur in diesem Browser gespeichert.', empty: 'Noch keine Favoriten. Tippe auf den Stern eines Spots, um ihn hier zu speichern.' },
  notFound: { eyebrow: 'Seite nicht gefunden', title: 'Dieser Spot ist abgetrieben', lede: 'Die Adresse hat sich vielleicht geändert oder der Spot ist nicht mehr in der Liste. Geh zurück zur Übersicht und wähle einen Kontinent.', cta: 'Alle Spots ansehen' },
  footer: {
    data: 'Wind: Open-Meteo. Wellen, Wassertemperatur und Gezeiten: Open-Meteo Marine. Die Werte stammen aus Vorhersagemodellen, nicht von Messstationen am Spot.',
    safety: 'Kitesurfen, Windsurfen und Wingfoilen sind mit Risiken verbunden. Prüfe die Bedingungen vor Ort, halte dich an die lokalen Regeln und fahr nie allein bei ablandigem Wind.',
    follow: 'Folge WindView auf Instagram',
  },
  scene: { local: 'ORTSZEIT', windFrom: (d) => `${d}wind` },
  wmo: {
    0: 'Klar', 1: 'Überwiegend klar', 2: 'Teilweise bewölkt', 3: 'Bedeckt', 45: 'Nebel', 48: 'Gefrierender Nebel',
    51: 'Leichter Nieselregen', 53: 'Nieselregen', 55: 'Starker Nieselregen', 56: 'Gefrierender Nieselregen', 57: 'Gefrierender Nieselregen',
    61: 'Leichter Regen', 63: 'Regen', 65: 'Starker Regen', 66: 'Gefrierender Regen', 67: 'Gefrierender Regen',
    71: 'Leichter Schneefall', 73: 'Schneefall', 75: 'Starker Schneefall', 77: 'Schneegriesel', 80: 'Schauer', 81: 'Schauer', 82: 'Starke Schauer',
    85: 'Schneeschauer', 86: 'Starke Schneeschauer', 95: 'Gewitter', 96: 'Gewitter mit Hagel', 99: 'Gewitter mit Hagel',
  },
};

const it: Dict = {
  meta: {
    siteTitle: 'WindView: vento, onde e marea negli spot di kitesurf del mondo',
    siteDescription: 'Vento in tempo reale, raffiche, direzione, onde e marea in centinaia di spot di kitesurf, windsurf e wingfoil. Previsioni ora per ora e classifica dei migliori spot del momento.',
    continentTitle: (c) => `Spot di kitesurf in ${c}: il vento adesso`,
    continentDescription: (c) => `Vento, raffiche, onde e marea negli spot di kitesurf, windsurf e wingfoil in ${c}, per paese, con previsioni ora per ora.`,
    spotTitle: (n) => `Previsioni vento ${n} oggi: vento adesso, raffiche e marea`,
    spotDescription: (n, c) => `Il vento adesso a ${n} (${c}): nodi, raffiche, direzione, onde, marea, misura di kite consigliata e previsioni ora per ora per i prossimi giorni.`,
    favoritesTitle: 'Preferiti', searchTitle: 'Ricerca', notFoundTitle: 'Pagina non trovata',
  },
  continents: { sul: 'Sud America', norte: 'Nord America e Caraibi', europa: 'Europa', asia: 'Asia', oceania: 'Oceania', africa: 'Africa' },
  nav: { home: 'WindView, home', overview: 'Panoramica', favorites: 'Preferiti', searchPlaceholder: 'Cerca spot o paese', continentsAria: 'Continenti', language: 'Lingua' },
  common: {
    inSeason: 'Stagione del vento', offSeason: 'Fuori stagione',
    spots: (n) => (n === 1 ? 'spot' : 'spot'), countries: (n) => (n === 1 ? 'paese' : 'paesi'),
    loadingSpots: 'Caricamento spot…', loadingSpot: 'Caricamento spot…', loading: 'Caricamento…', searching: 'Ricerca in corso…',
    loadError: 'Impossibile caricare gli spot. Ricarica la pagina per riprovare.',
    kn: 'nodi', night: 'notte', icon: 'Iconico',
  },
  home: {
    eyebrow: (n, c) => `${n} spot · ${c} paesi`,
    title: 'Dove soffia adesso',
    lede: 'Scegli un continente per vedere il vento in ogni spot, filtrare per paese e confrontare raffiche, direzione, onde e marea.',
    windyNow: (n, k) => `${n} spot con ${k}+ nodi adesso`, upTo: (x) => `fino a ${x}`, bestNow: 'Il migliore adesso', windiestNow: 'Più vento adesso', score: (n) => `punteggio ${n}`,
    noneNow: 'Nessuno spot ha buone condizioni in questo momento.',
    rankingEyebrow: 'Classifica mondiale', rankingTitle: 'Le migliori condizioni adesso',
    rankingNote: 'Un punteggio da 0 a 100 che combina intensità del vento (ideale tra 16 e 25 nodi), direzione giusta per lo spot, raffiche e meteo. Solo spot con luce diurna.',
  },
  continent: { eyebrow: 'Continente', lede: (n, c) => `${n} spot di kitesurf, windsurf e wingfoil in ${c}.`, bestNow: 'I migliori adesso' },
  browser: {
    all: 'Tutti', filterAria: 'Filtra per paese', more: (n) => `+${n} paesi`, fewer: 'Meno paesi', sort: 'Ordina',
    sortFame: 'Più famosi', sortScore: 'Condizioni migliori', sortWind: 'Più vento adesso', sortFcst: 'Più ore di vento (3 giorni)', sortWarm: 'Acqua più calda', sortName: 'Nome',
    count: (s, t) => `${s} spot su ${t}`, showMore: (n) => `Mostra altri ${n} spot`, showMorePlain: 'Mostra altri', empty: 'Nessuno spot qui.',
  },
  card: { open: (n) => `Apri ${n}`, favoriteAria: (n) => `Aggiungi ${n} ai preferiti`, favorite: 'Salva', favorited: 'Salvato', wind: 'Vento', gust: 'Raffica', waves: 'Onde', tide: 'Marea', flat: 'piatto' },
  quality: { epic: 'Epico', good: 'Buono', fair: 'Discreto', poor: 'Scarso', storm: 'Pericoloso' },
  detail: {
    crumbsAria: 'Ti trovi qui', sceneNote: (t) => `Illustrazione delle condizioni alle ${t} (ora locale): il colore indica l’intensità del vento e la freccia dove soffia.`, mapLink: 'Vedi sulla mappa',
    nowTitle: 'Adesso allo spot', from: (d) => `da ${d}`, gusts: (g) => `raffiche a ${g}`, spread: (a, b) => `modelli: ${a}–${b} nodi`, air: 'Aria', water: 'Acqua', waves: 'Onde', wavesValue: (h, p) => `${h} · ${p}`, flat: 'Acqua piatta',
    dirFit: { good: 'Direzione buona per lo spot', ok: 'Direzione accettabile', bad: 'Direzione sfavorevole per lo spot', unknown: 'Direzione' },
    kiteSize: 'Kite consigliato', kiteSizeNote: 'Per un rider di 75 kg con un kite da freestyle. Se pesi meno, un kite più piccolo; se pesi di più, uno più grande.',
    tideTitle: 'Marea', tideRising: 'Crescente', tideFalling: 'Calante', tideHigh: 'Alta marea', tideLow: 'Bassa marea', tideRange: (x) => `escursione di ${x} nelle prossime 24 h`,
    tideNote: 'Marea dal modello oceanico (Open-Meteo, risoluzione ~8 km). Utile per pianificare, non per navigare: consulta la tavola di marea ufficiale del porto più vicino.',
    noTide: 'Nessuna marea significativa qui (lago, fiume o mare chiuso).',
    scoreTitle: 'Punteggio WindView',
    hoursTitle: 'Ora per ora', hoursNote: 'Prossime 48 ore nell’ora locale dello spot. Le ore notturne sono attenuate.',
    hourWind: 'Vento', hourGust: 'Raffica', hourWave: 'Onda', hourTide: 'Marea', hourRain: 'Pioggia', rainChance: (p) => `${p} di probabilità di pioggia`,
    daysTitle: 'Prossimi giorni', daysNote: 'Vento medio nelle ore di luce, raffica più forte e ore con vento tra 14 e 35 nodi.', today: 'oggi',
    rideHours: (n) => (n === 1 ? '1 h di vento' : `${n} h di vento`),
    aboutTitle: 'Informazioni sullo spot', goodDirs: 'Direzioni buone', season: 'Stagione del vento', waterType: 'Acqua', sports: 'Sport', level: 'Livello',
    unavailable: 'Le previsioni per questo spot non sono disponibili al momento. Riprova tra qualche minuto.',
    h1Kicker: 'Previsioni vento',
    sumNow: (n, w, d, g) => `Adesso a ${n}: ${w} da ${d.toLowerCase()}, raffiche fino a ${g}.`,
    sumToday: (a, b, p) => `Oggi il vento resta tra 14 e 35 nodi dalle ${a} alle ${b}, con un massimo di ${p}.`,
    sumTodayLight: (p) => `Per il resto della giornata il vento non supera ${p}.`,
    sumTomorrow: (w, d, h) => `Domani: in media ${w} da ${d.toLowerCase()}, ${h ? `con ${h} ore di vento tra 14 e 35 nodi` : 'senza ore di vento tra 14 e 35 nodi'}.`,
  },
  water: { ocean: 'Mare', lagoon: 'Laguna', lake: 'Lago', river: 'Fiume' },
  sports: { kite: 'Kitesurf', wind: 'Windsurf', wing: 'Wingfoil' },
  level: { beginner: 'Principiante', intermediate: 'Intermedio', advanced: 'Avanzato' },
  compass: { N: 'N', NE: 'NE', E: 'E', SE: 'SE', S: 'S', SW: 'SO', W: 'O', NW: 'NO' },
  compassFull: { N: 'Nord', NE: 'Nord-est', E: 'Est', SE: 'Sud-est', S: 'Sud', SW: 'Sud-ovest', W: 'Ovest', NW: 'Nord-ovest' },
  scale: { title: 'Forza del vento (nodi)', calm: 'Calma', light: 'Debole', moderate: 'Moderato', good: 'Buono', strong: 'Forte', veryStrong: 'Molto forte', extreme: 'Estremo' },
  explain: {
    night: 'Allo spot adesso è notte.', offSeason: (s) => `Fuori dalla stagione del vento (${s}).`,
    calm: 'Troppo poco vento per uscire.', light: (x) => `Vento leggero (${x}): va bene per wing o foil, con il kite serve una vela grande.`,
    ideal: (x) => `Vento perfetto (${x}).`, strong: (x) => `Vento forte (${x}): kite piccolo e solo per rider esperti.`,
    storm: 'Temporale o vento estremo: non entrare in acqua.',
    gusty: 'Vento molto rafficato.', dirGood: 'È la direzione che funziona in questo spot.', dirBad: 'La direzione non è buona per questo spot (vento da terra o schermato).',
    rain: 'Sta piovendo adesso.', fog: 'La nebbia riduce la visibilità.', fcst: (n) => `${n} h di buon vento previste nei prossimi 3 giorni.`,
  },
  advertise: {
    metaTitle: 'Fai pubblicità su WindView', metaDescription: 'Scuole di kite, alloggi, ristoranti e negozi: raggiungi chi controlla il vento del tuo spot.',
    eyebrow: 'Per scuole, alloggi, ristoranti e negozi', title: 'Fai pubblicità su WindView',
    lede: 'Chi apre WindView sta decidendo dove e quando uscire in acqua. Raggiungilo sulla pagina del tuo spot.',
    points: [
      ['Sulla pagina del tuo spot', 'La tua attività appare a chi controlla vento, marea e previsioni di quello spot.'],
      ['Il pubblico giusto', 'Kitesurfisti, windsurfisti e appassionati di wingfoil da tutto il mondo, in 7 lingue.'],
      ['Facile iniziare', 'Una scheda con nome, descrizione, offerta e link per prenotare o per WhatsApp. La prepariamo noi.'],
    ],
    sampleLabel: 'Scheda di esempio', sampleKind: 'Scuola', sampleName: 'La tua scuola di kite', sampleText: 'Corsi per principianti, downwind e noleggio attrezzatura.', sampleOffer: '10% di sconto per chi arriva da WindView',
    launch: 'Stiamo partendo ora: condizioni speciali per i primi partner.',
    cta: 'Scrivici su WhatsApp', noContact: 'Presto potrai contattarci da qui.',
    waMessage: (spot) => `Ciao! Mi interessa pubblicizzare la mia attività${spot ? ` a ${spot}` : ''}.`,
    spotCardEyebrow: 'Pubblicità qui', spotCardTitle: (n) => `La tua attività davanti a chi sta per uscire in acqua a ${n}`,
    spotCardText: 'Scuole di kite, alloggi, ristoranti, negozi e noleggi: chi apre questa pagina sta pianificando la prossima sessione. Sii la sua prima scelta.', spotCardCta: 'Voglio apparire qui', spotCardMore: 'Come funziona',
    footerLink: 'Pubblicità su WindView',
  },
  partners: { label: 'Partner', title: (n) => `Dove dormire, mangiare e imparare a ${n}`, kinds: { school: 'Scuola', stay: 'Alloggio', food: 'Ristorante', rental: 'Noleggio', shop: 'Negozio' }, whatsapp: 'WhatsApp', site: 'Sito web' },
  share: {
    button: 'Condividi su WhatsApp', invite: 'Condividi WindView con un amico',
    home: (url) => `Vento, onde e marea in diretta negli spot di kite di tutto il mondo: ${url}`,
    spot: (n, w, url) => `${n} adesso: ${w}. Previsioni ora per ora e marea su WindView: ${url}`,
  },
  updated: (d) => `Previsioni aggiornate il ${d}`,
  search: { eyebrow: 'Ricerca', results: (n, q) => `${n} ${n === 1 ? 'risultato' : 'risultati'} per «${q}»`, empty: 'Nessuno spot trovato. Prova con un paese, una regione o parte del nome dello spot.' },
  favorites: { eyebrow: 'I tuoi spot', title: 'Preferiti', lede: 'Gli spot che hai segnato con la stella. Per ora vengono salvati solo in questo browser.', empty: 'Ancora nessun preferito. Tocca la stella di uno spot per salvarlo qui.' },
  notFound: { eyebrow: 'Pagina non trovata', title: 'Questo spot è sparito all’orizzonte', lede: 'L’indirizzo potrebbe essere cambiato o lo spot non è più in elenco. Torna alla panoramica e scegli un continente.', cta: 'Vedi tutti gli spot' },
  footer: {
    data: 'Vento: Open-Meteo. Onde, temperatura dell’acqua e marea: Open-Meteo Marine. I valori provengono da modelli di previsione, non da stazioni sullo spot.',
    safety: 'Kitesurf, windsurf e wingfoil comportano rischi. Verifica le condizioni sul posto, rispetta le regole locali e non uscire mai da solo con vento da terra.',
    follow: 'Segui WindView su Instagram',
  },
  scene: { local: 'LOCALE', windFrom: (d) => `Vento da ${d.toLowerCase()}` },
  wmo: {
    0: 'Sereno', 1: 'Quasi sereno', 2: 'Parzialmente nuvoloso', 3: 'Coperto', 45: 'Nebbia', 48: 'Nebbia gelata',
    51: 'Pioviggine debole', 53: 'Pioviggine', 55: 'Pioviggine forte', 56: 'Pioviggine gelata', 57: 'Pioviggine gelata',
    61: 'Pioggia debole', 63: 'Pioggia', 65: 'Pioggia forte', 66: 'Pioggia gelata', 67: 'Pioggia gelata',
    71: 'Neve debole', 73: 'Nevica', 75: 'Neve forte', 77: 'Neve granulosa', 80: 'Rovesci', 81: 'Rovesci', 82: 'Rovesci forti',
    85: 'Rovesci di neve', 86: 'Forti nevicate', 95: 'Temporale', 96: 'Temporale con grandine', 99: 'Temporale con grandine',
  },
};

const ja: Dict = {
  meta: {
    siteTitle: 'WindView：世界のカイトサーフィンスポットの風・波・潮',
    siteDescription: '数百のカイトサーフィン、ウインドサーフィン、ウイングフォイルのスポットで、現在の風・突風・風向・波・潮をチェック。1時間ごとの予報と、今いちばん良いスポットのランキング。',
    continentTitle: (c) => `${c}のカイトサーフィンスポット：現在の風`,
    continentDescription: (c) => `${c}のカイトサーフィン、ウインドサーフィン、ウイングフォイルのスポットの風・突風・波・潮を国別に表示。1時間ごとの予報付き。`,
    spotTitle: (n) => `${n}の風予報：今日の風・突風・潮`,
    spotDescription: (n, c) => `${n}（${c}）の現在の風：ノット、突風、風向、波、潮、おすすめのカイトサイズ、今後数日間の1時間ごとの予報。`,
    favoritesTitle: 'お気に入り', searchTitle: '検索', notFoundTitle: 'ページが見つかりません',
  },
  continents: { sul: '南アメリカ', norte: '北アメリカ・カリブ海', europa: 'ヨーロッパ', asia: 'アジア', oceania: 'オセアニア', africa: 'アフリカ' },
  nav: { home: 'WindView ホーム', overview: '概要', favorites: 'お気に入り', searchPlaceholder: 'スポットや国を検索', continentsAria: '大陸', language: '言語' },
  common: {
    inSeason: '風のシーズン', offSeason: 'シーズンオフ',
    spots: () => 'スポット', countries: () => 'か国',
    loadingSpots: 'スポットを読み込み中…', loadingSpot: 'スポットを読み込み中…', loading: '読み込み中…', searching: '検索中…',
    loadError: 'スポットを読み込めませんでした。ページを再読み込みしてもう一度お試しください。',
    kn: 'ノット', night: '夜', icon: '定番',
  },
  home: {
    eyebrow: (n, c) => `${n}スポット・${c}か国`,
    title: '今、風が吹いている場所',
    lede: '大陸を選ぶと各スポットの風を確認でき、国で絞り込んで突風・風向・波・潮を比較できます。',
    windyNow: (n, k) => `現在${k}ノット以上：${n}か所`, upTo: (x) => `最大${x}`, bestNow: '今いちばん', windiestNow: '今いちばん風が強い', score: (n) => `スコア ${n}`,
    noneNow: '現在、コンディションの良いスポットはありません。',
    rankingEyebrow: '世界ランキング', rankingTitle: '今いちばん良いコンディション',
    rankingNote: '風の強さ（理想は16〜25ノット）、スポットに合った風向、突風、天気を組み合わせた0〜100のスコア。日中のスポットのみ。',
  },
  continent: { eyebrow: '大陸', lede: (n, c) => `${c}のカイトサーフィン、ウインドサーフィン、ウイングフォイルのスポット${n}か所。`, bestNow: '今いちばん' },
  browser: {
    all: 'すべて', filterAria: '国で絞り込む', more: (n) => `+${n}か国`, fewer: '国を減らす', sort: '並べ替え',
    sortFame: '有名な順', sortScore: 'コンディション順', sortWind: '現在の風が強い順', sortFcst: '風のある時間が多い順（3日間）', sortWarm: '水温が高い順', sortName: '名前',
    count: (s, t) => `全${t}スポット中${s}スポット`, showMore: (n) => `さらに${n}スポットを表示`, showMorePlain: 'もっと見る', empty: 'ここにはスポットがありません。',
  },
  card: { open: (n) => `${n}を開く`, favoriteAria: (n) => `${n}をお気に入りに追加`, favorite: '保存', favorited: '保存済み', wind: '風', gust: '突風', waves: '波', tide: '潮', flat: 'フラット' },
  quality: { epic: '最高', good: '良い', fair: 'まずまず', poor: 'いまいち', storm: '危険' },
  detail: {
    crumbsAria: '現在地', sceneNote: (t) => `${t}（現地時間）のコンディションのイメージ：色は風の強さ、矢印は風の吹く方向を示します。`, mapLink: '地図で見る',
    nowTitle: '現在のスポット', from: (d) => `${d}の風`, gusts: (g) => `突風 ${g}`, spread: (a, b) => `モデル: ${a}〜${b}ノット`, air: '気温', water: '水温', waves: '波', wavesValue: (h, p) => `${h} · ${p}`, flat: 'フラット',
    dirFit: { good: 'このスポットに良い風向', ok: '乗れる風向', bad: 'このスポットに向かない風向', unknown: '風向' },
    kiteSize: 'おすすめのカイト', kiteSizeNote: '体重75kgのライダーがフリースタイルカイトを使う場合。軽い人は小さめ、重い人は大きめを。',
    tideTitle: '潮', tideRising: '上げ潮', tideFalling: '下げ潮', tideHigh: '満潮', tideLow: '干潮', tideRange: (x) => `今後24時間の潮位差 ${x}`,
    tideNote: '海洋モデル（Open-Meteo、解像度約8km）による潮位。計画用であり航海用ではありません。最寄りの港の公式潮汐表を確認してください。',
    noTide: 'ここでは目立った潮の満ち引きはありません（湖、川、または閉鎖海域）。',
    scoreTitle: 'WindViewスコア',
    hoursTitle: '1時間ごと', hoursNote: 'スポットの現地時間で今後48時間。夜間は薄く表示されます。',
    hourWind: '風', hourGust: '突風', hourWave: '波', hourTide: '潮', hourRain: '雨', rainChance: (p) => `降水確率 ${p}`,
    daysTitle: '今後数日', daysNote: '日中の平均風速、最大突風、14〜35ノットの風が吹く時間。', today: '今日',
    rideHours: (n) => `風あり ${n}時間`,
    aboutTitle: 'スポットについて', goodDirs: '良い風向', season: '風のシーズン', waterType: '水域', sports: 'スポーツ', level: 'レベル',
    unavailable: 'このスポットの予報は現在利用できません。数分後にもう一度お試しください。',
    h1Kicker: '風予報',
    sumNow: (n, w, d, g) => `${n}の現在の風：${d}の風${w}、突風${g}。`,
    sumToday: (a, b, p) => `今日は${a}時から${b}時まで14〜35ノットの風が続き、最大${p}。`,
    sumTodayLight: (p) => `今日はこの後、風は最大${p}までです。`,
    sumTomorrow: (w, d, h) => `明日は${d}の風が平均${w}、${h ? `14〜35ノットの風が${h}時間` : '14〜35ノットの風が吹く時間はありません'}。`,
  },
  water: { ocean: '海', lagoon: 'ラグーン', lake: '湖', river: '川' },
  sports: { kite: 'カイトサーフィン', wind: 'ウインドサーフィン', wing: 'ウイングフォイル' },
  level: { beginner: '初級', intermediate: '中級', advanced: '上級' },
  compass: { N: '北', NE: '北東', E: '東', SE: '南東', S: '南', SW: '南西', W: '西', NW: '北西' },
  compassFull: { N: '北', NE: '北東', E: '東', SE: '南東', S: '南', SW: '南西', W: '西', NW: '北西' },
  scale: { title: '風の強さ（ノット）', calm: '無風', light: '弱い', moderate: 'やや弱い', good: 'ちょうどいい', strong: '強い', veryStrong: 'とても強い', extreme: '危険' },
  explain: {
    night: 'スポットは現在夜です。', offSeason: (s) => `風のシーズン外です（${s}）。`,
    calm: '乗るには風が弱すぎます。', light: (x) => `微風（${x}）：ウイングやフォイル向き。カイトなら大きいサイズが必要です。`,
    ideal: (x) => `ちょうど良い風（${x}）。`, strong: (x) => `強風（${x}）：小さいカイトで、経験者のみ。`,
    storm: '雷雨または猛烈な風：水に入らないでください。',
    gusty: '風の息がとても強い（ガスティ）。', dirGood: 'このスポットに合った風向です。', dirBad: 'このスポットには向かない風向です（オフショアか、風が遮られている可能性）。',
    rain: '現在雨が降っています。', fog: '霧で視界が悪くなっています。', fcst: (n) => `今後3日間で良い風が${n}時間予報されています。`,
  },
  advertise: {
    metaTitle: 'WindViewに広告を掲載', metaDescription: 'カイトスクール・宿・レストラン・ショップの皆さまへ。あなたのスポットの風をチェックする人に届けましょう。',
    eyebrow: 'スクール・宿・レストラン・ショップの皆さまへ', title: 'WindViewに広告を掲載',
    lede: 'WindViewを開く人は、どこで・いつ乗るかを決めようとしています。スポットのページでその人たちに届けましょう。',
    points: [
      ['スポットのページに表示', 'そのスポットの風・潮・予報を見ている人に、あなたのお店が表示されます。'],
      ['ぴったりの利用者', '世界中のカイトサーファー、ウインドサーファー、ウイングフォイラー。7言語に対応。'],
      ['かんたんに始められる', '名前・紹介文・特典・予約やWhatsAppへのリンクを載せたカード。作成はこちらで行います。'],
    ],
    sampleLabel: 'カードの例', sampleKind: 'スクール', sampleName: 'あなたのカイトスクール', sampleText: '初心者レッスン、ダウンウインド、ギアレンタル。', sampleOffer: 'WindViewからの方は10%オフ',
    launch: 'サービス開始直後につき、最初のパートナーには特別条件をご用意しています。',
    cta: 'WhatsAppで問い合わせる', noContact: 'まもなくこちらからお問い合わせいただけます。',
    waMessage: (spot) => `こんにちは。${spot ? `${spot}で` : ''}広告の掲載に興味があります。`,
    spotCardEyebrow: '広告募集中', spotCardTitle: (n) => `${n}で乗る人に、あなたのお店を届けよう`,
    spotCardText: 'カイトスクール、宿、レストラン、ショップ、レンタル。このページを見ている人は次のセッションを計画中です。最初の選択肢になりましょう。', spotCardCta: '広告を掲載する', spotCardMore: '詳しく見る',
    footerLink: 'WindViewに広告を掲載',
  },
  partners: { label: 'パートナー', title: (n) => `${n}の宿・食事・スクール`, kinds: { school: 'スクール', stay: '宿泊', food: 'レストラン', rental: 'レンタル', shop: 'ショップ' }, whatsapp: 'WhatsApp', site: 'ウェブサイト' },
  share: {
    button: 'WhatsAppで共有', invite: '友だちにWindViewをシェア',
    home: (url) => `世界のカイトスポットの風・波・潮をリアルタイムで：${url}`,
    spot: (n, w, url) => `${n}の現在の風：${w}。1時間ごとの予報と潮はWindViewで：${url}`,
  },
  updated: (d) => `予報更新：${d}`,
  search: { eyebrow: '検索', results: (n, q) => `「${q}」の検索結果 ${n}件`, empty: 'スポットが見つかりません。国名、地域名、またはスポット名の一部で試してください。' },
  favorites: { eyebrow: 'あなたのスポット', title: 'お気に入り', lede: '星を付けたスポットです。現在はこのブラウザにのみ保存されます。', empty: 'お気に入りはまだありません。スポットの星をタップするとここに保存されます。' },
  notFound: { eyebrow: 'ページが見つかりません', title: 'このスポットは沖に流されてしまいました', lede: 'アドレスが変更されたか、スポットがリストから外れた可能性があります。概要に戻って大陸を選んでください。', cta: 'すべてのスポットを見る' },
  footer: {
    data: '風：Open-Meteo。波、水温、潮：Open-Meteo Marine。数値は予報モデルによるもので、スポットの観測所のデータではありません。',
    safety: 'カイトサーフィン、ウインドサーフィン、ウイングフォイルには危険が伴います。現地でコンディションを確認し、ローカルルールを守り、オフショアの風のときは決して一人で乗らないでください。',
    follow: 'InstagramでWindViewをフォロー',
  },
  scene: { local: '現地', windFrom: (d) => `${d}の風` },
  wmo: {
    0: '快晴', 1: 'ほぼ晴れ', 2: '晴れ時々曇り', 3: '曇り', 45: '霧', 48: '着氷性の霧',
    51: '弱い霧雨', 53: '霧雨', 55: '強い霧雨', 56: '着氷性の霧雨', 57: '着氷性の霧雨',
    61: '弱い雨', 63: '雨', 65: '強い雨', 66: '着氷性の雨', 67: '着氷性の雨',
    71: '弱い雪', 73: '雪', 75: '強い雪', 77: '霧雪', 80: 'にわか雨', 81: 'にわか雨', 82: '強いにわか雨',
    85: 'にわか雪', 86: '強いにわか雪', 95: '雷雨', 96: 'ひょうを伴う雷雨', 99: 'ひょうを伴う雷雨',
  },
};

export const DICTS: Record<Locale, Dict> = { pt, en, es, fr, de, it, ja };
export const getDict = (lang: Locale): Dict => DICTS[lang];
