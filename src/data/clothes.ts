export type Slot = 'top' | 'bottom' | 'shoes' | 'acc';
export type Occasion = 'fiesta' | 'entrevista' | 'viaje' | 'baile' | 'cena' | 'invierno';

export interface Item { id: string; slot: Slot; es: string; hy: string; color: string; price: number; tags: Occasion[]; colorEs: string }

export const CLOTHES: Item[] = [
  { id: 'top-rosa', slot: 'top', es: 'el jersey rosa', hy: 'վարդագույն սվիտեր', color: '#f9a8d4', colorEs: 'rosa', price: 20, tags: ['invierno', 'viaje'] },
  { id: 'camisa-blanca', slot: 'top', es: 'la camisa blanca', hy: 'սպիտակ վերնաշապիկ', color: '#ffffff', colorEs: 'blanco', price: 25, tags: ['entrevista', 'cena'] },
  { id: 'top-brillante', slot: 'top', es: 'el top brillante dorado', hy: 'փայլուն ոսկեգույն թոփ', color: '#f5c542', colorEs: 'dorado', price: 40, tags: ['fiesta', 'baile'] },
  { id: 'sudadera-azul', slot: 'top', es: 'la sudadera azul', hy: 'կապույտ հուդի', color: '#7dc8f5', colorEs: 'azul', price: 30, tags: ['viaje', 'baile'] },
  { id: 'abrigo-lila', slot: 'top', es: 'el abrigo lila', hy: 'բաց մանուշակագույն վերարկու', color: '#c4b5fd', colorEs: 'lila', price: 60, tags: ['invierno', 'viaje'] },
  { id: 'chaqueta-negra', slot: 'top', es: 'la chaqueta negra', hy: 'սև բաճկոն', color: '#1f1f2e', colorEs: 'negro', price: 55, tags: ['entrevista', 'cena'] },
  { id: 'blusa-roja', slot: 'top', es: 'la blusa roja con volantes', hy: 'կարմիր բլուզ ծալքերով', color: '#ef4444', colorEs: 'rojo', price: 45, tags: ['baile', 'fiesta'] },
  { id: 'falda-lila', slot: 'bottom', es: 'la falda lila', hy: 'բաց մանուշակագույն կիսաշրջազգեստ', color: '#c084fc', colorEs: 'lila', price: 20, tags: ['fiesta', 'cena'] },
  { id: 'vaqueros', slot: 'bottom', es: 'los vaqueros', hy: 'ջինսե տաբատ', color: '#3b82f6', colorEs: 'azul', price: 25, tags: ['viaje', 'invierno'] },
  { id: 'pantalon-negro', slot: 'bottom', es: 'los pantalones negros', hy: 'սև տաբատ', color: '#27272a', colorEs: 'negro', price: 35, tags: ['entrevista', 'cena'] },
  { id: 'falda-flamenca', slot: 'bottom', es: 'la falda de flamenco', hy: 'ֆլամենկոյի կիսաշրջազգեստ', color: '#dc2626', colorEs: 'rojo', price: 70, tags: ['baile'] },
  { id: 'leggings', slot: 'bottom', es: 'las mallas deportivas', hy: 'սպորտային տաբատ', color: '#6d28d9', colorEs: 'morado', price: 25, tags: ['baile', 'viaje'] },
  { id: 'falda-dorada', slot: 'bottom', es: 'la falda dorada', hy: 'ոսկեգույն կիսաշրջազգեստ', color: '#eab308', colorEs: 'dorado', price: 50, tags: ['fiesta', 'cena'] },
  { id: 'botas-blancas', slot: 'shoes', es: 'las botas blancas', hy: 'սպիտակ երկարաճիտ կոշիկներ', color: '#f8fafc', colorEs: 'blanco', price: 30, tags: ['invierno', 'fiesta'] },
  { id: 'zapatillas', slot: 'shoes', es: 'las zapatillas', hy: 'սպորտային կոշիկներ', color: '#f472b6', colorEs: 'rosa', price: 25, tags: ['viaje', 'baile'] },
  { id: 'tacones', slot: 'shoes', es: 'los zapatos de tacón', hy: 'բարձրակրունկ կոշիկներ', color: '#111827', colorEs: 'negro', price: 45, tags: ['cena', 'fiesta', 'entrevista'] },
  { id: 'zapatos-baile', slot: 'shoes', es: 'los zapatos de baile', hy: 'պարի կոշիկներ', color: '#b91c1c', colorEs: 'rojo', price: 40, tags: ['baile'] },
  { id: 'botas-nieve', slot: 'shoes', es: 'las botas de nieve', hy: 'ձմեռային կոշիկներ', color: '#78350f', colorEs: 'marrón', price: 50, tags: ['invierno', 'viaje'] },
  { id: 'ninguno', slot: 'acc', es: 'sin accesorio', hy: 'առանց աքսեսուարի', color: 'transparent', colorEs: '', price: 0, tags: ['entrevista', 'baile'] },
  { id: 'bufanda', slot: 'acc', es: 'la bufanda', hy: 'շարֆ', color: '#f472b6', colorEs: 'rosa', price: 15, tags: ['invierno', 'viaje'] },
  { id: 'collar', slot: 'acc', es: 'el collar de perlas', hy: 'մարգարիտե վզնոց', color: '#f8fafc', colorEs: 'blanco', price: 35, tags: ['cena', 'fiesta', 'entrevista'] },
  { id: 'gorro', slot: 'acc', es: 'el gorro de lana', hy: 'բրդյա գլխարկ', color: '#a78bfa', colorEs: 'lila', price: 15, tags: ['invierno'] },
  { id: 'flor', slot: 'acc', es: 'la flor en el pelo', hy: 'ծաղիկ մազերին', color: '#ef4444', colorEs: 'rojo', price: 20, tags: ['baile', 'fiesta'] },
  { id: 'gafas', slot: 'acc', es: 'las gafas de sol', hy: 'արևային ակնոց', color: '#111827', colorEs: 'negro', price: 25, tags: ['viaje'] },
  { id: 'corona', slot: 'acc', es: 'la corona brillante', hy: 'փայլուն թագ', color: '#f5c542', colorEs: 'dorado', price: 80, tags: ['fiesta'] },
];

export const OCCASIONS: { id: Occasion; es: string; hy: string; icon: string }[] = [
  { id: 'fiesta', es: 'Una fiesta', hy: 'Խնջույք', icon: '🎉' },
  { id: 'entrevista', es: 'Una entrevista', hy: 'Հարցազրույց', icon: '💼' },
  { id: 'viaje', es: 'Un viaje', hy: 'Ճամփորդություն', icon: '🧳' },
  { id: 'baile', es: 'Una competición de baile', hy: 'Պարային մրցույթ', icon: '💃' },
  { id: 'cena', es: 'Una cena elegante', hy: 'Էլեգանտ ընթրիք', icon: '🍷' },
  { id: 'invierno', es: 'Un día de invierno', hy: 'Ձմեռային օր', icon: '❄️' },
];

export const HAIR_STYLES = [
  { es: 'el pelo largo', hy: 'երկար մազեր' },
  { es: 'la coleta', hy: 'պոչիկ' },
  { es: 'el moño', hy: 'փունջ' },
  { es: 'el pelo rizado', hy: 'գանգուր մազեր' },
];
export const HAIR_COLORS = ['#4a2c2a', '#1c1917', '#a16207', '#7c2d12', '#e879f9'];

export const ROOM_ITEMS = [
  { id: 'cama', es: 'la cama', hy: 'մահճակալ', icon: '🛏️', price: 0 },
  { id: 'lampara', es: 'la lámpara', hy: 'լամպ', icon: '🪔', price: 0 },
  { id: 'arbol', es: 'el árbol de Navidad', hy: 'տոնածառ', icon: '🎄', price: 60 },
  { id: 'piano', es: 'el piano', hy: 'դաշնամուր', icon: '🎹', price: 120 },
  { id: 'planta', es: 'la planta', hy: 'բույս', icon: '🪴', price: 20 },
  { id: 'gato', es: 'el gato', hy: 'կատու', icon: '🐈', price: 90 },
  { id: 'libros', es: 'los libros', hy: 'գրքեր', icon: '📚', price: 25 },
  { id: 'espejo', es: 'el espejo', hy: 'հայելի', icon: '🪞', price: 35 },
  { id: 'guitarra', es: 'la guitarra', hy: 'կիթառ', icon: '🎸', price: 70 },
  { id: 'osito', es: 'el osito de peluche', hy: 'փափուկ արջուկ', icon: '🧸', price: 30 },
  { id: 'globo', es: 'el globo terráqueo', hy: 'գլոբուս', icon: '🌍', price: 40 },
  { id: 'regalos', es: 'los regalos', hy: 'նվերներ', icon: '🎁', price: 30 },
  { id: 'muneco', es: 'el muñeco de nieve', hy: 'ձնեմարդ', icon: '⛄', price: 45 },
  { id: 'cuadro', es: 'el cuadro', hy: 'նկար', icon: '🖼️', price: 50 },
  { id: 'trofeo', es: 'el trofeo de baile', hy: 'պարի գավաթ', icon: '🏆', price: 150 },
  { id: 'velas', es: 'las velas', hy: 'մոմեր', icon: '🕯️', price: 15 },
];
