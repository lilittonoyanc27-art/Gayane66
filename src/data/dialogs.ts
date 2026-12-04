// Branching dialogues. DSL:
// # id | topic | Título | Armenian title | NPC name | icon | place
// nodeId: NPC line || Armenian
//  > player reply || Armenian => nextNode | keywords for typed/voice answers (comma separated)
// "end" as next ends the dialogue. A reply starting with "!" is a weak answer (no points).
export interface DOption { es: string; hy: string; next: string; kw: string[]; good: boolean }
export interface DNode { id: string; es: string; hy: string; options: DOption[] }
export interface Dialog { id: string; topic: string; es: string; hy: string; npc: string; icon: string; place: string; nodes: Record<string, DNode>; start: string }

export const DIALOG_TOPICS: Record<string, { es: string; hy: string }> = {
  dia: { es: 'Cómo ha ido el día', hy: 'Ինչպես անցավ օրը' }, amistad: { es: 'Amistad', hy: 'Ընկերություն' }, escuela: { es: 'Escuela', hy: 'Դպրոց' },
  baile: { es: 'Baile', hy: 'Պար' }, viajes: { es: 'Viajes', hy: 'Ճանապարհորդություն' }, familia: { es: 'Familia', hy: 'Ընտանիք' },
  hobbies: { es: 'Aficiones', hy: 'Հոբբիներ' }, compras: { es: 'Compras', hy: 'Գնումներ' }, futuro: { es: 'Planes de futuro', hy: 'Ապագայի ծրագրեր' },
  relaciones: { es: 'Relaciones', hy: 'Հարաբերություններ' }, suenos: { es: 'Sueños y metas', hy: 'Երազանքներ և նպատակներ' },
  emociones: { es: 'Emociones', hy: 'Զգացմունքներ' }, peliculas: { es: 'Películas', hy: 'Ֆիլմեր' }, invierno: { es: 'Vacaciones de invierno', hy: 'Ձմեռային արձակուրդ' },
  situaciones: { es: 'Situaciones de la vida', hy: 'Կյանքի իրավիճակներ' }, hotel: { es: 'Hotel', hy: 'Հյուրանոց' }, cafe: { es: 'Cafetería', hy: 'Սրճարան' },
};

const RAW = `
# dia1 | dia | ¿Qué tal tu día? | Ինչպե՞ս անցավ օրդ | Lucía | 👱‍♀️ | cafeteria
a: ¡Hola, Gayane! ¿Qué tal tu día? || Բարև, Գայանե՛։ Ինչպե՞ս անցավ օրդ։
 > ¡Muy bien! He tenido clase de baile. || Շատ լավ։ Պարի դաս եմ ունեցել։ => b | bien,baile,genial
 > Un poco cansado, he estudiado mucho. || Մի քիչ հոգնեցուցիչ, շատ եմ սովորել։ => c | cansad,estudi
 > !Bien. || Լավ։ => d | normal
b: ¡Qué guay! ¿Qué estilo habéis bailado hoy? || Ինչ լավ է։ Այսօր ի՞նչ ոճ եք պարել։
 > Hemos bailado salsa. Me encanta. || Սալսա ենք պարել։ Շատ եմ սիրում։ => e | salsa
 > Flamenco. Es difícil pero precioso. || Ֆլամենկո։ Դժվար է, բայց հրաշալի։ => e | flamenco
c: Vaya. ¿Qué has estudiado? || Վայ։ Ի՞նչ ես սովորել։
 > Gramática española: el subjuntivo. || Իսպաներենի քերականություն՝ սուբյունկտիվ։ => f | gramátic,subjuntivo,español
 > Matemáticas para un examen. || Մաթեմատիկա՝ քննության համար։ => f | matemátic,examen
d: ¿Solo bien? Cuéntame algo más. || Միայն լա՞վ։ Մի բան էլ պատմիր։
 > Por la mañana he ido al instituto y después he comido con mi familia. || Առավոտյան գնացել եմ դպրոց, հետո ճաշել եմ ընտանիքիս հետ։ => e | instituto,familia,comido
e: ¡Qué bien suena! ¿Y tienes planes para esta noche? || Լավ է հնչում։ Իսկ այս երեկոյի համար ծրագրեր ունե՞ս։
 > Sí, voy a ver una película con mi hermana. || Այո, քրոջս հետ ֆիլմ եմ դիտելու։ => g | película,ver
 > No, voy a descansar y leer un libro. || Ոչ, կհանգստանամ և գիրք կկարդամ։ => g | descansar,leer,libro
f: ¡Ánimo! Si quieres, mañana estudiamos juntas. || Քաջություն։ Եթե ուզես, վաղը միասին կսովորենք։
 > ¡Sí, gracias! ¿A qué hora quedamos? || Այո, շնորհակալ եմ։ Ժամը քանիսի՞ն հանդիպենք։ => h | gracias,hora,quedamos
 > !No, gracias. || Ոչ, շնորհակալ եմ։ => end | no
g: ¡Disfrútalo! Hablamos mañana. ¡Un beso! || Վայելիր։ Վաղը կխոսենք։ Համբույրներ։
 > ¡Hasta mañana, Lucía! || Մինչ վաղը, Լուսիա՛։ => end | hasta,adiós,chao
h: A las cinco en la biblioteca, ¿vale? || Ժամը հինգին գրադարանում, լա՞վ։
 > ¡Perfecto! Allí nos vemos. || Հիանալի է։ Այնտեղ կհանդիպենք։ => end | perfecto,vale,vemos
# amistad1 | amistad | Una amiga triste | Տխուր ընկերուհին | Sofía | 👩‍🦱 | parque
a: Hola... Hoy no estoy muy bien. || Բարև... Այսօր այնքան էլ լավ չեմ։
 > ¿Qué te pasa? ¿Puedo ayudarte? || Ի՞նչ է պատահել։ Կարո՞ղ եմ օգնել։ => b | pasa,ayudar,qué
 > !Ah, vale. Yo estoy muy bien. || Ա՜, լավ։ Ես շատ լավ եմ։ => c | vale
b: Mi mejor amiga se ha enfadado conmigo y no sé por qué. || Լավագույն ընկերուհիս բարկացել է ինձ վրա, և չգիտեմ ինչու։
 > ¿Has hablado con ella? Quizás es un malentendido. || Խոսե՞լ ես նրա հետ։ Գուցե թյուրիմացություն է։ => d | hablado,hablar,malentendido
 > Yo en tu lugar le escribiría un mensaje. || Քո տեղը ես նրան հաղորդագրություն կգրեի։ => d | escribir,mensaje,lugar
c: Ya... Me alegro por ti. || Հա... Ուրախ եմ քեզ համար։
 > Perdona, ¿te pasa algo? || Ներողություն, քեզ մի բա՞ն է պատահել։ => b | perdona,pasa
d: Tienes razón. Tengo miedo, pero voy a hablar con ella hoy. || Ճիշտ ես։ Վախենում եմ, բայց այսօր կխոսեմ նրա հետ։
 > ¡Muy bien! Las amigas de verdad siempre se perdonan. || Շատ լավ։ Իսկական ընկերուհիները միշտ ներում են իրար։ => e | amigas,perdonan,bien
 > Si quieres, te acompaño. || Եթե ուզես, կուղեկցեմ քեզ։ => e | acompaño,quieres
e: Gracias, Gayane. Eres una amiga de verdad. || Շնորհակալ եմ, Գայանե։ Դու իսկական ընկերուհի ես։
 > ¡Para eso están las amigas! || Ընկերուհիները դրա համար են։ => end | amigas,eso
# escuela1 | escuela | El primer día de clase | Դասի առաջին օրը | Profesor Martín | 👨‍🏫 | escuela
a: Buenos días. Eres nueva, ¿verdad? ¿Cómo te llamas? || Բարի լույս։ Դու նոր ես, չէ՞։ Ի՞նչ է քո անունը։
 > Me llamo Gayane. Encantada. || Իմ անունը Գայանե է։ Շատ հաճելի է։ => b | llamo,gayane,encantada
 > !Gayane. || Գայանե։ => b | gayane
b: Encantado, Gayane. ¿De dónde eres? || Շատ հաճելի է, Գայանե։ Որտեղի՞ց ես։
 > Soy de Armenia, de Ereván. || Հայաստանից եմ, Երևանից։ => c | armenia,ereván
c: ¡Qué interesante! ¿Cuánto tiempo llevas estudiando español? || Ինչ հետաքրքիր է։ Որքա՞ն ժամանակ է՝ իսպաներեն ես սովորում։
 > Llevo dos años estudiando español. || Երկու տարի է՝ իսպաներեն եմ սովորում։ => d | años,llevo
 > Solo unos meses, pero me encanta. || Ընդամենը մի քանի ամիս, բայց շատ եմ սիրում։ => d | meses,encanta
d: Hablas muy bien. ¿Cuál es tu asignatura favorita? || Շատ լավ ես խոսում։ Ո՞րն է քո սիրելի առարկան։
 > Me gusta mucho la música. || Ինձ շատ է դուր գալիս երաժշտությունը։ => e | música
 > Mi asignatura favorita es la historia. || Իմ սիրելի առարկան պատմությունն է։ => e | historia
 > Prefiero las matemáticas. || Նախընտրում եմ մաթեմատիկան։ => e | matemáticas
e: ¡Estupendo! Bienvenida a la clase. Siéntate al lado de Lucía. || Հիանալի է։ Բարի գալուստ դասարան։ Նստիր Լուսիայի կողքին։
 > Gracias, profesor. || Շնորհակալ եմ, պարոն ուսուցիչ։ => end | gracias
# baile1 | baile | Con la profesora de baile | Պարի ուսուցչուհու հետ | Carmen | 💃 | baile
a: ¡Hola, Gayane! ¿Estás lista para el ensayo? || Բարև, Գայանե։ Պատրա՞ստ ես փորձին։
 > ¡Sí! Tengo muchas ganas de bailar. || Այո։ Շատ եմ ուզում պարել։ => b | sí,ganas,bailar,lista
 > Estoy un poco nerviosa por el concurso. || Մի քիչ անհանգիստ եմ մրցույթի պատճառով։ => c | nerviosa,concurso
b: ¡Así me gusta! Hoy practicamos el giro de la salsa. ¿Lo recuerdas? || Այդպես եմ սիրում։ Այսօր սալսայի պտույտն ենք պարապում։ Հիշո՞ւմ ես։
 > Sí, primero un paso adelante y luego giro a la derecha. || Այո, նախ մեկ քայլ առաջ, հետո պտույտ դեպի աջ։ => d | paso,giro,derecha
 > No muy bien. ¿Me lo enseñas otra vez? || Այնքան էլ լավ չեմ հիշում։ Նորից ցույց կտա՞ս։ => d | enseñas,otra vez,no
c: Es normal estar nerviosa. ¿Sabes qué hago yo antes de salir al escenario? || Նորմալ է անհանգստանալը։ Գիտե՞ս ես ինչ եմ անում բեմ դուրս գալուց առաջ։
 > No, ¿qué haces? || Ոչ, ի՞նչ ես անում։ => e | qué,no
d: ¡Perfecto! Sigue el ritmo: un, dos, tres... cinco, seis, siete. || Կատարյալ է։ Հետևիր ռիթմին՝ մեկ, երկու, երեք... հինգ, վեց, յոթ։
 > ¡Ya lo tengo! ¿Lo repetimos con música? || Ստացվեց։ Կրկնե՞նք երաժշտությամբ։ => f | repetimos,música
e: Respiro profundamente y pienso que bailo solo para disfrutar. || Խորը շնչում եմ և մտածում, որ պարում եմ միայն վայելելու համար։
 > ¡Qué buen consejo! Lo voy a intentar. || Ինչ լավ խորհուրդ է։ Կփորձեմ։ => d | consejo,intentar
f: ¡Claro! Música, maestro. ¡A bailar! || Իհարկե։ Երաժշտություն։ Պարենք։
 > ¡Vamos! || Գնացինք։ => end | vamos
# viajes1 | viajes | Planeando un viaje | Ճամփորդության պլանավորում | Diego | 🧔 | agencia
a: Buenos días. ¿En qué puedo ayudarte? || Բարի լույս։ Ինչո՞վ կարող եմ օգնել։
 > Quiero viajar a España en verano. || Ուզում եմ ամռանը ճանապարհորդել Իսպանիա։ => b | españa,viajar,verano
 > Me gustaría ir a México. || Կցանկանայի գնալ Մեքսիկա։ => c | méxico
b: ¡Estupendo! ¿Prefieres playa o ciudad? || Հիանալի է։ Նախընտրում ես լողա՞փ, թե՞ քաղաք։
 > Prefiero la playa. Málaga, por ejemplo. || Նախընտրում եմ լողափը։ Օրինակ՝ Մալագա։ => d | playa,málaga
 > Ciudad: quiero visitar museos en Madrid. || Քաղաք՝ ուզում եմ թանգարաններ այցելել Մադրիդում։ => d | ciudad,madrid,museos
c: ¡México es increíble! ¿Qué te interesa más: la cultura o la naturaleza? || Մեքսիկան անհավատալի է։ Քեզ ավելի շատ ի՞նչն է հետաքրքրում՝ մշակույթը, թե՞ բնությունը։
 > La cultura: las pirámides y la comida. || Մշակույթը՝ բուրգերը և ուտելիքը։ => d | cultura,pirámides,comida
 > La naturaleza y las playas del Caribe. || Բնությունը և Կարիբյան լողափերը։ => d | naturaleza,playas,caribe
d: Muy bien. ¿Cuántos días quieres viajar? || Շատ լավ։ Քանի՞ օր ես ուզում ճանապարհորդել։
 > Una semana. || Մեկ շաբաթ։ => e | semana
 > Diez días, más o menos. || Մոտավորապես տասը օր։ => e | diez,días
e: Perfecto. Te preparo un presupuesto con vuelo y hotel. || Կատարյալ է։ Քեզ համար կպատրաստեմ նախահաշիվ՝ թռիչքով և հյուրանոցով։
 > ¡Muchas gracias! ¿Puede enviármelo por correo? || Շատ շնորհակալ եմ։ Կարո՞ղ եք ուղարկել էլ. փոստով։ => end | gracias,correo
# familia1 | familia | Hablando de la familia | Խոսելով ընտանիքի մասին | Abuela Rosa | 👵 | casa
a: Gayane, cariño, háblame de tu familia. ¿Tienes hermanos? || Գայանե, սիրելիս, պատմիր ընտանիքիդ մասին։ Եղբայրներ կամ քույրեր ունե՞ս։
 > Sí, tengo un hermano mayor. || Այո, ունեմ մեկ ավագ եղբայր։ => b | hermano
 > Tengo una hermana pequeña. || Ունեմ փոքր քույր։ => c | hermana
 > No, soy hija única. || Ոչ, ես միակ երեխան եմ։ => d | única,no
b: ¿Y os lleváis bien? || Իսկ լավ յոլա՞ եք գնում։
 > Sí, aunque a veces discutimos. || Այո, թեև երբեմն վիճում ենք։ => e | sí,aunque,discutimos
c: ¡Qué bonito! ¿Cuántos años tiene? || Ինչ լավ է։ Քանի՞ տարեկան է։
 > Tiene ocho años y le encanta dibujar. || Ութ տարեկան է և շատ է սիրում նկարել։ => e | años,dibujar
d: Entonces tus padres te miman mucho, ¿eh? || Ուրեմն ծնողներդ քեզ շատ են երեսի տալիս, հա՞։
 > ¡Un poco! Pero también tengo muchas responsabilidades. || Մի քիչ։ Բայց նաև շատ պարտականություններ ունեմ։ => e | poco,responsabilidades
e: ¿Y qué hacéis juntos los fines de semana? || Իսկ ի՞նչ եք միասին անում շաբաթ-կիրակի։
 > Cocinamos juntos y vemos películas. || Միասին ճաշ ենք եփում և ֆիլմեր դիտում։ => f | cocinamos,películas
 > Vamos a casa de mis abuelos. || Գնում ենք պապիկիս ու տատիկիս տուն։ => f | abuelos,casa
f: ¡Qué familia tan bonita! La familia es lo más importante. || Ինչ գեղեցիկ ընտանիք։ Ընտանիքն ամենակարևորն է։
 > Tienes razón, abuela. || Ճիշտ ես, տատիկ։ => end | razón
# hobbies1 | hobbies | Aficiones | Հոբբիներ | Pablo | 🧑 | plaza
a: Oye, ¿qué haces en tu tiempo libre? || Լսիր, ի՞նչ ես անում ազատ ժամանակ։
 > Bailo y escucho música. || Պարում եմ և երաժշտություն լսում։ => b | bailo,música
 > Me encanta leer novelas. || Շատ եմ սիրում վեպեր կարդալ։ => c | leer,novelas
 > Juego al ajedrez. || Շախմատ եմ խաղում։ => d | ajedrez
b: ¡Yo también! ¿Qué música te gusta? || Ես էլ։ Ինչպիսի՞ երաժշտություն ես սիրում։
 > Me gusta el pop latino. || Ինձ դուր է գալիս լատինական փոփը։ => e | pop,latino
 > Escucho de todo, pero sobre todo flamenco. || Ամեն ինչ եմ լսում, բայց հատկապես ֆլամենկո։ => e | flamenco,todo
c: ¿Cuál es el último libro que has leído? || Ո՞րն է վերջին գիրքը, որ կարդացել ես։
 > Una novela de misterio. ¡Me encantó! || Առեղծվածային վեպ։ Շատ դուր եկավ։ => e | misterio,novela
d: ¿En serio? ¿Jugamos una partida en la Plaza? || Իսկապե՞ս։ Մի խաղ խաղա՞նք Հրապարակում։
 > ¡Claro! Pero te advierto: juego muy bien. || Իհարկե։ Բայց զգուշացնում եմ՝ շատ լավ եմ խաղում։ => e | claro,partida
e: ¡Qué guay! Tenemos mucho en común. || Ինչ լավ է։ Շատ ընդհանրություններ ունենք։
 > ¡Sí! Podemos quedar este fin de semana. || Այո։ Կարող ենք հանդիպել այս շաբաթ-կիրակի։ => end | quedar,fin de semana
# compras1 | compras | En la tienda de regalos | Նվերների խանութում | Dependienta | 🛍️ | ropa
a: ¡Hola! ¿Buscas algo especial? || Բարև։ Մի հատուկ բա՞ն ես փնտրում։
 > Sí, busco un regalo para mi madre. || Այո, նվեր եմ փնտրում մայրիկիս համար։ => b | regalo,madre
 > Solo estoy mirando, gracias. || Ուղղակի նայում եմ, շնորհակալություն։ => c | mirando
b: ¿Qué le gusta a tu madre? || Մայրիկդ ի՞նչ է սիրում։
 > Le gustan las joyas. || Նա սիրում է զարդեր։ => d | joyas
 > Le encanta leer y las velas aromáticas. || Շատ է սիրում կարդալ և բուրավետ մոմեր։ => e | leer,velas
c: Perfecto. Si necesitas algo, estoy aquí. || Կատարյալ է։ Եթե ինչ-որ բան պետք լինի, ես այստեղ եմ։
 > Bueno... en realidad busco un regalo para mi madre. || Դե... իրականում մայրիկիս համար նվեր եմ փնտրում։ => b | regalo
d: Mira esta pulsera de plata. Cuesta veinticinco euros. || Նայիր այս արծաթե ապարանջանին։ Արժե քսանհինգ եվրո։
 > ¡Es preciosa! Me la llevo. || Հրաշալի է։ Վերցնում եմ։ => f | llevo,preciosa
 > ¿Tiene algo más barato? || Ավելի էժան բան ունե՞ք։ => e | barato
e: Tenemos este set de velas por doce euros. || Ունենք մոմերի այս հավաքածուն տասներկու եվրոյով։
 > Perfecto, me lo llevo. || Կատարյալ է, վերցնում եմ։ => f | llevo,perfecto
f: ¿Te lo envuelvo para regalo? || Նվերի համար փաթեթավորե՞մ։
 > Sí, por favor, con un lazo rosa. || Այո, խնդրում եմ, վարդագույն ժապավենով։ => end | sí,lazo
# futuro1 | futuro | ¿Qué quieres ser? | Ի՞նչ ես ուզում դառնալ | Tía Elena | 👩 | casa
a: Gayane, ya tienes quince años. ¿Qué quieres estudiar en el futuro? || Գայանե, արդեն տասնհինգ տարեկան ես։ Ապագայում ի՞նչ ես ուզում սովորել։
 > Me gustaría estudiar idiomas. || Կցանկանայի լեզուներ սովորել։ => b | idiomas
 > Quiero ser bailarina profesional. || Ուզում եմ պրոֆեսիոնալ պարուհի դառնալ։ => c | bailarina
 > Todavía no lo sé. || Դեռ չգիտեմ։ => d | no lo sé,todavía
b: ¡Qué buena idea! ¿Qué idiomas? || Ինչ լավ միտք է։ Ո՞ր լեզուները։
 > Español, inglés y quizás italiano. || Իսպաներեն, անգլերեն և գուցե իտալերեն։ => e | español,inglés,italiano
c: ¡Bailas muy bien! ¿Dónde te gustaría estudiar danza? || Շատ լավ ես պարում։ Որտե՞ղ կցանկանայիր պար սովորել։
 > En una academia de Madrid o de Sevilla. || Մադրիդի կամ Սևիլիայի ակադեմիայում։ => e | madrid,sevilla,academia
d: Es normal. ¿Qué cosas te hacen feliz? || Նորմալ է։ Ի՞նչն է քեզ երջանկացնում։
 > Bailar, viajar y hablar con gente nueva. || Պարելը, ճանապարհորդելը և նոր մարդկանց հետ խոսելը։ => e | bailar,viajar,gente
e: Si trabajas mucho, conseguirás todo lo que quieras. || Եթե շատ աշխատես, կհասնես այն ամենին, ինչ ուզում ես։
 > ¡Gracias, tía! Haré todo lo posible. || Շնորհակալ եմ, մորաքույր։ Կանեմ հնարավոր ամեն ինչ։ => end | gracias,posible
# relaciones1 | relaciones | Un conflicto en el grupo | Վեճ խմբում | Marta | 👧 | escuela
a: Gayane, Ana y Laura no se hablan desde ayer. ¿Qué hacemos? || Գայանե, Աննան և Լաուրան երեկվանից չեն խոսում։ Ի՞նչ անենք։
 > Deberíamos hablar con las dos. || Պետք է խոսենք երկուսի հետ էլ։ => b | hablar,dos
 > !No es nuestro problema. || Դա մեր խնդիրը չէ։ => c | problema
b: Vale, pero ¿juntas o por separado? || Լավ, բայց միասի՞ն, թե՞ առանձին։
 > Primero por separado y luego juntas. || Նախ առանձին, հետո միասին։ => d | separado,juntas
c: Pero son nuestras amigas... || Բայց նրանք մեր ընկերուհիներն են...
 > Tienes razón. Vamos a ayudarlas. || Ճիշտ ես։ Եկ օգնենք նրանց։ => b | razón,ayudar
d: Buena idea. ¿Y si las invitamos a merendar? || Լավ միտք է։ Իսկ եթե նրանց հրավիրենք կեսօրվա թեյի՞։
 > ¡Sí! Con chocolate caliente todo es más fácil. || Այո։ Տաք շոկոլադով ամեն ինչ ավելի հեշտ է։ => end | chocolate,sí
# suenos1 | suenos | Sueños | Երազանքներ | Abuelo Antonio | 👴 | casa
a: Cuando yo tenía tu edad, soñaba con ser marinero. ¿Y tú, con qué sueñas? || Երբ ես քո տարիքին էի, երազում էի նավաստի դառնալ։ Իսկ դու ինչի՞ մասին ես երազում։
 > Sueño con viajar por todo el mundo. || Երազում եմ ճանապարհորդել ամբողջ աշխարհով։ => b | viajar,mundo
 > Sueño con bailar en un gran escenario. || Երազում եմ պարել մեծ բեմում։ => c | bailar,escenario
b: ¿Y cuál sería el primer país? || Իսկ ո՞րը կլիներ առաջին երկիրը։
 > Primero iría a Argentina para aprender tango. || Նախ կգնայի Արգենտինա՝ տանգո սովորելու։ => d | argentina,tango
 > España, sin duda. || Իսպանիա, անկասկած։ => d | españa
c: Me imagino al público aplaudiendo. ¿Qué bailarías? || Պատկերացնում եմ ծափահարող հանդիսատեսին։ Ի՞նչ կպարեիր։
 > Una coreografía de flamenco con música moderna. || Ֆլամենկոյի պարային համար ժամանակակից երաժշտությամբ։ => d | flamenco,coreografía
d: Los sueños se cumplen si trabajas por ellos cada día. || Երազանքներն իրականանում են, եթե ամեն օր աշխատում ես դրանց համար։
 > Lo sé, abuelo. Nunca me rendiré. || Գիտեմ, պապիկ։ Երբեք չեմ հանձնվի։ => end | sé,nunca
# emociones1 | emociones | ¿Cómo te sientes? | Ինչպե՞ս ես քեզ զգում | Psicóloga Inés | 👩‍⚕️ | escuela
a: Hola, Gayane. ¿Cómo te sientes hoy, del uno al diez? || Բարև, Գայանե։ Ինչպե՞ս ես քեզ զգում այսօր՝ մեկից տասը։
 > Un ocho. Estoy contenta. || Ութ։ Գոհ եմ։ => b | ocho,contenta,bien
 > Un cuatro. Estoy un poco preocupada. || Չորս։ Մի քիչ անհանգիստ եմ։ => c | cuatro,preocupada,mal
b: ¡Me alegro! ¿Qué te ha puesto contenta? || Ուրախ եմ։ Ի՞նչն է քեզ ուրախացրել։
 > He sacado buena nota en el examen. || Քննությունից լավ գնահատական եմ ստացել։ => d | nota,examen
 > Mis amigas me han preparado una sorpresa. || Ընկերուհիներս ինձ համար անակնկալ են պատրաստել։ => d | sorpresa,amigas
c: Gracias por decírmelo. ¿Qué te preocupa? || Շնորհակալ եմ, որ ասացիր։ Ի՞նչն է քեզ անհանգստացնում։
 > Tengo muchos exámenes y poco tiempo. || Շատ քննություններ ունեմ և քիչ ժամանակ։ => e | exámenes,tiempo
e: Te propongo hacer un plan: un poco cada día y descansos para bailar. || Առաջարկում եմ պլան կազմել՝ ամեն օր մի քիչ և դադարներ պարելու համար։
 > Es una buena idea. Me siento mejor. || Լավ միտք է։ Ինձ ավելի լավ եմ զգում։ => d | idea,mejor
d: Recuerda: todas las emociones son normales. Hablar ayuda mucho. || Հիշիր՝ բոլոր զգացմունքները նորմալ են։ Խոսելը շատ է օգնում։
 > Gracias. Hablar contigo me ha ayudado. || Շնորհակալ եմ։ Քեզ հետ խոսելն օգնեց ինձ։ => end | gracias,ayudado
# peliculas1 | peliculas | Noche de cine | Կինոյի երեկո | Lucía | 👱‍♀️ | cine
a: ¿Qué película vemos esta noche? || Այս երեկո ո՞ր ֆիլմը դիտենք։
 > Una comedia, quiero reírme. || Կատակերգություն, ուզում եմ ծիծաղել։ => b | comedia,reír
 > Una de terror. ¡Me encanta pasar miedo! || Սարսափ ֆիլմ։ Շատ եմ սիրում վախենալ։ => c | terror,miedo
 > Una película de amor. || Սիրային ֆիլմ։ => b | amor
b: Vale. ¿Compramos palomitas? || Լավ։ Ադիբուդի գնե՞նք։
 > ¡Sí! Y un refresco grande. || Այո։ Եվ մեծ զովացուցիչ ըմպելիք։ => d | sí,palomitas,refresco
c: ¡Ay, no! Las películas de terror me dan pesadillas. || Ա՛խ, ոչ։ Սարսափ ֆիլմերից մղձավանջներ եմ տեսնում։
 > Vale, entonces elegimos una comedia. || Լավ, ուրեմն կատակերգություն կընտրենք։ => b | comedia,vale
d: ¿Cuál es tu película favorita de todos los tiempos? || Ո՞րն է բոլոր ժամանակների քո սիրելի ֆիլմը։
 > "Coco". Siempre lloro al final. || «Կոկո»։ Վերջում միշտ լացում եմ։ => e | coco
 > Me encantan las películas de Almodóvar. || Շատ եմ սիրում Ալմոդովարի ֆիլմերը։ => e | almodóvar
e: ¡Buena elección! Empieza la película. ¡Silencio! || Լավ ընտրություն։ Ֆիլմն սկսվում է։ Լռություն։
 > ¡Shhh! || Շշշ։ => end | shhh,vale
# invierno1 | invierno | Planes para las vacaciones de invierno | Ձմեռային արձակուրդի ծրագրեր | Pablo | 🧑 | parque
a: ¡Por fin vacaciones! ¿Qué vas a hacer en invierno? || Վերջապես արձակուրդ։ Ի՞նչ ես անելու ձմռանը։
 > Voy a ir a esquiar a la montaña. || Գնալու եմ լեռներ՝ դահուկ քշելու։ => b | esquiar,montaña
 > Me quedo en casa y decoro el árbol con mi familia. || Մնում եմ տանը և ընտանիքիս հետ տոնածառ եմ զարդարում։ => c | casa,árbol
b: ¡Qué envidia! ¿Sabes esquiar bien? || Ինչ նախանձելի է։ Լա՞վ ես դահուկ քշում։
 > Más o menos. ¡Pero me caigo mucho! || Այնպես-այնպես։ Բայց շատ եմ ընկնում։ => d | más o menos,caigo
c: ¡Qué bonito! ¿Qué comida preparáis en Navidad? || Ինչ գեղեցիկ է։ Ի՞նչ եք պատրաստում Սուրբ Ծննդին։
 > Galletas de jengibre y gata, un dulce armenio. || Կոճապղպեղով թխվածքաբլիթներ և գաթա՝ հայկական քաղցրավենիք։ => d | galletas,gata,dulce
d: Oye, ¿hacemos un muñeco de nieve mañana en el parque? || Լսիր, վաղը զբոսայգում ձնեմարդ սարքե՞նք։
 > ¡Sí! Llevo una bufanda y una zanahoria. || Այո։ Ես շարֆ և գազար կբերեմ։ => end | sí,bufanda,zanahoria
# situaciones1 | situaciones | En la farmacia | Դեղատանը | Farmacéutico | 👨‍⚕️ | ciudad
a: Buenas tardes. ¿Qué le pasa? || Բարի օր։ Ի՞նչ է պատահել Ձեզ։
 > Me duele mucho la garganta. || Կոկորդս շատ է ցավում։ => b | garganta,duele
 > Tengo fiebre y me duele la cabeza. || Ջերմություն ունեմ, և գլուխս ցավում է։ => c | fiebre,cabeza
b: ¿Desde cuándo? || Ե՞րբվանից։
 > Desde ayer por la noche. || Երեկ երեկոյից։ => d | ayer,desde
c: ¿Ha tomado algo? || Ինչ-որ բան ընդունե՞լ եք։
 > No, todavía nada. || Ոչ, դեռ ոչինչ։ => d | no,nada
d: Tome estas pastillas tres veces al día, después de comer. || Ընդունեք այս դեղահաբերը օրը երեք անգամ, ուտելուց հետո։
 > ¿Cuánto cuestan? || Որքա՞ն արժեն։ => e | cuestan,cuánto
e: Son seis euros con cincuenta. Y beba mucha agua. || Վեց եվրո հիսուն ցենտ։ Եվ շատ ջուր խմեք։
 > Muchas gracias. Aquí tiene. || Շատ շնորհակալ եմ։ Ահա, վերցրեք։ => end | gracias
# situaciones2 | situaciones | Me he perdido | Մոլորվել եմ | Señora | 👩‍🦳 | ciudad
a: Hola, guapa. Pareces perdida. ¿Te ayudo? || Բարև, սիրունս։ Կարծես մոլորվել ես։ Օգնե՞մ։
 > Sí, por favor. ¿Dónde está el Museo del Prado? || Այո, խնդրում եմ։ Որտե՞ղ է Պրադո թանգարանը։ => b | prado,museo,dónde
 > Busco la estación de metro más cercana. || Փնտրում եմ ամենամոտ մետրոյի կայարանը։ => c | metro,estación
b: Sigue todo recto y gira a la izquierda en el semáforo. Está a diez minutos. || Գնա ուղիղ և լուսացույցի մոտ թեքվիր ձախ։ Տասը րոպե է։
 > ¿Todo recto y a la izquierda? || Ուղի՞ղ և ձախ։ => d | recto,izquierda
c: Está ahí, al lado de la farmacia, enfrente del banco. || Այնտեղ է, դեղատան կողքին, բանկի դիմաց։
 > ¡Ah, la veo! Muchas gracias. || Ա՜, տեսնում եմ։ Շատ շնորհակալ եմ։ => end | gracias,veo
d: Exacto. No tiene pérdida. || Ճիշտ է։ Չես մոլորվի։
 > ¡Muchísimas gracias, señora! || Շատ-շատ շնորհակալ եմ, տիկին։ => end | gracias
# hotel1 | hotel | Llegada al hotel | Ժամանում հյուրանոց | Recepcionista | 🛎️ | hotel
a: Bienvenida al Hotel Estrella. ¿Tiene reserva? || Բարի գալուստ «Աստղ» հյուրանոց։ Ամրագրում ունե՞ք։
 > Sí, a nombre de Gayane. || Այո, Գայանեի անունով։ => b | sí,nombre,gayane
 > No, ¿tienen habitaciones libres? || Ոչ, ազատ սենյակներ ունե՞ք։ => c | no,libres,habitaciones
b: Perfecto. Una habitación doble para tres noches. ¿Me deja su pasaporte? || Կատարյալ է։ Երկտեղանոց սենյակ երեք գիշերով։ Կտա՞ք Ձեր անձնագիրը։
 > Claro, aquí tiene. || Իհարկե, ահա։ => d | claro,aquí
c: Sí, nos queda una individual por ochenta euros la noche. || Այո, մնացել է մեկտեղանոց սենյակ՝ ութսուն եվրո մեկ գիշերը։
 > Perfecto, me la quedo. ¿El desayuno está incluido? || Կատարյալ է, վերցնում եմ։ Նախաճաշը ներառվա՞ծ է։ => e | desayuno,incluido
d: Gracias. Su habitación es la 305, en el tercer piso. || Շնորհակալություն։ Ձեր սենյակը 305-ն է, երրորդ հարկում։
 > ¿A qué hora es el desayuno? || Ժամը քանիսի՞ն է նախաճաշը։ => e | desayuno,hora
e: El desayuno es de siete a diez, en el restaurante. || Նախաճաշը յոթից տասն է, ռեստորանում։
 > ¿Hay wifi en la habitación? || Սենյակում wifi կա՞։ => f | wifi
 > Muchas gracias. ¡Hasta luego! || Շատ շնորհակալ եմ։ Առայժմ։ => end | gracias
f: Sí, la contraseña está en la tarjeta. ¡Que disfrute de su estancia! || Այո, գաղտնաբառը քարտի վրա է։ Հաճելի հանգիստ։
 > ¡Gracias! || Շնորհակալություն։ => end | gracias
# hotel2 | hotel | Un problema en la habitación | Խնդիր սենյակում | Recepcionista | 🛎️ | hotel
a: Recepción, buenas noches. ¿Dígame? || Ընդունարան, բարի երեկո։ Լսում եմ։
 > Hola, la calefacción de mi habitación no funciona. || Բարև, իմ սենյակի ջեռուցումը չի աշխատում։ => b | calefacción,funciona
 > No hay toallas en el baño. || Լոգարանում սրբիչներ չկան։ => c | toallas
b: Lo siento mucho. Enviamos a un técnico ahora mismo. || Շատ ցավում եմ։ Հիմա տեխնիկ ենք ուղարկում։
 > ¿Cuánto tiempo tardará? Hace mucho frío. || Որքա՞ն ժամանակ կպահանջվի։ Շատ ցուրտ է։ => d | tiempo,frío
c: Disculpe. Ahora mismo se las subimos. || Ներեցեք։ Հենց հիմա կբարձրացնենք։
 > Gracias, muy amable. || Շնորհակալություն, շատ բարի եք։ => end | gracias,amable
d: Unos diez minutos. Si quiere, le cambiamos de habitación. || Մոտ տասը րոպե։ Եթե ցանկանաք, կփոխենք Ձեր սենյակը։
 > Prefiero cambiar de habitación, por favor. || Նախընտրում եմ փոխել սենյակը, խնդրում եմ։ => end | cambiar
 > Espero diez minutos, gracias. || Կսպասեմ տասը րոպե, շնորհակալություն։ => end | espero
# cafe1 | cafe | En la cafetería | Սրճարանում | Camarero | 🧑‍🍳 | cafeteria
a: ¡Hola! ¿Qué te pongo? || Բարև։ Ի՞նչ բերեմ քեզ։
 > Un chocolate caliente, por favor. || Մի տաք շոկոլադ, խնդրում եմ։ => b | chocolate
 > Un zumo de naranja y un cruasán. || Նարնջի հյութ և կրուասան։ => c | zumo,naranja,cruasán
b: ¿Con churros? Están recién hechos. || Չուրոսո՞վ։ Հենց նոր են պատրաստված։
 > ¡Sí, claro! || Այո, իհարկե։ => d | sí,claro
 > No, gracias, solo el chocolate. || Ոչ, շնորհակալություն, միայն շոկոլադը։ => d | no,solo
c: ¿Para tomar aquí o para llevar? || Այստե՞ղ ես ուտելու, թե՞ տանելու։
 > Para tomar aquí. || Այստեղ։ => d | aquí
 > Para llevar, por favor. || Տանելու, խնդրում եմ։ => d | llevar
d: Muy bien. Son cuatro euros con veinte. || Շատ լավ։ Չորս եվրո քսան ցենտ։
 > ¿Puedo pagar con tarjeta? || Կարո՞ղ եմ քարտով վճարել։ => e | tarjeta
 > Aquí tienes cinco euros. || Ահա հինգ եվրո։ => f | cinco,aquí
e: Claro, acerca la tarjeta. ¡Listo! || Իհարկե, մոտեցրու քարտը։ Պատրաստ է։
 > ¡Gracias! || Շնորհակալություն։ => end | gracias
f: Y aquí tienes ochenta céntimos de cambio. ¡Que aproveche! || Ահա քո մանրը՝ ութսուն ցենտ։ Բարի ախորժակ։
 > ¡Gracias, igualmente! || Շնորհակալություն, նույնը ձեզ։ => end | gracias
# escuela2 | escuela | Has olvidado los deberes | Մոռացել ես տնային աշխատանքը | Profesora Ruiz | 👩‍🏫 | escuela
a: Gayane, ¿dónde están tus deberes? || Գայանե, որտե՞ղ է քո տնային աշխատանքը։
 > Lo siento, profesora. Los he olvidado en casa. || Ներեցեք, տիկին ուսուցչուհի։ Տանն եմ մոռացել։ => b | siento,olvidado
 > !Mi perro se los ha comido. || Շունս կերել է։ => c | perro
b: Gracias por ser sincera. ¿Puedes traerlos mañana? || Շնորհակալ եմ անկեղծության համար։ Կարո՞ղ ես վաղը բերել։
 > Sí, se los traigo mañana sin falta. || Այո, վաղն անպայման կբերեմ։ => d | sí,mañana
c: ¿De verdad? Es la excusa más antigua del mundo... || Իսկապե՞ս։ Դա աշխարհի ամենահին արդարացումն է...
 > Perdón, es broma. Los he olvidado en casa. || Ներողություն, կատակ էր։ Տանն եմ մոռացել։ => b | perdón,olvidado
d: De acuerdo. Pero que no se repita, ¿eh? || Համաձայն եմ։ Բայց թող չկրկնվի, լա՞վ։
 > No se repetirá. ¡Gracias por entenderme! || Չի կրկնվի։ Շնորհակալ եմ, որ հասկացաք։ => end | gracias,repetirá
# amistad2 | amistad | Una amiga nueva | Նոր ընկերուհի | Valentina | 👩‍🦰 | baile
a: Hola, soy Valentina. Acabo de llegar de Colombia. || Բարև, ես Վալենտինան եմ։ Հենց նոր եմ եկել Կոլումբիայից։
 > ¡Bienvenida! Yo soy Gayane, de Armenia. || Բարի գալուստ։ Ես Գայանեն եմ՝ Հայաստանից։ => b | bienvenida,gayane
b: ¡Qué bien! ¿Llevas mucho tiempo aquí? || Ինչ լավ է։ Երկա՞ր ժամանակ է այստեղ ես։
 > Un año. Si quieres, te enseño la ciudad. || Մեկ տարի։ Եթե ուզես, քեզ քաղաքը ցույց կտամ։ => c | año,enseño,ciudad
c: ¡Me encantaría! ¿Qué sitio me recomiendas? || Շատ կուզեի։ Ո՞ր վայրը կխորհուրդ տաս։
 > Te recomiendo la Plaza de los Juegos. ¡Es muy divertida! || Խորհուրդ եմ տալիս Խաղերի հրապարակը։ Շատ զվարճալի է։ => d | plaza,juegos
 > El Parque de Aventuras, sobre todo en invierno. || Արկածների այգին, հատկապես ձմռանը։ => d | parque,aventuras
d: ¡Genial! ¿Me das tu número? || Հիանալի է։ Կտա՞ս հեռախոսահամարդ։
 > Claro. Te escribo un mensaje ahora mismo. || Իհարկե։ Հենց հիմա քեզ հաղորդագրություն եմ գրում։ => end | claro,mensaje
`;

function parse(raw: string): Dialog[] {
  const out: Dialog[] = [];
  let cur: Dialog | null = null;
  let node: DNode | null = null;
  for (const line of raw.split('\n')) {
    if (!line.trim()) continue;
    if (line.startsWith('#')) {
      const [id, topic, es, hy, npc, icon, place] = line.slice(1).split('|').map((s) => s.trim());
      cur = { id, topic, es, hy, npc, icon, place, nodes: {}, start: 'a' };
      out.push(cur);
    } else if (line.startsWith(' >') && node) {
      const [body, rest] = line.slice(2).split('=>');
      const [es, hy] = body.split('||').map((s) => s.trim());
      const [next, kw] = rest.split('|').map((s) => s.trim());
      const weak = es.startsWith('!');
      node.options.push({ es: weak ? es.slice(1) : es, hy, next, kw: (kw ?? '').split(',').map((k) => k.trim().toLowerCase()).filter(Boolean), good: !weak });
    } else if (cur) {
      const i = line.indexOf(':');
      const id = line.slice(0, i).trim();
      const [es, hy] = line.slice(i + 1).split('||').map((s) => s.trim());
      node = { id, es, hy, options: [] };
      cur.nodes[id] = node;
    }
  }
  return out;
}

export const DIALOGS = parse(RAW);
