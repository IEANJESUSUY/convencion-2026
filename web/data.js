/* =====================================================================
   DATOS DE LA CONVENCIÓN
   ---------------------------------------------------------------------
   REAL (del documento de la convención): cultos, comidas, delegaciones,
   vuelos, hospedajes y contactos.
   FALTA: números de Comunicaciones y Consejería, habitaciones, horario de
   llegada de Brasil, regreso de Brasil y Argentina.
   Mientras "demo" sea true, WhatsApp y llamar NO abren números reales.
   ===================================================================== */
window.DATA = {
  demo: false, // los botones de WhatsApp y llamar abren los números reales
  // Planilla en línea (Google Sheets). Vacío = usa los datos de este archivo. Ver hoja.js y LEEME.md
  hoja: { id: "" },
  // Base de datos en línea (Supabase). La clave es la pública: los datos privados los protegen las reglas de la base.
  db: { url: "https://tqhkbzasbkstxkbkwtyf.supabase.co", key: "sb_publishable_pUBUpr4hdHSKvUl7SzkDoQ_ozmvtuns" },

  evento: {
    iglesia: "Iglesia Evangélica Apostólica del Nombre de Jesús",
    nombre: "Convención Nacional Uruguay 2026",
    lema: "Transformados a su imagen",
    versiculo: "2 Corintios 3:18",
    ciudad: "Montevideo, Uruguay",
    inicio: "2026-12-05",
    fin: "2026-12-06",
    sede: "Teatro Cervantes · Hotel Esplendor",
    firma: { nombre: "Comisión de la Convención Nacional", cargo: "IEANJESÚS Uruguay" },
    portada: {
      es: "Es un placer tenerte con nosotros. Sabemos que vas a ser de mucha bendición en esta Convención y queremos que la disfrutes al máximo. Por eso preparamos este portal: todo lo de tu estadía, en tu mano.",
      pt: "É uma alegria ter você conosco. Sabemos que você será uma grande bênção nesta Convenção e queremos que aproveite ao máximo. Por isso preparamos este portal: tudo da sua estadia, na palma da mão."
    },
    bienvenida: {
      es: "Oramos por tu viaje y preparamos cada detalle con amor para que te sientas en casa. Acá tenés dónde te alojás, quién te va a buscar, los horarios de los cultos y todo lo que necesitás para disfrutar Montevideo.",
      pt: "Oramos pela sua viagem e preparamos cada detalhe com amor para que você se sinta em casa. Aqui você encontra onde vai ficar, quem vai te buscar, os horários dos cultos e tudo o que precisa para aproveitar Montevidéu."
    },
    logo: "img/logo.png",
    anterior: "Convención 2025 · «Llamados para servir»",
    emergencias: "911",
    fotosAntes: true, // el día antes, el portal pide una foto preparándose
    // Al terminar la convención, el portal invita a mandar fotos y testimonios a este WhatsApp
    comunicaciones: { nombre: "Comunicaciones IEANJESÚS Uruguay", whatsapp: "+598 99 882 240" },
    // Oración y consejería: abre WhatsApp en privado con un pastor (número de ejemplo)
    consejeria: { nombre: "Oración y consejería", whatsapp: "+598 97 432 948" }
  },

  /* Foto que ve cada persona en "Tu llegada", según cómo llega. */
  llegadas: {
    avion: { foto: "img/aeropuerto.jpg", texto: "Aeropuerto Internacional de Carrasco" },
    barco: { foto: "img/buquebus.jpg", texto: "Buquebus · Puerto de Montevideo" },
    bus:   { foto: "img/montevideo.jpg", texto: "Montevideo te recibe" }
  },

  /* Fotos de la convención anterior (no fue en este hotel). */
  galeria: [
    { foto: "img/culto1.jpg", texto: "Adoración en el culto de apertura" },
    { foto: "img/culto2.jpg", texto: "Alabanza" },
    { foto: "img/predica.jpg", texto: "La Palabra" },
    { foto: "img/musica.jpg", texto: "Ministerio de música" },
    { foto: "img/familia.jpg", texto: "En familia" },
    { foto: "img/jovenes.jpg", texto: "Jóvenes en oración" },
    { foto: "img/ofrenda.jpg", texto: "Tiempo de ofrenda" },
    { foto: "img/aplauso.jpg", texto: "Hermanos de todo el país" },
    { foto: "img/oracion2.jpg", texto: "Oración" },
    { foto: "img/culto4.jpg", texto: "El salón lleno" }
  ],

  avisos: [],

  paises: [
    /* encargado = la persona que acompaña a esa delegación (aparece en el asistente de chat) */
    { id: "br", nombre: "Brasil", lang: "pt", encargado: "c_abel" },
    { id: "ar", nombre: "Argentina", lang: "es", encargado: "c_jorge" },
    { id: "co", nombre: "Colombia", lang: "es", encargado: "c_hector" },
    { id: "ec", nombre: "Ecuador", lang: "es", encargado: "c_franklin" },
    { id: "cl", nombre: "Chile", lang: "es", encargado: "c_jorge" },
    { id: "us", nombre: "Estados Unidos", lang: "es", encargado: "c_franklin" }
  ],

  /* aprox: true = casa de familia; el mapa marca la zona, no la casa. La dirección la da el anfitrión. */
  alojamientos: [ // el hotel; los demás hospedajes están en la base
    { id: "hotel", nombre: "Hotel Esplendor Cervantes", tipo: "Hotel", direccion: "Soriano 868, Centro, Montevideo",
      lat: -34.9083342, lng: -56.1975172, checkin: "15:00", checkout: "11:00", desayuno: "Buffet en el hotel",
      foto: "img/hotel.jpg", fotoPos: "50% 30%", maps: "https://maps.app.goo.gl/Ue2mnhVdcpa3Tnw56",
      nota: "Edificio de 1920 en el Barrio de las Artes. La convención es acá mismo, en el Teatro Cervantes." }
  ],

  /* paises: [] = lo ven todos */
  contactos: [
    { id: "c_franklin", area: "Recepción de invitados", nombre: "P. Franklin Salas", whatsapp: "+598 97 432 948", horario: "Todo el día", paises: ["ec", "us"] },
    { id: "c_abel", area: "Delegación de Brasil", nombre: "P. Abel González", whatsapp: "+598 97 080 606", horario: "Todo el día", paises: ["br", "ec"] },
    { id: "c_karol", area: "Delegación de Brasil", nombre: "Karol de Cortés", whatsapp: "+598 97 458 806", horario: "Todo el día", paises: ["br"] },
    { id: "c_jorge", area: "Delegaciones de Argentina y Chile", nombre: "P. Jorge Cevallos", whatsapp: "+598 93 659 047", horario: "Todo el día", paises: ["ar", "cl"] },
    { id: "c_hector", area: "Delegación de Colombia", nombre: "P. Héctor Rúa", whatsapp: "+598 97 665 370", horario: "Todo el día", paises: ["co"] },
    { id: "c_william", area: "Traslados de regreso", nombre: "P. William Jiménez", whatsapp: "+598 95 816 790", horario: "Según tu vuelo", paises: ["ec", "us"] },
    { id: "c_erika", area: "Comidas del sábado · El Cerro", nombre: "Ericka Montiel", whatsapp: "+598 93 543 141", horario: "Sábado", paises: [] },
    { id: "c_abby", area: "Comidas del domingo · Curva de Maroñas", nombre: "Abigail Oña", whatsapp: "+598 91 321 056", horario: "Domingo", paises: [] }
  ],

  /* Una tarjeta por persona (Ecuador, Chile, EE. UU.) o por grupo (Brasil, Argentina).
     transporte = quien lo recibe. Sin pin = entra directo. */
  personas: [], // los grupos y sus datos están en la base (con código)

  /* Cultos (de la escaleta) y comidas (de «Lugares de alimentación»). */
  programa: [
    { fecha: "2026-12-05", hora: "09:00", tipo: "comida", titulo: "Desayuno", lugar: "cerroiglesia" },
    { fecha: "2026-12-05", hora: "13:00", tipo: "comida", titulo: "Almuerzo", lugar: "cerroiglesia" },
    { fecha: "2026-12-05", hora: "16:00", fin: "18:30", tipo: "culto", titulo: "Inicio · Culto 1: El diseño original de Dios", equipo: "Administración Nacional", nota: "Apertura oficial, acto inaugural y bienvenida a las delegaciones. Va a contar con popurrís, alabanzas especiales, Marco Viteri y la predicación de Néstor Hidrogo.", lugar: "teatro", destacado: true },
    { fecha: "2026-12-05", hora: "19:00", fin: "21:30", tipo: "culto", titulo: "Culto 2: El proceso de la transformación", equipo: "Comité Nacional de Jóvenes", nota: "Noche de poder, culto de jóvenes. Va a contar con popurrís, alabanzas especiales, el Coro Nacional, Marco Viteri y la predicación de Jefferson Chávez.", lugar: "teatro" },
    { fecha: "2026-12-05", hora: "21:00", tipo: "comida", titulo: "Cena", lugar: "cerroiglesia" },

    { fecha: "2026-12-06", hora: "08:00", tipo: "comida", titulo: "Desayuno", nota: "Los que duermen en el Hotel Esplendor desayunan buffet en el hotel.", lugar: "curva" },
    { fecha: "2026-12-06", hora: "10:00", fin: "12:30", tipo: "culto", titulo: "Culto 3: Una generación con identidad", equipo: "Administración Nacional DED", nota: "Preludio musical desde las 09:45. Va a contar con popurrís, el himno congregacional, el Coro Nacional, Marco Viteri y la predicación del Ob. Diego González.", lugar: "teatro" },
    { fecha: "2026-12-06", hora: "13:00", tipo: "comida", titulo: "Almuerzo", lugar: "curva" },
    { fecha: "2026-12-06", hora: "14:30", fin: "16:00", tipo: "culto", titulo: "Culto 4: Semejantes a Él", equipo: "Comité Nacional de Damas Dorcas", nota: "Va a contar con popurrís, alabanzas especiales, un momento muy especial, Marco Viteri y la predicación de Abel González.", lugar: "teatro" },
    { fecha: "2026-12-06", hora: "16:00", fin: "18:30", tipo: "culto", titulo: "Culto 5 · Clausura: Hasta que todos lleguemos a la plenitud de Cristo", equipo: "Comité de Misiones", nota: "Oración por las misiones, programa de clausura y popurrís. Predica el Pastor Franklin Salas.", lugar: "teatro", destacado: true },
    { fecha: "2026-12-06", hora: "21:00", tipo: "comida", titulo: "Cena", lugar: "curva" }
  ],
  /* Lugares del mapa. cat: convencion | llegada | turismo | excursion | shopping | comida | salud
     t = tiempo estimado desde el hotel. enHotel = está dentro del hotel. */
  lugares: [
    { id: "teatro", cat: "convencion", nombre: "Teatro Cervantes", desc: "La sede de la convención: el antiguo Teatro Cervantes, restaurado, dentro del hotel. Entrada independiente por calle Soriano. 400 lugares.", lat: -34.9083342, lng: -56.1975172, enHotel: true, foto: "img/teatro.jpg" },

    { id: "curva", cat: "iglesia", nombre: "Iglesia Curva de Maroñas", desc: "IEANJESÚS Montevideo. Acá se sirven comidas de la convención. Calle Roma 5064, entre Belloni y Camino Maldonado.", lat: -34.857037, lng: -56.126, t: "20 min en auto", foto: "img/curva.jpg", fotos: ["img/curva.jpg", "img/curva-grupo.jpg"] },
    { id: "cerroiglesia", cat: "iglesia", nombre: "Iglesia El Cerro", desc: "IEANJESÚS El Cerro. Acá se sirven comidas de la convención. San Fuentes y Los Helechos, Cerro.", lat: -34.875620, lng: -56.280926, t: "25 min en auto", foto: "img/cerro.jpg" },

    { id: "sancarlos", cat: "convencion", nombre: "La Casa Grande · San Carlos", desc: "Lunes 7: integración en San Carlos. Asado de integración y actividad deportiva. San Carlos, Maldonado.", lat: -34.7421011, lng: -54.93085, t: "2 h en auto", foto: "img/sancarlos1.webp" },

    { id: "aeropuerto", cat: "llegada", nombre: "Aeropuerto de Carrasco", desc: "Llegada y salida de vuelos.", lat: -34.8384, lng: -56.0308, t: "35 min en auto", foto: "img/aeropuerto.jpg" },
    { id: "puerto", cat: "llegada", nombre: "Puerto · Terminal Buquebus", desc: "Barcos desde y hacia Buenos Aires.", lat: -34.9040, lng: -56.2095, t: "5 min en auto", foto: "img/buquebus.jpg" },
    { id: "trescruces", cat: "llegada", nombre: "Terminal Tres Cruces", desc: "Ómnibus nacionales e internacionales. Tiene shopping.", lat: -34.8938, lng: -56.1665, t: "10 min en auto", foto: "img/lugares/trescruces.jpg", cred: "NaBUru38 · CC BY-SA 4.0" },

    { id: "plaza", cat: "turismo", imperdible: true, nombre: "Plaza Independencia", desc: "La plaza principal, con el monumento y el Mausoleo de Artigas y el Palacio Salvo.", lat: -34.9066, lng: -56.2001, t: "5 min a pie", foto: "img/montevideo.jpg" },
    { id: "solis", cat: "turismo", imperdible: true, nombre: "Teatro Solís", desc: "El teatro más importante del Uruguay, de 1856. Tiene visitas guiadas por dentro: vale la pena.", lat: -34.9073, lng: -56.2009, t: "6 min a pie", foto: "img/lugares/solis.jpg", cred: "Felipe Restrepo Acosta · CC BY-SA 4.0" },
    { id: "ciudadvieja", cat: "turismo", imperdible: true, nombre: "Ciudad Vieja · Peatonal Sarandí", desc: "Calle peatonal con artesanías, cafés y arquitectura colonial.", lat: -34.9068, lng: -56.2035, t: "10 min a pie", foto: "img/lugares/ciudadvieja.jpg", cred: "Santiago Mazzarovich · CC BY-SA 4.0" },
    { id: "matriz", cat: "turismo", nombre: "Plaza Matriz y Catedral", desc: "El corazón de la Ciudad Vieja.", lat: -34.9067, lng: -56.2048, t: "12 min a pie", foto: "img/lugares/matriz.jpg", cred: "Derys Benitez · CC BY-SA 3.0" },
    { id: "mercado", cat: "turismo", imperdible: true, nombre: "Mercado del Puerto", desc: "Parrillas tradicionales uruguayas. Ideal para almorzar.", lat: -34.9064, lng: -56.2122, t: "20 min a pie", foto: "img/lugares/mercado.jpg", cred: "Ypsilon from Finland · CC0" },
    { id: "rambla", cat: "turismo", imperdible: true, nombre: "Rambla de Montevideo", desc: "La costanera, a dos cuadras: para caminar y ver el atardecer sobre el Río de la Plata.", lat: -34.9110, lng: -56.1975, t: "4 min a pie", foto: "img/lugares/rambla.jpg", cred: "Falk2 · CC BY-SA 3.0 DE" },
    { id: "18julio", cat: "turismo", nombre: "Avenida 18 de Julio", desc: "La avenida principal: comercios, casas de cambio y farmacias.", lat: -34.9058, lng: -56.1917, t: "8 min a pie", foto: "img/lugares/18julio.jpg", cred: "NaBUru38 · CC BY-SA 4.0" },
    { id: "mirador", cat: "turismo", nombre: "Mirador de la Intendencia", desc: "Vista de toda la ciudad desde lo alto del Palacio Municipal.", lat: -34.9055, lng: -56.1866, t: "15 min a pie", foto: "img/lugares/mirador.jpg", cred: "Intendencia de Montevideo · CC BY-SA 4.0" },
    { id: "legislativo", cat: "turismo", imperdible: true, nombre: "Palacio Legislativo", desc: "El Parlamento uruguayo, con visitas guiadas.", lat: -34.8913, lng: -56.1872, t: "10 min en auto", foto: "img/lugares/legislativo.jpg", cred: "GameOfLight · CC BY-SA 3.0" },
    { id: "rodo", cat: "turismo", nombre: "Parque Rodó y Playa Ramírez", desc: "Parque con lago y playa urbana.", lat: -34.9150, lng: -56.1670, t: "10 min en auto", foto: "img/lugares/rodo.jpg", cred: "VaneMD · CC0" },
    { id: "centenario", cat: "turismo", imperdible: true, nombre: "Estadio Centenario", desc: "Estadio del primer Mundial (1930), con museo.", lat: -34.8945, lng: -56.1528, t: "15 min en auto", foto: "img/lugares/centenario.jpg", cred: "Marcelo Campi · CC BY-SA 2.0" },
    { id: "pocitos", cat: "turismo", nombre: "Playa de Pocitos", desc: "La playa urbana más conocida de Montevideo.", lat: -34.9135, lng: -56.1440, t: "15 min en auto", foto: "img/lugares/pocitos.jpg", cred: "Elemaki · CC BY 3.0" },
    { id: "cerro", cat: "turismo", nombre: "Fortaleza del Cerro", desc: "Fortaleza histórica y mirador de la bahía.", lat: -34.8888, lng: -56.2603, t: "25 min en auto", foto: "img/lugares/cerro.jpg", cred: "Juan Garré · CC BY-SA 3.0" },

    { id: "atlantida", cat: "excursion", nombre: "Atlántida", desc: "Balneario tranquilo de la Costa de Oro.", lat: -34.7720, lng: -55.7600, t: "50 min en auto", foto: "img/lugares/atlantida.jpg", cred: "MichikoLaffitte · CC BY-SA 3.0" },
    { id: "piriapolis", cat: "excursion", nombre: "Piriápolis", desc: "Balneario con aerosilla al Cerro San Antonio.", lat: -34.8728, lng: -55.2620, t: "1 h 20 min en auto", foto: "img/lugares/piriapolis.jpg", cred: "Wikimedia Commons · CC BY 4.0" },
    { id: "casapueblo", cat: "excursion", nombre: "Casapueblo", desc: "La obra blanca de Carlos Páez Vilaró frente al mar.", lat: -34.9070, lng: -55.0435, t: "1 h 40 min en auto", foto: "img/lugares/casapueblo.jpg", cred: "Re Uruguayo · CC BY-SA 4.0" },
    { id: "punta", cat: "excursion", nombre: "Punta del Este", desc: "El balneario más conocido del Uruguay, con La Mano en la playa Brava.", lat: -34.9567, lng: -54.9387, t: "1 h 45 min en auto", foto: "img/lugares/punta.jpg", cred: "Isabeltorrado · CC BY-SA 3.0" },
    { id: "colonia", cat: "excursion", nombre: "Colonia del Sacramento", desc: "Barrio Histórico, Patrimonio de la Humanidad.", lat: -34.4717, lng: -57.8517, t: "2 h 15 min en auto", foto: "img/lugares/colonia.jpg", cred: "Banfield · CC BY-SA 3.0" },

    { id: "c_18julio", cat: "comida", nombre: "Avenida 18 de Julio", desc: "Sector con muchos lugares para comer al paso: pizzerías, chivitos, cafés y panaderías, a pocas cuadras del teatro.", lat: -34.9058, lng: -56.1917, t: "8 min a pie", foto: "img/lugares/18julio.jpg", cred: "NaBUru38 · CC BY-SA 4.0" },
    { id: "c_mam", cat: "comida", nombre: "Mercado Agrícola (MAM)", desc: "Mercado histórico con puestos de comida, frutas y almacenes. Ideal para almorzar en familia.", lat: -34.8889, lng: -56.1839, t: "10 min en auto", foto: "img/lugares/mam.jpg", cred: "Shirley Olivera · CC BY-SA 3.0" },
    { id: "c_trescruces", cat: "comida", nombre: "Patio de comidas Tres Cruces", desc: "Muchas opciones juntas en el shopping de la terminal de ómnibus.", lat: -34.8941, lng: -56.1660, t: "10 min en auto", foto: "img/lugares/trescruces.jpg", cred: "NaBUru38 · CC BY-SA 4.0" },
    { id: "c_puntacarretas", cat: "comida", nombre: "Patio de comidas Punta Carretas", desc: "Patio de comidas del shopping, cerca de la rambla.", lat: -34.9235, lng: -56.1590, t: "15 min en auto", foto: "img/lugares/s_puntacarretas.jpg", cred: "Felipe Restrepo Acosta · CC BY-SA 4.0" },

    { id: "c_dos36", cat: "comida", nombre: "Pizzería DOS36", desc: "Pizzería. Convención 1201. ⭐ 4,3 en Google.", lat: -34.909002, lng: -56.196786, t: "2 min a pie del teatro", gq: "Pizzería DOS36, Convención 1201, Montevideo" },
    { id: "c_lenos", cat: "comida", nombre: "Los Leños", desc: "Parrilla con cocina abierta. San José 909. ⭐ 4,4 en Google.", lat: -34.9071844, lng: -56.1966805, t: "2 min a pie del teatro", gq: "Los Leños, San José 909, Montevideo" },
    { id: "c_fundamento", cat: "comida", nombre: "Fundamento Pizza", desc: "Pizzería. Ciudadela 1274. ⭐ 4,7 en Google.", lat: -34.908043, lng: -56.1997402, t: "3 min a pie del teatro", gq: "Fundamento Pizza, Ciudadela 1274, Montevideo" },
    { id: "c_tasende", cat: "comida", nombre: "Bar Tasende", desc: "Pizzería clásica de Montevideo. Ciudadela 1300. ⭐ 4,2 en Google.", lat: -34.9075421, lng: -56.1995853, t: "3 min a pie del teatro", gq: "Bar Tasende, Ciudadela 1300, Montevideo" },
    { id: "c_rigor", cat: "comida", nombre: "Rigor Pizza", desc: "Pizzería. Andes 1384. ⭐ 4,4 en Google.", lat: -34.9056813, lng: -56.1980574, t: "5 min a pie del teatro", gq: "Rigor Pizza, Andes 1384, Montevideo" },
    { id: "c_danubio", cat: "comida", nombre: "Danubio Azul", desc: "Parrilla y minutas. Colonia 835. ⭐ 4,3 en Google.", lat: -34.9053115, lng: -56.1987048, t: "6 min a pie del teatro", gq: "Danubio Azul, Colonia 835, Montevideo" },
    { id: "c_burgerking", cat: "comida", nombre: "Burger King", desc: "Hamburguesas. Av. 18 de Julio 1038. ⭐ 4,0 en Google.", lat: -34.9062109, lng: -56.1939415, t: "7 min a pie del teatro", gq: "Burger King, Av. 18 de Julio 1038, Montevideo", logo: "img/logos/burgerking.png" },
    { id: "c_mcdonalds", cat: "comida", nombre: "McDonald's", desc: "Hamburguesas. Av. 18 de Julio 1351. ⭐ 3,9 en Google.", lat: -34.9054897, lng: -56.1867844, t: "14 min a pie del teatro", gq: "McDonald's, Av. 18 de Julio 1351, Montevideo", logo: "img/logos/mcdonalds.png" },
    { id: "c_fogon", cat: "comida", nombre: "El Fogón", desc: "Parrilla muy conocida. San José 1080. ⭐ 4,4 en Google.", lat: -34.9070622, lng: -56.1928837, t: "7 min a pie del teatro", gq: "El Fogón, San José 1080, Montevideo" },
    { id: "c_macanudo", cat: "comida", nombre: "Macanudo", desc: "Chivitos y comida rápida, abierto las 24 horas. Av. Libertador 1436. ⭐ 4,6 en Google.", lat: -34.9049789, lng: -56.1939207, t: "8 min a pie del teatro", gq: "Macanudo, Av. Libertador 1436, Montevideo" },
    { id: "c_onelove", cat: "comida", nombre: "One Love", desc: "Chivitos y comida rápida. Soriano 1149. ⭐ 4,2 en Google.", lat: -34.9077254, lng: -56.1912844, t: "9 min a pie del teatro", gq: "One Love, Soriano 1149, Montevideo" },
    { id: "c_misueno", cat: "comida", nombre: "Mi Sueño 2 Bufette", desc: "Comida casera tipo bufé. Misiones 1444. ⭐ 4,6 en Google.", lat: -34.906234, lng: -56.2065207, t: "14 min a pie del teatro", gq: "Mi Sueño 2 Bufette, Misiones 1444, Montevideo" },
    { id: "c_rudy", cat: "comida", nombre: "Rudy Burgers", desc: "Hamburguesas. Ejido 1301. ⭐ 4,6 en Google.", lat: -34.906476, lng: -56.1869698, t: "16 min a pie del teatro", gq: "Rudy Burgers, Ejido 1301, Montevideo", logo: "img/logos/rudy.png" },
    { id: "c_empanatti", cat: "comida", nombre: "Empanatti", desc: "Empanadas. Río Negro 1314. ⭐ 4,9 en Google.", lat: -34.9067971, lng: -56.1934284, t: "7 min a pie del teatro", gq: "Empanatti, Río Negro 1314, Montevideo" },
    { id: "c_9reinas", cat: "comida", nombre: "Empanadas 9 Reinas", desc: "Empanadas. Juncal 1416. ⭐ 4,8 en Google.", lat: -34.9050928, lng: -56.2012408, t: "8 min a pie del teatro", gq: "Empanadas 9 Reinas, Juncal 1416, Montevideo" },
    { id: "c_bombin", cat: "comida", nombre: "El Bombín", desc: "Rotisería y bufé de comida por peso. Rincón 656. ⭐ 4,9 en Google.", lat: -34.905748, lng: -56.202111, t: "8 min a pie del teatro", gq: "El Bombín, Rincón 656, Montevideo" },
    { id: "c_citadelle", cat: "comida", nombre: "Nuevo Citadelle", desc: "Restaurante. Juncal 1327. ⭐ 4,4 en Google.", lat: -34.9068122, lng: -56.2010144, t: "6 min a pie del teatro", gq: "Nuevo Citadelle, Juncal 1327, Montevideo" },
    { id: "c_cibeles", cat: "comida", nombre: "La Cibeles", desc: "Comida casera uruguaya. Carlos Quijano 1334. ⭐ 4,5 en Google.", lat: -34.9061246, lng: -56.1889225, t: "13 min a pie del teatro", gq: "La Cibeles, Carlos Quijano 1334, Montevideo" },
    { id: "c_facal", cat: "comida", nombre: "Bar Facal", desc: "Café y restaurante clásico de 18 de Julio. Av. 18 de Julio 1249. ⭐ 4,2 en Google.", lat: -34.9055998, lng: -56.1892516, t: "13 min a pie del teatro", gq: "Bar Facal, Av. 18 de Julio 1249, Montevideo" },
    { id: "c_corunesa", cat: "comida", nombre: "Coruñesa Café", desc: "Cafetería para desayunar o merendar. San José 1002. ⭐ 4,4 en Google.", lat: -34.9072145, lng: -56.1945101, t: "5 min a pie del teatro", gq: "Coruñesa Café, San José 1002, Montevideo" },
    { id: "c_basilico", cat: "comida", nombre: "Basilico", desc: "Panadería y café. Carlos Quijano 1284. ⭐ 4,6 en Google.", lat: -34.9070781, lng: -56.1888928, t: "13 min a pie del teatro", gq: "Basilico, Carlos Quijano 1284, Montevideo" },
    { id: "c_pausat", cat: "comida", nombre: "PAUSAT", desc: "Panadería. Ciudadela 1282. ⭐ 4,5 en Google.", lat: -34.907889, lng: -56.1996267, t: "3 min a pie del teatro", gq: "PAUSAT, Ciudadela 1282, Montevideo" },
    { id: "c_nuevaroma", cat: "comida", nombre: "La Nueva Roma", desc: "Heladería. San José 940. ⭐ 4,7 en Google.", lat: -34.9073086, lng: -56.1960039, t: "3 min a pie del teatro", gq: "La Nueva Roma, San José 940, Montevideo", logo: "img/logos/lanuevaroma.png" },
    { id: "c_grot", cat: "comida", nombre: "Grøt", desc: "Heladería. Convención 1399. ⭐ 4,4 en Google.", lat: -34.9054697, lng: -56.1972037, t: "5 min a pie del teatro", gq: "Grøt, Convención 1399, Montevideo", logo: "img/logos/grot.png" },
    { id: "p_montevideo", cat: "parking", nombre: "Parking Montevideo", desc: "Techado. Convención 1277. Abierto hasta la 1 a. m. ⭐ 4,9 en Google.", lat: -34.9077391, lng: -56.1969265, t: "1 min a pie del teatro", gq: "Parking Montevideo, Convención 1277, Montevideo" },
    { id: "p_convencion", cat: "parking", nombre: "Parking Convención", desc: "Techado. Convención 1175. Abierto las 24 horas. ⭐ 4,0 en Google.", lat: -34.9095709, lng: -56.1968079, t: "2 min a pie del teatro", gq: "Parking Convención, Convención 1175, Montevideo" },
    { id: "p_ambassador", cat: "parking", nombre: "Parking Ambassador", desc: "Julio Herrera y Obes 1325. Abierto las 24 horas. ⭐ 4,4 en Google.", lat: -34.906712, lng: -56.19479, t: "5 min a pie del teatro", gq: "Parking Ambassador, Julio Herrera y Obes 1325, Montevideo" },
    { id: "p_cinemateca", cat: "parking", nombre: "Parking Cinemateca", desc: "Bartolomé Mitre 1224. De 7:30 a 23:30. ⭐ 4,8 en Google.", lat: -34.9088167, lng: -56.2007028, t: "5 min a pie del teatro", gq: "Parking Cinemateca, Bartolomé Mitre 1224, Montevideo" },
    { id: "p_colonia", cat: "parking", nombre: "Estacionamiento Colonia y Andes", desc: "Colonia 876. Abierto las 24 horas. ⭐ 4,0 en Google.", lat: -34.9057969, lng: -56.1980429, t: "5 min a pie del teatro", gq: "Estacionamiento Colonia y Andes, Colonia 876, Montevideo" },
    { id: "p_independencia", cat: "parking", nombre: "Parking Independencia", desc: "Florida 1440. Abre a las 7 a. m. ⭐ 4,4 en Google.", lat: -34.904756, lng: -56.199296, t: "7 min a pie del teatro", gq: "Parking Independencia, Florida 1440, Montevideo" },

    { id: "s_trescruces", cat: "shopping", nombre: "Tres Cruces Shopping", desc: "Junto a la terminal de ómnibus.", lat: -34.8941, lng: -56.1660, t: "10 min en auto", foto: "img/lugares/trescruces.jpg", cred: "NaBUru38 · CC BY-SA 4.0" },
    { id: "s_puntacarretas", cat: "shopping", nombre: "Punta Carretas Shopping", desc: "Shopping en una antigua cárcel restaurada.", lat: -34.9235, lng: -56.1590, t: "15 min en auto", foto: "img/lugares/s_puntacarretas.jpg", cred: "Felipe Restrepo Acosta · CC BY-SA 4.0" },
    { id: "s_montevideo", cat: "shopping", nombre: "Montevideo Shopping", desc: "El shopping más grande de la ciudad.", lat: -34.9035, lng: -56.1365, t: "20 min en auto" },
    { id: "s_nuevocentro", cat: "shopping", nombre: "Nuevocentro Shopping", desc: "Shopping moderno con patio de comidas.", lat: -34.8695, lng: -56.1685, t: "15 min en auto" },

    { id: "maciel", cat: "salud", nombre: "Hospital Maciel", desc: "Hospital público más cercano al hotel.", lat: -34.9045, lng: -56.2105, t: "6 min en auto" },
    { id: "britanico", cat: "salud", nombre: "Hospital Británico", desc: "Hospital privado.", lat: -34.8915, lng: -56.1660, t: "12 min en auto" }
  ]
};
