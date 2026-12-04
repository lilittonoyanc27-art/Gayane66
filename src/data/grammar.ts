// Grammar academy content. Choice lines: "sentence with ___|opt1;opt2;opt3|correctIndex|Armenian translation|Armenian explanation"
import type { Tense } from '../core/conjugate';

export type Level = 'A1' | 'A2' | 'B1' | 'B2';
export interface Topic { id: string; es: string; hy: string; level: Level; rule: string; example: string; exampleHy: string; tense?: Tense; lines?: string }

export const TOPICS: Topic[] = [
  { id: 'presente', es: 'Presente de Indicativo', hy: 'Ներկա ժամանակ', level: 'A1', tense: 'presente',
    rule: 'Ներկան արտահայտում է սովորական գործողություններ և այն, ինչ կատարվում է հիմա։ Վերջավորություններ՝ -ar: o, as, a, amos, áis, an; -er: o, es, e, emos, éis, en; -ir: o, es, e, imos, ís, en։ Որոշ բայեր փոխում են արմատը՝ e→ie (pensar → pienso), o→ue (dormir → duermo), e→i (pedir → pido)։',
    example: 'Todos los días bailo una hora.', exampleHy: 'Ամեն օր ես մեկ ժամ պարում եմ։',
    lines: `
Mi hermana ___ en Madrid.|vive;vives;vivo|0|Քույրս ապրում է Մադրիդում։|Ella → 3-րդ դեմք եզակի՝ vive։
Nosotros ___ español los lunes.|estudiamos;estudian;estudio|0|Մենք երկուշաբթի օրերին իսպաներեն ենք սովորում։|Nosotros → -amos։
¿A qué hora ___ (tú) a la escuela?|vas;va;voy|0|Ժամը քանիսի՞ն ես գնում դպրոց։|Ir բայը անկանոն է՝ voy, vas, va...
Yo no ___ la respuesta.|sé;sabe;sabo|0|Ես չգիտեմ պատասխանը։|Saber → yo sé (անկանոն)։
Ellos ___ pizza los viernes.|comen;come;comemos|0|Նրանք ուրբաթ օրերին պիցցա են ուտում։|Ellos → -en։
Yo ___ ocho horas cada noche.|duermo;dormo;duerme|0|Ես ամեն գիշեր ութ ժամ եմ քնում։|Dormir: o → ue (duermo)։
¿Qué ___ tú de postre?|quieres;queres;quiere|0|Ի՞նչ ես ուզում աղանդերի համար։|Querer: e → ie (quieres)։
Mi madre ___ la cena a las nueve.|prepara;preparas;preparo|0|Մայրս ընթրիքը պատրաստում է ժամը իննին։|Ella → -a։
Yo ___ quince años.|tengo;tiene;teno|0|Ես տասնհինգ տարեկան եմ։|Տարիքն իսպաներենում արտահայտվում է tener բայով՝ tengo 15 años։
Vosotros ___ muy bien.|bailáis;bailan;bailamos|0|Դուք շատ լավ եք պարում։|Vosotros → -áis։
La clase ___ a las diez.|empieza;empeza;empiezo|0|Դասը սկսվում է ժամը տասին։|Empezar: e → ie։
Yo ___ los deberes por la tarde.|hago;hace;haco|0|Ես տնային աշխատանքը անում եմ կեսօրից հետո։|Hacer → yo hago։
`},
  { id: 'perfecto', es: 'Pretérito Perfecto', hy: 'Վաղակատար անցյալ', level: 'A2', tense: 'perfecto',
    rule: 'Pretérito perfecto = haber (he, has, ha, hemos, habéis, han) + դերբայ (-ado / -ido)։ Օգտագործվում է այսօր, այս շաբաթ, երբևէ, դեռ (hoy, esta semana, ya, todavía no, nunca) բառերի հետ։ Անկանոն դերբայներ՝ hecho, dicho, visto, escrito, puesto, vuelto, abierto, roto։',
    example: 'Hoy he preparado una tarta.', exampleHy: 'Այսօր ես տորթ եմ պատրաստել։',
    lines: `
Esta mañana ___ muchas fotos.|he hecho;hice;he hacido|0|Այս առավոտ ես շատ լուսանկարներ եմ արել։|Hacer → hecho (անկանոն)։ «Esta mañana» → perfecto։
¿___ alguna vez a Barcelona?|Has viajado;Viajaste ayer;Has viajando|0|Երբևէ ճանապարհորդե՞լ ես Բարսելոնա։|«Alguna vez» → perfecto։
Todavía no ___ la carta.|hemos escrito;hemos escribido;escribimos ayer|0|Մենք դեռ չենք գրել նամակը։|Escribir → escrito։
Este año mis padres ___ a Armenia.|han vuelto;han volvido;volvieron ayer|0|Այս տարի ծնողներս վերադարձել են Հայաստան։|Volver → vuelto։
Ya ___ la película.|he visto;he vido;veo|0|Ես արդեն դիտել եմ ֆիլմը։|Ver → visto։
Hoy María ___ dos horas.|ha bailado;bailó el lunes;ha bailando|0|Այսօր Մարիան երկու ժամ պարել է։|Haber + -ado։
¿Quién ___ la ventana?|ha abierto;ha abrido;abre ayer|0|Ո՞վ է բացել պատուհանը։|Abrir → abierto։
Nunca ___ paella.|he comido;comí nunca;he comer|0|Ես երբեք պաելյա չեմ կերել։|Nunca + perfecto (փորձառություն)։
`},
  { id: 'indefinido', es: 'Pretérito Indefinido', hy: 'Անցյալ կատարյալ', level: 'A2', tense: 'indefinido',
    rule: 'Indefinido-ն արտահայտում է անցյալում ավարտված գործողություն՝ ժամանակի որոշակի պահով (ayer, el año pasado, en 2020, la semana pasada)։ -ar: é, aste, ó, amos, asteis, aron; -er/-ir: í, iste, ió, imos, isteis, ieron։ Անկանոն՝ fui, tuve, hice, estuve, pude, quise, dije, vine, puse։',
    example: 'Ayer fui al cine con mi prima.', exampleHy: 'Երեկ ես զարմուհուս հետ կինո գնացի։',
    lines: `
Ayer ___ (yo) una tarta de chocolate.|preparé;preparó;he preparado|0|Երեկ ես շոկոլադե տորթ պատրաստեցի։|«Ayer» → indefinido, yo → -é։
El año pasado nosotros ___ a Sevilla.|fuimos;íbamos;vamos|0|Անցյալ տարի մենք գնացինք Սևիլիա։|Ir → fuimos։
Anoche ella ___ una película de terror.|vio;veía;ve|0|Երեկ երեկոյան նա սարսափ ֆիլմ դիտեց։|Ver → vio։
¿Qué ___ (tú) el fin de semana pasado?|hiciste;hacías;haces|0|Ի՞նչ արեցիր անցյալ շաբաթ-կիրակի։|Hacer → hiciste։
En 2020 mis abuelos ___ a España.|vinieron;venían;vienen|0|2020-ին պապիկս ու տատիկս եկան Իսպանիա։|Venir → vinieron։
El lunes ___ (yo) que estudiar mucho.|tuve;tenía;tengo|0|Երկուշաբթի ես ստիպված էի շատ սովորել։|Tener → tuve։
Ayer Pablo me ___ la verdad.|dijo;decía;dice|0|Երեկ Պաբլոն ինձ ասաց ճշմարտությունը։|Decir → dijo։
La semana pasada ___ (nosotros) en un hotel precioso.|estuvimos;estábamos;estamos|0|Անցյալ շաբաթ մենք հրաշալի հյուրանոցում էինք։|Estar → estuvimos։
Anoche ___ (yo) a las once.|llegué;llegé;llego|0|Երեկ գիշեր ես տեղ հասա ժամը տասնմեկին։|Llegar → llegué (u-ն պահում է g-ի հնչյունը)։
Ellos no ___ venir a la fiesta.|pudieron;podían;pueden|0|Նրանք չկարողացան գալ խնջույքին։|Poder → pudieron։
`},
  { id: 'imperfecto', es: 'Pretérito Imperfecto', hy: 'Անցյալ անկատար', level: 'A2', tense: 'imperfecto',
    rule: 'Imperfecto-ն նկարագրում է անցյալը, սովորությունները (cuando era pequeña…), ֆոնը և ընթացիկ գործողությունները։ -ar: aba, abas, aba, ábamos, abais, aban; -er/-ir: ía, ías, ía, íamos, íais, ían։ Միայն 3 անկանոն բայ՝ ser (era), ir (iba), ver (veía)։',
    example: 'Cuando era pequeña, bailaba todos los días.', exampleHy: 'Երբ փոքր էի, ամեն օր պարում էի։',
    lines: `
Cuando ___ niña, vivía en Ereván.|era;fui;soy|0|Երբ փոքր աղջիկ էի, ապրում էի Երևանում։|Նկարագրություն անցյալում → imperfecto (era)։
Todos los veranos ___ (nosotros) a la playa.|íbamos;fuimos;vamos|0|Ամեն ամառ մենք գնում էինք լողափ։|Սովորություն → imperfecto (íbamos)։
Mientras yo ___, sonó el teléfono.|cocinaba;cociné;cocino|0|Մինչ ես ճաշ էի եփում, հեռախոսը զանգեց։|Ընթացիկ ֆոնային գործողություն → imperfecto։
La casa ___ grande y tenía un jardín.|era;fue;es|0|Տունը մեծ էր և այգի ուներ։|Նկարագրություն → imperfecto։
De pequeña, mi abuela me ___ cuentos.|contaba;contó;cuenta|0|Փոքր ժամանակ տատիկս ինձ հեքիաթներ էր պատմում։|Կրկնվող սովորություն → imperfecto։
Hacía frío y ___ mucho.|nevaba;nevó;nieva|0|Ցուրտ էր, և շատ ձյուն էր գալիս։|Եղանակի նկարագրություն → imperfecto։
Cuando llegué, todos ___.|dormían;durmieron;duermen|0|Երբ տեղ հասա, բոլորը քնած էին։|Ընթացիկ վիճակ → imperfecto։
`},
  { id: 'pluscuamperfecto', es: 'Pretérito Pluscuamperfecto', hy: 'Գերանցյալ', level: 'B1', tense: 'pluscuamperfecto',
    rule: 'Pluscuamperfecto = había, habías, había, habíamos, habíais, habían + դերբայ։ Արտահայտում է գործողություն, որը տեղի էր ունեցել անցյալի մեկ այլ գործողությունից առաջ։',
    example: 'Cuando llegué, la película ya había empezado.', exampleHy: 'Երբ ես հասա, ֆիլմն արդեն սկսվել էր։',
    lines: `
Cuando llegamos al cine, la película ya ___.|había empezado;empezaba;ha empezado|0|Երբ հասանք կինոթատրոն, ֆիլմն արդեն սկսվել էր։|Ավելի վաղ գործողություն → pluscuamperfecto։
Nunca ___ un plato tan rico.|había probado;probaba;probé ayer|0|Երբեք այդքան համեղ ուտեստ չէի փորձել։|Մինչ անցյալի պահը → había + -ado։
Ella estaba triste porque ___ su collar.|había perdido;perdía;pierde|0|Նա տխուր էր, որովհետև կորցրել էր իր վզնոցը։|Պատճառը ավելի վաղ էր → pluscuamperfecto։
El detective descubrió que el ladrón ___ por la ventana.|había salido;salía;sale|0|Խուզարկուն պարզեց, որ գողը դուրս էր եկել պատուհանից։|Ավելի վաղ գործողություն։
Ya ___ (nosotros) la cena cuando llamaste.|habíamos terminado;terminábamos;terminamos ahora|0|Մենք արդեն ավարտել էինք ընթրիքը, երբ զանգեցիր։|había + participio։
`},
  { id: 'futuro', es: 'Futuro Simple', hy: 'Ապառնի ժամանակ', level: 'A2', tense: 'futuro',
    rule: 'Futuro simple = անորոշ դերբայ + é, ás, á, emos, éis, án (hablaré, comeré, viviré)։ Անկանոն հիմքեր՝ tendr-, har-, podr-, saldr-, vendr-, pondr-, dir-, sabr-, querr-։ Արտահայտում է ապագա և ենթադրություն։',
    example: 'El verano que viene viajaré a México.', exampleHy: 'Գալիք ամռանը ես կճանապարհորդեմ Մեքսիկա։',
    lines: `
Mañana ___ (yo) a las siete.|me levantaré;me levanté;me levantaba|0|Վաղը ես կարթնանամ ժամը յոթին։|Mañana → futuro։
El año que viene ___ (nosotros) un viaje a Argentina.|haremos;hacemos;hicimos|0|Հաջորդ տարի մենք ճամփորդություն կանենք Արգենտինա։|Hacer → har- (haremos)։
¿___ (tú) venir a mi fiesta?|Podrás;Poderás;Pudiste|0|Կկարողանա՞ս գալ իմ խնջույքին։|Poder → podr-։
Creo que mañana ___.|lloverá;llovió;llovía|0|Կարծում եմ՝ վաղը անձրև կգա։|Կանխատեսում → futuro։
En el futuro ___ (yo) bailarina profesional.|seré;fui;era|0|Ապագայում ես պրոֆեսիոնալ պարուհի կլինեմ։|Ser → seré։
Te lo ___ mañana.|diré;deciré;dije|0|Վաղը քեզ կասեմ։|Decir → dir-։
`},
  { id: 'futuroPerfecto', es: 'Futuro Perfecto', hy: 'Ապառնի վաղակատար', level: 'B1', tense: 'futuroPerfecto',
    rule: 'Futuro perfecto = habré, habrás, habrá, habremos, habréis, habrán + դերբայ։ Արտահայտում է գործողություն, որ կավարտվի ապագայի որոշակի պահից առաջ, կամ ենթադրություն անցյալի մասին (Habrá perdido el autobús)։',
    example: 'Para junio habré terminado el curso.', exampleHy: 'Մինչև հունիս ես արդեն կավարտած կլինեմ դասընթացը։',
    lines: `
Para las ocho ya ___ la cena.|habremos preparado;preparemos;preparábamos|0|Մինչև ժամը ութը մենք արդեն ընթրիքը պատրաստած կլինենք։|Ապագայի պահից առաջ → futuro perfecto։
No contesta... ___ su móvil en casa.|Habrá dejado;Dejará;Dejaba|0|Չի պատասխանում... երևի բջջայինը տանն է թողել։|Ենթադրություն անցյալի մասին։
Dentro de un año ___ (yo) a bailar salsa.|habré aprendido;aprendí;aprendía|0|Մեկ տարի անց ես արդեն սալսա պարել սովորած կլինեմ։|habré + -ido։
`},
  { id: 'condicional', es: 'Condicional Simple', hy: 'Պայմանական եղանակ', level: 'B1', tense: 'condicional',
    rule: 'Condicional = անորոշ դերբայ + ía, ías, ía, íamos, íais, ían (hablaría)։ Նույն անկանոն հիմքերը, ինչ ապառնիում (tendría, haría, podría)։ Օգտագործվում է քաղաքավարի խնդրանքների, խորհուրդների և երազանքների համար՝ Me gustaría…',
    example: 'Me gustaría preparar una tarta de chocolate.', exampleHy: 'Ես կցանկանայի շոկոլադե տորթ պատրաստել։',
    lines: `
Me ___ viajar a Buenos Aires.|gustaría;gustará;gustó|0|Ես կցանկանայի ճանապարհորդել Բուենոս Այրես։|Քաղաքավարի ցանկություն → condicional։
¿___ cerrar la ventana, por favor?|Podría;Podrá;Puede ayer|0|Կարո՞ղ եք փակել պատուհանը, խնդրում եմ։|Քաղաքավարի խնդրանք → podría։
Yo en tu lugar ___ con ella.|hablaría;hablaré;hablé|0|Քո տեղը ես կխոսեի նրա հետ։|Խորհուրդ → condicional։
Con más tiempo, ___ (nosotros) más ejercicios.|haríamos;haremos;hacíamos|0|Ավելի շատ ժամանակով մենք ավելի շատ վարժություններ կանեինք։|Hacer → har- + íamos։
¿Qué ___ tú en esta situación?|harías;harás;hiciste|0|Ի՞նչ կանեիր դու այս իրավիճակում։|Hipótesis → condicional։
`},
  { id: 'condicionalCompuesto', es: 'Condicional Compuesto', hy: 'Պայմանական վաղակատար', level: 'B2', tense: 'condicionalCompuesto',
    rule: 'Condicional compuesto = habría, habrías, habría, habríamos, habríais, habrían + դերբայ։ Արտահայտում է անցյալում չկատարված հնարավորություն՝ Yo habría ido, pero estaba enferma.',
    example: 'Yo habría venido, pero tenía un examen.', exampleHy: 'Ես կգայի, բայց քննություն ունեի։',
    lines: `
Con un mapa no nos ___.|habríamos perdido;perderíamos ayer;perdimos|0|Քարտեզով մենք չէինք մոլորվի։|Անցյալի չիրականացած հնարավորություն։
Yo ___ el tren, pero me desperté tarde.|habría tomado;tomaré;tomaba|0|Ես կնստեի գնացքը, բայց ուշ արթնացա։|habría + -ado։
Si hubieras estudiado, ___ el examen.|habrías aprobado;aprobarás;aprobabas|0|Եթե սովորած լինեիր, կհանձնեիր քննությունը։|Si + pluscuamperfecto subj → condicional compuesto։
`},
  { id: 'imperativo', es: 'Imperativo', hy: 'Հրամայական եղանակ', level: 'A2',
    rule: 'Հրամայականը (tú) կանոնավոր բայերի համար հավասար է 3-րդ դեմքի ներկային՝ habla, come, escribe։ Անկանոն՝ ten, haz, pon, sal, di, ven, ve, sé։ Usted ձևը վերցվում է subjuntivo-ից՝ hable, coma։ Ժխտականը միշտ subjuntivo է՝ no hables, no comas։',
    example: 'Corta los tomates y mezcla todo.', exampleHy: 'Կտրատիր լոլիկները և խառնիր ամեն ինչ։',
    lines: `
___ los tomates, por favor. (tú, cortar)|Corta;Cortas;Corte|0|Կտրատիր լոլիկները, խնդրում եմ։|Tú → 3-րդ դեմքի ձև՝ corta։
No ___ el fuego encendido. (tú, dejar)|dejes;deja;dejas|0|Կրակը միացած մի՛ թող։|Ժխտական → subjuntivo (no dejes)։
___ los deberes ahora. (tú, hacer)|Haz;Hace;Haga|0|Հիմա արա՛ տնային աշխատանքը։|Hacer → haz (անկանոն)։
___ aquí, señora. (usted, sentarse)|Siéntese;Siéntate;Se sienta|0|Նստեք այստեղ, տիկին։|Usted → subjuntivo + se։
___ a la derecha. (tú, girar)|Gira;Gire;Giras|0|Պտտվի՛ր դեպի աջ։|Tú → gira։
No ___ (tú) nada a nadie.|digas;dices;di|0|Ոչ ոքի ոչինչ մի՛ ասա։|Ժխտական → subjuntivo (no digas)։
___ conmigo, por favor. (tú, venir)|Ven;Viene;Venga|0|Արի՛ ինձ հետ, խնդրում եմ։|Venir → ven։
___ (vosotros) los brazos.|Levantad;Levantáis;Levanten|0|Բարձրացրե՛ք ձեռքերը։|Vosotros → -ad։
`},
  { id: 'subjPresente', es: 'Presente de Subjuntivo', hy: 'Ըղձական եղանակ (ներկա)', level: 'B1', tense: 'subjPresente',
    rule: 'Subjuntivo-ն օգտագործվում է ցանկության, զգացմունքի, կասկածի, խորհրդի դեպքերում (quiero que, espero que, es importante que, ojalá, cuando + ապագա)։ Կազմություն՝ yo-ի ներկայից հանում ենք -o և ավելացնում հակառակ վերջավորություն՝ -ar → e, -er/-ir → a (hable, coma, tenga)։',
    example: 'Espero que te guste la tarta.', exampleHy: 'Հուսով եմ՝ տորթը քեզ դուր կգա։',
    lines: `
Espero que ___ buen tiempo mañana.|haga;hace;hará|0|Հուսով եմ՝ վաղը լավ եղանակ կլինի։|Espero que → subjuntivo։
Quiero que tú ___ a mi fiesta.|vengas;vienes;vendrás|0|Ուզում եմ, որ դու գաս իմ խնջույքին։|Quiero que + այլ սուբյեկտ → subjuntivo։
Es importante que ___ (nosotros) cada día.|practiquemos;practicamos;practicar|0|Կարևոր է, որ մենք ամեն օր պարապենք։|Es importante que → subjuntivo։
Ojalá ___ (yo) el concurso.|gane;gano;ganaré|0|Երանի ես հաղթեմ մրցույթում։|Ojalá → subjuntivo։
Cuando ___ (tú) a Madrid, llámame.|llegues;llegas;llegarás|0|Երբ հասնես Մադրիդ, զանգիր ինձ։|Cuando + ապագա → subjuntivo։
No creo que ella ___ la verdad.|diga;dice;dirá|0|Չեմ կարծում, որ նա ճշմարտությունն է ասում։|No creo que (կասկած) → subjuntivo։
Me alegro de que ___ aquí.|estés;estás;estarás|0|Ուրախ եմ, որ դու այստեղ ես։|Զգացմունք → subjuntivo։
Te recomiendo que ___ la paella.|pruebes;pruebas;probarás|0|Խորհուրդ եմ տալիս փորձել պաելյան։|Recomendar que → subjuntivo։
`},
  { id: 'subjImperfecto', es: 'Imperfecto de Subjuntivo', hy: 'Ըղձական եղանակ (անցյալ)', level: 'B2', tense: 'subjImperfecto',
    rule: 'Կազմվում է indefinido-ի 3-րդ դեմքի հոգնակիից՝ հանում ենք -ron և ավելացնում -ra, -ras, -ra, -ramos, -rais, -ran (tuvieron → tuviera)։ Օգտագործվում է «si»-ով անիրական պայմաններում (Si tuviera dinero…) և երբ գլխավոր նախադասությունն անցյալում է (Quería que vinieras)։',
    example: 'Si tuviera más tiempo, aprendería a bailar tango.', exampleHy: 'Եթե ավելի շատ ժամանակ ունենայի, տանգո պարել կսովորեի։',
    lines: `
Si ___ dinero, viajaría por todo el mundo.|tuviera;tengo;tendría|0|Եթե փող ունենայի, կճանապարհորդեի ամբողջ աշխարհով։|Si + imperfecto de subjuntivo → condicional։
Mi madre quería que yo ___ piano.|estudiara;estudio;estudiaré|0|Մայրս ուզում էր, որ ես դաշնամուր սովորեի։|Quería que (անցյալ) → imperfecto de subjuntivo։
Me pidió que ___ (yo) la puerta.|cerrara;cierro;cerraré|0|Նա ինձ խնդրեց փակել դուռը։|Pidió que → -ra։
Si ___ (yo) tú, no lo haría.|fuera;sería;soy|0|Եթե ես քո տեղը լինեի, չէի անի։|Ser → fuera։
Ojalá ___ nieve en Navidad.|hubiera;hay;habrá|0|Երանի Սուրբ Ծննդին ձյուն լիներ։|Ojalá + imperfecto subj (քիչ հավանական ցանկություն)։
Bailaba como si ___ una profesional.|fuera;es;será|0|Նա պարում էր այնպես, կարծես պրոֆեսիոնալ լիներ։|Como si → imperfecto de subjuntivo։
`},
  { id: 'subjPerfecto', es: 'Pretérito Perfecto de Subjuntivo', hy: 'Ըղձական վաղակատար', level: 'B2', tense: 'subjPerfecto',
    rule: 'Կազմություն՝ haya, hayas, haya, hayamos, hayáis, hayan + դերբայ։ Օգտագործվում է, երբ ցանկությունը կամ զգացմունքը վերաբերում է արդեն կատարված գործողությանը՝ Espero que hayas dormido bien.',
    example: 'Me alegro de que hayas venido.', exampleHy: 'Ուրախ եմ, որ եկել ես։',
    lines: `
Espero que ___ bien en el examen.|te haya ido;te fue;te irá ayer|0|Հուսով եմ՝ քննությունդ լավ է անցել։|Espero que + կատարված գործողություն → haya + -ido։
No creo que Ana ___ el collar.|haya robado;ha robado;robará ayer|0|Չեմ կարծում, որ Աննան է գողացել վզնոցը։|No creo que → subjuntivo perfecto։
Me alegro de que ___ (vosotros) a la fiesta.|hayáis venido;habéis venido;vendréis|0|Ուրախ եմ, որ եկել եք խնջույքին։|Զգացմունք + կատարված գործողություն։
Es posible que el tren ya ___.|haya salido;ha salido;saldrá|0|Հնարավոր է, որ գնացքն արդեն մեկնել է։|Es posible que → subjuntivo։
`},
  { id: 'serEstar', es: 'Ser y estar', hy: 'Ser և estar (լինել)', level: 'A1',
    rule: 'SER՝ մշտական հատկանիշներ, ազգություն, մասնագիտություն, ժամ, նյութ, բնավորություն (Soy armenia. Es profesora.)։ ESTAR՝ վիճակ, զգացմունք, գտնվելու վայր, ընթացիկ գործողություն (Estoy cansada. Madrid está en España.)։',
    example: 'Soy de Armenia y ahora estoy en Madrid.', exampleHy: 'Ես Հայաստանից եմ և հիմա Մադրիդում եմ։',
    lines: `
Gayane ___ armenia.|es;está;hay|0|Գայանեն հայ է։|Ազգություն → ser։
Hoy ___ muy cansada.|estoy;soy;tengo|0|Այսօր ես շատ հոգնած եմ։|Ժամանակավոր վիճակ → estar։
Barcelona ___ en Cataluña.|está;es;hay|0|Բարսելոնան գտնվում է Կատալոնիայում։|Գտնվելու վայր → estar։
Mi madre ___ médica.|es;está;tiene|0|Մայրս բժիշկ է։|Մասնագիտություն → ser։
La sopa ___ fría.|está;es;hay|0|Ապուրը սառել է։|Ժամանակավոր վիճակ → estar։
___ las cinco de la tarde.|Son;Están;Hay|0|Ժամը հինգն է։|Ժամ → ser։
La fiesta ___ en mi casa.|es;está;hay|0|Խնջույքը իմ տանն է։|Իրադարձության տեղը → ser։
Nosotros ___ bailando salsa.|estamos;somos;vamos|0|Մենք սալսա ենք պարում։|Estar + gerundio → ընթացիկ գործողություն։
El collar ___ de oro.|es;está;tiene|0|Վզնոցը ոսկուց է։|Նյութ → ser։
¡Qué guapa ___ hoy con ese vestido!|estás;eres;tienes|0|Ինչքա՜ն գեղեցիկ ես այսօր այդ զգեստով։|Այսօրվա տեսք → estar։
Mi hermano ___ muy simpático.|es;está;hay|0|Եղբայրս շատ համակրելի է։|Բնավորություն → ser։
La tienda ___ cerrada los domingos.|está;es;hay|0|Խանութը կիրակի օրերին փակ է։|Վիճակ (բաց/փակ) → estar։
El examen ___ difícil.|fue;estuvo;hubo|0|Քննությունը դժվար էր։|Գնահատական (բնութագիր) → ser։
¿Dónde ___ mis llaves?|están;son;hay|0|Որտե՞ղ են իմ բանալիները։|Վայր → estar։
Este pastel ___ buenísimo.|está;es;hay|0|Այս թխվածքը շատ համեղ է։|Համը (տպավորություն) → estar bueno։
`},
  { id: 'porPara', es: 'Por y para', hy: 'Por և para', level: 'A2',
    rule: 'PARA՝ նպատակ, ստացող, ուղղություն, վերջնաժամկետ (Este regalo es para ti. Estudio para aprender.)։ POR՝ պատճառ, միջոց, ճանապարհով, ժամանակահատված, գին, փոխանակում (Gracias por todo. Paseo por el parque. Lo compré por diez euros.)։',
    example: 'Este regalo es para ti. Gracias por venir.', exampleHy: 'Այս նվերը քեզ համար է։ Շնորհակալություն գալու համար։',
    lines: `
Este regalo es ___ ti.|para;por;a|0|Այս նվերը քեզ համար է։|Ստացող → para։
Gracias ___ tu ayuda.|por;para;de|0|Շնորհակալություն քո օգնության համար։|Պատճառ (շնորհակալություն) → por։
Estudio español ___ viajar a México.|para;por;de|0|Իսպաներեն եմ սովորում Մեքսիկա ճանապարհորդելու համար։|Նպատակ → para։
Paseamos ___ el parque.|por;para;a|0|Մենք զբոսնում ենք զբոսայգով։|Տեղով անցնել → por։
Compré la falda ___ veinte euros.|por;para;en|0|Կիսաշրջազգեստը գնեցի քսան եվրոյով։|Գին → por։
El tren sale ___ Valencia.|para;por;de|0|Գնացքը մեկնում է դեպի Վալենսիա։|Ուղղություն → para։
Hablo con mi abuela ___ teléfono.|por;para;con|0|Տատիկիս հետ խոսում եմ հեռախոսով։|Միջոց → por։
Necesito el vestido ___ el sábado.|para;por;en|0|Զգեստը պետք է ինձ մինչև շաբաթ։|Վերջնաժամկետ → para։
Llamo tres veces ___ semana.|por;para;de|0|Շաբաթը երեք անգամ եմ զանգում։|Հաճախականություն → por։
___ mí, el flamenco es el baile más bonito.|Para;Por;A|0|Ինձ համար ֆլամենկոն ամենագեղեցիկ պարն է։|Կարծիք → para mí։
Llegué tarde ___ la nieve.|por;para;de|0|Ուշացա ձյան պատճառով։|Պատճառ → por։
Trabajo ___ la mañana.|por;para;en|0|Աշխատում եմ առավոտյան։|Օրվա մաս → por la mañana։
`},
  { id: 'pronombres', es: 'Pronombres personales', hy: 'Անձնական դերանուններ', level: 'A1',
    rule: 'Ենթակա՝ yo, tú, él/ella/usted, nosotros/as, vosotros/as, ellos/ellas/ustedes։ Նախդիրից հետո՝ mí, ti (para mí, con ti → contigo, conmigo)։ Usted-ը քաղաքավարի ձև է և պահանջում է 3-րդ դեմքի բայ։',
    example: '¿Vienes conmigo? — Sí, voy contigo.', exampleHy: 'Գալի՞ս ես ինձ հետ։ — Այո, գալիս եմ քեզ հետ։',
    lines: `
Este pastel es para ___.|ti;tú;te|0|Այս թխվածքը քեզ համար է։|Նախդիրից հետո → ti։
¿Quieres venir ___?|conmigo;con mí;con yo|0|Ուզո՞ւմ ես գալ ինձ հետ։|Con + mí → conmigo։
___ y yo somos amigas.|Ella;La;Le|0|Նա և ես ընկերուհիներ ենք։|Ենթակա → ella։
Señora, ¿___ habla español?|usted;tú;vos|0|Տիկին, Դուք իսպաներեն խոսո՞ւմ եք։|Քաղաքավարի ձև → usted։
___ (nosotras) vamos al baile.|Nosotras;Nos;Nuestras|0|Մենք (աղջիկներով) գնում ենք պարի։|Իգական հոգնակի ենթակա → nosotras։
Voy al cine ___ (contigo).|contigo;con ti;con tú|0|Կինո եմ գնում քեզ հետ։|Con + ti → contigo։
`},
  { id: 'complementos', es: 'Complemento directo e indirecto', hy: 'Ուղիղ և անուղղակի խնդիր', level: 'B1',
    rule: 'Ուղիղ խնդիր (ո՞ւմ, ի՞նչը)՝ me, te, lo, la, nos, os, los, las։ Անուղղակի խնդիր (ո՞ւմ)՝ me, te, le, nos, os, les։ Երկուսը միասին՝ նախ անուղղակին, ապա ուղիղը (Te lo doy)։ Le/les + lo/la → se lo/se la (Se lo regalo a mi madre)։',
    example: '¿El regalo? Se lo di a mi hermana.', exampleHy: 'Նվե՞րը։ Ես այն տվեցի քրոջս։',
    lines: `
¿Compras la falda? — Sí, ___ compro.|la;lo;le|0|Գնո՞ւմ ես կիսաշրջազգեստը։ — Այո, գնում եմ այն։|La falda → la (իգ. ուղիղ խնդիր)։
¿Has visto los zapatos? — No, no ___ he visto.|los;las;les|0|Կոշիկները տեսե՞լ ես։ — Ոչ, չեմ տեսել։|Los zapatos → los։
___ escribo una carta a mi abuela.|Le;La;Lo|0|Տատիկիս նամակ եմ գրում։|A mi abuela → անուղղակի → le։
¿Me dejas tu libro? — Sí, ___ dejo.|te lo;le lo;te le|0|Կտա՞ս քո գիրքը։ — Այո, կտամ քեզ։|Te + lo։
Le doy el regalo a Ana → ___ doy.|Se lo;Le lo;La lo|0|Նվերը տալիս եմ Աննային → տալիս եմ նրան։|Le + lo → se lo։
¿Las galletas? Voy a preparar___ ahora.|las;los;les|0|Թխվածքաբլիթնե՞րը։ Հիմա կպատրաստեմ դրանք։|Անորոշ դերբայի հետ դերանունը կցվում է վերջում։
A mis amigos ___ encanta bailar.|les;los;se|0|Իմ ընկերներին շատ է դուր գալիս պարել։|Gustar/encantar տիպի բայեր → անուղղակի (les)։
¿La cena? ___ preparé yo.|La;Le;Lo|0|Ընթրի՞քը։ Ես եմ պատրաստել։|La cena → la։
`},
  { id: 'perifrasis', es: 'Perífrasis verbales', hy: 'Բայական արտահայտություններ', level: 'B1',
    rule: 'Ir a + inf. (մոտ ապագա), tener que + inf. (պետք է), acabar de + inf. (հենց նոր), estar + gerundio (ընթացք), volver a + inf. (կրկին), dejar de + inf. (դադարել), empezar a + inf. (սկսել), seguir + gerundio (շարունակել)։',
    example: 'Acabo de terminar los deberes y voy a bailar.', exampleHy: 'Հենց նոր ավարտեցի տնային աշխատանքը և գնում եմ պարելու։',
    lines: `
Mañana ___ visitar a mi abuela.|voy a;acabo de;dejo de|0|Վաղը գնալու եմ տատիկիս մոտ։|Մոտ ապագա → ir a + inf.։
___ llegar del aeropuerto, estoy cansada.|Acabo de;Voy a;Tengo que|0|Հենց նոր եկա օդանավակայանից, հոգնած եմ։|Հենց նոր → acabar de։
Para el examen ___ estudiar mucho.|tengo que;acabo de;dejo de|0|Քննության համար պետք է շատ սովորեմ։|Պարտականություն → tener que։
Mi padre ___ fumar el año pasado.|dejó de;volvió a;empezó a|0|Հայրս անցյալ տարի թողեց ծխելը։|Դադարել → dejar de։
¡Shhh! El bebé ___ durmiendo.|está;va;acaba|0|Շշշ, երեխան քնած է։|Estar + gerundio։
Después de la pausa, ___ a bailar.|volvimos;dejamos;acabamos|0|Դադարից հետո մենք նորից սկսեցինք պարել։|Volver a = կրկին։
Sigo ___ español todos los días.|estudiando;estudiar;estudiado|0|Շարունակում եմ ամեն օր իսպաներեն սովորել։|Seguir + gerundio։
Ayer ___ a nevar por la tarde.|empezó;dejó;acabó|0|Երեկ կեսօրից հետո սկսեց ձյուն գալ։|Empezar a + inf.։
`},
  { id: 'estiloIndirecto', es: 'Estilo indirecto', hy: 'Անուղղակի խոսք', level: 'B2',
    rule: 'Ուրիշի խոսքը փոխանցելիս՝ presente → imperfecto, indefinido/perfecto → pluscuamperfecto, futuro → condicional, imperativo → imperfecto de subjuntivo։ «Estoy cansada» → Dijo que estaba cansada։',
    example: 'Ana dijo: «Voy a la fiesta» → Ana dijo que iba a la fiesta.', exampleHy: 'Աննան ասաց, որ գնում է խնջույքի։',
    lines: `
«Estoy cansada» → Dijo que ___ cansada.|estaba;está;estuvo|0|Ասաց, որ հոգնած է։|Presente → imperfecto։
«Iré a Madrid» → Dijo que ___ a Madrid.|iría;irá;fue|0|Ասաց, որ կգնա Մադրիդ։|Futuro → condicional։
«He perdido el collar» → Dijo que ___ el collar.|había perdido;ha perdido;perdía|0|Ասաց, որ կորցրել է վզնոցը։|Perfecto → pluscuamperfecto։
«Cierra la puerta» → Me pidió que ___ la puerta.|cerrara;cierro;cerraré|0|Խնդրեց, որ փակեմ դուռը։|Imperativo → imperfecto de subjuntivo։
«Vi al ladrón» → El testigo dijo que ___ al ladrón.|había visto;vio ahora;verá|0|Վկան ասաց, որ տեսել էր գողին։|Indefinido → pluscuamperfecto։
«Tengo hambre» → Pablo dijo que ___ hambre.|tenía;tiene;tendrá|0|Պաբլոն ասաց, որ քաղցած է։|Presente → imperfecto։
`},
  { id: 'condicionales', es: 'Oraciones condicionales', hy: 'Պայմանական նախադասություններ', level: 'B1',
    rule: '1) Իրական՝ Si + ներկա → ներկա/ապառնի/հրամայական (Si llueve, me quedo en casa)։ 2) Անիրական ներկայում՝ Si + imperfecto de subjuntivo → condicional (Si tuviera tiempo, viajaría)։ 3) Անիրական անցյալում՝ Si + pluscuamperfecto de subjuntivo → condicional compuesto։',
    example: 'Si nieva mañana, haremos un muñeco de nieve.', exampleHy: 'Եթե վաղը ձյուն գա, ձնեմարդ կսարքենք։',
    lines: `
Si ___ mañana, iremos a la playa.|hace sol;hiciera sol;haría sol|0|Եթե վաղը արևոտ լինի, կգնանք լողափ։|Իրական պայման → si + presente։
Si tuviera alas, ___ hasta la luna.|volaría;volaré;vuelo|0|Եթե թևեր ունենայի, կթռչեի մինչև լուսին։|Անիրական → condicional։
Si ___ (tú) frío, ponte el abrigo.|tienes;tuvieras;tendrás|0|Եթե մրսում ես, հագիր վերարկուն։|Si + presente → imperativo։
Si hubiera estudiado más, ___ el examen.|habría aprobado;aprobaría;apruebo|0|Եթե ավելի շատ սովորած լինեի, կհանձնեի քննությունը։|Տիպ 3 → condicional compuesto։
Si ___ (yo) millonaria, compraría una casa en Málaga.|fuera;soy;sería|0|Եթե միլիոնատեր լինեի, տուն կգնեի Մալագայում։|Si + imperfecto subj։
Si no ___ (tú) prisa, te espero.|tienes;tendrás;tuvieras|0|Եթե չես շտապում, կսպասեմ քեզ։|Իրական պայման։
`},
  { id: 'reflexivos', es: 'Verbos reflexivos', hy: 'Անդրադարձ բայեր', level: 'A1',
    rule: 'Անդրադարձ բայերն ունեն -se վերջավորություն (levantarse, ducharse, vestirse) և օգտագործվում են դերանուններով՝ me, te, se, nos, os, se։ Դերանունը դրվում է բայից առաջ (me levanto) կամ կցվում է անորոշ դերբային և հրամայականին (voy a levantarme, ¡levántate!)։',
    example: 'Me levanto a las siete y me ducho.', exampleHy: 'Ես արթնանում եմ ժամը յոթին և լոգանք ընդունում։',
    lines: `
Yo ___ levanto a las siete.|me;te;se|0|Ես վեր եմ կենում ժամը յոթին։|Yo → me։
¿A qué hora ___ acuestas?|te;me;se|0|Ժամը քանիսի՞ն ես պառկում քնելու։|Tú → te։
Mis hermanos ___ duchan por la mañana.|se;nos;os|0|Եղբայրներս լոգանք են ընդունում առավոտյան։|Ellos → se։
Nosotras ___ divertimos mucho en la fiesta.|nos;os;se|0|Մենք շատ զվարճացանք խնջույքում։|Nosotras → nos։
Voy a ___ el vestido rojo.|ponerme;me poner;ponerse yo|0|Կհագնեմ կարմիր զգեստը։|Անորոշ դերբայ + me (կցված)։
¿Cómo ___ llamas?|te;me;se|0|Ի՞նչ է քո անունը։|Llamarse → te llamas։
Ella ___ maquilla antes del espectáculo.|se;la;le|0|Նա դիմահարդարվում է ներկայացումից առաջ։|Ella → se։
`},
  { id: 'preposiciones', es: 'Preposiciones', hy: 'Նախդիրներ', level: 'A2',
    rule: 'a (ուղղություն, ժամ, անձի ուղիղ խնդիր՝ Veo a mi madre), en (տեղ, տրանսպորտ՝ en tren), de (ծագում, պատկանելություն, նյութ), con (հետ), sin (առանց), desde…hasta (…-ից մինչև), entre (միջև), sobre (վրա, մասին)։',
    example: 'Voy a Madrid en tren con mi amiga.', exampleHy: 'Գնացքով գնում եմ Մադրիդ ընկերուհուս հետ։',
    lines: `
Voy ___ Barcelona mañana.|a;en;de|0|Վաղը գնում եմ Բարսելոնա։|Ուղղություն → a։
Viajamos ___ avión.|en;a;por|0|Մենք ճանապարհորդում ենք ինքնաթիռով։|Տրանսպորտ → en։
La tarta es ___ chocolate.|de;con;en|0|Տորթը շոկոլադից է։|Նյութ/տեսակ → de։
Quiero un café ___ azúcar, por favor.|sin;de;entre|0|Մի սուրճ առանց շաքարի, խնդրում եմ։|Առանց → sin։
La clase es ___ las diez.|a;en;de|0|Դասը ժամը տասին է։|Ժամ → a las...։
Veo ___ mi profesora en la calle.|a;—;en|0|Փողոցում տեսնում եմ իմ ուսուցչուհուն։|Մարդ որպես ուղիղ խնդիր → a (a personal)։
El libro está ___ la mesa.|sobre;entre;hacia|0|Գիրքը սեղանի վրա է։|Վրա → sobre / encima de։
Trabajo ___ las nueve ___ las cinco.|de / a;en / en;por / para|0|Աշխատում եմ ժամը իննից մինչև հինգը։|De… a… = …-ից մինչև։
La farmacia está ___ el banco y el café.|entre;sobre;sin|0|Դեղատունը բանկի և սրճարանի միջև է։|Միջև → entre։
Soy ___ Armenia.|de;en;a|0|Ես Հայաստանից եմ։|Ծագում → de։
`},
  { id: 'conectores', es: 'Conectores discursivos', hy: 'Կապակցիչներ', level: 'B1',
    rule: 'Ավելացում՝ además, también; հակադրություն՝ pero, sin embargo, aunque, en cambio; պատճառ՝ porque, ya que, como; հետևանք՝ por eso, así que, por lo tanto; հաջորդականություն՝ primero, luego, después, finalmente։',
    example: 'Hacía frío; sin embargo, salimos a patinar.', exampleHy: 'Ցուրտ էր, սակայն մենք դուրս եկանք չմուշկ սահելու։',
    lines: `
Estaba cansada, ___ fui a clase de baile.|pero;porque;por eso|0|Հոգնած էի, բայց գնացի պարի դասի։|Հակադրություն → pero։
No fui a la fiesta ___ estaba enferma.|porque;aunque;además|0|Խնջույքին չգնացի, որովհետև հիվանդ էի։|Պատճառ → porque։
Llovía mucho, ___ nos quedamos en casa.|así que;aunque;sin embargo|0|Շատ էր անձրև գալիս, այնպես որ մնացինք տանը։|Հետևանք → así que։
___ hace frío, voy a patinar.|Aunque;Porque;Por eso|0|Թեև ցուրտ է, գնում եմ չմուշկ սահելու։|Զիջում → aunque։
El vestido es bonito; ___, es muy caro.|sin embargo;además;por eso|0|Զգեստը գեղեցիկ է, սակայն շատ թանկ է։|Հակադրություն → sin embargo։
Sabe bailar salsa y, ___, canta muy bien.|además;sin embargo;aunque|0|Նա սալսա պարել գիտի և բացի այդ շատ լավ է երգում։|Ավելացում → además։
___, lava las verduras; luego, córtalas.|Primero;Finalmente;Aunque|0|Նախ լվա բանջարեղենը, հետո կտրատիր։|Հաջորդականություն → primero։
___ no tenía dinero, no compré el abrigo.|Como;Aunque;Pero|0|Քանի որ փող չունեի, վերարկուն չգնեցի։|Como (նախադասության սկզբում) = քանի որ։
`},
  { id: 'idiomaticas', es: 'Expresiones idiomáticas', hy: 'Դարձվածքներ', level: 'B2',
    rule: 'Դարձվածքները չեն թարգմանվում բառացի։ Օրինակ՝ estar en las nubes (երազկոտ լինել, ցրված լինել), ser pan comido (շատ հեշտ լինել), costar un ojo de la cara (շատ թանկ լինել), tomar el pelo (կատակել, խաբել), estar hecho polvo (շատ հոգնած լինել)։',
    example: 'Este examen es pan comido.', exampleHy: 'Այս քննությունը շատ հեշտ է (բառացի՝ կերած հաց է)։',
    lines: `
El vestido me costó un ojo de la ___.|cara;mano;cabeza|0|Զգեստը ինձ շատ թանկ նստեց։|Costar un ojo de la cara = շատ թանկ արժենալ։
Este ejercicio es pan ___.|comido;duro;caliente|0|Այս վարժությունը շատ հեշտ է։|Ser pan comido = շատ հեշտ լինել։
¿Me estás tomando el ___?|pelo;brazo;pie|0|Ինձ հետ կատակո՞ւմ ես։|Tomar el pelo = ծաղրել, կատակել։
Después del ensayo estoy hecha ___.|polvo;agua;fuego|0|Փորձից հետո շատ հոգնած եմ։|Estar hecho polvo = ուժասպառ լինել։
En clase siempre estás en las ___.|nubes;estrellas;montañas|0|Դասին միշտ ցրված ես (ամպերում ես)։|Estar en las nubes = երազկոտ, ցրված լինել։
Me dio mucha ___ ver la película otra vez.|pereza;fuego;agua|0|Ինձ շատ ծուլություն էր նորից դիտել ֆիլմը։|Dar pereza = ծուլանալ։
Al ver el regalo, se le hizo la boca ___.|agua;fuego;polvo|0|Նվերը տեսնելով՝ նրա բերանի ջուրը գնաց։|Hacerse la boca agua = ախորժակ բացվել։
Ana y yo nos llevamos de ___.|maravilla;pan;nubes|0|Աննան ու ես հրաշալի ենք շփվում։|Llevarse de maravilla = շատ լավ յոլա գնալ։
Más vale tarde que ___.|nunca;siempre;pronto|0|Ավելի լավ է ուշ, քան երբեք։|Ասացվածք։
No hay mal que por bien no ___.|venga;viene;vino|0|Չկա չարիք առանց բարիքի։|Ասացվածք, subjuntivo։
`},
  { id: 'vocabulario', es: 'Vocabulario cotidiano', hy: 'Առօրյա բառապաշար', level: 'A1',
    rule: 'Առօրյա բառերը սովորիր թեմաներով՝ սնունդ, հագուստ, տուն, քաղաք, զգացմունքներ։ Գոյականների հետ միշտ սովորիր հոդը՝ el / la։',
    example: 'En la nevera hay leche, huevos y fresas.', exampleHy: 'Սառնարանում կաթ, ձու և ելակ կա։' },
];

/** Sentence templates for tense transformation tasks. {V} is replaced with the conjugated verb. */
export const TRANSFORM_TEMPLATES: { subj: number; pron: string; verb: string; es: string; hy: string }[] = [
  { subj: 0, pron: 'Yo', verb: 'bailar', es: 'Yo {V} salsa con mis amigas.', hy: 'Ես սալսա եմ պարում ընկերուհիներիս հետ։' },
  { subj: 1, pron: 'Tú', verb: 'comer', es: 'Tú {V} paella en el restaurante.', hy: 'Դու պաելյա ես ուտում ռեստորանում։' },
  { subj: 2, pron: 'Ella', verb: 'escribir', es: 'Ella {V} una carta a su abuela.', hy: 'Նա նամակ է գրում իր տատիկին։' },
  { subj: 3, pron: 'Nosotros', verb: 'viajar', es: 'Nosotros {V} a Sevilla en tren.', hy: 'Մենք գնացքով ճանապարհորդում ենք Սևիլիա։' },
  { subj: 5, pron: 'Ellos', verb: 'hacer', es: 'Ellos {V} galletas de Navidad.', hy: 'Նրանք Ծննդյան թխվածքաբլիթներ են պատրաստում։' },
  { subj: 0, pron: 'Yo', verb: 'ir', es: 'Yo {V} al cine con mi prima.', hy: 'Ես զարմուհուս հետ կինո եմ գնում։' },
  { subj: 2, pron: 'Mi madre', verb: 'preparar', es: 'Mi madre {V} una tarta de chocolate.', hy: 'Մայրս շոկոլադե տորթ է պատրաստում։' },
  { subj: 1, pron: 'Tú', verb: 'tener', es: 'Tú {V} un examen de español.', hy: 'Դու իսպաներենի քննություն ունես։' },
  { subj: 3, pron: 'Nosotras', verb: 'ver', es: 'Nosotras {V} una película de amor.', hy: 'Մենք սիրային ֆիլմ ենք դիտում։' },
  { subj: 5, pron: 'Mis padres', verb: 'comprar', es: 'Mis padres {V} un árbol de Navidad.', hy: 'Ծնողներս տոնածառ են գնում։' },
  { subj: 0, pron: 'Yo', verb: 'leer', es: 'Yo {V} un libro en la biblioteca.', hy: 'Ես գիրք եմ կարդում գրադարանում։' },
  { subj: 2, pron: 'El detective', verb: 'encontrar', es: 'El detective {V} una pista importante.', hy: 'Խուզարկուն կարևոր հետք է գտնում։' },
  { subj: 4, pron: 'Vosotros', verb: 'jugar', es: 'Vosotros {V} al ajedrez en la plaza.', hy: 'Դուք շախմատ եք խաղում հրապարակում։' },
  { subj: 0, pron: 'Yo', verb: 'decir', es: 'Yo {V} la verdad.', hy: 'Ես ասում եմ ճշմարտությունը։' },
  { subj: 2, pron: 'Gayane', verb: 'poner', es: 'Gayane {V} la mesa para la cena.', hy: 'Գայանեն սեղան է գցում ընթրիքի համար։' },
  { subj: 3, pron: 'Nosotros', verb: 'salir', es: 'Nosotros {V} de casa a las ocho.', hy: 'Մենք տնից դուրս ենք գալիս ժամը ութին։' },
  { subj: 5, pron: 'Ellas', verb: 'venir', es: 'Ellas {V} a la fiesta.', hy: 'Նրանք գալիս են խնջույքին։' },
  { subj: 1, pron: 'Tú', verb: 'pedir', es: 'Tú {V} un chocolate caliente.', hy: 'Դու տաք շոկոլադ ես պատվիրում։' },
  { subj: 2, pron: 'Mi hermano', verb: 'dormir', es: 'Mi hermano {V} en el sofá.', hy: 'Եղբայրս քնում է բազմոցին։' },
  { subj: 0, pron: 'Yo', verb: 'estar', es: 'Yo {V} en la academia de baile.', hy: 'Ես պարի ակադեմիայում եմ։' },
];

export const TIME_MARKERS: Record<string, { es: string; hy: string }> = {
  presente: { es: 'Todos los días', hy: 'Ամեն օր' },
  indefinido: { es: 'Ayer', hy: 'Երեկ' },
  imperfecto: { es: 'Antes, siempre', hy: 'Առաջ, միշտ' },
  perfecto: { es: 'Hoy', hy: 'Այսօր' },
  futuro: { es: 'Mañana', hy: 'Վաղը' },
  condicional: { es: 'Con más tiempo', hy: 'Ավելի շատ ժամանակով' },
};

/** Letters with mistakes to find: words in [wrong|right] brackets. */
export const LETTERS: { title: string; text: string; hy: string; level: Level }[] = [
  { title: 'Carta a una amiga', level: 'A2', hy: 'Նամակ ընկերուհուն',
    text: 'Querida Lucía: Ayer [fuí|fui] al cine con mi hermana. La película [estuvo|estuvo] muy divertida. Después [comimos|comimos] pizza y [bebimos|bebimos] zumo. Mi hermana [es|está] muy cansada hoy porque [dormió|durmió] poco. ¿Tú [qué|qué] hiciste el fin de semana? Un beso, Gayane.' },
  { title: 'Correo a la profesora', level: 'A2', hy: 'Նամակ ուսուցչուհուն',
    text: 'Hola, profesora: Esta semana [he estudiado|he estudiado] mucho. [He escribido|He escrito] una redacción sobre mi familia. Mañana no [puedo|puedo] ir a clase porque [tengo|tengo] un concurso de baile. ¿Me [puede|puede] enviar los deberes? Muchas gracias [para|por] todo. Saludos, Gayane.' },
  { title: 'Postal desde Sevilla', level: 'B1', hy: 'Բացիկ Սևիլիայից',
    text: '¡Hola, mamá! Sevilla [es|es] preciosa. El hotel [es|está] cerca de la catedral. Ayer [vi|vi] un espectáculo de flamenco y me [encantó|encantó]. Las bailarinas [llevaban|llevaban] vestidos rojos. Mañana [iré|iré] a Málaga en tren. Espero que [estás|estés] bien. ¡Te quiero!' },
  { title: 'Mensaje de cumpleaños', level: 'B1', hy: 'Ծննդյան հաղորդագրություն',
    text: 'Querido Pablo: ¡Feliz cumpleaños! Espero que [pasas|pases] un día increíble. Te [he comprado|he comprado] un regalo especial. Si [tendría|tuviera] más dinero, te [compraría|compraría] una bicicleta. Nos [vemos|vemos] el sábado en la fiesta. Un abrazo [muy|muy] fuerte.' },
  { title: 'Diario de invierno', level: 'A2', hy: 'Ձմեռային օրագիր',
    text: 'Hoy [hace|hace] mucho frío. [Hay|Hay] nieve en toda la ciudad. Por la mañana mi hermano y yo [hacemos|hicimos] un muñeco de nieve. Después [bebimos|bebimos] chocolate caliente. [Esta|Esta] noche vamos a decorar el árbol. ¡Me [gustan|gusta] mucho el invierno!' },
  { title: 'Reclamación al hotel', level: 'B2', hy: 'Բողոք հյուրանոցին',
    text: 'Estimados señores: Les escribo [por|para] informarles de un problema. Cuando [llegamos|llegamos] a la habitación, [era|estaba] sucia y no [habían|había] toallas. Les [pedimos|pedimos] que la [limpien|limpiaran], pero nadie vino. Les agradecería que me [devolvieran|devolvieran] parte del dinero. Atentamente, Gayane.' },
];
