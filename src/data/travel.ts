// Travel simulator: 8 cities, each with situational tasks. DSL inside each city:
// task icon | situation es || hy | NPC line es || hy | correct;wrong;wrong | Armenian explanation
export interface TravelTask { icon: string; sit: string; sitHy: string; npc: string; npcHy: string; options: string[]; why: string }
export interface City { id: string; es: string; hy: string; country: string; countryHy: string; flag: string; landmark: string; landmarkHy: string; color: string; fact: string; factHy: string; tasks: TravelTask[] }

function tasks(raw: string): TravelTask[] {
  return raw.trim().split('\n').map((l) => {
    const [icon, sit, npc, opts, why] = l.split('|').map((s) => s.trim());
    const [s1, s2] = sit.split('||').map((s) => s.trim());
    const [n1, n2] = npc.split('||').map((s) => s.trim());
    return { icon, sit: s1, sitHy: s2, npc: n1, npcHy: n2, options: opts.split(';'), why };
  });
}

export const CITIES: City[] = [
  { id: 'madrid', es: 'Madrid', hy: 'Մադրիդ', country: 'España', countryHy: 'Իսպանիա', flag: '🇪🇸', landmark: 'el Museo del Prado', landmarkHy: 'Պրադո թանգարան', color: 'from-rose-200 to-amber-100',
    fact: 'Madrid es la capital de España y está en el centro del país.', factHy: 'Մադրիդը Իսպանիայի մայրաքաղաքն է և գտնվում է երկրի կենտրոնում։',
    tasks: tasks(`
🛬 | Llegas al aeropuerto de Barajas. || Ժամանում ես Բարախաս օդանավակայան։ | ¿Cuál es el motivo de su viaje? || Ո՞րն է Ձեր ճամփորդության նպատակը։ | Turismo. Voy a estar una semana.;Tengo quince maletas.;Mi motivo es azul. | Հարցին պատասխանում ենք նպատակով՝ Turismo (զբոսաշրջություն)։
🚇 | Quieres ir al centro en metro. || Ուզում ես մետրոյով գնալ կենտրոն։ | ¿Qué billete quiere? || Ի՞նչ տոմս եք ուզում։ | Un billete sencillo para Sol, por favor.;Quiero una sopa, por favor.;Un billete para mañana ayer. | Billete sencillo = մեկ ուղղությամբ տոմս։
🖼️ | Estás en la entrada del Museo del Prado. || Պրադո թանգարանի մուտքի մոտ ես։ | ¿Tiene carné de estudiante? || Ուսանողական քարտ ունե՞ք։ | Sí, aquí lo tiene. ¿Hay descuento?;No, tengo hambre.;Sí, soy un museo. | Ուսանողներին հաճախ զեղչ է տրվում (descuento)։
🥘 | Comes en un restaurante de la Plaza Mayor. || Ճաշում ես Պլասա Մայորի ռեստորանում։ | ¿Qué va a tomar de primero? || Առաջին ուտեստի համար ի՞նչ կվերցնեք։ | De primero, una ensalada mixta.;De primero, la cuenta.;De primero, el metro. | «De primero» = առաջին ուտեստի համար։
`) },
  { id: 'barcelona', es: 'Barcelona', hy: 'Բարսելոնա', country: 'España', countryHy: 'Իսպանիա', flag: '🇪🇸', landmark: 'la Sagrada Familia', landmarkHy: 'Սագրադա Ֆամիլիա', color: 'from-sky-200 to-amber-100',
    fact: 'En Barcelona se hablan dos lenguas: el catalán y el español.', factHy: 'Բարսելոնայում խոսում են երկու լեզվով՝ կատալոներեն և իսպաներեն։',
    tasks: tasks(`
🚆 | Compras un billete de tren de Madrid a Barcelona. || Գնացքի տոմս ես գնում Մադրիդից Բարսելոնա։ | ¿Ida o ida y vuelta? || Միայն գնա՞լ, թե՞ գնալ-վերադառնալ։ | Ida y vuelta, por favor. Vuelvo el domingo.;Ida y vuelta mi abuela.;No, gracias, soy tren. | Ida y vuelta = գնալ-վերադառնալ։
⛪ | Quieres entrar en la Sagrada Familia. || Ուզում ես մտնել Սագրադա Ֆամիլիա։ | Lo siento, hoy está completo sin reserva. || Ցավում եմ, այսօր առանց ամրագրման լրիվ զբաղված է։ | ¿Puedo reservar para mañana por la mañana?;Pues entro por la ventana.;Vale, me como la entrada. | Reservar = ամրագրել։
🗺️ | Buscas el Parque Güell. || Փնտրում ես Գուել զբոսայգին։ | Coge el autobús 24 y bájate en la cuarta parada. || Նստիր 24 ավտոբուսը և իջիր չորրորդ կանգառում։ | ¿En la cuarta parada? Muchas gracias.;¿El autobús es de chocolate?;No me gusta el número 24. | Կրկնել տեղեկությունը՝ ճիշտ հասկանալու համար։
🏖️ | En la playa de la Barceloneta hace mucho sol. || Բարսելոնետայի լողափում շատ արևոտ է։ | ¿Quieres alquilar una sombrilla? || Ուզո՞ւմ ես հովանոց վարձել։ | Sí, ¿cuánto cuesta por día?;Sí, quiero comprar el sol.;No, prefiero la nieve. | ¿Cuánto cuesta? = Որքա՞ն արժե։
`) },
  { id: 'valencia', es: 'Valencia', hy: 'Վալենսիա', country: 'España', countryHy: 'Իսպանիա', flag: '🇪🇸', landmark: 'la Ciudad de las Artes y las Ciencias', landmarkHy: 'Արվեստների և գիտությունների քաղաք', color: 'from-orange-200 to-sky-100',
    fact: 'Valencia es la cuna de la paella y celebra las Fallas en marzo.', factHy: 'Վալենսիան պաելյայի բնօրրանն է, և այնտեղ մարտին նշում են Ֆալյասը։',
    tasks: tasks(`
🏨 | Llegas al hotel en Valencia. || Ժամանում ես Վալենսիայի հյուրանոց։ | ¿Tiene reserva? || Ամրագրում ունե՞ք։ | Sí, una habitación individual a nombre de Gayane.;Sí, tengo una paella.;No, tengo un perro. | Habitación individual = մեկտեղանոց սենյակ։
🥘 | Pides una paella en un restaurante de la playa. || Պաելյա ես պատվիրում լողափի ռեստորանում։ | La paella es para dos personas como mínimo. || Պաելյան առնվազն երկու հոգու համար է։ | Entonces, una paella para dos. Mi amiga come conmigo.;Entonces me como dos sillas.;Vale, una paella para cero. | Como mínimo = առնվազն։
🔬 | En el museo de las ciencias. || Գիտությունների թանգարանում։ | El museo cierra a las siete. || Թանգարանը փակվում է ժամը յոթին։ | Entonces tenemos dos horas. ¡Vamos rápido!;Entonces abre a las siete.;No me gusta la hora. | Cerrar = փակվել։
🍊 | En el mercado central. || Կենտրոնական շուկայում։ | ¿Cuántas naranjas quiere? || Քանի՞ նարինջ եք ուզում։ | Un kilo, por favor.;Un litro de naranjas.;Una naranja muy azul. | Մրգերը վաճառվում են կիլոգրամով (kilo)։
`) },
  { id: 'sevilla', es: 'Sevilla', hy: 'Սևիլիա', country: 'España', countryHy: 'Իսպանիա', flag: '🇪🇸', landmark: 'la Giralda y la Plaza de España', landmarkHy: 'Խիրալդա և Իսպանիայի հրապարակ', color: 'from-amber-200 to-rose-100',
    fact: 'Sevilla es famosa por el flamenco y la Feria de Abril.', factHy: 'Սևիլիան հայտնի է ֆլամենկոյով և Ապրիլյան տոնավաճառով։',
    tasks: tasks(`
💃 | Quieres ver un espectáculo de flamenco. || Ուզում ես ֆլամենկոյի ներկայացում դիտել։ | Hay dos sesiones: a las ocho y a las diez. || Երկու ներկայացում կա՝ ժամը ութին և տասին։ | Dos entradas para la sesión de las ocho, por favor.;Dos sesiones para mi entrada.;Quiero bailar en la taquilla. | Sesión = սեանս, ներկայացում։
🌡️ | En verano hace mucho calor en Sevilla. || Ամռանը Սևիլիայում շատ շոգ է։ | Hoy estamos a cuarenta grados. || Այսօր քառասուն աստիճան է։ | ¡Uf! Necesito agua fría y un sombrero.;Necesito un abrigo de invierno.;Quiero bufanda y guantes. | Շոգին պետք է ջուր և գլխարկ։
🐎 | Paseas en coche de caballos. || Զբոսնում ես ձիակառքով։ | ¿Adónde la llevo, señorita? || Ո՞ւր տանեմ Ձեզ, օրիորդ։ | A la Plaza de España, por favor.;A la luna, por favor.;Al caballo, por favor. | Llevar a… = տանել դեպի…։
🍊 | Hay naranjos por toda la ciudad. || Ամբողջ քաղաքում նարնջենիներ կան։ | ¡Cuidado! Estas naranjas son muy amargas. || Զգույշ։ Այս նարինջները շատ դառն են։ | ¿Amargas? Entonces no me las como.;¡Qué dulces! Me como diez.;Las naranjas son de chocolate. | Amargo = դառը։
`) },
  { id: 'malaga', es: 'Málaga', hy: 'Մալագա', country: 'España', countryHy: 'Իսպանիա', flag: '🇪🇸', landmark: 'el Museo Picasso', landmarkHy: 'Պիկասոյի թանգարան', color: 'from-cyan-200 to-yellow-100',
    fact: 'Málaga es la ciudad natal de Pablo Picasso y de Antonio Banderas.', factHy: 'Մալագան Պաբլո Պիկասոյի և Անտոնիո Բանդերասի հայրենի քաղաքն է։',
    tasks: tasks(`
🛫 | En el aeropuerto de Málaga han perdido tu maleta. || Մալագայի օդանավակայանում կորցրել են քո ճամպրուկը։ | ¿Cómo es su maleta? || Ինչպիսի՞ն է Ձեր ճամպրուկը։ | Es grande, de color rosa, con ruedas.;Es simpática y habla español.;Mi maleta tiene quince años. | Ճամպրուկը նկարագրում ենք չափսով և գույնով։
🎨 | En el Museo Picasso. || Պիկասոյի թանգարանում։ | ¿Le gusta el arte moderno? || Ձեզ դուր գալի՞ս է ժամանակակից արվեստը։ | Sí, me encanta, sobre todo los colores de Picasso.;Sí, me encanta la paella.;No, prefiero el aeropuerto. | Me encanta = շատ եմ սիրում։
🐟 | En un chiringuito de la playa. || Լողափնյա սրճարանում։ | Hoy tenemos espetos de sardinas. || Այսօր ունենք սարդինաներ շամփուրի վրա։ | ¡Qué ricos! Una ración, por favor.;No, gracias, soy sardina.;¿Espetos? Me pongo el abrigo. | Ración = բաժին։
☀️ | Quieres alquilar una bicicleta. || Ուզում ես հեծանիվ վարձել։ | Son diez euros por cuatro horas. || Չորս ժամը տասը եվրո է։ | Perfecto. ¿Necesita mi pasaporte?;¿Diez horas por cuatro euros?;No sé montar en euro. | Վարձույթի համար հաճախ անձնագիր են խնդրում։
`) },
  { id: 'buenosaires', es: 'Buenos Aires', hy: 'Բուենոս Այրես', country: 'Argentina', countryHy: 'Արգենտինա', flag: '🇦🇷', landmark: 'el barrio de La Boca', landmarkHy: 'Լա Բոկա թաղամաս', color: 'from-sky-200 to-white',
    fact: 'En Argentina se usa «vos» en lugar de «tú»: «vos tenés».', factHy: 'Արգենտինայում «tú»-ի փոխարեն օգտագործում են «vos»՝ «vos tenés»։',
    tasks: tasks(`
💃 | En una milonga (un baile de tango). || Միլոնգայում (տանգոյի պարահանդես)։ | ¿Bailás tango? || Տանգո պարո՞ւմ ես։ | Un poco. ¿Me enseñás?;Sí, bailo tango con mi maleta.;No, como tango. | Արգենտինայում՝ bailás = bailas, enseñás = enseñas։
🧉 | Un amigo argentino te ofrece mate. || Արգենտինացի ընկերդ քեզ մատե է առաջարկում։ | ¿Querés probar el mate? || Ուզո՞ւմ ես փորձել մատեն։ | ¡Sí, gracias! ¿Es como el té?;No, quiero un mate de fútbol.;Sí, me lo pongo en la cabeza. | Մատեն ավանդական թեյանման ըմպելիք է։
🎨 | En el barrio de La Boca. || Լա Բոկա թաղամասում։ | Las casas son de muchos colores. || Տները շատ գույների են։ | ¡Qué bonitas! Voy a hacer muchas fotos.;¡Qué frío! Están tristes.;Son de chocolate. | Hacer fotos = լուսանկարել։
🥩 | En una parrilla argentina. || Արգենտինական գրիլ-ռեստորանում։ | ¿Cómo querés la carne? || Ինչպե՞ս ես ուզում միսը։ | Bien hecha, por favor.;Muy azul, por favor.;En la maleta, por favor. | Bien hecha = լավ եփված։
`) },
  { id: 'mexico', es: 'Ciudad de México', hy: 'Մեխիկո', country: 'México', countryHy: 'Մեքսիկա', flag: '🇲🇽', landmark: 'el Zócalo y Teotihuacán', landmarkHy: 'Սոկալո և Տեոտիուական', color: 'from-emerald-200 to-rose-100',
    fact: 'Ciudad de México es una de las ciudades más grandes del mundo.', factHy: 'Մեխիկոն աշխարհի ամենամեծ քաղաքներից մեկն է։',
    tasks: tasks(`
🌮 | Pides tacos en un puesto de la calle. || Փողոցային կրպակում տակոս ես պատվիրում։ | ¿Con salsa picante o sin picante? || Կծու սոուսո՞վ, թե՞ առանց։ | Sin picante, por favor. No estoy acostumbrada.;Con picante de chocolate frío.;Sin tacos, por favor. | Picante = կծու։
🛕 | Quieres visitar las pirámides de Teotihuacán. || Ուզում ես այցելել Տեոտիուականի բուրգերը։ | El autobús sale cada media hora. || Ավտոբուսը մեկնում է յուրաքանչյուր կես ժամը մեկ։ | ¿A qué hora sale el próximo?;¿A qué pirámide sale el autobús?;Quiero subir al autobús en la pirámide. | El próximo = հաջորդը։
💀 | Es el Día de Muertos. || Մեռելների օրն է։ | ¿Quieres ayudarnos a poner flores en el altar? || Ուզո՞ւմ ես օգնել մեզ ծաղիկներ դնել զոհասեղանին։ | Sí, con mucho gusto. ¡Qué tradición tan bonita!;No, tengo miedo de las flores.;Sí, me como las flores. | Con mucho gusto = սիրով։
🎶 | En la plaza Garibaldi hay mariachis. || Գարիբալդի հրապարակում մարիաչիներ կան։ | ¿Quieres que te cantemos una canción? || Ուզո՞ւմ ես քեզ համար երգ երգենք։ | ¡Sí! ¿Cuánto cuesta una canción?;No, prefiero los tacos tristes.;Sí, canto yo con la guitarra del taxi. | ¿Cuánto cuesta? = որքա՞ն արժե։
`) },
  { id: 'bogota', es: 'Bogotá', hy: 'Բոգոտա', country: 'Colombia', countryHy: 'Կոլումբիա', flag: '🇨🇴', landmark: 'el Museo del Oro y Monserrate', landmarkHy: 'Ոսկու թանգարան և Մոնսեռատե', color: 'from-yellow-200 to-sky-100',
    fact: 'Bogotá está a 2.600 metros de altura, ¡más alta que Ereván!', factHy: 'Բոգոտան գտնվում է 2600 մետր բարձրության վրա՝ Երևանից ավելի բարձր։',
    tasks: tasks(`
🚡 | Quieres subir a Monserrate en teleférico. || Ուզում ես ճոպանուղով բարձրանալ Մոնսեռատե։ | ¿Ida y vuelta o solo subida? || Գնալ-վերադա՞րձ, թե՞ միայն բարձրանալ։ | Ida y vuelta, por favor.;Solo bajada al museo.;Subida de chocolate. | Ida y vuelta = գնալ-վերադառնալ։
🥇 | En el Museo del Oro. || Ոսկու թանգարանում։ | Aquí hay más de treinta mil objetos de oro. || Այստեղ ավելի քան երեսուն հազար ոսկե առարկա կա։ | ¡Increíble! ¿Puedo hacer fotos?;¿Me puedo llevar uno a casa?;Pues yo tengo cuarenta mil. | ¿Puedo…? = կարո՞ղ եմ…։
☕ | Pruebas café colombiano. || Կոլումբիական սուրճ ես համտեսում։ | ¿Lo quiere con leche o solo? || Կաթո՞վ, թե՞ առանց։ | Con un poco de leche, por favor.;Con un poco de pasaporte.;Solo, con mucha nieve. | Solo = առանց կաթի (սուրճի դեպքում)։
🌧️ | En Bogotá el tiempo cambia mucho. || Բոգոտայում եղանակը շատ է փոխվում։ | Lleva paraguas, que por la tarde va a llover. || Անձրևանոց վերցրու, կեսօրից հետո անձրև է գալու։ | Gracias por el consejo, lo llevo en la mochila.;No, el paraguas es para el sol de la noche.;Voy a llover yo también. | Consejo = խորհուրդ։
`) },
];
