/* Datos de ejemplo de la demo. Todos los nombres y teléfonos son inventados. */
(function () {
  'use strict';

  var MOTIVOS = ['Limpieza', 'Revisión', 'Resina', 'Extracción', 'Endodoncia', 'Blanqueamiento', 'Ortodoncia', 'Urgencia', 'Otro'];

  // Duración (en minutos) según el motivo. Siempre bloques de 30 minutos.
  var DUR = {
    'Limpieza': 60, 'Revisión': 30, 'Resina': 60, 'Extracción': 60, 'Endodoncia': 60,
    'Blanqueamiento': 60, 'Ortodoncia': 30, 'Urgencia': 30, 'Otro': 30
  };

  function pad(n) { return (n < 10 ? '0' : '') + n; }
  function key(d) { return d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate()); }
  function parse(k) { var p = k.split('-').map(Number); return new Date(p[0], p[1] - 1, p[2]); }
  function addDays(k, n) { var d = parse(k); d.setDate(d.getDate() + n); return key(d); }

  // Los domingos no se agenda: se mueve el día (menos "hoy", "mañana" y "ayer").
  function habil(today, off) {
    if (off >= -1 && off <= 1) return addDays(today, off);
    var k = addDays(today, off);
    if (parse(k).getDay() === 0) k = addDays(today, off < 0 ? off - 1 : off + 1);
    return k;
  }

  function crearDatos(today) {
    var base = [
      ['lau', 'Laura', 'Laura Hernández Ruiz', '5500001001', 'Prefiere citas por la tarde.'],
      ['car', 'Carlos', 'Carlos Mendoza Peña', '5500001002', 'Tiene ortodoncia, revisión cada mes.'],
      ['mar', 'Mariana', 'Mariana López Vega', '5500001003', 'Pidió presupuesto de blanqueamiento.'],
      ['jos', 'José Luis', 'José Luis Ramírez', '5500001004', 'Llega siempre diez minutos antes.'],
      ['ana', 'Ana Sofía', 'Ana Sofía Torres', '5500001005', ''],
      ['rob', 'Roberto', 'Roberto Castillo Díaz', '5500001006', 'Tratamiento de conducto en proceso.'],
      ['fer', 'Fernanda', 'Fernanda Ortiz Luna', '5500001007', 'Lleva a su hijo Mateo a revisión.'],
      ['mig', 'Miguel Ángel', 'Miguel Ángel Suárez', '5500001008', 'Prefiere mensajes de WhatsApp, no llamadas.'],
      ['dan', 'Daniela', 'Daniela Reyes Cruz', '5500001009', 'Limpieza cada seis meses.'],
      ['ale', 'Alejandro', 'Alejandro Gutiérrez M.', '5500001010', ''],
      ['pao', 'Paola', 'Paola Jiménez Soto', '5500001011', 'Cita de urgencia reciente por dolor de muela.'],
      ['ric', 'Ricardo', 'Ricardo Flores Navarro', '5500001012', 'Pendiente de resina en molar.'],
      ['val', 'Valeria', 'Valeria Morales Aguilar', '5500001013', ''],
      ['edu', 'Eduardo', 'Eduardo Vargas Salinas', '5500001014', 'Usa retenedor, revisar ajuste.'],
      ['gab', 'Gabriela', 'Gabriela Rangel Pineda', '5500001015', 'Primera vez, llegó por recomendación.']
    ];
    var ids = {};
    var patients = base.map(function (r, i) {
      ids[r[0]] = 'p' + (i + 1);
      return { id: 'p' + (i + 1), first: r[1], name: r[2], phone: r[3], note: r[4] };
    });

    // [desfase en días, hora, paciente, motivo, detalle, duración, estado]
    var plan = [
      // Ayer y días pasados: 6 citas terminadas
      [-1, '10:00', 'dan', 'Limpieza', '', 60, 'terminada'],
      [-1, '12:30', 'pao', 'Urgencia', 'Dolor de muela', 30, 'terminada'],
      [-2, '17:00', 'rob', 'Endodoncia', 'Sesión 1', 60, 'terminada'],
      [-3, '11:00', 'car', 'Ortodoncia', 'Revisión mensual', 30, 'terminada'],
      [-4, '16:30', 'edu', 'Ortodoncia', 'Ajuste de retenedor', 30, 'terminada'],
      [-5, '10:00', 'gab', 'Revisión', 'Primera vez', 30, 'terminada'],
      // Hoy: 4 citas
      [0, '09:00', 'mig', 'Revisión', '', 30, 'terminada'],
      [0, '11:00', 'jos', 'Resina', '', 60, 'en curso'],
      [0, '13:00', 'ana', 'Limpieza', '', 60, 'pendiente'],
      [0, '17:30', 'ric', 'Resina', 'Molar', 60, 'pendiente'],
      // Mañana: 4 citas sin recordatorio
      [1, '10:30', 'fer', 'Revisión', 'Con su hijo Mateo', 60, 'pendiente'],
      [1, '12:00', 'mar', 'Blanqueamiento', '', 60, 'pendiente'],
      [1, '16:00', 'lau', 'Limpieza', '', 60, 'pendiente'],
      [1, '18:00', 'rob', 'Endodoncia', 'Sesión 2', 60, 'pendiente'],
      // Resto de la semana y la siguiente: 8 citas, con huecos libres
      [2, '09:30', 'val', 'Revisión', '', 30, 'pendiente'],
      [2, '15:00', 'ale', 'Limpieza', '', 60, 'pendiente'],
      [3, '11:30', 'car', 'Ortodoncia', 'Revisión mensual', 30, 'pendiente'],
      [4, '12:00', 'gab', 'Limpieza', '', 60, 'pendiente'],
      [4, '16:00', 'edu', 'Ortodoncia', 'Revisar ajuste', 30, 'pendiente'],
      [5, '10:00', 'dan', 'Revisión', 'Seguimiento', 30, 'pendiente'],
      [6, '10:30', 'pao', 'Revisión', 'Seguimiento de urgencia', 30, 'pendiente'],
      [8, '17:00', 'mig', 'Limpieza', '', 60, 'pendiente']
    ];
    var appts = plan.map(function (r, i) {
      return {
        id: 'a' + (i + 1), patientId: ids[r[2]], date: habil(today, r[0]), time: r[1],
        reason: r[3], detail: r[4], dur: r[5], status: r[6], reminded: false
      };
    });

    var content = [
      { id: 'c1', topic: 'Cepillado correcto',
        text: '¿Cuánto tiempo te cepillas los dientes? Lo ideal son dos minutos, con movimientos suaves y sin presionar de más. Tu encía también lo agradece. Agenda tu revisión por WhatsApp.',
        media: 'Un video corto de 20 segundos mostrando la técnica en un modelo de dientes.' },
      { id: 'c2', topic: 'Mito del blanqueamiento',
        text: 'Mito: el blanqueamiento daña el esmalte. Con valoración profesional y el producto adecuado, es un procedimiento seguro. Pregúntanos cuál te conviene.',
        media: 'Una foto del consultorio o del material de blanqueamiento sobre la mesa.' },
      { id: 'c3', topic: 'Presentación del doctor',
        text: 'Hola, soy el doctor y me da gusto conocerte. Llevo más de diez años cuidando sonrisas y lo que más disfruto es ver a un paciente salir del consultorio sin miedo y con una sonrisa. Aquí te atendemos con calma y sin prisas. ¿Te animas a conocernos? Escríbenos por WhatsApp.',
        media: 'Un retrato del doctor sonriendo en el consultorio.' },
      { id: 'c4', topic: 'Cuándo ir al dentista',
        text: '¿Cuándo fue tu última limpieza? Lo recomendable es cada seis meses. Escríbenos y agenda tu cita.',
        media: 'Una imagen sencilla del sillón o del instrumental limpio.' },
      { id: 'c5', topic: 'Pregunta para seguidores',
        text: '¿Cuál es tu mayor miedo al ir al dentista? Cuéntanos en los comentarios, te leemos.',
        media: 'Un fondo de color con el texto de la pregunta.' },
      { id: 'c6', topic: 'Cuidado de los niños',
        text: 'La primera visita de tu peque puede ser cuando le sale el primer diente o, a más tardar, al cumplir un año. Llegar temprano ayuda a que pierda el miedo y a cuidar sus dientes desde el inicio. Escríbenos y te explicamos cómo es la primera consulta.',
        media: 'Un juguete o un cepillo infantil sobre la mesa. No mostrar a ningún menor.' },
      { id: 'c7', topic: 'Un día en el consultorio',
        text: 'Así empieza nuestro día: dejamos todo limpio, ordenado y listo antes de que llegues. Tu comodidad y tu seguridad empiezan desde antes de abrir la puerta.',
        media: 'Una historia de video de 15 segundos de la preparación del día.' },
      { id: 'c8', topic: 'Alimentos y dientes',
        text: 'Tres alimentos que ayudan a tus dientes: zanahoria cruda, queso y agua simple. Tres que conviene limitar: dulces pegajosos, refrescos y jugos azucarados. Tu sonrisa se cuida también en la cocina.',
        media: 'Una mesa con frutas y verduras.' },
      { id: 'c9', topic: 'Reseña de paciente',
        text: 'Gracias por tus palabras. Para nosotros lo más importante es que te sientas cuidado y tranquilo en cada visita.',
        media: 'Una captura de la reseña sin datos personales. Publicar solo con permiso por escrito del paciente.' },
      { id: 'c10', topic: 'Urgencias dentales',
        text: '¿Se te rompió un diente o te duele una muela? No esperes. Enjuágate con agua tibia, guarda el fragmento si se rompió y escríbenos por WhatsApp para darte cita lo antes posible.',
        media: 'El número de contacto sobre un fondo de color.' }
    ];
    // Un día de cada tres toca publicar: hoy y cada tres días durante dos semanas.
    var orden = [0, 2, 3, 1, 4];
    content.forEach(function (c) { c.status = 'Pendiente'; c.slot = null; });
    orden.forEach(function (idx, i) { content[idx].slot = i * 3; });

    return { v: 1, seedDay: today, nextId: 1000, patients: patients, appts: appts, content: content };
  }

  window.DATOS = { MOTIVOS: MOTIVOS, DUR: DUR, crearDatos: crearDatos };
})();
