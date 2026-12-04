// Trivia bank. Format: "question|correct;wrong;wrong;wrong|topic|difficulty(1-3)". Options are shuffled at runtime.
export interface QuizQ { q: string; options: string[]; answer: number; topic: string; diff: number }

export const QUIZ_TOPICS: Record<string, { es: string; hy: string; icon: string }> = {
  lengua: { es: 'Lengua española', hy: 'Իսպաներեն լեզու', icon: '🗣️' },
  gramatica: { es: 'Gramática', hy: 'Քերականություն', icon: '📝' },
  logica: { es: 'Lógica', hy: 'Տրամաբանություն', icon: '🧩' },
  cultura: { es: 'Cultura', hy: 'Մշակույթ', icon: '🏛️' },
  geografia: { es: 'Geografía', hy: 'Աշխարհագրություն', icon: '🌍' },
  cine: { es: 'Cine', hy: 'Կինո', icon: '🎬' },
  musica: { es: 'Música', hy: 'Երաժշտություն', icon: '🎵' },
  baile: { es: 'Baile', hy: 'Պար', icon: '💃' },
  viajes: { es: 'Viajes', hy: 'Ճանապարհորդություն', icon: '✈️' },
  cocina: { es: 'Cocina', hy: 'Խոհանոց', icon: '🍳' },
  general: { es: 'Cultura general', hy: 'Ընդհանուր գիտելիքներ', icon: '💡' },
};

const RAW = `
¿Cómo se dice "բարև" en español?|Hola;Adiós;Gracias;Perdón|lengua|1
¿Qué significa "mariposa"?|Un insecto con alas de colores;Un tipo de flor;Un pájaro grande;Un pez tropical|lengua|1
¿Cuál es el plural de "lápiz"?|lápices;lápizs;lápizes;lápiz|lengua|1
¿Cuál es el femenino de "actor"?|actriz;actora;actoresa;actrice|lengua|2
¿Qué palabra es un sinónimo de "bonito"?|precioso;feo;triste;lento|lengua|1
¿Cuál es el antónimo de "caliente"?|frío;templado;cálido;ardiente|lengua|1
¿Cuántas letras tiene el alfabeto español?|27;26;29;30|lengua|2
¿Qué letra no existe en el alfabeto inglés pero sí en el español?|ñ;w;k;y|lengua|1
¿Cómo se llama el signo "¿"?|Signo de interrogación de apertura;Tilde;Diéresis;Coma invertida|lengua|2
¿Qué día va después del martes?|miércoles;lunes;jueves;domingo|lengua|1
¿Cuál es el mes número diez?|octubre;septiembre;noviembre;diciembre|lengua|1
¿Qué palabra lleva tilde?|canción;cancion;examén;jovén|lengua|2
"Estar en las nubes" significa...|estar distraído;volar en avión;estar muy feliz;tener frío|lengua|2
"Ser pan comido" significa...|ser muy fácil;tener hambre;ser panadero;ser muy caro|lengua|2
"Costar un ojo de la cara" significa...|ser muy caro;doler mucho;ser feo;ver mal|lengua|2
¿Qué palabra es un verbo?|cantar;canción;cantante;cantarín|lengua|1
¿Qué palabra es un adjetivo?|inteligente;inteligencia;entender;inteligentemente|lengua|2
¿Cuál es el diminutivo de "casa"?|casita;casón;casucha;casaza|lengua|1
¿Cuál es el aumentativo de "hombre"?|hombretón;hombrecito;hombrillo;hombrín|lengua|3
¿Cómo se dice "Շնորհակալություն" en español?|Gracias;Por favor;De nada;Hola|lengua|1
¿Qué significa "sin embargo"?|however / սակայն;por eso;además;porque|lengua|2
¿Qué palabra NO es un color?|cuchara;morado;celeste;gris|lengua|1
¿Qué palabra NO es una fruta?|zanahoria;pera;cereza;piña|lengua|1
¿Cuál es el contrario de "abrir"?|cerrar;salir;entrar;bajar|lengua|1
¿Qué palabra es esdrújula?|película;canción;árbol;café|lengua|3
"Me gustaría" está en...|condicional;futuro;presente;imperfecto|gramatica|2
¿Cuál es la forma correcta?|Yo tengo quince años;Yo soy quince años;Yo estoy quince años;Yo hay quince años|gramatica|1
¿Cuál es el participio de "escribir"?|escrito;escribido;escrebido;escribo|gramatica|2
¿Cuál es el participio de "hacer"?|hecho;hacido;hizo;hechado|gramatica|2
¿Cuál es el participio de "volver"?|vuelto;volvido;vuelvido;volto|gramatica|2
"Ayer yo ___ al cine."|fui;iba;voy;iré|gramatica|1
"Cuando era pequeña, ___ mucho."|bailaba;bailé;bailo;bailaré|gramatica|2
"Espero que tú ___ bien."|estés;estás;estarás;estabas|gramatica|2
"Si tuviera dinero, ___ un coche."|compraría;compraré;compro;compré|gramatica|2
¿Qué verbo es irregular en presente (yo)?|tener;hablar;comer;vivir|gramatica|1
"La sopa ___ fría."|está;es;hay;tiene|gramatica|1
"Este regalo es ___ ti."|para;por;de;con|gramatica|1
"Gracias ___ la invitación."|por;para;de;a|gramatica|1
¿Cuál es el imperativo (tú) de "hacer"?|haz;hace;haga;hacé|gramatica|2
¿Cuál es el imperativo (tú) de "poner"?|pon;pone;ponga;poné|gramatica|2
¿Cuál es el gerundio de "dormir"?|durmiendo;dormiendo;duermiendo;dormando|gramatica|2
¿Cuál es el gerundio de "leer"?|leyendo;leiendo;leendo;leído|gramatica|2
"Nosotros ___ en Madrid el año pasado."|estuvimos;estábamos;estamos;estaremos|gramatica|2
"¿Las galletas? Ya ___ he comido."|las;los;les;la|gramatica|2
"A mí me ___ las fresas."|gustan;gusta;gusto;gustas|gramatica|1
¿Qué tiempo es "habré terminado"?|futuro perfecto;condicional;pluscuamperfecto;futuro simple|gramatica|3
¿Qué tiempo es "había comido"?|pluscuamperfecto;perfecto;indefinido;imperfecto|gramatica|2
"Dijo que ___ cansada." (estoy)|estaba;está;estará;estuvo|gramatica|3
"Ojalá ___ nieve mañana."|haya;hay;habrá;había|gramatica|2
¿Qué forma es subjuntivo?|tenga;tengo;tendré;tenía|gramatica|2
"Busco a alguien que ___ chino."|hable;habla;hablará;habló|gramatica|3
Si hoy es lunes, ¿qué día será pasado mañana?|miércoles;martes;jueves;domingo|logica|1
¿Qué número sigue? 2, 4, 8, 16...|32;24;20;18|logica|1
¿Qué número sigue? 1, 1, 2, 3, 5, 8...|13;11;12;10|logica|2
Un tren sale a las 10:15 y el viaje dura 2 horas y 50 minutos. ¿A qué hora llega?|13:05;12:55;13:15;12:05|logica|2
Si tres gatos cazan tres ratones en tres minutos, ¿cuántos gatos cazan 100 ratones en 100 minutos?|3;100;33;300|logica|3
¿Cuál es el intruso? perro, gato, caballo, rosa|rosa;perro;gato;caballo|logica|1
Ana es más alta que Eva. Eva es más alta que Luz. ¿Quién es la más baja?|Luz;Ana;Eva;No se sabe|logica|1
¿Cuántos meses tienen 28 días?|todos (12);uno;dos;ninguno|logica|2
Un kilo de plumas y un kilo de hierro: ¿qué pesa más?|pesan lo mismo;el hierro;las plumas;depende|logica|1
Tengo 10 euros. Compro un libro de 6,50 €. ¿Cuánto cambio recibo?|3,50 €;4,50 €;3 €;4 €|logica|1
Una camiseta cuesta 20 € con un descuento del 25 %. ¿Cuánto pago?|15 €;5 €;18 €;16 €|logica|2
¿Qué letra sigue? A, C, E, G...|I;H;J;K|logica|1
Si "lunes" tiene 5 letras y "martes" 6, ¿cuántas tiene "miércoles"?|9;8;10;7|logica|1
El padre de María tiene cinco hijas: Lala, Lele, Lili, Lolo y...|María;Lulu;Lala;Lolo|logica|2
¿Qué pesa más: 1 litro de agua o 1 litro de aceite?|1 litro de agua;1 litro de aceite;igual;depende del color|logica|3
Una receta para 4 personas lleva 200 g de harina. ¿Cuánta harina para 6 personas?|300 g;250 g;400 g;350 g|logica|2
¿Cuál es la capital de España?|Madrid;Barcelona;Sevilla;Valencia|geografia|1
¿Cuál es la capital de Argentina?|Buenos Aires;Córdoba;Rosario;Mendoza|geografia|1
¿Cuál es la capital de México?|Ciudad de México;Guadalajara;Cancún;Monterrey|geografia|1
¿Cuál es la capital de Colombia?|Bogotá;Medellín;Cali;Cartagena|geografia|1
¿Cuál es la capital de Perú?|Lima;Cuzco;Quito;La Paz|geografia|1
¿Cuál es la capital de Chile?|Santiago;Valparaíso;Lima;Montevideo|geografia|1
¿Cuál es la capital de Armenia?|Ereván;Guiumri;Vanadzor;Tiflis|geografia|1
¿En cuántos países es oficial el español, aproximadamente?|unos 20;unos 5;unos 50;unos 100|geografia|3
¿Qué océano está al oeste de España?|el océano Atlántico;el océano Pacífico;el océano Índico;el mar Negro|geografia|2
¿Qué mar baña Barcelona, Valencia y Málaga?|el mar Mediterráneo;el mar Caribe;el mar Báltico;el mar Rojo|geografia|1
¿En qué país está Machu Picchu?|Perú;México;Bolivia;Chile|geografia|1
¿Qué país tiene forma larga y estrecha en Sudamérica?|Chile;Brasil;Argentina;Uruguay|geografia|2
¿Qué islas españolas están en el océano Atlántico?|las islas Canarias;las islas Baleares;Sicilia;Córcega|geografia|2
¿Cuál es el río más largo de Sudamérica?|el Amazonas;el Orinoco;el Paraná;el Ebro|geografia|2
¿Qué montaña es la más alta de Armenia?|el monte Aragats;el monte Ararat;el Everest;el Teide|geografia|2
¿Dónde está el lago Seván?|en Armenia;en España;en México;en Perú|geografia|1
¿Qué montaña española es la más alta de España?|el Teide;el Mulhacén;el Aneto;el Veleta|geografia|3
¿En qué continente está Guinea Ecuatorial, donde también se habla español?|África;Asia;Europa;Oceanía|geografia|3
¿Qué ciudad es famosa por la Alhambra?|Granada;Toledo;Bilbao;Zaragoza|geografia|2
¿Qué ciudad española tiene la Sagrada Familia?|Barcelona;Madrid;Sevilla;Valencia|geografia|1
¿Qué pintor español pintó "Guernica"?|Pablo Picasso;Salvador Dalí;Francisco de Goya;Diego Velázquez|cultura|1
¿Quién escribió "Don Quijote de la Mancha"?|Miguel de Cervantes;Lope de Vega;García Lorca;Pablo Neruda|cultura|1
¿Qué pintor es famoso por "Las Meninas"?|Diego Velázquez;Picasso;Dalí;Miró|cultura|2
¿Qué pintor surrealista tenía un bigote muy famoso?|Salvador Dalí;Joan Miró;El Greco;Goya|cultura|1
¿Qué pintora mexicana es famosa por sus autorretratos?|Frida Kahlo;Remedios Varo;Rosalía;Isabel Allende|cultura|1
¿En qué museo de Madrid están "Las Meninas"?|el Museo del Prado;el Louvre;el Museo Reina Sofía;el Guggenheim|cultura|2
¿Qué arquitecto diseñó la Sagrada Familia?|Antoni Gaudí;Santiago Calatrava;Pablo Picasso;Rafael Moneo|cultura|1
¿Qué escritor colombiano escribió "Cien años de soledad"?|Gabriel García Márquez;Mario Vargas Llosa;Julio Cortázar;Jorge Luis Borges|cultura|2
¿Qué poeta chileno ganó el Premio Nobel en 1971?|Pablo Neruda;Gabriela Mistral;Octavio Paz;Federico García Lorca|cultura|3
¿Qué fiesta española consiste en tirar tomates?|La Tomatina;Las Fallas;San Fermín;La Feria de Abril|cultura|1
¿En qué ciudad se celebran Las Fallas?|Valencia;Sevilla;Pamplona;Madrid|cultura|2
¿Qué se come en España a medianoche en Nochevieja?|doce uvas;turrón;churros;paella|cultura|1
¿Qué día traen regalos los Reyes Magos en España?|el 6 de enero;el 25 de diciembre;el 31 de diciembre;el 1 de enero|cultura|2
¿Qué es el "Día de Muertos"?|Una fiesta mexicana para recordar a los familiares;Una película de terror;Un baile;Un plato típico|cultura|2
¿Qué hora es habitual para cenar en España?|las 21:00 o las 22:00;las 18:00;las 17:00;las 23:59|cultura|2
¿Cómo se saludan normalmente dos amigas en España?|con dos besos;con una reverencia;sin tocarse;con tres besos|cultura|2
¿Qué es una "siesta"?|un descanso después de comer;una fiesta grande;un postre;una canción|cultura|1
¿Qué alfabeto creó Mesrop Mashtots?|el alfabeto armenio;el alfabeto latino;el alfabeto griego;el cirílico|cultura|2
¿En qué año se creó el alfabeto armenio?|405;1200;800;1500|cultura|3
¿Qué director español hizo películas como "Todo sobre mi madre"?|Pedro Almodóvar;Guillermo del Toro;Alejandro Amenábar;Luis Buñuel|cine|2
¿Qué director mexicano ganó el Óscar por "La forma del agua"?|Guillermo del Toro;Alfonso Cuarón;Pedro Almodóvar;Alejandro G. Iñárritu|cine|2
¿Qué actriz española trabajó en "Volver" y es muy famosa en Hollywood?|Penélope Cruz;Shakira;Rosalía;Frida Kahlo|cine|2
¿Qué actor español interpretó a un villano en "No es país para viejos"?|Javier Bardem;Antonio Banderas;Pedro Pascal;Mario Casas|cine|3
¿En qué película de animación una familia mexicana vive en una casa mágica?|Encanto;Coco;Frozen;Moana|cine|1
¿Qué película de Pixar trata del Día de Muertos en México?|Coco;Encanto;Up;Ratatouille|cine|1
¿Qué actor malagueño puso la voz al Gato con Botas?|Antonio Banderas;Javier Bardem;Pedro Pascal;Óscar Jaenada|cine|2
¿Cómo se llama en español una película "con miedo"?|película de terror;comedia romántica;documental;dibujos animados|cine|1
¿Qué es un "estreno"?|la primera proyección de una película;el final de una película;un actor nuevo;una entrada barata|cine|2
¿Cómo se llama la persona que dirige una película?|el director;el cocinero;el guionista;el actor|cine|1
¿Qué se come típicamente en el cine?|palomitas;paella;sopa;gazpacho|cine|1
¿Qué cantante colombiana canta "Hips Don't Lie"?|Shakira;Karol G;Rosalía;Selena Gomez|musica|1
¿Qué cantante española es famosa por mezclar flamenco y pop?|Rosalía;Shakira;Thalía;Gloria Estefan|musica|1
¿Qué canción de Luis Fonsi fue un éxito mundial en 2017?|Despacito;La Bamba;Macarena;Bailando|musica|1
¿Qué instrumento es típico del flamenco?|la guitarra española;el violín;la gaita;el piano|musica|1
¿Qué son las castañuelas?|un instrumento de percusión;un postre;un baile;una flor|musica|2
¿Qué grupo musical de Puerto Rico es famoso por "Despacito"? (cantantes)|Luis Fonsi y Daddy Yankee;Bad Bunny y J Balvin;Enrique Iglesias y Pitbull;Juanes y Shakira|musica|2
¿De dónde es el tango?|de Argentina y Uruguay;de España;de México;de Cuba|musica|1
¿Qué compositor armenio escribió la "Danza del sable"?|Aram Jachaturián;Komitas;Mozart;Manuel de Falla|musica|2
¿Qué es un "villancico"?|una canción de Navidad;un pueblo pequeño;un baile de salsa;un dulce|musica|1
¿Qué cantante de Puerto Rico canta en español y es muy popular en todo el mundo?|Bad Bunny;Ed Sheeran;Adele;Dua Lipa|musica|1
¿De qué región española es el flamenco?|Andalucía;Galicia;Cataluña;País Vasco|baile|1
¿De qué país es la salsa moderna (entre otros, Cuba y Nueva York)?|del Caribe;de Suecia;de Japón;de Rusia|baile|2
¿De qué país es la bachata?|República Dominicana;Argentina;España;Chile|baile|2
¿Qué accesorio usan a veces las bailaoras de flamenco?|un abanico;un sombrero de copa;una bufanda;unas gafas|baile|1
¿Cómo se llama una bailarina de flamenco?|bailaora;cantaora;torera;cocinera|baile|3
¿Qué baile argentino se baila en pareja muy abrazados?|el tango;la jota;la sardana;el chotis|baile|1
¿Qué es un "zapateado"?|golpes rítmicos con los zapatos;un zapato roto;una tienda de zapatos;un salto|baile|2
¿Qué baile se baila en círculo en Cataluña?|la sardana;el tango;la cumbia;la bachata|baile|3
¿Qué baile tradicional armenio se baila en grupo y en círculo?|el kochari;el tango;la salsa;el vals|baile|2
"Gira a la derecha" significa...|da una vuelta hacia la derecha;salta;levanta los brazos;siéntate|baile|1
"Da dos pasos hacia atrás" significa...|camina dos pasos atrás;salta dos veces;gira dos veces;aplaude dos veces|baile|1
¿Qué necesitas para viajar a otro país?|el pasaporte;el delantal;la sartén;el lápiz|viajes|1
¿Dónde facturas la maleta?|en el mostrador de facturación;en el probador;en la cocina;en el cine|viajes|2
¿Qué es la "puerta de embarque"?|donde subes al avión;la puerta del hotel;la salida del cine;una tienda|viajes|1
¿Qué significa "habitación doble"?|habitación para dos personas;dos habitaciones;habitación grande;habitación con dos baños|viajes|1
¿Qué moneda se usa en España?|el euro;el peso;el dram;el dólar|viajes|1
¿Qué moneda se usa en México?|el peso mexicano;el euro;el sol;el bolívar|viajes|2
¿Qué moneda se usa en Armenia?|el dram;el euro;el rublo;el lari|viajes|1
Si tu vuelo tiene "retraso", significa que...|sale más tarde;sale antes;está cancelado;es gratis|viajes|1
¿Qué es un "billete de ida y vuelta"?|un billete para ir y volver;un billete solo de ida;un billete de tren gratis;un mapa|viajes|1
¿Qué ciudad es conocida como "la ciudad de los palacios"?|Ciudad de México;Bogotá;Lima;Málaga|viajes|3
¿Qué famoso museo está en Bilbao?|el Guggenheim;el Prado;el Louvre;el Thyssen|viajes|2
¿Cuál es el ingrediente principal del guacamole?|el aguacate;el tomate;la cebolla;el limón|cocina|1
¿Qué ingredientes lleva la tortilla española?|huevos y patatas;arroz y pollo;pasta y queso;pan y tomate|cocina|1
¿De qué región es típica la paella?|Valencia;Galicia;Madrid;Asturias|cocina|1
¿Qué es el gazpacho?|una sopa fría de tomate;un postre de chocolate;un pescado;un pan|cocina|1
¿Con qué se suelen mojar los churros?|con chocolate caliente;con sopa;con aceite;con leche fría|cocina|1
¿Qué es el turrón?|un dulce de Navidad con almendras;un queso;un pan;una bebida|cocina|2
¿Qué plato argentino es carne a la parrilla?|el asado;el taco;la paella;el ceviche|cocina|2
¿Qué plato peruano se hace con pescado crudo y limón?|el ceviche;el burrito;la empanada;el cocido|cocina|2
¿Qué es una "tapa"?|una porción pequeña de comida;un tipo de sopa;una bebida;un postre grande|cocina|1
¿Qué plato armenio es una carne a la brasa?|el jorovats;la paella;la pizza;el sushi|cocina|2
¿Qué pan armenio fino está en la lista del patrimonio de la UNESCO?|el lavash;la baguette;el pan de pueblo;el pan de molde|cocina|2
¿A qué temperatura hierve el agua al nivel del mar?|100 °C;50 °C;80 °C;150 °C|cocina|1
¿Qué utensilio usas para batir huevos?|las varillas o la batidora;la sartén;el colador;el rodillo|cocina|2
¿Qué significa "precalentar el horno"?|calentarlo antes de meter la comida;apagarlo;limpiarlo;abrirlo|cocina|2
¿Cuántos gramos hay en un kilo?|1000;100;500;10|cocina|1
¿Qué planeta es el más grande del sistema solar?|Júpiter;Saturno;la Tierra;Marte|general|1
¿Qué animal es el más grande del mundo?|la ballena azul;el elefante;la jirafa;el tiburón|general|1
¿Cuántas patas tiene una araña?|ocho;seis;diez;cuatro|general|1
¿Qué gas necesitan las plantas para hacer la fotosíntesis?|dióxido de carbono;oxígeno;helio;nitrógeno|general|2
¿Cuántos huesos tiene un adulto aproximadamente?|206;100;306;150|general|3
¿Quién pintó "La Gioconda"?|Leonardo da Vinci;Picasso;Van Gogh;Dalí|general|1
¿Cuál es el metal más ligero de estos?|el aluminio;el hierro;el oro;el plomo|general|3
¿Cuántos minutos tiene un día?|1440;1000;2400;720|general|2
¿Qué instrumento mide la temperatura?|el termómetro;el reloj;la brújula;la balanza|general|1
¿Cuál es el océano más grande?|el Pacífico;el Atlántico;el Índico;el Ártico|general|1
¿Qué es más rápido, la luz o el sonido?|la luz;el sonido;son iguales;depende del día|general|1
¿Qué animal es un mamífero?|el delfín;el tiburón;el pingüino;la tortuga|general|2
¿Qué vitamina nos da el sol?|la vitamina D;la vitamina C;la vitamina A;la vitamina B12|general|2
¿Cuál es el punto de congelación del agua?|0 °C;10 °C;-10 °C;32 °C|general|1
¿Qué país tiene más hablantes nativos de español?|México;España;Colombia;Argentina|geografia|2
¿Qué lengua, además del español, es oficial en Paraguay?|el guaraní;el portugués;el inglés;el quechua|geografia|3
¿Qué volcán mexicano tiene un nombre que significa "montaña que humea"?|el Popocatépetl;el Teide;el Etna;el Ararat|geografia|3
¿Qué ciudad está más al sur?|Ushuaia;Madrid;Bogotá;Ciudad de México|geografia|3
¿Qué palabra viene del árabe?|almohada;mesa;perro;casa|lengua|3
¿Cuál es la palabra más larga?|electrodoméstico;casa;baile;sol|lengua|1
¿Qué significa "madrugar"?|levantarse muy temprano;acostarse tarde;comer mucho;bailar|lengua|2
¿Qué significa "sobremesa"?|charlar después de comer en la mesa;un postre;un mantel;una mesa grande|lengua|3
¿Qué es un "abanico"?|un objeto para darse aire;un tipo de pan;un baile;un sombrero|lengua|2
"Echar de menos" significa...|extrañar a alguien;comer menos;tirar algo;perder un juego|lengua|2
"Tener buena pinta" significa...|parecer bueno;pintar bien;tener pintura;ser pintor|lengua|3
"Ponerse las pilas" significa...|empezar a esforzarse;comprar baterías;vestirse;dormirse|lengua|3
¿Qué significa "estrenar"?|usar algo por primera vez;estresarse;entrenar;estrellarse|lengua|3
¿Cómo se llama la persona que vende en una tienda?|el dependiente;el cliente;el cocinero;el piloto|lengua|1
¿Qué palabra corresponde a "ձնեմարդ"?|muñeco de nieve;copo de nieve;bola de nieve;trineo|lengua|1
¿Qué palabra corresponde a "տոնածառ"?|árbol de Navidad;regalo;vela;guirnalda|lengua|1
¿Qué significa "chocolate caliente"?|տաք շոկոլադ;սառը կաթ;շոկոլադե տորթ;պաղպաղակ|lengua|1
¿Qué es una "estrella fugaz"?|una estrella que cruza el cielo rápido;una estrella de mar;un premio;una película|lengua|2
¿Cuántos jugadores tiene un equipo de fútbol en el campo?|11;9;10;12|general|1
¿Qué deporte practica un tenista?|el tenis;el golf;el fútbol;la natación|general|1
¿Cuántos años tiene un siglo?|100;10;1000;50|general|1
¿Qué número romano es el 10?|X;V;L;C|logica|1
¿Cuánto es 15 × 4?|60;45;50;70|logica|1
Si un concierto empieza a las 20:30 y dura 95 minutos, ¿a qué hora termina?|22:05;21:55;22:15;21:35|logica|2
María tiene el doble de años que su hermana, que tiene 7. ¿Cuántos años tiene María?|14;12;9;21|logica|1
¿Qué palabra se forma con las letras A-M-O-R al revés?|Roma;Mora;Ramo;Omar|logica|2
¿Qué falta? lunes, miércoles, viernes, ...|domingo;sábado;jueves;martes|logica|2
`;

export const QUIZ: QuizQ[] = RAW.trim().split('\n').map((l) => {
  const [q, opts, topic, diff] = l.split('|');
  return { q, options: opts.split(';'), answer: 0, topic, diff: Number(diff) };
});
