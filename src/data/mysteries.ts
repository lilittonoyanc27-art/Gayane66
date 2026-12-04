// Detective cases. Witness statements use past tenses (indefinido, imperfecto, pluscuamperfecto).
export interface T { es: string; hy: string }
export interface MObject { id: string; icon: string; name: T; text: T; clue?: string; lock?: { type: 'code' | 'key'; code?: string; key?: string; hint: T }; gives?: string }
export interface Room { id: string; icon: string; name: T; objects: MObject[] }
export interface Witness { id: string; icon: string; name: string; role: T; statement: T[]; lie?: boolean }
export interface Case {
  id: string; icon: string; title: T; intro: T[]; rooms: Room[]; witnesses: Witness[];
  clues: Record<string, T>;
  cipher?: { prompt: T; encoded: string; answer: string; hint: T; clue: string };
  decision: { q: T; options: { t: T; good: boolean; result: T }[] };
  suspects: { id: string; name: string; icon: string }[];
  culprit: string;
  why: { q: T; options: T[]; answer: number };
  ending: { good: T; bad: T };
}

const t = (es: string, hy: string): T => ({ es, hy });

export const CASES: Case[] = [
  {
    id: 'collar', icon: '📿', title: t('El collar desaparecido', 'Անհետացած վզնոցը'),
    intro: [t('La abuela Rosa ha perdido su collar de perlas. Lo llevó a la fiesta de anoche.', 'Տատիկ Ռոզան կորցրել է իր մարգարտե վզնոցը։ Նա այն կրել էր երեկ երեկոյի խնջույքին։'),
      t('Esta mañana el collar no estaba en su caja. ¿Puedes ayudarla, detective Gayane?', 'Այս առավոտ վզնոցն իր տուփում չէր։ Կարո՞ղ ես օգնել նրան, խուզարկու Գայանե։')],
    rooms: [
      { id: 'salon', icon: '🛋️', name: t('El salón', 'Հյուրասենյակ'), objects: [
        { id: 'sofa', icon: '🛋️', name: t('el sofá', 'բազմոց'), text: t('Debajo del cojín hay una perla pequeña.', 'Բարձիկի տակ մի փոքր մարգարիտ կա։'), clue: 'perla' },
        { id: 'mesa', icon: '🍰', name: t('la mesa', 'սեղան'), text: t('Hay restos de tarta y tres tazas de té.', 'Տորթի մնացորդներ և թեյի երեք բաժակ կան։') },
        { id: 'ventana', icon: '🪟', name: t('la ventana', 'պատուհան'), text: t('La ventana está cerrada por dentro.', 'Պատուհանը ներսից փակ է։'), clue: 'ventana' },
      ] },
      { id: 'cocina', icon: '🍳', name: t('La cocina', 'Խոհանոց'), objects: [
        { id: 'basura', icon: '🗑️', name: t('la basura', 'աղբարկղ'), text: t('Hay una nota rota: «...lo escondí en el jardín para limpiarlo...»', 'Պատռված գրություն կա․ «...թաքցրի այգում, որպեսզի մաքրեմ...»'), clue: 'nota' },
        { id: 'cajon', icon: '🗄️', name: t('el cajón', 'դարակ'), text: t('Dentro hay un cepillo de dientes viejo y un producto para limpiar joyas.', 'Ներսում հին ատամի խոզանակ և զարդեր մաքրելու միջոց կա։'), clue: 'limpiador', lock: { type: 'code', code: '1950', hint: t('La abuela nació en 1950.', 'Տատիկը ծնվել է 1950-ին։') } },
      ] },
      { id: 'jardin', icon: '🌳', name: t('El jardín', 'Այգի'), objects: [
        { id: 'maceta', icon: '🪴', name: t('la maceta', 'ծաղկաման'), text: t('¡Dentro de la maceta está el collar, envuelto en un pañuelo!', 'Ծաղկամանի մեջ վզնոցն է՝ թաշկինակի մեջ փաթաթված։'), clue: 'collar', lock: { type: 'key', key: 'llave', hint: t('La maceta tiene una tapa con candado.', 'Ծաղկամանն ունի կողպեքով կափարիչ։') } },
        { id: 'banco', icon: '🪑', name: t('el banco', 'նստարան'), text: t('Encuentras una llave pequeña debajo del banco.', 'Նստարանի տակ փոքրիկ բանալի ես գտնում։'), gives: 'llave' },
      ] },
    ],
    witnesses: [
      { id: 'nieto', icon: '👦', name: 'Leo', role: t('el nieto', 'թոռը'), statement: [t('Anoche jugué a los videojuegos en mi habitación. No salí en toda la noche.', 'Երեկ երեկոյան համակարգչային խաղեր էի խաղում իմ սենյակում։ Ամբողջ գիշեր դուրս չեկա։')] },
      { id: 'vecina', icon: '👩‍🦳', name: 'Carmen', role: t('la vecina', 'հարևանուհին'), statement: [t('Vi a la señora Lola en el jardín muy temprano. Llevaba algo en la mano.', 'Շատ վաղ առավոտյան տեսա տիկին Լոլային այգում։ Ձեռքին ինչ-որ բան ուներ։'), t('Parecía tranquila, no nerviosa.', 'Հանգիստ էր թվում, ոչ թե անհանգիստ։')] },
      { id: 'lola', icon: '👩', name: 'Lola', role: t('la ayudante de la casa', 'տնային օգնականը'), statement: [t('Esta mañana limpié el salón. El collar estaba sucio de tarta y quise limpiarlo como sorpresa.', 'Այս առավոտ հյուրասենյակը մաքրեցի։ Վզնոցը տորթից կեղտոտվել էր, և ուզեցի մաքրել որպես անակնկալ։'), t('Lo dejé en el jardín para secarlo y luego lo olvidé.', 'Թողեցի այգում, որ չորանա, հետո մոռացա։')] },
    ],
    clues: { perla: t('Una perla del collar en el sofá', 'Վզնոցի մարգարիտը բազմոցին'), ventana: t('Nadie entró por la ventana', 'Ոչ ոք պատուհանից չի մտել'), nota: t('Una nota sobre limpiar algo en el jardín', 'Գրություն այգում ինչ-որ բան մաքրելու մասին'), limpiador: t('Producto para limpiar joyas', 'Զարդեր մաքրելու միջոց'), collar: t('¡El collar en la maceta!', 'Վզնոցը ծաղկամանում է'), codigo: t('Mensaje cifrado: «JARDÍN»', 'Ծածկագիր՝ «ԱՅԳԻ»') },
    cipher: { prompt: t('En la caja de la abuela hay un mensaje. Cada letra está una posición adelante (B=A).', 'Տատիկի տուփում հաղորդագրություն կա։ Յուրաքանչյուր տառ մեկ դիրք առաջ է (B=A)։'), encoded: 'KBSEJO', answer: 'JARDIN', hint: t('K→J, B→A, S→R...', 'K→J, B→A, S→R...'), clue: 'codigo' },
    decision: { q: t('Leo dice que no salió, pero hay barro en sus zapatillas. ¿Qué haces?', 'Լեոն ասում է, որ դուրս չի եկել, բայց նրա կոշիկներին ցեխ կա։ Ի՞նչ ես անում։'), options: [
      { t: t('Le pregunto con calma.', 'Հանգիստ հարցնում եմ։'), good: true, result: t('Leo confiesa: «Salí a buscar mi pelota, pero no vi el collar».', 'Լեոն խոստովանում է․ «Դուրս եկա գնդակս փնտրելու, բայց վզնոցը չտեսա»։') },
      { t: t('Lo acuso directamente.', 'Ուղղակի մեղադրում եմ։'), good: false, result: t('Leo se enfada y se va a su habitación. Pierdes tiempo.', 'Լեոն բարկանում է և գնում իր սենյակ։ Ժամանակ ես կորցնում։') },
    ] },
    suspects: [{ id: 'nieto', name: 'Leo', icon: '👦' }, { id: 'lola', name: 'Lola', icon: '👩' }, { id: 'vecina', name: 'Carmen', icon: '👩‍🦳' }],
    culprit: 'lola',
    why: { q: t('¿Por qué desapareció el collar?', 'Ինչո՞ւ անհետացավ վզնոցը։'), options: [t('Lola quiso limpiarlo y lo olvidó en el jardín.', 'Լոլան ուզեց մաքրել այն և մոռացավ այգում։'), t('Leo lo vendió.', 'Լեոն վաճառեց այն։'), t('Un ladrón entró por la ventana.', 'Գողը մտավ պատուհանից։')], answer: 0 },
    ending: { good: t('¡Caso resuelto! No fue un robo: fue un despiste. La abuela te da las gracias con un abrazo y un trozo de tarta.', 'Գործը լուծված է։ Գողություն չէր, այլ մոռացկոտություն։ Տատիկը շնորհակալություն է հայտնում գրկախառնությամբ և տորթի կտորով։'), bad: t('Esa no es la solución. Revisa las pistas: la nota, el limpiador y lo que vio la vecina.', 'Սա լուծումը չէ։ Վերանայիր հետքերը՝ գրությունը, մաքրող միջոցը և այն, ինչ տեսավ հարևանուհին։') },
  },
  {
    id: 'hotel', icon: '🏨', title: t('El misterio del hotel', 'Հյուրանոցի առեղծվածը'),
    intro: [t('En el Hotel Estrella, la cantante famosa Alba ha perdido su micrófono de oro antes del concierto.', '«Աստղ» հյուրանոցում հայտնի երգչուհի Ալբան համերգից առաջ կորցրել է իր ոսկե խոսափողը։'), t('El concierto empieza en dos horas. ¡Hay que encontrarlo!', 'Համերգը սկսվում է երկու ժամից։ Պետք է գտնել այն։')],
    rooms: [
      { id: 'recepcion', icon: '🛎️', name: t('La recepción', 'Ընդունարան'), objects: [
        { id: 'libro', icon: '📒', name: t('el libro de registro', 'գրանցման մատյան'), text: t('A las once, el señor Ruiz pidió la llave de la habitación 207, la de Alba.', 'Ժամը տասնմեկին պարոն Ռուիսը խնդրել էր 207 սենյակի բանալին՝ Ալբայի սենյակի։'), clue: 'registro' },
        { id: 'camara', icon: '📹', name: t('la cámara', 'տեսախցիկ'), text: t('La cámara del pasillo no funcionaba desde las diez.', 'Միջանցքի տեսախցիկը ժամը տասից չէր աշխատում։'), clue: 'camara' },
      ] },
      { id: 'hab207', icon: '🚪', name: t('Habitación 207', '207 սենյակ'), objects: [
        { id: 'maleta', icon: '🧳', name: t('la maleta', 'ճամպրուկ'), text: t('La maleta está abierta. Falta la funda del micrófono.', 'Ճամպրուկը բաց է։ Խոսափողի պատյանը բացակայում է։') },
        { id: 'papelera', icon: '🗑️', name: t('la papelera', 'աղբաման'), text: t('Hay un billete de tren a Valencia para esta noche, a nombre de Ruiz.', 'Այս երեկոյի համար Վալենսիա մեկնող գնացքի տոմս կա՝ Ռուիսի անունով։'), clue: 'billete' },
      ] },
      { id: 'almacen', icon: '📦', name: t('El almacén', 'Պահեստ'), objects: [
        { id: 'caja', icon: '📦', name: t('una caja grande', 'մեծ տուփ'), text: t('¡Dentro está el micrófono de oro con una etiqueta: «Para vender»!', 'Ներսում ոսկե խոսափողն է՝ «Վաճառքի համար» պիտակով։'), clue: 'microfono', lock: { type: 'code', code: '207', hint: t('El número de la habitación de Alba.', 'Ալբայի սենյակի համարը։') } },
        { id: 'abrigo', icon: '🧥', name: t('un abrigo gris', 'մոխրագույն վերարկու'), text: t('En el bolsillo hay una tarjeta: «Ruiz, mánager».', 'Գրպանում քարտ կա՝ «Ռուիս, մենեջեր»։'), clue: 'tarjeta' },
      ] },
    ],
    witnesses: [
      { id: 'ruiz', icon: '🕴️', name: 'Sr. Ruiz', role: t('el mánager', 'մենեջերը'), statement: [t('Estuve toda la mañana en la cafetería. No subí a la habitación.', 'Ամբողջ առավոտ սրճարանում էի։ Սենյակ չեմ բարձրացել։')], lie: true },
      { id: 'limpiadora', icon: '🧹', name: 'Rosa', role: t('la limpiadora', 'հավաքարարուհին'), statement: [t('Cuando limpiaba el pasillo, vi a un hombre con abrigo gris. Entró en el almacén.', 'Երբ միջանցքն էի մաքրում, տեսա մոխրագույն վերարկուով մի տղամարդու։ Մտավ պահեստ։')] },
      { id: 'camarero', icon: '🧑‍🍳', name: 'Tomás', role: t('el camarero', 'մատուցողը'), statement: [t('El señor Ruiz vino a la cafetería, pero solo diez minutos. Pidió un café y se fue.', 'Պարոն Ռուիսը եկավ սրճարան, բայց ընդամենը տասը րոպեով։ Սուրճ պատվիրեց և գնաց։')] },
    ],
    clues: { registro: t('Ruiz pidió la llave de la 207', 'Ռուիսը խնդրել էր 207-ի բանալին'), camara: t('La cámara no funcionaba', 'Տեսախցիկը չէր աշխատում'), billete: t('Billete de tren de Ruiz', 'Ռուիսի գնացքի տոմսը'), microfono: t('Micrófono «para vender»', 'Խոսափող «վաճառքի համար»'), tarjeta: t('Tarjeta de Ruiz en el abrigo gris', 'Ռուիսի քարտը մոխրագույն վերարկուում'), codigo: t('Mensaje: «ALMACEN»', 'Հաղորդագրություն՝ «ՊԱՀԵՍՏ»') },
    cipher: { prompt: t('Alba encontró este mensaje en su espejo. Está escrito al revés.', 'Ալբան այս հաղորդագրությունը գտավ իր հայելու վրա։ Գրված է հակառակ ուղղությամբ։'), encoded: 'NECAMLA', answer: 'ALMACEN', hint: t('Lee de derecha a izquierda.', 'Կարդա աջից ձախ։'), clue: 'codigo' },
    decision: { q: t('El camarero y Ruiz dicen cosas diferentes. ¿A quién crees?', 'Մատուցողն ու Ռուիսը տարբեր բաներ են ասում։ Ո՞ւմ ես հավատում։'), options: [
      { t: t('Al camarero: no tiene motivos para mentir.', 'Մատուցողին. ստելու պատճառ չունի։'), good: true, result: t('Correcto: Ruiz tuvo tiempo para subir a la habitación.', 'Ճիշտ է. Ռուիսը ժամանակ ուներ սենյակ բարձրանալու։') },
      { t: t('A Ruiz: es el mánager.', 'Ռուիսին. նա մենեջերն է։'), good: false, result: t('Hmm... pero sus palabras no coinciden con el registro.', 'Հմմ... բայց նրա խոսքերը չեն համընկնում մատյանի հետ։') },
    ] },
    suspects: [{ id: 'ruiz', name: 'Sr. Ruiz', icon: '🕴️' }, { id: 'limpiadora', name: 'Rosa', icon: '🧹' }, { id: 'camarero', name: 'Tomás', icon: '🧑‍🍳' }],
    culprit: 'ruiz',
    why: { q: t('¿Qué pensaba hacer Ruiz?', 'Ի՞նչ էր պատրաստվում անել Ռուիսը։'), options: [t('Vender el micrófono y escapar en tren a Valencia.', 'Վաճառել խոսափողը և գնացքով փախչել Վալենսիա։'), t('Limpiar el micrófono.', 'Մաքրել խոսափողը։'), t('Regalarlo a Alba.', 'Նվիրել Ալբային։')], answer: 0 },
    ending: { good: t('¡Bravo! Ruiz confesó. Alba cantó esa noche y te dedicó una canción.', 'Բրավո։ Ռուիսը խոստովանեց։ Ալբան այդ երեկո երգեց և քեզ նվիրեց մի երգ։'), bad: t('No es correcto. Compara lo que dijo Ruiz con lo que dijo el camarero.', 'Ճիշտ չէ։ Համեմատիր Ռուիսի և մատուցողի ասածները։') },
  },
  {
    id: 'carta', icon: '✉️', title: t('La carta secreta', 'Գաղտնի նամակը'),
    intro: [t('Gayane recibió una carta sin remitente: «Si quieres saber la verdad, ven a la biblioteca a las seis».', 'Գայանեն ստացավ առանց ուղարկողի նամակ․ «Եթե ուզում ես իմանալ ճշմարտությունը, եկ գրադարան ժամը վեցին»։'), t('¿Quién la escribió y qué quiere decir?', 'Ո՞վ է այն գրել և ի՞նչ է ուզում ասել։')],
    rooms: [
      { id: 'buzon', icon: '📮', name: t('El buzón', 'Փոստարկղ'), objects: [
        { id: 'sobre', icon: '✉️', name: t('el sobre', 'ծրար'), text: t('El sobre huele a vainilla y tiene una mancha de pintura azul.', 'Ծրարը վանիլի հոտ ունի և կապույտ ներկի բիծ։'), clue: 'pintura' },
        { id: 'sello', icon: '📯', name: t('el sello', 'նամականիշ'), text: t('El sello es de la oficina de correos de la academia de baile.', 'Նամականիշը պարի ակադեմիայի փոստային բաժանմունքից է։'), clue: 'sello' },
      ] },
      { id: 'biblioteca', icon: '📚', name: t('La biblioteca', 'Գրադարան'), objects: [
        { id: 'estanteria', icon: '📚', name: t('la estantería de arte', 'արվեստի գրադարակ'), text: t('Un libro sobre Frida Kahlo tiene una página marcada con un lazo rosa.', 'Ֆրիդա Կալոյի մասին գիրքը վարդագույն ժապավենով նշված էջ ունի։'), clue: 'lazo' },
        { id: 'mesa', icon: '🪑', name: t('la mesa del fondo', 'հետևի սեղան'), text: t('Hay un regalo con tu nombre. Está cerrado con candado de letras.', 'Քո անունով նվեր կա։ Փակված է տառային կողպեքով։'), lock: { type: 'code', code: 'ARTE', hint: t('Cuatro letras: lo que más le gusta a quien escribió la carta.', 'Չորս տառ՝ այն, ինչ ամենաշատն է սիրում նամակը գրողը։') }, clue: 'regalo' },
      ] },
      { id: 'academia', icon: '💃', name: t('La academia', 'Ակադեմիա'), objects: [
        { id: 'taquilla', icon: '🔐', name: t('la taquilla de Valentina', 'Վալենտինայի պահարան'), text: t('Hay pinceles con pintura azul y un perfume de vainilla.', 'Կապույտ ներկով վրձիններ և վանիլի օծանելիք կա։'), clue: 'pinceles' },
      ] },
    ],
    witnesses: [
      { id: 'valentina', icon: '👩‍🦰', name: 'Valentina', role: t('compañera de baile', 'պարընկերուհի'), statement: [t('Ayer pinté un cuadro en clase de arte. Luego fui a correos... bueno, no, fui a casa.', 'Երեկ արվեստի դասին նկար նկարեցի։ Հետո գնացի փոստ... այսինքն՝ ոչ, տուն գնացի։')] },
      { id: 'pablo', icon: '🧑', name: 'Pablo', role: t('amigo', 'ընկեր'), statement: [t('Yo no escribí nada. Ayer estuve jugando al fútbol toda la tarde.', 'Ես ոչինչ չեմ գրել։ Երեկ ամբողջ կեսօրից հետո ֆուտբոլ էի խաղում։')] },
      { id: 'bibliotecaria', icon: '👩‍💼', name: 'Sra. Gil', role: t('la bibliotecaria', 'գրադարանավարուհին'), statement: [t('Una chica pelirroja dejó un paquete en la mesa del fondo esta mañana.', 'Կարմրահեր մի աղջիկ այս առավոտ մի փաթեթ թողեց հետևի սեղանին։')] },
    ],
    clues: { pintura: t('Pintura azul en el sobre', 'Կապույտ ներկ ծրարի վրա'), sello: t('Enviada desde la academia', 'Ուղարկվել է ակադեմիայից'), lazo: t('Libro de arte con lazo rosa', 'Արվեստի գիրք վարդագույն ժապավենով'), regalo: t('Un regalo: un retrato tuyo pintado', 'Նվեր՝ քո նկարված դիմանկարը'), pinceles: t('Pinceles azules y perfume de vainilla', 'Կապույտ վրձիններ և վանիլի օծանելիք'), codigo: t('Mensaje: «AMIGA»', 'Հաղորդագրություն՝ «ԸՆԿԵՐՈՒՀԻ»') },
    cipher: { prompt: t('Al final de la carta hay números: 1-13-9-7-1. Cada número es una letra del alfabeto (A=1).', 'Նամակի վերջում թվեր կան՝ 1-13-9-7-1։ Յուրաքանչյուր թիվ այբուբենի տառ է (A=1)։'), encoded: '1-13-9-7-1', answer: 'AMIGA', hint: t('A=1, M=13, I=9, G=7.', 'A=1, M=13, I=9, G=7։'), clue: 'codigo' },
    decision: { q: t('Es la hora: ¿vas sola a la biblioteca a las seis o con Pablo?', 'Ժամն է՝ մենա՞կ ես գնում գրադարան ժամը վեցին, թե՞ Պաբլոյի հետ։'), options: [
      { t: t('Voy sola, como dice la carta.', 'Գնում եմ մենակ, ինչպես գրված է նամակում։'), good: true, result: t('Valentina aparece sonriendo: «¡Sorpresa!».', 'Վալենտինան հայտնվում է ժպտալով․ «Անակնկալ»։') },
      { t: t('Voy con Pablo.', 'Գնում եմ Պաբլոյի հետ։'), good: true, result: t('Valentina se pone roja, pero sonríe: «Bueno, ¡sorpresa para los dos!».', 'Վալենտինան կարմրում է, բայց ժպտում․ «Դե, անակնկալ երկուսիդ համար»։') },
    ] },
    suspects: [{ id: 'valentina', name: 'Valentina', icon: '👩‍🦰' }, { id: 'pablo', name: 'Pablo', icon: '🧑' }, { id: 'bibliotecaria', name: 'Sra. Gil', icon: '👩‍💼' }],
    culprit: 'valentina',
    why: { q: t('¿Por qué escribió la carta?', 'Ինչո՞ւ նա գրեց նամակը։'), options: [t('Quería darle un regalo y ser su amiga.', 'Ուզում էր նվեր տալ և դառնալ նրա ընկերուհին։'), t('Quería asustarla.', 'Ուզում էր վախեցնել նրան։'), t('Quería un libro.', 'Գիրք էր ուզում։')], answer: 0 },
    ending: { good: t('¡Lo descubriste! Valentina te pintó un retrato. Así empezó una gran amistad.', 'Բացահայտեցիր։ Վալենտինան քո դիմանկարն էր նկարել։ Այսպես սկսվեց մի մեծ ընկերություն։'), bad: t('No... ¿Quién pinta con azul y huele a vainilla?', 'Ոչ... Ո՞վ է նկարում կապույտով և վանիլի հոտ ունի։') },
  },
  {
    id: 'regalo', icon: '🎁', title: t('El regalo perdido', 'Կորած նվերը'),
    intro: [t('Es Nochebuena. El regalo para mamá ha desaparecido de debajo del árbol.', 'Սուրբ Ծննդյան նախօրեն է։ Մայրիկի նվերը անհետացել է տոնածառի տակից։'), t('Tienes que encontrarlo antes de la cena.', 'Պետք է գտնես այն մինչև ընթրիքը։')],
    rooms: [
      { id: 'salon', icon: '🎄', name: t('El salón', 'Հյուրասենյակ'), objects: [
        { id: 'arbol', icon: '🎄', name: t('el árbol', 'տոնածառ'), text: t('Hay papel de regalo roto y pelos blancos.', 'Պատռված փաթեթավորման թուղթ և սպիտակ մազեր կան։'), clue: 'pelos' },
        { id: 'chimenea', icon: '🔥', name: t('la chimenea', 'բուխարի'), text: t('Los calcetines están colgados. En uno hay una nota: «Busca donde duerme quien maúlla».', 'Գուլպաները կախված են։ Մեկում գրություն կա․ «Փնտրիր այնտեղ, որտեղ քնում է նա, ով մլավում է»։'), clue: 'nota' },
      ] },
      { id: 'dormitorio', icon: '🛏️', name: t('El dormitorio', 'Ննջասենյակ'), objects: [
        { id: 'cama', icon: '🛏️', name: t('debajo de la cama', 'մահճակալի տակ'), text: t('Solo hay zapatillas y polvo.', 'Միայն հողաթափեր և փոշի կա։') },
        { id: 'cesta', icon: '🧺', name: t('la cesta del gato', 'կատվի զամբյուղ'), text: t('¡El gato Copo está durmiendo encima del regalo!', 'Փաթիլ կատուն քնած է նվերի վրա։'), clue: 'regalo' },
      ] },
    ],
    witnesses: [
      { id: 'hermano', icon: '👦', name: 'Leo', role: t('el hermano', 'եղբայրը'), statement: [t('Vi a Copo jugando con el lazo rojo. Luego se fue corriendo.', 'Տեսա Փաթիլին կարմիր ժապավենի հետ խաղալիս։ Հետո վազելով գնաց։')] },
      { id: 'papa', icon: '👨', name: 'Papá', role: t('el padre', 'հայրը'), statement: [t('Yo estuve cocinando toda la tarde. No he tocado los regalos.', 'Ես ամբողջ կեսօրից հետո ճաշ էի եփում։ Նվերներին չեմ դիպել։')] },
    ],
    clues: { pelos: t('Pelos blancos junto al árbol', 'Սպիտակ մազեր տոնածառի մոտ'), nota: t('«Donde duerme quien maúlla»', '«Որտեղ քնում է մլավողը»'), regalo: t('¡El regalo en la cesta del gato!', 'Նվերը կատվի զամբյուղում է'), codigo: t('Mensaje: «GATO»', 'Հաղորդագրություն՝ «ԿԱՏՈՒ»') },
    cipher: { prompt: t('Ordena las letras: T - O - G - A', 'Դասավորիր տառերը՝ T - O - G - A'), encoded: 'TOGA', answer: 'GATO', hint: t('Es un animal que dice «miau».', 'Կենդանի է, որ ասում է «մյաու»։'), clue: 'codigo' },
    decision: { q: t('El gato está durmiendo encima del regalo. ¿Qué haces?', 'Կատուն քնած է նվերի վրա։ Ի՞նչ ես անում։'), options: [
      { t: t('Le doy una golosina para que se mueva.', 'Նրան մի համեղ բան եմ տալիս, որ տեղից շարժվի։'), good: true, result: t('Copo se levanta feliz y puedes coger el regalo.', 'Փաթիլը ուրախ վեր է կենում, և դու կարող ես վերցնել նվերը։') },
      { t: t('Lo cojo rápido.', 'Արագ վերցնում եմ։'), good: false, result: t('Copo se asusta y rompe un poco más el papel...', 'Փաթիլը վախենում է և թուղթն ավելի է պատռում...') },
    ] },
    suspects: [{ id: 'gato', name: 'Copo (el gato)', icon: '🐈' }, { id: 'hermano', name: 'Leo', icon: '👦' }, { id: 'papa', name: 'Papá', icon: '👨' }],
    culprit: 'gato',
    why: { q: t('¿Por qué se llevó el regalo?', 'Ինչո՞ւ տարավ նվերը։'), options: [t('Le gustaba el lazo y la caja era cómoda para dormir.', 'Նրան դուր էր գալիս ժապավենը, և տուփը հարմար էր քնելու համար։'), t('Quería vender el regalo.', 'Ուզում էր վաճառել նվերը։'), t('Tenía hambre.', 'Քաղցած էր։')], answer: 0 },
    ending: { good: t('¡Misterio resuelto! Envolviste el regalo otra vez y mamá lloró de alegría.', 'Առեղծվածը լուծված է։ Նորից փաթեթավորեցիր նվերը, և մայրիկն ուրախությունից լաց եղավ։'), bad: t('No... Piensa en los pelos blancos y en la nota.', 'Ոչ... Մտածիր սպիտակ մազերի և գրության մասին։') },
  },
  {
    id: 'biblioteca', icon: '📚', title: t('Una noche en la biblioteca', 'Մի գիշեր գրադարանում'),
    intro: [t('Gayane se quedó dormida en la biblioteca. Cuando se despertó, las puertas estaban cerradas.', 'Գայանեն քնել էր գրադարանում։ Երբ արթնացավ, դռները փակ էին։'), t('Además, alguien había movido los libros antiguos. ¿Quién está aquí?', 'Բացի այդ, ինչ-որ մեկը տեղաշարժել էր հին գրքերը։ Ո՞վ է այստեղ։')],
    rooms: [
      { id: 'sala', icon: '📖', name: t('La sala de lectura', 'Ընթերցասրահ'), objects: [
        { id: 'lampara', icon: '💡', name: t('la lámpara', 'լամպ'), text: t('Todavía está caliente: alguien la apagó hace poco.', 'Դեռ տաք է․ ինչ-որ մեկը վերջերս է անջատել այն։'), clue: 'lampara' },
        { id: 'libros', icon: '📚', name: t('los libros antiguos', 'հին գրքեր'), text: t('Faltan tres libros de historia. Hay huellas de zapatos mojados.', 'Պատմության երեք գիրք չկա։ Թաց կոշիկների հետքեր կան։'), clue: 'huellas' },
      ] },
      { id: 'despacho', icon: '🗝️', name: t('El despacho', 'Աշխատասենյակ'), objects: [
        { id: 'ordenador', icon: '💻', name: t('el ordenador', 'համակարգիչ'), text: t('En la pantalla: «Restaurar libros antiguos – Prof. Ortega – esta noche».', 'Էկրանին՝ «Հին գրքերի վերականգնում – պրոֆ. Օրտեգա – այս գիշեր»։'), clue: 'ordenador', lock: { type: 'code', code: '0605', hint: t('La contraseña está en un pósit: «6 de mayo».', 'Գաղտնաբառը կպչուն թղթիկի վրա է՝ «մայիսի 6»։') } },
        { id: 'perchero', icon: '🧥', name: t('el perchero', 'կախիչ'), text: t('Hay un paraguas mojado y una bata de restaurador.', 'Թաց անձրևանոց և վերականգնողի խալաթ կա։'), clue: 'paraguas' },
      ] },
      { id: 'sotano', icon: '🕯️', name: t('El sótano', 'Նկուղ'), objects: [
        { id: 'taller', icon: '🛠️', name: t('el taller', 'արհեստանոց'), text: t('Allí están los tres libros, con pegamento y herramientas. ¡Y una persona trabajando!', 'Այնտեղ են երեք գրքերը՝ սոսինձով և գործիքներով։ Եվ մի մարդ է աշխատում։'), clue: 'taller', lock: { type: 'key', key: 'llave', hint: t('La puerta del sótano está cerrada con llave.', 'Նկուղի դուռը կողպված է։') } },
        { id: 'escalera', icon: '🪜', name: t('la escalera', 'աստիճաններ'), text: t('En un escalón encuentras una llave antigua.', 'Աստիճաններից մեկի վրա հին բանալի ես գտնում։'), gives: 'llave' },
      ] },
    ],
    witnesses: [
      { id: 'guardia', icon: '💂', name: 'Andrés', role: t('el guardia de seguridad', 'անվտանգության աշխատակից'), statement: [t('Cerré las puertas a las nueve. No vi a nadie, pero había llovido mucho.', 'Դռները փակեցի ժամը իննին։ Ոչ ոքի չտեսա, բայց շատ անձրև էր եկել։')] },
      { id: 'ortega', icon: '👨‍🔬', name: 'Prof. Ortega', role: t('el restaurador', 'վերականգնողը'), statement: [t('Llegué a las nueve menos cuarto. Estaba lloviendo y entré por la puerta de atrás.', 'Եկա ինը պակաս քառորդին։ Անձրև էր գալիս, և մտա հետևի դռնից։'), t('Los libros estaban muy viejos; tenía que repararlos esta noche.', 'Գրքերը շատ հին էին. պետք է այս գիշեր վերանորոգեի։')] },
    ],
    clues: { lampara: t('Lámpara aún caliente', 'Լամպը դեռ տաք է'), huellas: t('Huellas de zapatos mojados', 'Թաց կոշիկների հետքեր'), ordenador: t('Plan de restaurar libros esta noche', 'Այս գիշեր գրքերը վերականգնելու ծրագիր'), paraguas: t('Paraguas mojado y bata de restaurador', 'Թաց անձրևանոց և վերականգնողի խալաթ'), taller: t('Los libros en el taller', 'Գրքերն արհեստանոցում'), codigo: t('Mensaje: «SOTANO»', 'Հաղորդագրություն՝ «ՆԿՈՒՂ»') },
    cipher: { prompt: t('En el libro hay un mensaje: cada vocal se ha cambiado por un número (A=1, E=2, I=3, O=4, U=5). S4T1N4', 'Գրքում հաղորդագրություն կա. յուրաքանչյուր ձայնավոր փոխված է թվով (A=1, E=2, I=3, O=4, U=5)։ S4T1N4'), encoded: 'S4T1N4', answer: 'SOTANO', hint: t('4 = O, 1 = A', '4 = O, 1 = A'), clue: 'codigo' },
    decision: { q: t('Oyes un ruido en el sótano. ¿Qué haces?', 'Նկուղում աղմուկ ես լսում։ Ի՞նչ ես անում։'), options: [
      { t: t('Llamo al guardia y bajamos juntos.', 'Զանգում եմ պահակին, և միասին իջնում ենք։'), good: true, result: t('¡Muy prudente! Andrés te acompaña con la linterna.', 'Շատ խոհեմ է։ Անդրեսը լապտերով ուղեկցում է քեզ։') },
      { t: t('Bajo sola sin luz.', 'Իջնում եմ մենակ, առանց լույսի։'), good: false, result: t('Tropiezas en la escalera... pero encuentras una llave.', 'Սայթաքում ես աստիճաններին... բայց բանալի ես գտնում։') },
    ] },
    suspects: [{ id: 'ortega', name: 'Prof. Ortega', icon: '👨‍🔬' }, { id: 'guardia', name: 'Andrés', icon: '💂' }],
    culprit: 'ortega',
    why: { q: t('¿Por qué movió los libros?', 'Ինչո՞ւ նա տեղաշարժեց գրքերը։'), options: [t('Para restaurarlos en el taller del sótano.', 'Նկուղի արհեստանոցում դրանք վերականգնելու համար։'), t('Para venderlos.', 'Վաճառելու համար։'), t('Para esconderse.', 'Թաքնվելու համար։')], answer: 0 },
    ending: { good: t('¡Exacto! No era un ladrón, sino el restaurador. Te enseñó a reparar un libro antiguo y te acompañó a casa.', 'Ճիշտ է։ Գող չէր, այլ վերականգնողը։ Նա քեզ սովորեցրեց հին գիրք վերանորոգել և ուղեկցեց տուն։'), bad: t('Revisa: paraguas mojado, puerta de atrás, plan en el ordenador...', 'Վերանայիր՝ թաց անձրևանոց, հետևի դուռ, համակարգչի ծրագիր...') },
  },
  {
    id: 'bailarina', icon: '🩰', title: t('El misterio de la bailarina', 'Պարուհու առեղծվածը'),
    intro: [t('Antes del torneo de baile, el vestido de Elena apareció roto.', 'Պարային մրցաշարից առաջ Ելենայի զգեստը պատռված հայտնվեց։'), t('Alguien no quiere que Elena baile. ¿Quién fue?', 'Ինչ-որ մեկը չի ուզում, որ Ելենան պարի։ Ո՞վ էր։')],
    rooms: [
      { id: 'camerino', icon: '🪞', name: t('El camerino', 'Դերասանական սենյակ'), objects: [
        { id: 'vestido', icon: '👗', name: t('el vestido', 'զգեստ'), text: t('El vestido está cortado con tijeras, no roto por accidente.', 'Զգեստը կտրված է մկրատով, ոչ թե պատահաբար պատռված։'), clue: 'tijeras' },
        { id: 'espejo', icon: '🪞', name: t('el espejo', 'հայելի'), text: t('Alguien escribió con pintalabios morado: «NO BAILARÁS».', 'Ինչ-որ մեկը մանուշակագույն շրթներկով գրել է՝ «ՉԵՍ ՊԱՐԻ»։'), clue: 'pintalabios' },
      ] },
      { id: 'escenario', icon: '🎭', name: t('El escenario', 'Բեմ'), objects: [
        { id: 'telon', icon: '🎭', name: t('el telón', 'վարագույր'), text: t('Detrás del telón hay unas tijeras con una cinta morada.', 'Վարագույրի հետևում մանուշակագույն ժապավենով մկրատ կա։'), clue: 'cinta' },
        { id: 'lista', icon: '📋', name: t('la lista del torneo', 'մրցաշարի ցուցակ'), text: t('Si Elena no baila, la segunda en la lista es Bea.', 'Եթե Ելենան չպարի, ցուցակում երկրորդը Բեան է։'), clue: 'lista' },
      ] },
      { id: 'taquillas', icon: '🔐', name: t('Las taquillas', 'Պահարաններ'), objects: [
        { id: 'taquillaBea', icon: '🔒', name: t('la taquilla de Bea', 'Բեայի պահարան'), text: t('Hay un pintalabios morado y un trozo de tela del vestido de Elena.', 'Մանուշակագույն շրթներկ և Ելենայի զգեստից կտորի մի մաս կա։'), clue: 'tela', lock: { type: 'code', code: '2', hint: t('El número de Bea en la lista.', 'Բեայի համարը ցուցակում։') } },
      ] },
    ],
    witnesses: [
      { id: 'bea', icon: '👱‍♀️', name: 'Bea', role: t('bailarina', 'պարուհի'), statement: [t('Yo estuve calentando en el escenario. Nunca entré en el camerino de Elena.', 'Ես բեմում տաքացում էի անում։ Երբեք չեմ մտել Ելենայի սենյակ։')], lie: true },
      { id: 'mario', icon: '🧑‍🎤', name: 'Mario', role: t('el técnico de luces', 'լուսավորության տեխնիկը'), statement: [t('Vi a una chica con una cinta morada en el pelo salir del camerino a las siete.', 'Ժամը յոթին տեսա մազերին մանուշակագույն ժապավենով մի աղջկա, որ դուրս էր գալիս սենյակից։')] },
      { id: 'carla', icon: '👩‍🦱', name: 'Carla', role: t('bailarina', 'պարուհի'), statement: [t('Yo estaba con mi madre en la cafetería. Bea siempre lleva cintas moradas.', 'Ես մայրիկիս հետ սրճարանում էի։ Բեան միշտ մանուշակագույն ժապավեններ է կրում։')] },
    ],
    clues: { tijeras: t('Cortado con tijeras', 'Կտրված մկրատով'), pintalabios: t('Pintalabios morado en el espejo', 'Մանուշակագույն շրթներկ հայելու վրա'), cinta: t('Tijeras con cinta morada', 'Մկրատ մանուշակագույն ժապավենով'), lista: t('Bea es la segunda en la lista', 'Բեան ցուցակում երկրորդն է'), tela: t('Tela del vestido en la taquilla de Bea', 'Զգեստի կտոր Բեայի պահարանում'), codigo: t('Mensaje: «MORADO»', 'Հաղորդագրություն՝ «ՄԱՆՈՒՇԱԿԱԳՈՒՅՆ»') },
    cipher: { prompt: t('En la partitura hay un mensaje: O-D-A-R-O-M. Léelo al revés.', 'Նոտաների վրա հաղորդագրություն կա՝ O-D-A-R-O-M։ Կարդա հակառակ։'), encoded: 'ODAROM', answer: 'MORADO', hint: t('Es un color.', 'Գույն է։'), clue: 'codigo' },
    decision: { q: t('Elena no tiene vestido. ¿Qué le propones?', 'Ելենան զգեստ չունի։ Ի՞նչ ես առաջարկում նրան։'), options: [
      { t: t('Le presto mi vestido de baile.', 'Նրան տալիս եմ իմ պարի զգեստը։'), good: true, result: t('Elena puede bailar. ¡Está preciosa con tu vestido!', 'Ելենան կարող է պարել։ Հրաշալի է քո զգեստով։') },
      { t: t('Le digo que no baile.', 'Ասում եմ, որ չպարի։'), good: false, result: t('Elena llora... Eso es justo lo que quería el culpable.', 'Ելենան լաց է լինում... Դա հենց այն է, ինչ ուզում էր մեղավորը։') },
    ] },
    suspects: [{ id: 'bea', name: 'Bea', icon: '👱‍♀️' }, { id: 'carla', name: 'Carla', icon: '👩‍🦱' }, { id: 'mario', name: 'Mario', icon: '🧑‍🎤' }],
    culprit: 'bea',
    why: { q: t('¿Por qué lo hizo?', 'Ինչո՞ւ նա դա արեց։'), options: [t('Quería ocupar el lugar de Elena en el torneo.', 'Ուզում էր մրցաշարում զբաղեցնել Ելենայի տեղը։'), t('Odiaba el color morado.', 'Ատում էր մանուշակագույնը։'), t('Fue un accidente.', 'Պատահականություն էր։')], answer: 0 },
    ending: { good: t('¡Caso cerrado! Bea pidió perdón. Elena bailó con tu vestido y ganó el primer premio.', 'Գործը փակված է։ Բեան ներողություն խնդրեց։ Ելենան պարեց քո զգեստով և շահեց առաջին մրցանակը։'), bad: t('No es correcto. ¿Quién lleva cintas moradas y qué había en su taquilla?', 'Ճիշտ չէ։ Ո՞վ է կրում մանուշակագույն ժապավեններ, և ի՞նչ կար նրա պահարանում։') },
  },
];
