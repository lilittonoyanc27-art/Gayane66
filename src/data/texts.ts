// Texts for reading (Biblioteca) and listening (Comprensión auditiva). DSL:
// @ id | type | level | Título | Armenian title
// - Speaker: Spanish || Armenian     (speaker optional: "- Spanish || Armenian")
// ? question | correct;wrong;wrong
export interface TLine { who?: string; es: string; hy: string }
export interface TQuestion { q: string; options: string[] }
export interface Text { id: string; type: string; level: string; es: string; hy: string; lines: TLine[]; questions: TQuestion[] }

export const TEXT_TYPES: Record<string, { es: string; hy: string; icon: string }> = {
  telefono: { es: 'Conversación telefónica', hy: 'Հեռախոսազրույց', icon: '📞' },
  tienda: { es: 'Diálogo en una tienda', hy: 'Երկխոսություն խանութում', icon: '🛍️' },
  aeropuerto: { es: 'Anuncio en el aeropuerto', hy: 'Հայտարարություն օդանավակայանում', icon: '🛫' },
  amigos: { es: 'Conversación entre amigos', hy: 'Զրույց ընկերների միջև', icon: '👯' },
  entrenador: { es: 'Instrucciones del entrenador', hy: 'Մարզչի հրահանգներ', icon: '🏋️' },
  receta: { es: 'Receta', hy: 'Բաղադրատոմս', icon: '🧁' },
  historia: { es: 'Historia corta', hy: 'Կարճ պատմություն', icon: '📖' },
  entrevista: { es: 'Entrevista', hy: 'Հարցազրույց', icon: '🎙️' },
  detective: { es: 'Relato de detectives', hy: 'Խուզարկուական պատմություն', icon: '🕵️' },
  invierno: { es: 'Historia de invierno', hy: 'Ձմեռային պատմություն', icon: '❄️' },
};

const RAW = `
@ tel1 | telefono | A1 | Una llamada de mamá | Զանգ մայրիկից
- Mamá: Hola, cariño. ¿Dónde estás? || Բարև, սիրելիս։ Որտե՞ղ ես։
- Gayane: Hola, mamá. Estoy en la biblioteca con Lucía. || Բարև, մամ։ Գրադարանում եմ Լուսիայի հետ։
- Mamá: ¿A qué hora vuelves a casa? || Ժամը քանիսի՞ն ես տուն վերադառնում։
- Gayane: A las siete. ¿Necesitas algo? || Ժամը յոթին։ Ինչ-որ բան պե՞տք է։
- Mamá: Sí, compra pan y leche, por favor. || Այո, հաց և կաթ գնիր, խնդրում եմ։
- Gayane: Vale, mamá. ¡Hasta luego! || Լավ, մամ։ Առայժմ։
? ¿Dónde está Gayane? | en la biblioteca;en casa;en el supermercado
? ¿A qué hora vuelve a casa? | a las siete;a las seis;a las nueve
? ¿Qué tiene que comprar? | pan y leche;pan y huevos;leche y fruta
@ tel2 | telefono | A2 | Reservar mesa | Սեղանի ամրագրում
- Restaurante: Restaurante El Sol, buenas tardes. || «Արև» ռեստորան, բարի օր։
- Gayane: Hola, quería reservar una mesa para el sábado. || Բարև, ուզում էի սեղան ամրագրել շաբաթ օրվա համար։
- Restaurante: ¿Para cuántas personas? || Քանի՞ հոգու համար։
- Gayane: Para cuatro personas, a las nueve de la noche. || Չորս հոգու համար, երեկոյան ժամը իննին։
- Restaurante: Lo siento, a las nueve está completo. ¿A las nueve y media? || Ցավում եմ, ժամը իննին լրիվ զբաղված է։ Ինը անց կե՞սին։
- Gayane: Sí, perfecto. A nombre de Gayane. || Այո, կատարյալ է։ Գայանեի անունով։
? ¿Para qué día es la reserva? | el sábado;el viernes;el domingo
? ¿Cuántas personas van a cenar? | cuatro;dos;seis
? ¿A qué hora es la reserva final? | a las nueve y media;a las nueve;a las diez
@ tienda1 | tienda | A1 | En la frutería | Մրգի խանութում
- Vendedor: ¡Buenos días! ¿Qué le pongo? || Բարի լույս։ Ի՞նչ տամ Ձեզ։
- Gayane: Un kilo de naranjas y medio kilo de fresas. || Մեկ կիլո նարինջ և կես կիլո ելակ։
- Vendedor: Las fresas están muy dulces hoy. ¿Algo más? || Ելակներն այսօր շատ քաղցր են։ Էլի՞ ինչ-որ բան։
- Gayane: Sí, tres plátanos. ¿Cuánto es todo? || Այո, երեք բանան։ Որքա՞ն է ընդհանուրը։
- Vendedor: Son cinco euros con cuarenta. || Հինգ եվրո քառասուն ցենտ։
? ¿Cuántas naranjas compra? | un kilo;medio kilo;tres
? ¿Cómo están las fresas? | muy dulces;muy caras;verdes
? ¿Cuánto paga? | 5,40 €;4,50 €;5,14 €
@ tienda2 | tienda | A2 | Devolver una camiseta | Շապիկի վերադարձ
- Gayane: Hola, quería devolver esta camiseta. Me queda pequeña. || Բարև, ուզում էի վերադարձնել այս շապիկը։ Փոքր է ինձ։
- Dependienta: ¿Tiene el ticket? || Կտրոնն ունե՞ք։
- Gayane: Sí, aquí está. La compré el lunes. || Այո, ահա։ Գնել եմ երկուշաբթի։
- Dependienta: ¿Prefiere otra talla o el dinero? || Նախընտրում եք այլ չա՞փս, թե՞ գումարը։
- Gayane: Prefiero una talla más grande, la M. || Նախընտրում եմ ավելի մեծ չափս՝ M։
? ¿Qué problema tiene la camiseta? | es pequeña;es fea;está rota
? ¿Cuándo la compró? | el lunes;el martes;ayer
? ¿Qué prefiere Gayane? | otra talla;el dinero;otro color
@ aero1 | aeropuerto | A2 | Anuncio de embarque | Նստեցման հայտարարություն
- Megafonía: Atención, por favor. Pasajeros del vuelo IB 3456 con destino a Madrid. || Ուշադրություն, խնդրում ենք։ IB 3456 չվերթի ուղևորներ՝ դեպի Մադրիդ։
- Megafonía: El embarque comenzará a las diez y cuarto por la puerta B12. || Նստեցումը կսկսվի ժամը տասն անց քառորդին՝ B12 դարպասից։
- Megafonía: Por favor, tengan preparados el pasaporte y la tarjeta de embarque. || Խնդրում ենք պատրաստ պահել անձնագիրը և նստեցման քարտը։
? ¿Adónde va el vuelo? | a Madrid;a Barcelona;a Ereván
? ¿Por qué puerta embarcan? | B12;B21;D12
? ¿A qué hora empieza el embarque? | a las 10:15;a las 10:45;a las 12:10
@ aero2 | aeropuerto | B1 | Vuelo retrasado | Ուշացած չվերթ
- Megafonía: Informamos a los pasajeros del vuelo VY 1022 a Sevilla de que el vuelo sale con un retraso de cuarenta minutos. || Տեղեկացնում ենք Սևիլիա մեկնող VY 1022 չվերթի ուղևորներին, որ չվերթը քառասուն րոպե ուշացումով կմեկնի։
- Megafonía: La nueva hora de salida es las dieciséis cincuenta. || Մեկնման նոր ժամն է 16:50։
- Megafonía: La puerta de embarque ha cambiado: ahora es la A7. Disculpen las molestias. || Նստեցման դարպասը փոխվել է՝ այժմ A7-ն է։ Ներողություն անհարմարության համար։
? ¿Cuánto tiempo de retraso hay? | cuarenta minutos;catorce minutos;una hora
? ¿Cuál es la nueva hora de salida? | 16:50;16:15;15:50
? ¿Cuál es la nueva puerta? | A7;A17;B7
@ amigos1 | amigos | A2 | Plan de sábado | Շաբաթ օրվա ծրագիր
- Pablo: ¿Qué haces el sábado? || Ի՞նչ ես անում շաբաթ օրը։
- Gayane: Por la mañana tengo clase de baile, pero por la tarde estoy libre. || Առավոտյան պարի դաս ունեմ, բայց կեսօրից հետո ազատ եմ։
- Pablo: ¿Vamos a la pista de hielo? || Գնա՞նք սահադաշտ։
- Gayane: ¡Vale! Pero no sé patinar muy bien. || Լավ։ Բայց այնքան էլ լավ չեմ սահում։
- Pablo: No pasa nada, yo te enseño. Quedamos a las cinco en la puerta. || Ոչինչ, ես քեզ կսովորեցնեմ։ Հանդիպենք ժամը հինգին մուտքի մոտ։
? ¿Qué hace Gayane el sábado por la mañana? | clase de baile;patina;estudia
? ¿Adónde van por la tarde? | a la pista de hielo;al cine;a la playa
? ¿A qué hora quedan? | a las cinco;a las cuatro;a las seis
@ amigos2 | amigos | B1 | El regalo de Lucía | Լուսիայի նվերը
- Marta: El viernes es el cumpleaños de Lucía. ¿Le compramos algo juntas? || Ուրբաթ Լուսիայի ծննդյան օրն է։ Միասին մի բան գնե՞նք նրան։
- Gayane: ¡Buena idea! Le encantan los libros de misterio. || Լավ միտք է։ Նա շատ է սիրում առեղծվածային գրքեր։
- Marta: Ya tiene muchos... ¿Y si le regalamos entradas para un concierto? || Արդեն շատ ունի... Իսկ եթե համերգի տոմսեր նվիրենք։
- Gayane: Perfecto. Yo pago la mitad y tú la otra mitad. || Կատարյալ է։ Ես կվճարեմ կեսը, դու՝ մյուս կեսը։
? ¿Cuándo es el cumpleaños de Lucía? | el viernes;el sábado;el jueves
? ¿Qué le regalan finalmente? | entradas para un concierto;un libro;una pulsera
? ¿Cómo pagan el regalo? | a medias;paga Marta;paga Gayane
@ entr1 | entrenador | A1 | Calentamiento | Տաքացում
- Entrenadora: Buenos días, chicas. Empezamos con el calentamiento. || Բարի լույս, աղջիկներ։ Սկսում ենք տաքացումից։
- Entrenadora: Levantad los brazos. Ahora, moved los hombros. || Բարձրացրե՛ք ձեռքերը։ Հիմա շարժե՛ք ուսերը։
- Entrenadora: Girad la cabeza a la derecha y luego a la izquierda. || Գլուխը թեքե՛ք աջ, հետո՝ ձախ։
- Entrenadora: Ahora, dad dos pasos hacia atrás y saltad tres veces. || Հիմա երկու քայլ արե՛ք հետ և երեք անգամ ցատկե՛ք։
? ¿Qué hacen primero? | levantan los brazos;saltan;giran
? ¿Hacia dónde dan los pasos? | hacia atrás;hacia delante;a la derecha
? ¿Cuántas veces saltan? | tres;dos;cuatro
@ entr2 | entrenador | A2 | Antes del torneo | Մրցաշարից առաջ
- Entrenador: Mañana es el torneo. Tenéis que dormir bien esta noche. || Վաղը մրցաշարն է։ Այս գիշեր պետք է լավ քնեք։
- Entrenador: Desayunad fuerte: fruta, pan y un poco de queso. || Լավ նախաճաշե՛ք՝ միրգ, հաց և մի քիչ պանիր։
- Entrenador: Llegad al teatro a las ocho y media, con el vestuario preparado. || Թատրոն եկե՛ք ժամը ութն անց կեսին՝ պատրաստ զգեստներով։
- Entrenador: Y lo más importante: ¡disfrutad del baile! || Եվ ամենակարևորը՝ վայելե՛ք պարը։
? ¿Cuándo es el torneo? | mañana;hoy;el sábado
? ¿A qué hora deben llegar? | a las 8:30;a las 8:00;a las 9:30
? ¿Qué es lo más importante? | disfrutar del baile;ganar;dormir
@ rec1 | receta | A2 | Batido de fresa | Ելակի կոկտեյլ
- Chef: Hoy preparamos un batido de fresa. Es muy fácil. || Այսօր ելակի կոկտեյլ ենք պատրաստում։ Շատ հեշտ է։
- Chef: Lava diez fresas y quítales las hojas. || Լվա տասը ելակ և հեռացրու տերևները։
- Chef: Pon las fresas en la batidora con un vaso de leche y una cucharada de miel. || Ելակները դիր հարիչի մեջ մեկ բաժակ կաթի և մեկ ճաշի գդալ մեղրի հետ։
- Chef: Bate durante un minuto y sirve con hielo. || Հարիր մեկ րոպե և մատուցիր սառույցով։
? ¿Cuántas fresas necesitas? | diez;dos;doce
? ¿Qué pones para endulzar? | miel;azúcar;chocolate
? ¿Cuánto tiempo bates? | un minuto;cinco minutos;diez segundos
@ rec2 | receta | B1 | Galletas de Navidad | Ծննդյան թխվածքաբլիթներ
- Abuela: Primero, precalienta el horno a ciento ochenta grados. || Նախ ջեռոցը նախապես տաքացրու մինչև հարյուր ութսուն աստիճան։
- Abuela: En un bol, mezcla doscientos gramos de harina con cien de mantequilla y ochenta de azúcar. || Ամանի մեջ խառնիր երկու հարյուր գրամ ալյուր հարյուր գրամ կարագի և ութսուն գրամ շաքարի հետ։
- Abuela: Añade un huevo y una cucharadita de canela. Amasa bien. || Ավելացրու մեկ ձու և մեկ թեյի գդալ դարչին։ Լավ շաղախիր։
- Abuela: Corta las galletas con forma de estrella y hornéalas doce minutos. || Թխվածքաբլիթները կտրիր աստղի ձևով և թխիր տասներկու րոպե։
? ¿A qué temperatura precalientas el horno? | 180 grados;200 grados;150 grados
? ¿Qué especia lleva? | canela;pimienta;vainilla
? ¿Qué forma tienen las galletas? | de estrella;de corazón;redonda
@ hist1 | historia | A2 | El gato de la vecina | Հարևանուհու կատուն
- Narrador: Un día de invierno, Gayane oyó un ruido en el jardín. || Ձմեռային մի օր Գայանեն այգում աղմուկ լսեց։
- Narrador: Era un gato blanco que temblaba de frío. || Դա մի սպիտակ կատու էր, որը դողում էր ցրտից։
- Narrador: Gayane lo llevó a casa y le dio un poco de leche caliente. || Գայանեն նրան տուն տարավ և մի քիչ տաք կաթ տվեց։
- Narrador: Por la tarde, vio un cartel: «Se busca gato blanco. Se llama Copo». || Կեսօրից հետո նա հայտարարություն տեսավ՝ «Փնտրվում է սպիտակ կատու։ Անունը Փաթիլ է»։
- Narrador: Era el gato de su vecina. La vecina, muy feliz, le regaló un pastel. || Դա իր հարևանուհու կատուն էր։ Հարևանուհին, շատ երջանիկ, նրան թխվածք նվիրեց։
? ¿De qué color era el gato? | blanco;negro;gris
? ¿Qué le dio Gayane? | leche caliente;agua;pescado
? ¿Cómo se llamaba el gato? | Copo;Nieve;Blanco
? ¿Qué le regaló la vecina? | un pastel;un gato;un libro
@ hist2 | historia | B1 | La bailarina que perdió su zapato | Կոշիկը կորցրած պարուհին
- Narrador: La noche del gran espectáculo, Elena no encontraba su zapato de baile. || Մեծ ներկայացման երեկոյան Ելենան չէր գտնում իր պարի կոշիկը։
- Narrador: Lo había buscado por todas partes: en su bolsa, en el vestuario, debajo del escenario. || Նա փնտրել էր ամենուրեք՝ պայուսակում, հանդերձարանում, բեմի տակ։
- Narrador: Faltaban cinco minutos y estaba muy nerviosa. || Մնացել էր հինգ րոպե, և նա շատ էր անհանգստացած։
- Narrador: Entonces decidió bailar descalza. El público aplaudió como nunca. || Այդ ժամանակ նա որոշեց բոբիկ պարել։ Հանդիսատեսը ծափահարեց, ինչպես երբեք։
- Narrador: Después descubrió que su hermano pequeño había escondido el zapato como broma. || Հետո նա պարզեց, որ փոքր եղբայրը թաքցրել էր կոշիկը՝ որպես կատակ։
? ¿Qué perdió Elena? | su zapato de baile;su vestido;su collar
? ¿Cómo bailó? | descalza;con zapatillas;no bailó
? ¿Quién escondió el zapato? | su hermano pequeño;su profesora;una amiga
@ hist3 | historia | B2 | La carta en el libro viejo | Նամակը հին գրքում
- Narrador: En la biblioteca, Gayane abrió un libro de 1950 y encontró una carta amarillenta. || Գրադարանում Գայանեն բացեց 1950 թվականի մի գիրք և գտավ դեղնած նամակ։
- Narrador: La carta decía: «Si alguien lee esto, que sepa que el tesoro de la familia está bajo el olivo». || Նամակում գրված էր․ «Եթե որևէ մեկը կարդա սա, թող իմանա, որ ընտանիքի գանձը ձիթենու տակ է»։
- Narrador: La bibliotecaria le contó que la casa con el olivo había pertenecido a una pianista famosa. || Գրադարանավարուհին պատմեց, որ ձիթենիով տունը պատկանել էր հայտնի դաշնակահարուհու։
- Narrador: Cuando por fin cavaron, no encontraron oro, sino partituras inéditas. || Երբ վերջապես փորեցին, ոսկի չգտան, այլ չհրատարակված նոտաներ։
- Narrador: Para la familia, aquella música valía más que cualquier tesoro. || Ընտանիքի համար այդ երաժշտությունն ավելի թանկ էր, քան ցանկացած գանձ։
? ¿Dónde encontró la carta? | en un libro viejo;en un cajón;en la calle
? ¿Dónde estaba el tesoro? | bajo el olivo;en el sótano;en la biblioteca
? ¿Qué encontraron? | partituras de música;oro;joyas
@ entrev1 | entrevista | B1 | Entrevista a una chef | Հարցազրույց շեֆ-խոհարարի հետ
- Periodista: ¿Cuándo empezaste a cocinar? || Ե՞րբ սկսեցիր ճաշ եփել։
- Chef: Empecé a los doce años, con mi abuela. Ella me enseñó a hacer pan. || Սկսեցի տասներկու տարեկանում՝ տատիկիս հետ։ Նա ինձ սովորեցրեց հաց թխել։
- Periodista: ¿Cuál es tu plato favorito? || Ո՞րն է քո սիրելի ուտեստը։
- Chef: La paella de verduras. Es sencilla, pero llena de sabor. || Բանջարեղենով պաելյան։ Պարզ է, բայց լի համով։
- Periodista: ¿Qué consejo darías a los jóvenes? || Ի՞նչ խորհուրդ կտայիր երիտասարդներին։
- Chef: Que no tengan miedo a equivocarse. Los errores enseñan mucho. || Որ չվախենան սխալվելուց։ Սխալները շատ բան են սովորեցնում։
? ¿Con quién aprendió a cocinar? | con su abuela;con su madre;en una escuela
? ¿Cuál es su plato favorito? | la paella de verduras;la tortilla;el gazpacho
? ¿Qué consejo da? | no tener miedo a equivocarse;cocinar rápido;comprar caro
@ entrev2 | entrevista | B2 | Entrevista a un bailarín | Հարցազրույց պարողի հետ
- Periodista: Has bailado en más de treinta países. ¿Cuál te ha impresionado más? || Պարել ես ավելի քան երեսուն երկրում։ Ո՞րն է քեզ ամենաշատը տպավորել։
- Bailarín: Sin duda, Japón. El público estaba en silencio total y luego aplaudía durante minutos. || Անկասկած, Ճապոնիան։ Հանդիսատեսը կատարյալ լռության մեջ էր, հետո րոպեներով ծափահարում էր։
- Periodista: Si no fueras bailarín, ¿qué serías? || Եթե պարող չլինեիր, ի՞նչ կլինեիր։
- Bailarín: Probablemente sería profesor de música, porque la música siempre ha sido mi vida. || Հավանաբար երաժշտության ուսուցիչ կլինեի, որովհետև երաժշտությունը միշտ եղել է իմ կյանքը։
? ¿En cuántos países ha bailado? | más de treinta;trece;menos de diez
? ¿Qué país le impresionó más? | Japón;España;Argentina
? ¿Qué sería si no fuera bailarín? | profesor de música;cocinero;actor
@ det1 | detective | B1 | El testigo del parque | Զբոսայգու վկան
- Testigo: Eran las ocho de la tarde. Yo estaba paseando a mi perro. || Ժամը երեկոյան ութն էր։ Ես զբոսնում էի շանս հետ։
- Testigo: Vi a un hombre alto con un abrigo verde. Llevaba una caja pequeña. || Տեսա մի բարձրահասակ տղամարդու՝ կանաչ վերարկուով։ Մի փոքր տուփ էր տանում։
- Testigo: Corrió hacia la estación de tren y desapareció. || Վազեց դեպի երկաթուղային կայարան և անհետացավ։
- Detective: ¿Recuerda algo más? || Էլի՞ ինչ-որ բան եք հիշում։
- Testigo: Sí, cojeaba un poco de la pierna derecha. || Այո, մի քիչ կաղում էր աջ ոտքից։
? ¿Qué hora era? | las ocho de la tarde;las ocho de la mañana;las diez
? ¿De qué color era el abrigo? | verde;negro;marrón
? ¿Adónde corrió el hombre? | a la estación de tren;al parque;al hotel
? ¿Qué detalle recuerda el testigo? | cojeaba;llevaba gafas;tenía barba
@ inv1 | invierno | A2 | La primera nevada | Առաջին ձյունը
- Narrador: Cuando Gayane se despertó, todo estaba blanco. || Երբ Գայանեն արթնացավ, ամեն ինչ սպիտակ էր։
- Narrador: Se puso el abrigo, la bufanda y las botas, y salió corriendo al jardín. || Հագավ վերարկուն, շարֆը և երկարաճիտ կոշիկները և վազելով դուրս եկավ այգի։
- Narrador: Con su hermano hizo un muñeco de nieve enorme con una zanahoria por nariz. || Եղբոր հետ մի հսկայական ձնեմարդ սարքեց՝ գազարից քթով։
- Narrador: Después, su madre les preparó chocolate caliente con canela. || Հետո մայրը նրանց համար տաք շոկոլադ պատրաստեց դարչինով։
? ¿Qué vio Gayane al despertarse? | todo estaba blanco;llovía;hacía sol
? ¿Qué usaron como nariz? | una zanahoria;un botón;una piedra
? ¿Qué bebieron después? | chocolate caliente;zumo;té frío
@ inv2 | invierno | B1 | El regalo misterioso | Խորհրդավոր նվերը
- Narrador: La mañana del seis de enero, había un paquete sin nombre debajo del árbol. || Հունվարի վեցի առավոտյան տոնածառի տակ անանուն մի փաթեթ կար։
- Narrador: Dentro había unos patines y una nota: «Para la chica que siempre baila». || Ներսում չմուշկներ էին և մի գրություն՝ «Այն աղջկան, որը միշտ պարում է»։
- Narrador: Gayane pensó en sus padres, en su abuela, en su profesora... || Գայանեն մտածեց ծնողների, տատիկի, ուսուցչուհու մասին...
- Narrador: Al final descubrió que había sido su hermano, que había ahorrado durante meses. || Վերջում պարզեց, որ եղբայրն էր եղել, որը ամիսներով գումար էր խնայել։
? ¿Qué día encontró el paquete? | el 6 de enero;el 25 de diciembre;el 31 de diciembre
? ¿Qué había dentro? | unos patines;un vestido;un libro
? ¿Quién le hizo el regalo? | su hermano;su abuela;su profesora
@ tel3 | telefono | B1 | Llamada al hotel | Զանգ հյուրանոց
- Hotel: Hotel Mar Azul, ¿en qué puedo ayudarle? || «Կապույտ ծով» հյուրանոց, ինչո՞վ կարող եմ օգնել։
- Gayane: Buenos días. Tengo una reserva para el día doce, pero quería cambiarla al día catorce. || Բարի լույս։ Ամրագրում ունեմ տասներկուսի համար, բայց ուզում էի փոխել տասնչորսի։
- Hotel: Un momento... Sí, es posible, pero la habitación con vistas al mar cuesta veinte euros más. || Մի պահ... Այո, հնարավոր է, բայց ծովի տեսարանով սենյակը քսան եվրո ավելի թանկ է։
- Gayane: No importa, la quiero con vistas al mar. ¿Tiene piscina el hotel? || Կարևոր չէ, ուզում եմ ծովի տեսարանով։ Հյուրանոցը լողավազան ունի՞։
- Hotel: Sí, en la terraza, abierta de nueve a nueve. || Այո, տեռասում, բաց է իննից ինը։
? ¿Para qué día quiere la nueva reserva? | el catorce;el doce;el cuatro
? ¿Cuánto más cuesta la habitación con vistas? | 20 €;12 €;14 €
? ¿Dónde está la piscina? | en la terraza;en el sótano;en el jardín
`;

function parse(raw: string): Text[] {
  const out: Text[] = [];
  let cur: Text | null = null;
  for (const line of raw.split('\n')) {
    if (line.startsWith('@')) {
      const [id, type, level, es, hy] = line.slice(1).split('|').map((s) => s.trim());
      cur = { id, type, level, es, hy, lines: [], questions: [] };
      out.push(cur);
    } else if (line.startsWith('- ') && cur) {
      const [left, hy] = line.slice(2).split('||').map((s) => s.trim());
      const m = left.match(/^([A-ZÁÉÍÓÚ][\wáéíóúñ ]{1,20}):\s(.+)$/);
      cur.lines.push(m ? { who: m[1], es: m[2], hy } : { es: left, hy });
    } else if (line.startsWith('? ') && cur) {
      const [q, opts] = line.slice(2).split('|').map((s) => s.trim());
      cur.questions.push({ q, options: opts.split(';') });
    }
  }
  return out;
}

export const TEXTS = parse(RAW);
