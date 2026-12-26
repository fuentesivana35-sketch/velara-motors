/* mira: hacia dónde apunta el frente en la foto base ("izq" o "der"). luces: posición de los faros (x, y) como fracción de la imagen.
   Fotos por auto: <foto>.webp (3/4), -frente, -lateral, -trasera34, -trasera (todas con el frente hacia la izquierda; la otra mitad del giro se obtiene espejando). */
/* INVENTARIO DE DEMOSTRACIÓN: precios, kilometraje y descripciones son datos ficticios para el prototipo. */
window.INVENTARIO = [
  {
    id: "macan-gts", mira: "der", luces: [[0.560, 0.481], [0.689, 0.476, 0.5]], marca: "Porsche", modelo: "Macan GTS", anio: 2024, categoria: "SUV",
    motor: "Gasolina", transmision: "Automática", km: 12400, precio: 1850000, destacado: true,
    foto: "assets/img/car-macan.webp",
    descripcion: "SUV deportivo de proporciones compactas y postura baja. Una unidad para quien busca carácter de conducción sin renunciar al uso diario.",
  },
  {
    id: "bmw-serie-5", mira: "izq", luces: [[0.432, 0.517]], marca: "BMW", modelo: "Serie 5", anio: 2024, categoria: "Sedán",
    motor: "Gasolina", transmision: "Automática", km: 8900, precio: 1490000, destacado: false,
    foto: "assets/img/car-serie5.webp",
    descripcion: "Sedán ejecutivo de líneas limpias, pensado para recorridos largos y jornadas exigentes con comodidad de primera.",
  },
  {
    id: "audi-q8", mira: "izq", luces: [[0.406, 0.499]], marca: "Audi", modelo: "Q8", anio: 2024, categoria: "SUV",
    motor: "Gasolina", transmision: "Automática", km: 15200, precio: 1720000, destacado: false,
    foto: "assets/img/car-q8.webp",
    descripcion: "SUV coupé de gran formato con silueta baja y espacio generoso para pasajeros y equipaje.",
  },
  {
    id: "clase-g", mira: "izq", luces: [[0.394, 0.499], [0.290, 0.497, 0.5]], marca: "Mercedes-Benz", modelo: "Clase G", anio: 2023, categoria: "SUV",
    motor: "Gasolina", transmision: "Automática", km: 17800, precio: 2950000, destacado: true,
    foto: "assets/img/car-claseg.webp",
    descripcion: "Todoterreno de diseño inconfundible y presencia imponente, con interior de acabado artesanal.",
  },
  {
    id: "clase-e", mira: "izq", luces: [[0.377, 0.524]], marca: "Mercedes-Benz", modelo: "Clase E", anio: 2024, categoria: "Sedán",
    motor: "Gasolina", transmision: "Automática", km: 6300, precio: 1390000, destacado: false,
    foto: "assets/img/car-clasee.webp",
    descripcion: "Sedán de representación con equilibrio entre elegancia, tecnología y confort de marcha.",
  },
  {
    id: "range-rover-sport", mira: "izq", luces: [[0.305, 0.497, 0.6], [0.431, 0.496]], marca: "Land Rover", modelo: "Range Rover Sport", anio: 2024, categoria: "SUV",
    motor: "Gasolina", transmision: "Automática", km: 10700, precio: 2450000, destacado: true,
    foto: "assets/img/car-rrsport.webp",
    descripcion: "SUV de lujo con postura dominante y trazo musculoso, a gusto tanto en ciudad como en carretera.",
  },
];
