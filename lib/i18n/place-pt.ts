// "no Preá", "em Jericoacoara", "na Taíba": Portuguese needs the right preposition (with or without
// the article) before each place name. Rules by the first word, plus the exceptions locals use.
import type { Spot } from '../types';

const OVERRIDES: Record<string, string> = {
  prea: 'no Preá', guriu: 'no Guriú', cumbuco: 'no Cumbuco', taiba: 'na Taíba', lagoinha: 'na Lagoinha',
  cassino: 'no Cassino', guincho: 'no Guincho', 'fonte-da-telha': 'na Fonte da Telha', fuseta: 'na Fuseta',
  'rio-barra-pepe': 'na Barra da Tijuca', 'cabo-frio-pero': 'em Cabo Frio', 'buzios-rasa': 'em Búzios',
  'vitoria-camburi': 'em Vitória', 'sao-luis-calhau': 'em São Luís', 'guaiba-ipanema': 'no Guaíba',
  'sal-santa-maria': 'em Santa Maria, na Ilha do Sal', 'sal-kite-beach': 'na Kite Beach, na Ilha do Sal',
  'sal-ponta-preta': 'na Ponta Preta, na Ilha do Sal', 'boa-vista-sal-rei': 'em Sal Rei', bilene: 'na Lagoa de Bilene',
  tramandai: 'em Tramandaí', ilhabela: 'em Ilhabela', 'costa-teguise': 'em Costa Teguise', 'punta-chame': 'em Punta Chame',
};

const FEMININE = /^(lagoa|laguna|lagune|ilha|isla|isola|île|praia|playa|plage|baía|bahía|represa|ria|ponta|punta|costa)\b/i;
const MASCULINE = /^(lago|lake|cabo|delta|dique|embalse)\b/i;

/** "no Preá", "em Jericoacoara", "na Lagoa do Cauípe"… */
export function inPlacePt(spot: Pick<Spot, 'id' | 'name'>): string {
  if (OVERRIDES[spot.id]) return OVERRIDES[spot.id];
  const name = spot.name.replace(/\s*\(.*?\)\s*/g, ' ').trim();
  if (FEMININE.test(name)) return `na ${name}`;
  if (MASCULINE.test(name)) return `no ${name}`;
  return `em ${name}`;
}
