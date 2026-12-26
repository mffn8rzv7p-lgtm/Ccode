/* Contenido del curso. Para agregar una unidad, copia un bloque de UNIDADES.
   palabras: [inglés, español, dibujo, cómo suena para un hispanohablante]
   frases:   [inglés, español, [otras respuestas válidas en inglés]]
   huecos:   [frase con ___, [correcta, distractor, distractor], español, por qué]
   charla:   [dice el personaje, traducción, [correcta, mala, mala], traducción de la correcta, por qué] */
window.CURSO = [
{
  id: 'u1', lugar: 'Aeropuerto', titulo: 'Primeros saludos', meta: 'Saludar, presentarte y ser amable', escena: 'aeropuerto',
  lecciones: ['Hola y gracias', 'Personas', '¿Cómo estás?', 'Conversación: en migración'],
  consejos: [
    ['Tú o usted: siempre «you»', 'En inglés no hay diferencia entre tú, usted y ustedes. Todo es <b>you</b>. Para sonar amable se agrega <b>please</b>.', [['Hello, how are you?', 'Hola, ¿cómo estás? / ¿cómo está usted?'], ['Water, please.', 'Agua, por favor.']]],
    ['El verbo «to be»: ser y estar', 'Un solo verbo sirve para <b>ser</b> y para <b>estar</b>. Cambia según la persona: I <b>am</b>, you <b>are</b>, he / she <b>is</b>.', [['I am a teacher.', 'Soy profesor.'], ['She is my friend.', 'Ella es mi amiga.'], ['You are happy.', 'Tú estás feliz.']]],
    ['La persona nunca se omite', 'En español decimos «soy Ana». En inglés hay que decir quién: <b>I</b> am Ana. Al hablar se acorta: I am → <b>I’m</b>, you are → <b>you’re</b>.', [['I’m happy.', 'Estoy feliz.'], ['He’s my friend.', 'Él es mi amigo.']]]
  ],
  palabras: [
    ['hello', 'hola', 'waving-hand', 'jelóu'], ['thank you', 'gracias', 'folded-hands', 'zénk iu'], ['yes', 'sí', 'check-mark-button', 'iés'], ['no', 'no', 'cross-mark', 'nóu'],
    ['man', 'hombre', 'man', 'man'], ['woman', 'mujer', 'woman', 'wúman'], ['boy', 'niño', 'boy', 'boi'], ['girl', 'niña', 'girl', 'guerl'],
    ['friend', 'amigo', 'people-hugging', 'frend'], ['teacher', 'profesora', 'woman-teacher', 'tícher'], ['happy', 'feliz', 'smiling-face', 'jápi'], ['sad', 'triste', 'crying-face', 'sad']
  ],
  frases: [
    ['Hello, how are you?', 'Hola, ¿cómo estás?', ['Hi, how are you?']],
    ['Yes, please.', 'Sí, por favor.'],
    ['No, thank you.', 'No, gracias.', ['No, thanks.']],
    ['Good morning, friend.', 'Buenos días, amigo.'],
    ['I am a woman.', 'Yo soy una mujer.'],
    ['You are a man.', 'Tú eres un hombre.'],
    ['He is a boy.', 'Él es un niño.'],
    ['She is a girl.', 'Ella es una niña.'],
    ['I am happy.', 'Yo estoy feliz.'],
    ['She is my friend.', 'Ella es mi amiga.'],
    ['He is not sad.', 'Él no está triste.', ["He isn't sad."]],
    ['My name is Ana.', 'Mi nombre es Ana.', ["My name's Ana."]]
  ],
  huecos: [
    ['How ___ you?', ['are', 'is', 'am'], '¿Cómo estás?', 'Con <b>you</b> siempre va <b>are</b>.'],
    ['Water, ___.', ['please', 'hello', 'yes'], 'Agua, por favor.', '<b>Please</b> es «por favor» y suele ir al final.'],
    ['I ___ a teacher.', ['am', 'is', 'are'], 'Yo soy profesora.', 'Con <b>I</b> siempre va <b>am</b>.'],
    ['She ___ a girl.', ['is', 'are', 'am'], 'Ella es una niña.', 'Con <b>he</b> y <b>she</b> va <b>is</b>.'],
    ['___ is my friend. Her name is Ana.', ['She', 'He', 'I'], 'Ella es mi amiga. Su nombre es Ana.', '<b>She</b> es «ella». <b>He</b> es «él».'],
    ['You ___ happy.', ['are', 'am', 'is'], 'Tú estás feliz.', 'Con <b>you</b> va <b>are</b>, sea «ser» o «estar».']
  ],
  charla: { quien: 'Officer Kim', dibujo: 'police-officer', escena: 'Acabas de aterrizar. Un oficial de migración revisa tu pasaporte.',
    turnos: [
      ['Good morning! How are you?', '¡Buenos días! ¿Cómo está?', ['I am happy, thank you.', 'I am a passport.', 'Goodbye, teacher.'], 'Estoy feliz, gracias.', 'Te preguntan cómo estás, así que respondes con <b>I am…</b> y agradeces.'],
      ['What is your name?', '¿Cuál es su nombre?', ['My name is Alex.', 'Your name is Alex.', 'I am my friend.'], 'Mi nombre es Alex.', '<b>Your</b> es «tu». Para hablar de ti usas <b>my</b>.'],
      ['Are you a teacher?', '¿Es usted docente?', ['Yes, I am.', 'Yes, I is.', 'Yes, you am.'], 'Sí, lo soy.', 'La respuesta corta repite el verbo: <b>Yes, I am</b>.'],
      ['Welcome! Goodbye.', '¡Bienvenido! Adiós.', ['Thank you, goodbye!', 'Hello, no!', 'Sad, please.'], '¡Gracias, adiós!', 'Cierra con <b>thank you</b> y <b>goodbye</b>.']
    ], pregunta: ['¿Qué quería saber el oficial?', ['El nombre del viajero', 'La hora del vuelo', 'El precio del café']] }
},
{
  id: 'u2', lugar: 'Nueva York', titulo: 'En el café', meta: 'Pedir comida y pagar la cuenta', escena: 'nuevayork',
  lecciones: ['Bebidas', 'Comida', 'Pagar', 'Conversación: un café, por favor'],
  consejos: [
    ['A o an', 'Los dos significan «un / una». Usa <b>an</b> si la palabra que sigue empieza con sonido de vocal, y <b>a</b> con las demás.', [['a coffee', 'un café'], ['an apple', 'una manzana'], ['an egg', 'un huevo']]],
    ['I want / I would like', '<b>I want</b> es «quiero» y puede sonar brusco. En un café es mejor <b>I would like</b>, «me gustaría», o su forma corta <b>I’d like</b>.', [['I want water.', 'Quiero agua.'], ['I would like a coffee, please.', 'Me gustaría un café, por favor.']]],
    ['¿Cuánto cuesta?', 'Para preguntar el precio: <b>How much is</b> + una cosa, <b>How much are</b> + varias cosas.', [['How much is the bread?', '¿Cuánto cuesta el pan?'], ['How much are the apples?', '¿Cuánto cuestan las manzanas?']]]
  ],
  palabras: [
    ['coffee', 'café', 'hot-beverage', 'cófi'], ['water', 'agua', 'droplet', 'wórer'], ['milk', 'leche', 'glass-of-milk', 'milk'], ['juice', 'jugo', 'cup-with-straw', 'yus'],
    ['bread', 'pan', 'bread', 'bred'], ['cheese', 'queso', 'cheese-wedge', 'chíis'], ['egg', 'huevo', 'egg', 'eg'], ['apple', 'manzana', 'red-apple', 'ápol'],
    ['chicken', 'pollo', 'poultry-leg', 'chíken'], ['rice', 'arroz', 'cooked-rice', 'rais'], ['money', 'dinero', 'money-bag', 'máni'], ['the check', 'la cuenta', 'receipt', 'de chek']
  ],
  frases: [
    ['I want a coffee.', 'Yo quiero un café.'],
    ['A coffee with milk, please.', 'Un café con leche, por favor.'],
    ['I drink water.', 'Yo bebo agua.'],
    ['Do you want juice?', '¿Quieres jugo?', ['Do you want some juice?']],
    ['I would like an apple.', 'Me gustaría una manzana.', ["I'd like an apple."]],
    ['I eat bread with cheese.', 'Yo como pan con queso.'],
    ['He wants an egg.', 'Él quiere un huevo.'],
    ['The apple is red.', 'La manzana es roja.'],
    ['How much is the chicken?', '¿Cuánto cuesta el pollo?', ['How much does the chicken cost?']],
    ['The check, please.', 'La cuenta, por favor.', ['The bill, please.']],
    ['I do not have money.', 'Yo no tengo dinero.', ["I don't have any money.", 'I have no money.']],
    ['We want rice and chicken.', 'Nosotros queremos arroz y pollo.']
  ],
  huecos: [
    ['I want ___ coffee, please.', ['a', 'an', 'are'], 'Quiero un café, por favor.', '<b>Coffee</b> empieza con sonido de consonante: <b>a</b> coffee.'],
    ['I drink coffee ___ milk.', ['with', 'please', 'an'], 'Bebo café con leche.', '<b>With</b> significa «con».'],
    ['She wants ___ egg.', ['an', 'a', 'is'], 'Ella quiere un huevo.', '<b>Egg</b> empieza con vocal: <b>an</b> egg.'],
    ['I would ___ an apple.', ['like', 'likes', 'am'], 'Me gustaría una manzana.', 'Después de <b>would</b> el verbo no cambia: would <b>like</b>.'],
    ['How ___ is the juice?', ['much', 'money', 'are'], '¿Cuánto cuesta el jugo?', '<b>How much</b> es «cuánto» para precios.'],
    ['How much ___ the eggs?', ['are', 'is', 'am'], '¿Cuánto cuestan los huevos?', 'Son varios huevos, por eso va <b>are</b>.']
  ],
  charla: { quien: 'Mia', dibujo: 'woman', escena: 'Entras a un café de Brooklyn. Mia te atiende en la barra.',
    turnos: [
      ['Hi! What would you like?', '¡Hola! ¿Qué te gustaría?', ['I would like a coffee, please.', 'I am a coffee, please.', 'You like a teacher.'], 'Me gustaría un café, por favor.', '<b>I am a coffee</b> sería «yo soy un café». Para pedir: <b>I would like…</b>'],
      ['With milk?', '¿Con leche?', ['Yes, with milk, please.', 'Yes, milk is a boy.', 'No, I am milk.'], 'Sí, con leche, por favor.', 'Repetir <b>with milk</b> confirma el pedido.'],
      ['Would you like an apple too?', '¿Te gustaría también una manzana?', ['No, thank you.', 'No, I am thank you.', 'No, how are you.'], 'No, gracias.', 'Para rechazar con amabilidad basta <b>No, thank you</b>.'],
      ['Okay! Anything else?', '¡Listo! ¿Algo más?', ['How much is it?', 'How much am I?', 'How are the money?'], '¿Cuánto cuesta?', '<b>How much is it?</b> sirve para preguntar cualquier precio.'],
      ['It is five dollars.', 'Son cinco dólares.', ['Here is the money. Thank you!', 'The money is an egg.', 'I want five teachers.'], 'Aquí está el dinero. ¡Gracias!', '<b>Here is…</b> se usa al entregar algo.']
    ], pregunta: ['¿Qué pidió el cliente?', ['Un café con leche', 'Un jugo y una manzana', 'Solo agua']] }
},
{
  id: 'u3', lugar: 'Londres', titulo: 'Familia y casa', meta: 'Hablar de tu gente y de tus cosas', escena: 'londres',
  lecciones: ['Mi familia', 'Más familia', 'En casa', 'Conversación: la foto familiar'],
  consejos: [
    ['Have y has', '<b>Have</b> es «tener». Con he, she o it cambia a <b>has</b>.', [['I have a sister.', 'Tengo una hermana.'], ['She has a dog.', 'Ella tiene un perro.']]],
    ['Mi, tu, su', '«Su» puede ser de él o de ella, y el inglés los separa: <b>his</b> (de él) y <b>her</b> (de ella).', [['his mother', 'su mamá (de él)'], ['her mother', 'su mamá (de ella)'], ['our house', 'nuestra casa']]],
    ['La edad: «I am», no «I have»', 'En español tenemos años. En inglés <b>somos</b> de una edad: usa <b>to be</b>, nunca have.', [['I am twenty years old.', 'Tengo veinte años.'], ['How old are you?', '¿Cuántos años tienes?']]]
  ],
  palabras: [
    ['mother', 'madre', 'woman', 'máder'], ['father', 'padre', 'man', 'fáder'], ['brother', 'hermano', 'boy', 'bróder'], ['sister', 'hermana', 'girl', 'síster'],
    ['grandmother', 'abuela', 'old-woman', 'grandmáder'], ['grandfather', 'abuelo', 'old-man', 'grandfáder'], ['baby', 'bebé', 'baby', 'béibi'], ['dog', 'perro', 'dog-face', 'dog'],
    ['house', 'casa', 'house', 'jáus'], ['bed', 'cama', 'bed', 'bed'], ['key', 'llave', 'key', 'kíi'], ['book', 'libro', 'open-book', 'buk']
  ],
  frases: [
    ['I have a brother.', 'Yo tengo un hermano.'],
    ['She has two sisters.', 'Ella tiene dos hermanas.'],
    ['My mother is happy.', 'Mi madre está feliz.'],
    ['Do you have a sister?', '¿Tienes una hermana?', ['Have you got a sister?']],
    ['His grandfather is a teacher.', 'Su abuelo es profesor.', ['Her grandfather is a teacher.']],
    ['Her dog is small.', 'Su perro es pequeño.', ['His dog is small.']],
    ['We have a baby.', 'Nosotros tenemos un bebé.'],
    ['This is my grandmother.', 'Esta es mi abuela.'],
    ['Our house is big.', 'Nuestra casa es grande.'],
    ['I am twenty years old.', 'Yo tengo veinte años.', ['I am twenty.']],
    ['Where is my key?', '¿Dónde está mi llave?', ["Where's my key?"]],
    ['The book is on the bed.', 'El libro está en la cama.', ["The book's on the bed."]]
  ],
  huecos: [
    ['I ___ a sister.', ['have', 'has', 'am'], 'Yo tengo una hermana.', 'Con <b>I</b> va <b>have</b>.'],
    ['My father ___ a brother.', ['has', 'have', 'are'], 'Mi padre tiene un hermano.', '<b>My father</b> equivale a «he»: va <b>has</b>.'],
    ['He has a dog. ___ dog is big.', ['His', 'Her', 'He'], 'Él tiene un perro. Su perro es grande.', 'El perro es de él: <b>his</b>.'],
    ['Ana is with ___ baby.', ['her', 'his', 'she'], 'Ana está con su bebé.', 'El bebé es de Ana, de ella: <b>her</b>.'],
    ['I ___ thirty years old.', ['am', 'have', 'has'], 'Tengo treinta años.', 'La edad va con <b>to be</b>: I <b>am</b> thirty.'],
    ['The key is ___ the bed.', ['on', 'with', 'an'], 'La llave está sobre la cama.', '<b>On</b> indica que está encima de una superficie.']
  ],
  charla: { quien: 'Oliver', dibujo: 'old-man', escena: 'Oliver, tu anfitrión en Londres, te muestra una foto de su familia.',
    turnos: [
      ['This is my family. Do you have a big family?', 'Esta es mi familia. ¿Tienes una familia grande?', ['Yes, I have two brothers.', 'Yes, I has two brothers.', 'Yes, I am two brothers.'], 'Sí, tengo dos hermanos.', 'Con <b>I</b> siempre <b>have</b>. Con <b>he / she</b>, <b>has</b>.'],
      ['Lovely! Look, this is my sister Emma.', '¡Qué bien! Mira, esta es mi hermana Emma.', ['What is her dog’s name?', 'What is his dog’s name?', 'What is she dog name?'], '¿Cómo se llama su perro?', 'El perro es de Emma, de ella: <b>her</b> dog.'],
      ['Her dog is Max. He is three years old. And you, how old are you?', 'Su perro es Max. Tiene tres años. Y tú, ¿cuántos años tienes?', ['I am thirty years old.', 'I have thirty years.', 'I has thirty old.'], 'Tengo treinta años.', '<b>I have thirty years</b> es el error más común entre hispanohablantes. La edad va con <b>am</b>.'],
      ['Welcome to our house! Here is your key.', '¡Bienvenido a nuestra casa! Aquí está tu llave.', ['Thank you! Your house is big.', 'Thank you! Your house am big.', 'Thank you! I am a key.'], '¡Gracias! Tu casa es grande.', '<b>Your house</b> equivale a «it»: va <b>is</b>.']
    ], pregunta: ['¿Quién es Emma?', ['La hermana de Oliver', 'La abuela de Oliver', 'La mamá de Max, el bebé']] }
},
{
  id: 'u4', lugar: 'San Francisco', titulo: 'Un día normal', meta: 'Contar tu rutina y decir la hora', escena: 'sanfrancisco',
  lecciones: ['La mañana', 'En el trabajo', 'La noche', 'Conversación: el nuevo compañero'],
  consejos: [
    ['La «s» de he y she', 'En presente el verbo casi no cambia. Solo se agrega una <b>-s</b> con he, she o it.', [['I work here.', 'Trabajo aquí.'], ['She works here.', 'Ella trabaja aquí.'], ['He goes home.', 'Él va a casa.']]],
    ['Preguntar y negar con do', 'Se necesita un ayudante: <b>do</b>, o <b>does</b> con he / she. Cuando aparece <b>does</b>, el verbo pierde la -s.', [['Do you work?', '¿Trabajas?'], ['Does she work?', '¿Ella trabaja?'], ['I don’t work.', 'No trabajo.']]],
    ['In, on, at con el tiempo', '<b>At</b> para horas exactas, <b>on</b> para días y <b>in</b> para partes del día, meses y años.', [['at seven', 'a las siete'], ['on Monday', 'el lunes'], ['in the morning', 'en la mañana']]]
  ],
  palabras: [
    ['wake up', 'despertarse', 'alarm-clock', 'wéik ap'], ['shower', 'ducha', 'shower', 'sháuer'], ['walk', 'caminar', 'person-walking', 'wok'], ['bus', 'autobús', 'bus', 'bas'],
    ['work', 'trabajar', 'briefcase', 'werk'], ['computer', 'computador', 'laptop', 'compiúrer'], ['phone', 'teléfono', 'mobile-phone', 'fóun'], ['write', 'escribir', 'writing-hand', 'ráit'],
    ['cook', 'cocinar', 'cooking', 'kuk'], ['music', 'música', 'musical-note', 'miúsic'], ['night', 'noche', 'night-with-stars', 'náit'], ['sleep', 'dormir', 'person-in-bed', 'slíip']
  ],
  frases: [
    ['I wake up at six.', 'Yo me despierto a las seis.'],
    ['He walks in the morning.', 'Él camina en la mañana.', ['In the morning he walks.']],
    ['I take the bus every day.', 'Yo tomo el autobús todos los días.', ['Every day I take the bus.']],
    ['She takes a shower.', 'Ella toma una ducha.', ['She has a shower.']],
    ['She works with a computer.', 'Ella trabaja con un computador.'],
    ['Do you work on Monday?', '¿Trabajas el lunes?', ['Do you work on Mondays?']],
    ['I do not write at night.', 'Yo no escribo en la noche.', ["I don't write at night."]],
    ['Where does he work?', '¿Dónde trabaja él?'],
    ['My father cooks at night.', 'Mi padre cocina en la noche.', ['My dad cooks at night.']],
    ['We listen to music.', 'Nosotros escuchamos música.'],
    ['The baby sleeps in the bed.', 'El bebé duerme en la cama.'],
    ['What time is it?', '¿Qué hora es?']
  ],
  huecos: [
    ['I wake up ___ seven.', ['at', 'on', 'in'], 'Me despierto a las siete.', 'Las horas exactas van con <b>at</b>.'],
    ['He ___ the bus.', ['takes', 'take', 'taking'], 'Él toma el autobús.', 'Con <b>he</b> el verbo lleva <b>-s</b>.'],
    ['___ you work here?', ['Do', 'Does', 'Are'], '¿Trabajas aquí?', 'Con <b>you</b> la pregunta empieza con <b>Do</b>.'],
    ['She does not ___ on Monday.', ['work', 'works', 'working'], 'Ella no trabaja el lunes.', 'El <b>does</b> ya se llevó la -s: el verbo queda solo.'],
    ['We cook ___ Sunday.', ['on', 'at', 'to'], 'Cocinamos el domingo.', 'Los días van con <b>on</b>.'],
    ['I listen ___ music at night.', ['to', 'at', 'with'], 'Escucho música en la noche.', 'En inglés se dice <b>listen to</b>. El <b>to</b> es obligatorio.']
  ],
  charla: { quien: 'Priya', dibujo: 'woman-teacher', escena: 'Es tu primer día en una oficina de San Francisco. Priya te invita a almorzar.',
    turnos: [
      ['Hi! Do you live near here?', '¡Hola! ¿Vives cerca de aquí?', ['No, I take the bus every day.', 'No, I takes the bus every day.', 'No, I am the bus every day.'], 'No, tomo el autobús todos los días.', 'Con <b>I</b> el verbo va sin -s: I <b>take</b>.'],
      ['What time do you wake up?', '¿A qué hora te despiertas?', ['I wake up at six.', 'I wake up on six.', 'I wakes up at six.'], 'Me despierto a las seis.', 'Hora exacta: <b>at</b> six.'],
      ['Wow! My brother wakes up at ten. He works at night.', '¡Guau! Mi hermano se despierta a las diez. Trabaja de noche.', ['Where does he work?', 'Where do he works?', 'Where he work?'], '¿Dónde trabaja?', 'Con <b>he</b>: <b>does</b> + verbo sin -s.'],
      ['He cooks in a hotel. Do you cook?', 'Cocina en un hotel. ¿Tú cocinas?', ['Yes, I cook on Sunday.', 'Yes, I cook at Sunday.', 'Yes, I does.'], 'Sí, cocino el domingo.', 'Días con <b>on</b>: on Sunday.']
    ], pregunta: ['¿Cuándo trabaja el hermano de Priya?', ['En la noche', 'En la mañana', 'Los domingos']] }
},
{
  id: 'u5', lugar: 'Sídney', titulo: 'Por la ciudad', meta: 'Preguntar direcciones y orientarte', escena: 'sidney',
  lecciones: ['Lugares', 'Moverse', 'Direcciones', 'Conversación: estoy perdido'],
  consejos: [
    ['Hay: there is / there are', '«Hay» se divide en dos: <b>there is</b> para una cosa y <b>there are</b> para varias.', [['There is a bank.', 'Hay un banco.'], ['There are two hotels.', 'Hay dos hoteles.']]],
    ['Dónde está algo', 'Las palabras clave: <b>next to</b> (al lado de), <b>in front of</b> (en frente, delante de), <b>behind</b> (detrás de), <b>near</b> (cerca de).', [['The bank is next to the hotel.', 'El banco está al lado del hotel.'], ['The beach is near here.', 'La playa está cerca de aquí.']]],
    ['Dar indicaciones', 'Se usa el verbo directo, sin persona: <b>go</b>, <b>turn</b>, <b>take</b>. Es la única vez que el inglés omite el «you».', [['Go straight.', 'Sigue derecho.'], ['Turn left.', 'Gira a la izquierda.']]]
  ],
  palabras: [
    ['hotel', 'hotel', 'hotel', 'joutél'], ['bank', 'banco', 'bank', 'bank'], ['hospital', 'hospital', 'hospital', 'jóspital'], ['beach', 'playa', 'beach-with-umbrella', 'bíich'],
    ['airplane', 'avión', 'airplane', 'érplein'], ['subway', 'metro', 'metro', 'sábwei'], ['taxi', 'taxi', 'taxi', 'táxi'], ['bridge', 'puente', 'bridge-at-night', 'brich'],
    ['map', 'mapa', 'world-map', 'map'], ['left', 'izquierda', 'left-arrow', 'left'], ['right', 'derecha', 'right-arrow', 'ráit'], ['straight', 'derecho, recto', 'up-arrow', 'stréit']
  ],
  frases: [
    ['Where is the hotel?', '¿Dónde está el hotel?', ["Where's the hotel?"]],
    ['There is a bank near here.', 'Hay un banco cerca de aquí.', ["There's a bank near here.", 'There is a bank nearby.', "There's a bank nearby."]],
    ['There are two hospitals.', 'Hay dos hospitales.'],
    ['I want to go to the beach.', 'Yo quiero ir a la playa.'],
    ['The hotel is next to the bank.', 'El hotel está al lado del banco.'],
    ['We need a taxi.', 'Nosotros necesitamos un taxi.'],
    ['The bridge is behind the hotel.', 'El puente está detrás del hotel.'],
    ['Is there a subway here?', '¿Hay un metro aquí?'],
    ['Turn left at the bank.', 'Gira a la izquierda en el banco.'],
    ['Go straight, please.', 'Sigue derecho, por favor.', ['Please go straight.']],
    ['Do you have a map?', '¿Tienes un mapa?', ['Have you got a map?']],
    ['The hospital is on the right.', 'El hospital está a la derecha.']
  ],
  huecos: [
    ['There ___ a beach near here.', ['is', 'are', 'has'], 'Hay una playa cerca de aquí.', 'Una sola playa: there <b>is</b>.'],
    ['There ___ three banks.', ['are', 'is', 'have'], 'Hay tres bancos.', 'Son varios: there <b>are</b>.'],
    ['The taxi is in front ___ the hotel.', ['of', 'to', 'at'], 'El taxi está en frente del hotel.', 'La expresión completa es <b>in front of</b>.'],
    ['The bank is next ___ the subway.', ['to', 'of', 'on'], 'El banco está al lado del metro.', 'La expresión completa es <b>next to</b>.'],
    ['___ right at the hotel.', ['Turn', 'Turns', 'You are'], 'Gira a la derecha en el hotel.', 'Las indicaciones van con el verbo directo: <b>Turn</b>.'],
    ['Go ___ to the bridge.', ['straight', 'map', 'there'], 'Sigue derecho hasta el puente.', '<b>Go straight</b> es «sigue derecho».']
  ],
  charla: { quien: 'Jack', dibujo: 'cowboy-hat-face', escena: 'Tu teléfono se quedó sin batería en Sídney. Le preguntas a Jack, que pasa por ahí.',
    turnos: [
      ['Hello! Do you need help?', '¡Hola! ¿Necesitas ayuda?', ['Yes, please. Where is the beach?', 'Yes, please. Where are the beach?', 'Yes, please. Who is the beach?'], 'Sí, por favor. ¿Dónde está la playa?', 'Una sola playa: <b>Where is</b>.'],
      ['Go straight and turn left at the bank.', 'Sigue derecho y gira a la izquierda en el banco.', ['Is there a bus?', 'Is there two bus?', 'There bus is?'], '¿Hay un bus?', 'En pregunta se invierte el orden: there is → <b>is there</b>.'],
      ['Yes! The bus is in front of the hotel.', '¡Sí! El bus está en frente del hotel.', ['Is the hotel near here?', 'Is the hotel behind of me name?', 'The hotel near is?'], '¿El hotel está cerca de aquí?', '<b>Near here</b> es «cerca de aquí».'],
      ['Yes, it is next to the bridge. Have fun!', 'Sí, está al lado del puente. ¡Diviértete!', ['Thank you very much!', 'You are welcome very!', 'Please much!'], '¡Muchas gracias!', '<b>Thank you very much</b> es «muchas gracias».']
    ], pregunta: ['¿Dónde está el hotel?', ['Al lado del puente', 'Detrás de la playa', 'Dentro del banco']] }
},
{
  id: 'u6', lugar: 'Dublín', titulo: 'Historias de viaje', meta: 'Contar lo que hiciste ayer', escena: 'dublin',
  lecciones: ['De paseo', 'El clima', 'Celebrar', 'Conversación: ¿qué tal el viaje?'],
  consejos: [
    ['Was y were', 'El pasado de <b>to be</b>: I / he / she <b>was</b>, you / we / they <b>were</b>. Sirve para «era», «fui» y «estaba».', [['I was happy.', 'Yo estaba feliz.'], ['We were in Dublin.', 'Estábamos en Dublín.']]],
    ['El pasado con -ed', 'La mayoría de verbos agrega <b>-ed</b>, igual para todas las personas. No hay que cambiarlo con he ni she.', [['I walked.', 'Caminé.'], ['She visited Dublin.', 'Ella visitó Dublín.']]],
    ['Los rebeldes', 'Algunos verbos muy usados cambian por completo: go → <b>went</b>, buy → <b>bought</b>, see → <b>saw</b>, eat → <b>ate</b>, have → <b>had</b>. Con <b>did</b> vuelven a su forma original.', [['I went to Dublin.', 'Fui a Dublín.'], ['Did you go?', '¿Fuiste?'], ['I didn’t buy it.', 'No lo compré.']]]
  ],
  palabras: [
    ['camera', 'cámara', 'camera', 'cámera'], ['ticket', 'boleto', 'ticket', 'tíket'], ['luggage', 'equipaje', 'luggage', 'lágach'], ['ship', 'barco', 'ship', 'ship'],
    ['rain', 'lluvia', 'cloud-with-rain', 'réin'], ['sun', 'sol', 'sun', 'san'], ['umbrella', 'paraguas', 'umbrella-with-rain-drops', 'ambréla'], ['rainbow', 'arcoíris', 'rainbow', 'réinbou'],
    ['gift', 'regalo', 'wrapped-gift', 'gift'], ['party', 'fiesta', 'party-popper', 'pári'], ['guitar', 'guitarra', 'guitar', 'guitár'], ['pizza', 'pizza', 'pizza', 'pítsa']
  ],
  frases: [
    ['I was in Dublin.', 'Yo estuve en Dublín.'],
    ['We were happy yesterday.', 'Nosotros estábamos felices ayer.', ['Yesterday we were happy.']],
    ['Where is my luggage?', '¿Dónde está mi equipaje?', ["Where's my luggage?"]],
    ['She was on a ship.', 'Ella estaba en un barco.'],
    ['He walked in the rain.', 'Él caminó en la lluvia.'],
    ['I needed an umbrella.', 'Yo necesité un paraguas.', ['I needed umbrella.']],
    ['They visited the city.', 'Ellos visitaron la ciudad.'],
    ['Yesterday I cooked chicken.', 'Ayer yo cociné pollo.', ['I cooked chicken yesterday.']],
    ['I went to a party.', 'Yo fui a una fiesta.'],
    ['She bought a gift.', 'Ella compró un regalo.'],
    ['Did you see the rainbow?', '¿Viste el arcoíris?'],
    ['We ate pizza last night.', 'Nosotros comimos pizza anoche.', ['Last night we ate pizza.']]
  ],
  huecos: [
    ['I ___ in Dublin yesterday.', ['was', 'were', 'am'], 'Estuve en Dublín ayer.', 'Con <b>I</b> el pasado de to be es <b>was</b>.'],
    ['They ___ on a ship.', ['were', 'was', 'is'], 'Ellos estaban en un barco.', 'Con <b>they</b> va <b>were</b>.'],
    ['Yesterday we ___ in the rain.', ['walked', 'walk', 'walks'], 'Ayer caminamos en la lluvia.', '<b>Yesterday</b> pide pasado: walk<b>ed</b>.'],
    ['She ___ her grandmother last week.', ['visited', 'visits', 'visit'], 'Visitó a su abuela la semana pasada.', '<b>Last week</b> pide pasado: visit<b>ed</b>.'],
    ['We ___ to a party last night.', ['went', 'goed', 'go'], 'Fuimos a una fiesta anoche.', '<b>Go</b> es irregular: su pasado es <b>went</b>. «Goed» no existe.'],
    ['Did you ___ a gift?', ['buy', 'bought', 'buys'], '¿Compraste un regalo?', 'Con <b>did</b> el verbo vuelve a su forma original: <b>buy</b>.']
  ],
  charla: { quien: 'Aoife', dibujo: 'girl', escena: 'En un pub de Dublín con música en vivo, Aoife te pregunta por tu viaje.',
    turnos: [
      ['So, where did you go?', 'Y bien, ¿a dónde fuiste?', ['I went to London and Sydney.', 'I goed to London and Sydney.', 'I did went to London.'], 'Fui a Londres y a Sídney.', 'El pasado de go es <b>went</b>, y no necesita did en una afirmación.'],
      ['Amazing! Was it fun?', '¡Increíble! ¿Fue divertido?', ['Yes, I was very happy.', 'Yes, I were very happy.', 'Yes, I am very yesterday.'], 'Sí, estuve muy feliz.', '<b>I was</b>, nunca <b>I were</b> al contar un hecho.'],
      ['Did you take photos?', '¿Tomaste fotos?', ['Yes, I bought a camera!', 'Yes, I buyed a camera!', 'Yes, I did bought a camera!'], '¡Sí, compré una cámara!', '<b>Buy</b> es irregular: <b>bought</b>.'],
      ['It rained here yesterday, but we saw a rainbow!', 'Ayer llovió aquí, ¡pero vimos un arcoíris!', ['I didn’t see the rainbow.', 'I didn’t saw the rainbow.', 'I no saw the rainbow.'], 'Yo no vi el arcoíris.', 'Con <b>didn’t</b> el verbo vuelve a su forma original: <b>see</b>.'],
      ['Next time! Your English is very good.', '¡La próxima vez será! Tu inglés es muy bueno.', ['Thank you! I practice every day.', 'Thank you! I practices every day.', 'Thank you! I am practice every day.'], '¡Gracias! Practico todos los días.', 'Con <b>I</b> el presente va sin -s: I <b>practice</b>.']
    ], pregunta: ['¿Qué pasó ayer en Dublín?', ['Llovió y salió un arcoíris', 'Aoife compró una cámara', 'Hubo un concierto en la playa']] }
}
];

/* Ayudas al tocar una palabra dentro de una frase en inglés */
window.GLOSARIO = Object.fromEntries(`a=un, una|an=un, una (ante vocal)|the=el, la, los, las|i=yo|you=tú, usted, ustedes|he=él|she=ella|it=eso (cosa o animal)|we=nosotros|they=ellos, ellas|me=me, mí|my=mi|your=tu, su|his=su (de él)|her=su (de ella)|our=nuestro|am=soy, estoy|is=es, está|are=eres, son, están|was=era, estaba, fui|were=eran, estaban|not=no|and=y|but=pero|or=o|with=con|in=en, dentro de|on=en, sobre|at=a (hora), en|to=a, hacia|of=de|how=cómo|what=qué|where=dónde|who=quién|please=por favor|hi=hola|goodbye=adiós|good=bueno|morning=mañana|name=nombre|names=nombres|welcome=bienvenido|want=querer|wants=quiere|would=(forma «-ría»)|like=gustar|likes=le gusta|drink=beber|eat=comer|ate=comió, comí|red=rojo|much=mucho|do=(ayuda a preguntar)|does=(ayuda a preguntar: he, she)|did=(pregunta en pasado)|didn't=no (en pasado)|don't=no|have=tener|has=tiene|had=tuvo|two=dos|three=tres|five=cinco|six=seis|seven=siete|ten=diez|twenty=veinte|thirty=treinta|years=años|old=viejo, de edad|small=pequeño|big=grande|this=este, esta|here=aquí|there=ahí (there is = hay)|near=cerca de|next=siguiente (next to = al lado de)|behind=detrás de|front=frente|wake=despertar|wakes=despierta|up=arriba|take=tomar|takes=toma|every=cada, todos|day=día|time=hora, tiempo|monday=lunes|sunday=domingo|listen=escuchar|go=ir|turn=girar|need=necesitar|needed=necesité|help=ayuda|walked=caminó|walks=camina|works=trabaja|cooks=cocina|cooked=cociné|sleeps=duerme|visited=visitó|city=ciudad|yesterday=ayer|last=pasado, último|week=semana|went=fui, fue|bought=compró|buy=comprar|see=ver|saw=vio, vi|too=también|okay=listo|anything=algo|else=más|dollars=dólares|family=familia|lovely=qué bonito|look=mira|live=vivir|so=entonces|amazing=increíble|fun=diversión|photos=fotos|rained=llovió|practice=practicar|english=inglés|very=muy|wow=guau|check=cuenta|thank=agradecer|yes=sí|sisters=hermanas|brothers=hermanos|hospitals=hospitales|banks=bancos|eggs=huevos|apples=manzanas|dog's=del perro|ana=Ana|dublin=Dublín|emma=Emma|max=Max|again=otra vez|goes=va|home=casa, hogar|hotels=hoteles|i'm=yo soy, yo estoy|he's=él es, él está`.split('|').map(x => x.split('=')));
for (const u of window.CURSO) for (const p of u.palabras) window.GLOSARIO[p[0]] ??= p[1];
