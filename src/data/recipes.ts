// Kitchen data: ingredient catalogue, tools and 21 recipes built from interactive steps.
export interface Ing { id: string; es: string; bare: string; hy: string; icon: string; wash?: boolean; place: 'nevera' | 'despensa' }
export const INGREDIENTS: Record<string, Ing> = Object.fromEntries(([
  ['huevos', 'los huevos', 'huevos', 'ձվեր', '🥚', 0, 'nevera'],
  ['patatas', 'las patatas', 'patatas', 'կարտոֆիլ', '🥔', 1, 'despensa'],
  ['cebolla', 'la cebolla', 'cebolla', 'սոխ', '🧅', 0, 'despensa'],
  ['aceite', 'el aceite de oliva', 'aceite', 'ձիթապտղի յուղ', '🫒', 0, 'despensa'],
  ['sal', 'la sal', 'sal', 'աղ', '🧂', 0, 'despensa'],
  ['arroz', 'el arroz', 'arroz', 'բրինձ', '🍚', 0, 'despensa'],
  ['pimiento', 'el pimiento', 'pimiento', 'բիբար', '🫑', 1, 'nevera'],
  ['tomates', 'los tomates', 'tomate', 'լոլիկներ', '🍅', 1, 'nevera'],
  ['guisantes', 'los guisantes', 'guisantes', 'ոլոռ', '🫛', 1, 'nevera'],
  ['gambas', 'las gambas', 'gambas', 'ծովախեցգետիններ', '🦐', 1, 'nevera'],
  ['harina', 'la harina', 'harina', 'ալյուր', '🌾', 0, 'despensa'],
  ['levadura', 'la levadura', 'levadura', 'խմորիչ', '🧫', 0, 'despensa'],
  ['queso', 'el queso', 'queso', 'պանիր', '🧀', 0, 'nevera'],
  ['albahaca', 'la albahaca', 'albahaca', 'ռեհան', '🌿', 1, 'nevera'],
  ['lechuga', 'la lechuga', 'lechuga', 'հազար', '🥬', 1, 'nevera'],
  ['pepino', 'el pepino', 'pepino', 'վարունգ', '🥒', 1, 'nevera'],
  ['zanahoria', 'la zanahoria', 'zanahoria', 'գազար', '🥕', 1, 'nevera'],
  ['chocolate', 'el chocolate', 'chocolate', 'շոկոլադ', '🍫', 0, 'despensa'],
  ['azucar', 'el azúcar', 'azúcar', 'շաքար', '🍬', 0, 'despensa'],
  ['mantequilla', 'la mantequilla', 'mantequilla', 'կարագ', '🧈', 0, 'nevera'],
  ['leche', 'la leche', 'leche', 'կաթ', '🥛', 0, 'nevera'],
  ['canela', 'la canela', 'canela', 'դարչին', '🟤', 0, 'despensa'],
  ['pasta', 'la pasta', 'pasta', 'մակարոն', '🍝', 0, 'despensa'],
  ['ajo', 'el ajo', 'ajo', 'սխտոր', '🧄', 0, 'despensa'],
  ['pan', 'el pan', 'pan', 'հաց', '🥖', 0, 'despensa'],
  ['jamon', 'el jamón', 'jamón', 'խոզապուխտ', '🥓', 0, 'nevera'],
  ['fresas', 'las fresas', 'fresas', 'ելակ', '🍓', 1, 'nevera'],
  ['platano', 'el plátano', 'plátano', 'բանան', '🍌', 0, 'despensa'],
  ['miel', 'la miel', 'miel', 'մեղր', '🍯', 0, 'despensa'],
  ['nueces', 'las nueces', 'nueces', 'ընկույզ', '🌰', 0, 'despensa'],
  ['nata', 'la nata', 'nata', 'սերուցք', '🍦', 0, 'nevera'],
  ['naranja', 'la naranja', 'naranja', 'նարինջ', '🍊', 1, 'nevera'],
  ['aguacate', 'el aguacate', 'aguacate', 'ավոկադո', '🥑', 0, 'nevera'],
  ['limon', 'el limón', 'limón', 'կիտրոն', '🍋', 1, 'nevera'],
  ['manzana', 'la manzana', 'manzana', 'խնձոր', '🍎', 1, 'nevera'],
  ['kiwi', 'el kiwi', 'kiwi', 'կիվի', '🥝', 1, 'nevera'],
  ['uvas', 'las uvas', 'uvas', 'խաղող', '🍇', 1, 'nevera'],
  ['vainilla', 'la vainilla', 'vainilla', 'վանիլ', '🌼', 0, 'despensa'],
  ['agua', 'el agua', 'agua', 'ջուր', '💧', 0, 'despensa'],
  ['fruta-confitada', 'la fruta confitada', 'fruta confitada', 'շաքարած մրգեր', '🍒', 0, 'despensa'],
  ['pollo', 'el pollo', 'pollo', 'հավի միս', '🍗', 1, 'nevera'],
] as [string, string, string, string, string, number, Ing['place']][]).map(([id, es, bare, hy, icon, w, place]) => [id, { id, es, bare, hy, icon, wash: !!w, place }]));

export const TOOLS: Record<string, { es: string; hy: string; icon: string }> = {
  sarten: { es: 'la sartén', hy: 'թավա', icon: '🍳' },
  olla: { es: 'la olla', hy: 'կաթսա', icon: '🍲' },
  bol: { es: 'el bol', hy: 'աման', icon: '🥣' },
  batidora: { es: 'la batidora', hy: 'հարիչ', icon: '🌀' },
  cuchillo: { es: 'el cuchillo', hy: 'դանակ', icon: '🔪' },
  molde: { es: 'el molde', hy: 'կաղապար', icon: '🫕' },
  bandeja: { es: 'la bandeja del horno', hy: 'ջեռոցի սկուտեղ', icon: '🟫' },
  rodillo: { es: 'el rodillo', hy: 'գրտնակ', icon: '🪵' },
  vaso: { es: 'el vaso', hy: 'բաժակ', icon: '🥤' },
  plato: { es: 'el plato', hy: 'ափսե', icon: '🍽️' },
};

export type Step =
  | { t: 'wash'; items: string[] }
  | { t: 'cut'; item: string; times?: number; verb?: 'corta' | 'pela' | 'ralla' }
  | { t: 'tool'; tool: string }
  | { t: 'add'; item: string; n: number; unit: 'cucharada' | 'cucharadita' | 'vaso' | 'gramos' | 'unidad' | 'pizca' }
  | { t: 'mix'; n?: number; es?: string; hy?: string }
  | { t: 'oven'; temp: number; min: number }
  | { t: 'stove'; min: number; es?: string; hy?: string }
  | { t: 'fridge'; min: number }
  | { t: 'decorate'; toppings: string[] }
  | { t: 'serve' };

export interface Recipe { id: string; es: string; hy: string; icon: string; level: 1 | 2 | 3; ingredients: string[]; steps: Step[]; time: number; category: string }

export const RECIPES: Recipe[] = [
  { id: 'tortilla', es: 'Tortilla española', hy: 'Իսպանական ձվածեղ', icon: '🥘', level: 2, time: 150, category: 'plato', ingredients: ['huevos', 'patatas', 'cebolla', 'aceite', 'sal'],
    steps: [{ t: 'wash', items: ['patatas'] }, { t: 'cut', item: 'patatas', verb: 'pela', times: 3 }, { t: 'cut', item: 'patatas', times: 5 }, { t: 'cut', item: 'cebolla', times: 4 }, { t: 'tool', tool: 'sarten' }, { t: 'add', item: 'aceite', n: 3, unit: 'cucharada' }, { t: 'stove', min: 15, es: 'Fríe las patatas y la cebolla a fuego lento.', hy: 'Տապակիր կարտոֆիլն ու սոխը թույլ կրակի վրա։' }, { t: 'tool', tool: 'bol' }, { t: 'mix', n: 6, es: 'Bate los huevos con la sal y añade las patatas.', hy: 'Հարիր ձվերն աղով և ավելացրու կարտոֆիլը։' }, { t: 'stove', min: 5, es: 'Cuaja la tortilla y dale la vuelta con un plato.', hy: 'Եփիր ձվածեղը և ափսեով շրջիր այն։' }, { t: 'serve' }] },
  { id: 'paella', es: 'Paella de verduras', hy: 'Բանջարեղենով պաելյա', icon: '🥘', level: 3, time: 180, category: 'plato', ingredients: ['arroz', 'pimiento', 'tomates', 'guisantes', 'aceite', 'sal', 'agua'],
    steps: [{ t: 'wash', items: ['pimiento', 'tomates', 'guisantes'] }, { t: 'cut', item: 'pimiento', times: 4 }, { t: 'cut', item: 'tomates', verb: 'ralla', times: 4 }, { t: 'tool', tool: 'sarten' }, { t: 'add', item: 'aceite', n: 4, unit: 'cucharada' }, { t: 'stove', min: 5, es: 'Sofríe las verduras.', hy: 'Թեթև տապակիր բանջարեղենը։' }, { t: 'add', item: 'arroz', n: 300, unit: 'gramos' }, { t: 'add', item: 'agua', n: 3, unit: 'vaso' }, { t: 'stove', min: 18, es: 'Cocina el arroz sin removerlo.', hy: 'Եփիր բրինձն առանց խառնելու։' }, { t: 'decorate', toppings: ['limon'] }, { t: 'serve' }] },
  { id: 'pizza', es: 'Pizza margarita', hy: 'Պիցցա Մարգարիտա', icon: '🍕', level: 2, time: 160, category: 'plato', ingredients: ['harina', 'levadura', 'agua', 'tomates', 'queso', 'albahaca', 'aceite'],
    steps: [{ t: 'tool', tool: 'bol' }, { t: 'add', item: 'harina', n: 400, unit: 'gramos' }, { t: 'add', item: 'levadura', n: 1, unit: 'cucharadita' }, { t: 'add', item: 'agua', n: 1, unit: 'vaso' }, { t: 'mix', n: 8, es: 'Amasa la masa durante diez minutos.', hy: 'Շաղախիր խմորը տասը րոպե։' }, { t: 'tool', tool: 'rodillo' }, { t: 'wash', items: ['tomates', 'albahaca'] }, { t: 'cut', item: 'tomates', times: 4 }, { t: 'cut', item: 'queso', times: 3 }, { t: 'tool', tool: 'bandeja' }, { t: 'oven', temp: 220, min: 12 }, { t: 'decorate', toppings: ['albahaca', 'aceite'] }, { t: 'serve' }] },
  { id: 'ensalada', es: 'Ensalada mixta', hy: 'Խառը աղցան', icon: '🥗', level: 1, time: 100, category: 'plato', ingredients: ['lechuga', 'tomates', 'pepino', 'zanahoria', 'aceite', 'sal'],
    steps: [{ t: 'wash', items: ['lechuga', 'tomates', 'pepino', 'zanahoria'] }, { t: 'cut', item: 'lechuga', times: 3 }, { t: 'cut', item: 'tomates', times: 4 }, { t: 'cut', item: 'pepino', times: 4 }, { t: 'cut', item: 'zanahoria', verb: 'ralla', times: 3 }, { t: 'tool', tool: 'bol' }, { t: 'add', item: 'aceite', n: 2, unit: 'cucharada' }, { t: 'add', item: 'sal', n: 1, unit: 'pizca' }, { t: 'mix', n: 5 }, { t: 'serve' }] },
  { id: 'tarta', es: 'Tarta de chocolate', hy: 'Շոկոլադե տորթ', icon: '🎂', level: 3, time: 180, category: 'postre', ingredients: ['harina', 'chocolate', 'azucar', 'huevos', 'mantequilla', 'levadura', 'fresas', 'nata'],
    steps: [{ t: 'tool', tool: 'bol' }, { t: 'add', item: 'mantequilla', n: 100, unit: 'gramos' }, { t: 'add', item: 'azucar', n: 2, unit: 'cucharada' }, { t: 'add', item: 'huevos', n: 3, unit: 'unidad' }, { t: 'mix', n: 6, es: 'Bate la mantequilla, el azúcar y los huevos.', hy: 'Հարիր կարագը, շաքարը և ձվերը։' }, { t: 'add', item: 'harina', n: 200, unit: 'gramos' }, { t: 'add', item: 'chocolate', n: 150, unit: 'gramos' }, { t: 'mix', n: 6 }, { t: 'tool', tool: 'molde' }, { t: 'oven', temp: 180, min: 35 }, { t: 'wash', items: ['fresas'] }, { t: 'decorate', toppings: ['fresas', 'nata', 'chocolate'] }, { t: 'serve' }] },
  { id: 'galletas', es: 'Galletas de Navidad', hy: 'Ծննդյան թխվածքաբլիթներ', icon: '🍪', level: 2, time: 150, category: 'navidad', ingredients: ['harina', 'mantequilla', 'azucar', 'huevos', 'canela', 'miel'],
    steps: [{ t: 'tool', tool: 'bol' }, { t: 'add', item: 'harina', n: 200, unit: 'gramos' }, { t: 'add', item: 'mantequilla', n: 100, unit: 'gramos' }, { t: 'add', item: 'azucar', n: 3, unit: 'cucharada' }, { t: 'add', item: 'huevos', n: 1, unit: 'unidad' }, { t: 'add', item: 'canela', n: 1, unit: 'cucharadita' }, { t: 'mix', n: 8, es: 'Amasa bien la masa.', hy: 'Լավ շաղախիր խմորը։' }, { t: 'tool', tool: 'rodillo' }, { t: 'tool', tool: 'bandeja' }, { t: 'oven', temp: 180, min: 12 }, { t: 'decorate', toppings: ['miel', 'azucar'] }, { t: 'serve' }] },
  { id: 'crepes', es: 'Crepes con fresas', hy: 'Բլինչիկներ ելակով', icon: '🥞', level: 2, time: 130, category: 'postre', ingredients: ['harina', 'leche', 'huevos', 'mantequilla', 'fresas', 'chocolate'],
    steps: [{ t: 'tool', tool: 'bol' }, { t: 'add', item: 'harina', n: 125, unit: 'gramos' }, { t: 'add', item: 'leche', n: 2, unit: 'vaso' }, { t: 'add', item: 'huevos', n: 2, unit: 'unidad' }, { t: 'mix', n: 8 }, { t: 'tool', tool: 'sarten' }, { t: 'add', item: 'mantequilla', n: 1, unit: 'cucharadita' }, { t: 'stove', min: 2, es: 'Echa un poco de masa en la sartén y dale la vuelta.', hy: 'Մի քիչ խմոր լցրու թավայի մեջ և շրջիր։' }, { t: 'wash', items: ['fresas'] }, { t: 'cut', item: 'fresas', times: 4 }, { t: 'decorate', toppings: ['fresas', 'chocolate'] }, { t: 'serve' }] },
  { id: 'pasta', es: 'Pasta con tomate', hy: 'Մակարոն լոլիկով', icon: '🍝', level: 1, time: 120, category: 'plato', ingredients: ['pasta', 'tomates', 'ajo', 'aceite', 'sal', 'queso', 'agua'],
    steps: [{ t: 'tool', tool: 'olla' }, { t: 'add', item: 'agua', n: 4, unit: 'vaso' }, { t: 'add', item: 'sal', n: 1, unit: 'pizca' }, { t: 'stove', min: 10, es: 'Cuece la pasta en agua hirviendo.', hy: 'Եփիր մակարոնը եռացող ջրում։' }, { t: 'wash', items: ['tomates'] }, { t: 'cut', item: 'tomates', times: 4 }, { t: 'cut', item: 'ajo', verb: 'pela', times: 2 }, { t: 'tool', tool: 'sarten' }, { t: 'stove', min: 8, es: 'Haz la salsa con el ajo y los tomates.', hy: 'Պատրաստիր սոուսը սխտորով և լոլիկով։' }, { t: 'mix', n: 4 }, { t: 'decorate', toppings: ['queso'] }, { t: 'serve' }] },
  { id: 'sopa', es: 'Sopa de verduras', hy: 'Բանջարեղենային ապուր', icon: '🍲', level: 1, time: 130, category: 'plato', ingredients: ['zanahoria', 'patatas', 'cebolla', 'guisantes', 'agua', 'sal'],
    steps: [{ t: 'wash', items: ['zanahoria', 'patatas', 'guisantes'] }, { t: 'cut', item: 'zanahoria', verb: 'pela', times: 2 }, { t: 'cut', item: 'zanahoria', times: 4 }, { t: 'cut', item: 'patatas', times: 4 }, { t: 'cut', item: 'cebolla', times: 3 }, { t: 'tool', tool: 'olla' }, { t: 'add', item: 'agua', n: 5, unit: 'vaso' }, { t: 'stove', min: 25, es: 'Cocina las verduras a fuego medio.', hy: 'Եփիր բանջարեղենը միջին կրակի վրա։' }, { t: 'add', item: 'sal', n: 1, unit: 'pizca' }, { t: 'serve' }] },
  { id: 'bocadillo', es: 'Bocadillo de jamón y queso', hy: 'Բուտերբրոդ խոզապուխտով և պանրով', icon: '🥪', level: 1, time: 80, category: 'plato', ingredients: ['pan', 'jamon', 'queso', 'tomates', 'aceite'],
    steps: [{ t: 'tool', tool: 'cuchillo' }, { t: 'cut', item: 'pan', times: 1 }, { t: 'wash', items: ['tomates'] }, { t: 'cut', item: 'tomates', times: 3 }, { t: 'add', item: 'aceite', n: 1, unit: 'cucharadita' }, { t: 'cut', item: 'queso', times: 3 }, { t: 'decorate', toppings: ['jamon', 'queso', 'tomates'] }, { t: 'serve' }] },
  { id: 'batido', es: 'Batido de fresa', hy: 'Ելակի կոկտեյլ', icon: '🥤', level: 1, time: 70, category: 'bebida', ingredients: ['fresas', 'leche', 'miel', 'platano'],
    steps: [{ t: 'wash', items: ['fresas'] }, { t: 'cut', item: 'fresas', times: 3 }, { t: 'cut', item: 'platano', verb: 'pela', times: 1 }, { t: 'tool', tool: 'batidora' }, { t: 'add', item: 'leche', n: 1, unit: 'vaso' }, { t: 'add', item: 'miel', n: 1, unit: 'cucharada' }, { t: 'mix', n: 6, es: 'Bate todo durante un minuto.', hy: 'Հարիր ամեն ինչ մեկ րոպե։' }, { t: 'tool', tool: 'vaso' }, { t: 'decorate', toppings: ['fresas'] }, { t: 'serve' }] },
  { id: 'brownies', es: 'Brownies', hy: 'Բրաունի', icon: '🟫', level: 2, time: 150, category: 'postre', ingredients: ['chocolate', 'mantequilla', 'azucar', 'huevos', 'harina', 'nueces'],
    steps: [{ t: 'tool', tool: 'olla' }, { t: 'add', item: 'chocolate', n: 200, unit: 'gramos' }, { t: 'add', item: 'mantequilla', n: 150, unit: 'gramos' }, { t: 'stove', min: 3, es: 'Derrite el chocolate con la mantequilla al baño maría.', hy: 'Հալեցրու շոկոլադը կարագի հետ ջրային բաղնիքում։' }, { t: 'tool', tool: 'bol' }, { t: 'add', item: 'azucar', n: 4, unit: 'cucharada' }, { t: 'add', item: 'huevos', n: 3, unit: 'unidad' }, { t: 'add', item: 'harina', n: 100, unit: 'gramos' }, { t: 'mix', n: 6 }, { t: 'cut', item: 'nueces', times: 3 }, { t: 'tool', tool: 'molde' }, { t: 'oven', temp: 180, min: 25 }, { t: 'serve' }] },
  { id: 'churros', es: 'Churros con chocolate', hy: 'Չուրոս շոկոլադով', icon: '🥨', level: 3, time: 170, category: 'postre', ingredients: ['harina', 'agua', 'sal', 'aceite', 'azucar', 'chocolate', 'leche'],
    steps: [{ t: 'tool', tool: 'olla' }, { t: 'add', item: 'agua', n: 1, unit: 'vaso' }, { t: 'add', item: 'sal', n: 1, unit: 'pizca' }, { t: 'stove', min: 3, es: 'Calienta el agua hasta que hierva.', hy: 'Տաքացրու ջուրը մինչև եռա։' }, { t: 'add', item: 'harina', n: 150, unit: 'gramos' }, { t: 'mix', n: 7, es: 'Mezcla rápido hasta tener una masa.', hy: 'Արագ խառնիր մինչև խմոր ստացվի։' }, { t: 'tool', tool: 'sarten' }, { t: 'add', item: 'aceite', n: 5, unit: 'cucharada' }, { t: 'stove', min: 4, es: 'Fríe los churros hasta que estén dorados.', hy: 'Տապակիր չուրոսը մինչև ոսկեգույն դառնա։' }, { t: 'decorate', toppings: ['azucar'] }, { t: 'tool', tool: 'olla' }, { t: 'stove', min: 5, es: 'Calienta la leche con el chocolate.', hy: 'Տաքացրու կաթը շոկոլադով։' }, { t: 'serve' }] },
  { id: 'pan-tomate', es: 'Desayuno: pan con tomate', hy: 'Նախաճաշ՝ հաց լոլիկով', icon: '🍞', level: 1, time: 70, category: 'desayuno', ingredients: ['pan', 'tomates', 'aceite', 'sal', 'ajo'],
    steps: [{ t: 'cut', item: 'pan', times: 2 }, { t: 'tool', tool: 'bandeja' }, { t: 'oven', temp: 200, min: 3 }, { t: 'wash', items: ['tomates'] }, { t: 'cut', item: 'tomates', verb: 'ralla', times: 3 }, { t: 'add', item: 'aceite', n: 2, unit: 'cucharada' }, { t: 'add', item: 'sal', n: 1, unit: 'pizca' }, { t: 'serve' }] },
  { id: 'tortitas', es: 'Desayuno: tortitas con miel', hy: 'Նախաճաշ՝ փափուկ բլիթներ մեղրով', icon: '🥞', level: 1, time: 110, category: 'desayuno', ingredients: ['harina', 'leche', 'huevos', 'azucar', 'levadura', 'miel', 'platano'],
    steps: [{ t: 'tool', tool: 'bol' }, { t: 'add', item: 'harina', n: 150, unit: 'gramos' }, { t: 'add', item: 'leche', n: 1, unit: 'vaso' }, { t: 'add', item: 'huevos', n: 1, unit: 'unidad' }, { t: 'add', item: 'levadura', n: 1, unit: 'cucharadita' }, { t: 'mix', n: 6 }, { t: 'tool', tool: 'sarten' }, { t: 'stove', min: 3, es: 'Cocina las tortitas por los dos lados.', hy: 'Եփիր բլիթները երկու կողմից։' }, { t: 'cut', item: 'platano', times: 4 }, { t: 'decorate', toppings: ['miel', 'platano'] }, { t: 'serve' }] },
  { id: 'roscon', es: 'Postre de Navidad: roscón de Reyes', hy: 'Ծննդյան աղանդեր՝ Թագավորների կարկանդակ', icon: '🍩', level: 3, time: 200, category: 'navidad', ingredients: ['harina', 'leche', 'huevos', 'azucar', 'mantequilla', 'levadura', 'naranja', 'fruta-confitada'],
    steps: [{ t: 'tool', tool: 'bol' }, { t: 'add', item: 'harina', n: 500, unit: 'gramos' }, { t: 'add', item: 'leche', n: 1, unit: 'vaso' }, { t: 'add', item: 'huevos', n: 2, unit: 'unidad' }, { t: 'add', item: 'azucar', n: 4, unit: 'cucharada' }, { t: 'add', item: 'levadura', n: 2, unit: 'cucharadita' }, { t: 'wash', items: ['naranja'] }, { t: 'cut', item: 'naranja', verb: 'ralla', times: 3 }, { t: 'mix', n: 10, es: 'Amasa y deja reposar la masa dos horas.', hy: 'Շաղախիր և թող խմորը հանգստանա երկու ժամ։' }, { t: 'tool', tool: 'bandeja' }, { t: 'oven', temp: 180, min: 20 }, { t: 'decorate', toppings: ['fruta-confitada', 'azucar'] }, { t: 'serve' }] },
  { id: 'gazpacho', es: 'Gazpacho andaluz', hy: 'Անդալուզյան գասպաչո', icon: '🍅', level: 2, time: 110, category: 'plato', ingredients: ['tomates', 'pepino', 'pimiento', 'ajo', 'aceite', 'sal', 'pan'],
    steps: [{ t: 'wash', items: ['tomates', 'pepino', 'pimiento'] }, { t: 'cut', item: 'tomates', times: 4 }, { t: 'cut', item: 'pepino', verb: 'pela', times: 2 }, { t: 'cut', item: 'pimiento', times: 3 }, { t: 'tool', tool: 'batidora' }, { t: 'add', item: 'aceite', n: 4, unit: 'cucharada' }, { t: 'add', item: 'sal', n: 1, unit: 'pizca' }, { t: 'mix', n: 6, es: 'Tritura todo hasta que quede fino.', hy: 'Մանրացրու ամեն ինչ մինչև նուրբ դառնա։' }, { t: 'fridge', min: 60 }, { t: 'serve' }] },
  { id: 'guacamole', es: 'Guacamole', hy: 'Գուակամոլե', icon: '🥑', level: 1, time: 90, category: 'plato', ingredients: ['aguacate', 'tomates', 'cebolla', 'limon', 'sal'],
    steps: [{ t: 'cut', item: 'aguacate', verb: 'pela', times: 2 }, { t: 'wash', items: ['tomates', 'limon'] }, { t: 'cut', item: 'tomates', times: 4 }, { t: 'cut', item: 'cebolla', times: 4 }, { t: 'tool', tool: 'bol' }, { t: 'mix', n: 6, es: 'Machaca el aguacate y mezcla con todo.', hy: 'Ճզմիր ավոկադոն և խառնիր ամեն ինչի հետ։' }, { t: 'add', item: 'sal', n: 1, unit: 'pizca' }, { t: 'decorate', toppings: ['limon'] }, { t: 'serve' }] },
  { id: 'macedonia', es: 'Macedonia de frutas', hy: 'Մրգային աղցան', icon: '🍓', level: 1, time: 90, category: 'postre', ingredients: ['manzana', 'platano', 'fresas', 'kiwi', 'naranja', 'miel'],
    steps: [{ t: 'wash', items: ['manzana', 'fresas', 'kiwi', 'naranja'] }, { t: 'cut', item: 'kiwi', verb: 'pela', times: 2 }, { t: 'cut', item: 'manzana', times: 4 }, { t: 'cut', item: 'platano', times: 3 }, { t: 'cut', item: 'fresas', times: 3 }, { t: 'tool', tool: 'bol' }, { t: 'add', item: 'miel', n: 2, unit: 'cucharada' }, { t: 'mix', n: 4 }, { t: 'serve' }] },
  { id: 'chocolate-caliente', es: 'Chocolate caliente', hy: 'Տաք շոկոլադ', icon: '☕', level: 1, time: 80, category: 'bebida', ingredients: ['leche', 'chocolate', 'azucar', 'canela', 'nata'],
    steps: [{ t: 'tool', tool: 'olla' }, { t: 'add', item: 'leche', n: 2, unit: 'vaso' }, { t: 'add', item: 'chocolate', n: 100, unit: 'gramos' }, { t: 'add', item: 'azucar', n: 1, unit: 'cucharada' }, { t: 'stove', min: 6, es: 'Calienta y remueve sin parar.', hy: 'Տաքացրու և անդադար խառնիր։' }, { t: 'tool', tool: 'vaso' }, { t: 'decorate', toppings: ['nata', 'canela'] }, { t: 'serve' }] },
  { id: 'flan', es: 'Flan de huevo', hy: 'Ձվով ֆլան (կրեմ-կարամել)', icon: '🍮', level: 2, time: 150, category: 'postre', ingredients: ['huevos', 'leche', 'azucar', 'vainilla'],
    steps: [{ t: 'tool', tool: 'olla' }, { t: 'add', item: 'azucar', n: 4, unit: 'cucharada' }, { t: 'stove', min: 5, es: 'Haz caramelo con el azúcar.', hy: 'Շաքարից կարամել պատրաստիր։' }, { t: 'tool', tool: 'bol' }, { t: 'add', item: 'huevos', n: 4, unit: 'unidad' }, { t: 'add', item: 'leche', n: 2, unit: 'vaso' }, { t: 'add', item: 'vainilla', n: 1, unit: 'cucharadita' }, { t: 'mix', n: 6 }, { t: 'tool', tool: 'molde' }, { t: 'oven', temp: 170, min: 40 }, { t: 'fridge', min: 120 }, { t: 'serve' }] },
];

export const NUM_ES = ['cero', 'una', 'dos', 'tres', 'cuatro', 'cinco', 'seis', 'siete', 'ocho', 'nueve', 'diez'];
export const NUM_HY = ['զրո', 'մեկ', 'երկու', 'երեք', 'չորս', 'հինգ', 'վեց', 'յոթ', 'ութ', 'ինը', 'տասը'];

/** Armenian definite form: -ն after a vowel, -ը after a consonant. */
export function hyDef(w: string) { return /[աեէըիոօ]$|ու$/.test(w) ? w + 'ն' : w + 'ը'; }

export function stepText(s: Step, dishEs: string): { es: string; hy: string } {
  const I = (id: string) => INGREDIENTS[id];
  switch (s.t) {
    case 'wash': {
      const items = s.items.map(I);
      return { es: `Lava ${items.map((i) => i.es).join(', ').replace(/, ([^,]*)$/, ' y $1')}.`, hy: `Լվա ${items.map((i) => hyDef(i.hy)).join(', ')}։` };
    }
    case 'cut': {
      const i = I(s.item);
      const v = s.verb ?? 'corta';
      const hyV = { corta: 'Կտրատիր', pela: 'Կեղևահանիր', ralla: 'Քերիր' }[v];
      return { es: `${v[0].toUpperCase() + v.slice(1)} ${i.es}.`, hy: `${hyV} ${hyDef(i.hy)}։` };
    }
    case 'tool': {
      const t = TOOLS[s.tool];
      return { es: `Coge ${t.es}.`, hy: `Վերցրու ${hyDef(t.hy)}։` };
    }
    case 'add': {
      const i = I(s.item);
      if (s.unit === 'unidad') {
        const n = s.n === 1 ? 'un' : NUM_ES[s.n];
        return { es: `Añade ${n} ${s.n === 1 ? 'huevo' : i.bare}.`, hy: `Ավելացրու ${NUM_HY[s.n]} ձու։` };
      }
      if (s.unit === 'gramos') return { es: `Añade ${s.n} gramos de ${i.bare}.`, hy: `Ավելացրու ${s.n} գրամ ${i.hy}։` };
      if (s.unit === 'pizca') return { es: `Añade una pizca de ${i.bare}.`, hy: `Ավելացրու մի պտղունց ${i.hy}։` };
      const u = { cucharada: ['cucharada', 'cucharadas', 'ճաշի գդալ'], cucharadita: ['cucharadita', 'cucharaditas', 'թեյի գդալ'], vaso: ['vaso', 'vasos', 'բաժակ'] }[s.unit];
      const n = s.unit === 'vaso' ? (s.n === 1 ? 'un' : NUM_ES[s.n]) : NUM_ES[s.n];
      return { es: `Añade ${n} ${s.n === 1 ? u[0] : u[1]} de ${i.bare}.`, hy: `Ավելացրու ${NUM_HY[s.n]} ${u[2]} ${i.hy}։` };
    }
    case 'mix': return { es: s.es ?? 'Mezcla todos los ingredientes.', hy: s.hy ?? 'Խառնիր բոլոր բաղադրիչները։' };
    case 'oven': return { es: `Pon el horno a ${s.temp} grados y hornea ${s.min} minutos.`, hy: `Ջեռոցը միացրու ${s.temp} աստիճանի և թխիր ${s.min} րոպե։` };
    case 'stove': return { es: s.es ?? `Enciende el fuego y cocina ${s.min} minutos.`, hy: s.hy ?? `Միացրու կրակը և եփիր ${s.min} րոպե։` };
    case 'fridge': return { es: `Mételo en la nevera ${s.min >= 60 ? (s.min / 60 === 1 ? 'una hora' : `${s.min / 60} horas`) : `${s.min} minutos`}.`, hy: `Դիր սառնարանում ${s.min >= 60 ? s.min / 60 + ' ժամ' : s.min + ' րոպե'}։` };
    case 'decorate': {
      const ts = s.toppings.map(I);
      return { es: `Decora con ${ts.map((t) => t.bare).join(', ').replace(/, ([^,]*)$/, ' y $1')}.`, hy: `Զարդարիր՝ ${ts.map((t) => t.hy).join(', ')}։` };
    }
    case 'serve': return { es: 'Sirve el plato a los invitados.', hy: 'Մատուցիր ուտեստը հյուրերին։' };
  }
}
