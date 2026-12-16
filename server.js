import express from 'express';
import { join, dirname } from 'path';
import { fileURLToPath } from 'url';
import crypto from 'crypto';
import fs from 'fs';
import { Low } from 'lowdb';
import { JSONFile } from 'lowdb/node';

const __dirname = dirname(fileURLToPath(import.meta.url));
const app = express();
const PORT = process.env.PORT || 3000;

app.use(express.json());
app.use(express.static(join(__dirname, 'public')));

// Normaliza fechas a AAAA-MM-DD. Devuelve null si no la puede interpretar.
function normFecha(f) {
  if (f == null) return null;
  const str = String(f).trim();
  const pad = n => String(n).padStart(2,'0');
  let m = str.match(/^(\d{4})-(\d{1,2})-(\d{1,2})$/);
  if (m) return m[1]+'-'+pad(m[2])+'-'+pad(m[3]);
  m = str.match(/(\d{1,2})[\/-](\d{1,2})[\/-](\d{4})$/);
  if (m) return m[3]+'-'+pad(m[2])+'-'+pad(m[1]);
  return null;
}
const fechaOk = f => typeof f === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(f);

const DATA_PATH = process.env.RENDER ? '/var/data/zelva.json' : join(__dirname, 'zelva.json');
const adapter = new JSONFile(DATA_PATH);
const defaultData = {
  chicas: [
    {id:1,nombre:'Shan'},{id:2,nombre:'Mica'},
    {id:4,nombre:'Yami'},{id:5,nombre:'Marla'},{id:6,nombre:'Martu'},{id:7,nombre:'Yessi'},
    {id:8,nombre:'Noe'},{id:9,nombre:'Sabri'}
  ],
  servicios: [
    // MANOS
    {id:1,categoria:'Manos',nombre:'Manicura sin esmaltar',precio_ef:19000,precio_lista:22800,costo_insumos:977},
    {id:2,categoria:'Manos',nombre:'Esmaltado tradicional',precio_ef:22000,precio_lista:26400,costo_insumos:1163},
    {id:3,categoria:'Manos',nombre:'Esmaltado semipermanente',precio_ef:30000,precio_lista:36000,costo_insumos:1905},
    {id:4,categoria:'Manos',nombre:'Nivelacion en gel',precio_ef:40000,precio_lista:48000,costo_insumos:3277},
    {id:5,categoria:'Manos',nombre:'Capping dipping',precio_ef:33000,precio_lista:39600,costo_insumos:3268},
    {id:6,categoria:'Manos',nombre:'Capping en perla',precio_ef:43000,precio_lista:51600,costo_insumos:2444},
    {id:7,categoria:'Manos',nombre:'Capping en polygel',precio_ef:42000,precio_lista:50400,costo_insumos:2444},
    {id:8,categoria:'Manos',nombre:'Esculpidas en poly',precio_ef:49000,precio_lista:58800,costo_insumos:2858},
    {id:9,categoria:'Manos',nombre:'Esculpidas acrilicas',precio_ef:52000,precio_lista:62400,costo_insumos:6887},
    {id:10,categoria:'Manos',nombre:'Soft gel',precio_ef:42000,precio_lista:50400,costo_insumos:1911},
    {id:11,categoria:'Manos',nombre:'Service esculpidas en poly',precio_ef:44000,precio_lista:52800,costo_insumos:755},
    {id:58,categoria:'Manos',nombre:'Service esculpidas acrilico',precio_ef:47000,precio_lista:56400,costo_insumos:755},
    {id:12,categoria:'Manos',nombre:'Service esculpida x uña',precio_ef:4500,precio_lista:5400,costo_insumos:0},
    {id:13,categoria:'Manos',nombre:'Service capping x uña',precio_ef:4000,precio_lista:4800,costo_insumos:0},
    {id:14,categoria:'Manos',nombre:'Cambio de esmalte',precio_ef:22000,precio_lista:26400,costo_insumos:1163},
    {id:15,categoria:'Manos',nombre:'Manicura para niñas',precio_ef:15000,precio_lista:18000,costo_insumos:977},
    {id:16,categoria:'Manos',nombre:'Manicura para hombres',precio_ef:23000,precio_lista:27600,costo_insumos:977},
    // PIES
    {id:17,categoria:'Pies',nombre:'Belleza de pies sin esmaltar',precio_ef:24000,precio_lista:28800,costo_insumos:1242},
    {id:18,categoria:'Pies',nombre:'Belleza con esmalte tradicional',precio_ef:28000,precio_lista:33600,costo_insumos:2549},
    {id:19,categoria:'Pies',nombre:'Belleza con esmalte semipermanente',precio_ef:32000,precio_lista:38400,costo_insumos:2881},
    {id:20,categoria:'Pies',nombre:'Pedicuria sin esmaltar',precio_ef:31000,precio_lista:37200,costo_insumos:1896},
    {id:21,categoria:'Pies',nombre:'Pedicuria con esmalte tradicional',precio_ef:37000,precio_lista:44400,costo_insumos:3085},
    {id:22,categoria:'Pies',nombre:'Pedicuria con esmalte semipermanente',precio_ef:42000,precio_lista:50400,costo_insumos:4470},
    {id:23,categoria:'Pies',nombre:'Reconstruccion por uña (pie)',precio_ef:5000,precio_lista:6000,costo_insumos:0},
    // RETIROS
    {id:24,categoria:'Retiros',nombre:'Retiro de semipermanente',precio_ef:9000,precio_lista:10800,costo_insumos:742},
    {id:25,categoria:'Retiros',nombre:'Retiro de capping',precio_ef:11000,precio_lista:13200,costo_insumos:742},
    {id:26,categoria:'Retiros',nombre:'Retiro de esculpidas',precio_ef:15000,precio_lista:18000,costo_insumos:755},
    {id:27,categoria:'Retiros',nombre:'Retiro total de semi',precio_ef:11000,precio_lista:13200,costo_insumos:742},
    // CEJAS Y PESTAÑAS
    {id:28,categoria:'Cejas y Pestañas',nombre:'Lifting de pestañas + botox',precio_ef:36000,precio_lista:43200,costo_insumos:5992},
    {id:29,categoria:'Cejas y Pestañas',nombre:'Perfilado de cejas',precio_ef:18000,precio_lista:21600,costo_insumos:946},
    {id:30,categoria:'Cejas y Pestañas',nombre:'Perfilado de cejas + Henna',precio_ef:27000,precio_lista:32400,costo_insumos:1824},
    {id:31,categoria:'Cejas y Pestañas',nombre:'Laminado de cejas + botox',precio_ef:36000,precio_lista:43200,costo_insumos:5261},
    {id:32,categoria:'Cejas y Pestañas',nombre:'Tinte de pestañas',precio_ef:6000,precio_lista:7200,costo_insumos:91},
    {id:33,categoria:'Cejas y Pestañas',nombre:'Retiro de pestañas',precio_ef:11000,precio_lista:13200,costo_insumos:0},
    {id:50,categoria:'Cejas y Pestañas',nombre:'Nutricion de pestañas o cejas',precio_ef:25000,precio_lista:30000,costo_insumos:0},
    // COMBOS
    {id:34,categoria:'Combos',nombre:'Lifting + Perfilado',precio_ef:48000,precio_lista:57600,costo_insumos:6938},
    {id:35,categoria:'Combos',nombre:'Laminado + Perfilado',precio_ef:43000,precio_lista:51600,costo_insumos:6207},
    {id:36,categoria:'Combos',nombre:'Lifting + Laminado',precio_ef:64000,precio_lista:76800,costo_insumos:11253},
    {id:37,categoria:'Combos',nombre:'Lifting + Laminado + Perfilado',precio_ef:78000,precio_lista:93600,costo_insumos:12199},
    // PESTAÑAS TECNOLOGICAS
    {id:38,categoria:'Pestañas tecnologicas',nombre:'3D - Volumen light',precio_ef:40000,precio_lista:48000,costo_insumos:9585},
    {id:39,categoria:'Pestañas tecnologicas',nombre:'4D - Volumen medio',precio_ef:44000,precio_lista:52800,costo_insumos:9585},
    {id:40,categoria:'Pestañas tecnologicas',nombre:'5D - Mega volumen',precio_ef:50000,precio_lista:60000,costo_insumos:9585},
    // PESTAÑAS CLASICAS
    {id:41,categoria:'Pestañas clasicas',nombre:'Clasicas PXP',precio_ef:40000,precio_lista:48000,costo_insumos:6345},
    {id:42,categoria:'Pestañas clasicas',nombre:'Volumen Brasilero',precio_ef:44000,precio_lista:52800,costo_insumos:6491},
    {id:43,categoria:'Pestañas clasicas',nombre:'Volumen ruso',precio_ef:49000,precio_lista:58800,costo_insumos:6491},
    // SERVICE PESTAÑAS CLASICAS
    {id:44,categoria:'Service Pestañas clasicas',nombre:'Service Clasicas PXP',precio_ef:36000,precio_lista:43200,costo_insumos:6345},
    {id:45,categoria:'Service Pestañas clasicas',nombre:'Service Volumen Brasilero',precio_ef:39600,precio_lista:47520,costo_insumos:6491},
    {id:46,categoria:'Service Pestañas clasicas',nombre:'Service Volumen Ruso',precio_ef:44100,precio_lista:52920,costo_insumos:6491},
    // SERVICE PESTAÑAS TECNOLOGICAS
    {id:47,categoria:'Service Pestañas tecnologicas',nombre:'Service 3D - Volumen light',precio_ef:36000,precio_lista:43200,costo_insumos:9585},
    {id:48,categoria:'Service Pestañas tecnologicas',nombre:'Service 4D - Volumen medio',precio_ef:39600,precio_lista:47520,costo_insumos:9585},
    {id:49,categoria:'Service Pestañas tecnologicas',nombre:'Service 5D - Mega volumen',precio_ef:45000,precio_lista:54000,costo_insumos:9585},
    // DECO
    {id:51,categoria:'Deco',nombre:'French',precio_ef:5000,precio_lista:6000,costo_insumos:0},
    {id:52,categoria:'Deco',nombre:'Doble french',precio_ef:7000,precio_lista:8400,costo_insumos:0},
    {id:53,categoria:'Deco',nombre:'Baby boomer (acrilico)',precio_ef:10000,precio_lista:12000,costo_insumos:0},
    {id:54,categoria:'Deco',nombre:'Baby boomer (color)',precio_ef:8000,precio_lista:9600,costo_insumos:0},
    {id:55,categoria:'Deco',nombre:'Full deco / Extra alto',precio_ef:16000,precio_lista:19200,costo_insumos:0},
    {id:56,categoria:'Deco',nombre:'Cromado',precio_ef:6000,precio_lista:7200,costo_insumos:0},
    {id:57,categoria:'Deco',nombre:'Ojo de gato',precio_ef:6000,precio_lista:7200,costo_insumos:0},
  ],
  insumos: [
    {id:1,categoria:'Unas',nombre:'Ablandador Las Varano 1L',proveedor:'La Manola',precio_unitario:13.9},
    {id:2,categoria:'Unas',nombre:'Aceite para cuticulas Charm 15ml',proveedor:'La Manola',precio_unitario:116.67},
    {id:3,categoria:'Unas',nombre:'Acrilico (Polimero) Nail Show 45gr',proveedor:'Nail Show',precio_unitario:270.11},
    {id:4,categoria:'Unas',nombre:'Acrilico Pinky 20gr',proveedor:'La Manola',precio_unitario:120},
    {id:5,categoria:'Unas',nombre:'Base coat Meline 15ml',proveedor:'La Manola',precio_unitario:333.33},
    {id:6,categoria:'Unas',nombre:'Base esmalte tradicional Cherimoya 10ml',proveedor:'La Manola',precio_unitario:175},
    {id:7,categoria:'Unas',nombre:'Base niveladora Angela Bresciano 15ml',proveedor:'MG - AB',precio_unitario:453.33},
    {id:8,categoria:'Unas',nombre:'Esmalte Charm 10ml',proveedor:'La Manola',precio_unitario:220},
    {id:9,categoria:'Unas',nombre:'Esmalte City Girl 10ml',proveedor:'City Girl',precio_unitario:250},
    {id:10,categoria:'Unas',nombre:'Esmalte Meline 15ml',proveedor:'Las Marg',precio_unitario:355.33},
    {id:11,categoria:'Unas',nombre:'Esmalte Mely 12ml',proveedor:'Mely',precio_unitario:208.33},
    {id:12,categoria:'Unas',nombre:'Esmalte Navi 10ml',proveedor:'Paris',precio_unitario:300},
    {id:13,categoria:'Unas',nombre:'Esmalte semipermanente OPI 15ml',proveedor:'La Magia',precio_unitario:1146.67},
    {id:14,categoria:'Unas',nombre:'Esmalte tradicional OPI 15ml',proveedor:'La Magia',precio_unitario:526.67},
    {id:15,categoria:'Unas',nombre:'Gel de construccion Angela Bresciano 30gr',proveedor:'MG - AB',precio_unitario:333.33},
    {id:16,categoria:'Unas',nombre:'Lima buffer x10u',proveedor:'La Manola',precio_unitario:430},
    {id:17,categoria:'Unas',nombre:'Lima SK x25u',proveedor:'La Manola',precio_unitario:292},
    {id:18,categoria:'Unas',nombre:'Limas circulares pedicuria x60u',proveedor:'ML',precio_unitario:249.83},
    {id:19,categoria:'Unas',nombre:'Moldes para esculpidas 300u',proveedor:'City Girl',precio_unitario:28.33},
    {id:20,categoria:'Unas',nombre:'Monomero Cherimoya vidrio 100ml',proveedor:'La Manola',precio_unitario:90},
    {id:21,categoria:'Unas',nombre:'Polygel Navi 60gr',proveedor:'Navi - MG/AB',precio_unitario:135},
    {id:22,categoria:'Unas',nombre:'Prep Nail Show 8ml',proveedor:'Nail Show',precio_unitario:275},
    {id:23,categoria:'Unas',nombre:'Primer Nail Show 8ml',proveedor:'Nail Show',precio_unitario:475},
    {id:24,categoria:'Unas',nombre:'Remover Las Varano 1L',proveedor:'La Manola',precio_unitario:19.9},
    {id:25,categoria:'Unas',nombre:'Solucion para polygel Pinky 250ml',proveedor:'La Manola',precio_unitario:13.2},
    {id:26,categoria:'Unas',nombre:'Tips soft gel Mely x504u',proveedor:'Mely',precio_unitario:10.52},
    {id:27,categoria:'Unas',nombre:'Top coat Meline 15ml',proveedor:'La Manola',precio_unitario:333.33},
    {id:28,categoria:'Unas',nombre:'Top esmalte tradicional Cherimoya 10ml',proveedor:'La Manola',precio_unitario:190},
    {id:29,categoria:'Unas',nombre:'Ultrabond Cherimoya 15ml',proveedor:'La Manola',precio_unitario:400},
    {id:30,categoria:'Unas',nombre:'Xtrabond Mia Secret 30ml',proveedor:'La Lupita',precio_unitario:599.67},
    {id:31,categoria:'Pestanas y cejas',nombre:'Adhesivo pestañas ODIN 5gr',proveedor:'La Lupita',precio_unitario:5780},
    {id:32,categoria:'Pestanas y cejas',nombre:'Lifting paso 1 Lion Beauty 1gr x10',proveedor:'La Lupita',precio_unitario:1130},
    {id:33,categoria:'Pestanas y cejas',nombre:'Lifting paso 2 Lion Beauty 1gr x10',proveedor:'La Lupita',precio_unitario:1130},
    {id:34,categoria:'Pestanas y cejas',nombre:'Lifting paso 3 Lion Beauty 1gr x10',proveedor:'La Lupita',precio_unitario:1130},
    {id:35,categoria:'Pestanas y cejas',nombre:'Lifting paso 4 Lion Beauty 1gr x10',proveedor:'La Lupita',precio_unitario:1130},
    {id:36,categoria:'Pestanas y cejas',nombre:'Shampoo cejas Lion Beauty 150ml',proveedor:'La Lupita',precio_unitario:95.13},
    {id:37,categoria:'Pestanas y cejas',nombre:'Lash Bonder Iconsign 15ml',proveedor:'ML',precio_unitario:966},
    {id:38,categoria:'Pestanas y cejas',nombre:'Henna + Fijador Makiaj 10ml',proveedor:'Jennifer B',precio_unitario:455},
    {id:39,categoria:'Pestanas y cejas',nombre:'Cinta pestañas hipoalergenica 2000u',proveedor:'La Manola',precio_unitario:0.3},
    {id:40,categoria:'Pestanas y cejas',nombre:'Parches hidrogel x50 pares',proveedor:'La Manola',precio_unitario:67.5},
    {id:41,categoria:'Pestanas y cejas',nombre:'Lash Pro Glue Melania 7gr',proveedor:'La Manola',precio_unitario:2000},
    {id:42,categoria:'Pestanas y cejas',nombre:'Cera en perla Depimiel 800gr',proveedor:'La Manola',precio_unitario:12.125},
    {id:43,categoria:'Pestanas y cejas',nombre:'Hilo disenador de cejas 10mts',proveedor:'La Manola',precio_unitario:0.25},
    {id:44,categoria:'Pestanas y cejas',nombre:'Pestañas Lion Beauty 3D W 0.07 D 11MM',proveedor:'La Lupita',precio_unitario:721.875},
    {id:45,categoria:'Pestanas y cejas',nombre:'Pestañas Lion Beauty 3D W 0.07 D 12MM',proveedor:'La Lupita',precio_unitario:721.875},
    {id:46,categoria:'Pestanas y cejas',nombre:'Pestañas Lion Beauty 4D W 0.07 D 14MM',proveedor:'La Lupita',precio_unitario:961.875},
    {id:47,categoria:'Pestanas y cejas',nombre:'Pestañas clasicas Lion Beauty 0.15 D 9MM',proveedor:'Ese Beauty',precio_unitario:343.125},
    {id:48,categoria:'Pestanas y cejas',nombre:'Pestañas clasicas Lion Beauty 0.15 D 10MM',proveedor:'Ese Beauty',precio_unitario:343.125},
    {id:49,categoria:'Pestanas y cejas',nombre:'Pestañas clasicas Lion Beauty 0.15 D 11MM',proveedor:'Ese Beauty',precio_unitario:343.125},
    {id:50,categoria:'Pestanas y cejas',nombre:'Pestañas clasicas Lion Beauty 0.15 D 12MM',proveedor:'Ese Beauty',precio_unitario:343.125},
    {id:51,categoria:'Pestanas y cejas',nombre:'Pestañas clasicas Lion Beauty 0.15 D 13MM',proveedor:'Ese Beauty',precio_unitario:343.125},
    {id:52,categoria:'Pestanas y cejas',nombre:'Pestañas clasicas Lion Beauty 0.15 D 14MM',proveedor:'Ese Beauty',precio_unitario:343.125},
    {id:53,categoria:'Descartables',nombre:'Algodon Doncella 500gr',proveedor:'Neoclean',precio_unitario:13.02},
    {id:54,categoria:'Descartables',nombre:'Alcohol 96% 5L',proveedor:'Neoclean',precio_unitario:3.146},
    {id:55,categoria:'Descartables',nombre:'Barbijos x100',proveedor:'ML',precio_unitario:29.99},
    {id:56,categoria:'Descartables',nombre:'Compresas x50',proveedor:'La Manola',precio_unitario:54},
    {id:57,categoria:'Descartables',nombre:'Crema exfoliante Libra 1K',proveedor:'La Lupita',precio_unitario:18.4},
    {id:58,categoria:'Descartables',nombre:'Crema hidratante Libra 1K',proveedor:'ML',precio_unitario:18.9},
    {id:59,categoria:'Descartables',nombre:'Guantes x100u',proveedor:'La Manola',precio_unitario:60},
    {id:60,categoria:'Descartables',nombre:'Hojas de bisturi N15 x100',proveedor:'ML',precio_unitario:157},
    {id:61,categoria:'Descartables',nombre:'Hojas de bisturi N20 x100',proveedor:'ML',precio_unitario:157},
    {id:62,categoria:'Descartables',nombre:'Palito de naranjo 50u',proveedor:'La Manola',precio_unitario:16},
    {id:63,categoria:'Descartables',nombre:'Papel aluminio 25mt',proveedor:'ML',precio_unitario:0.228},
    {id:64,categoria:'Descartables',nombre:'Papel film 300mt',proveedor:'ML',precio_unitario:0.02633},
    {id:65,categoria:'Descartables',nombre:'Papel film 42mm x200mt',proveedor:'La Manola',precio_unitario:0.0065},
    {id:66,categoria:'Descartables',nombre:'Servilletas rollo cocina x200u',proveedor:'Neoclean',precio_unitario:11.975},
    {id:67,categoria:'Descartables',nombre:'Toallitas desmaquillantes Nivea 25u',proveedor:'ML',precio_unitario:181.2},
    {id:68,categoria:'Descartables',nombre:'Hisopos Farmacity x150u',proveedor:'Farmacity',precio_unitario:19.93},
    {id:69,categoria:'Descartables',nombre:'Cepillitos x50u',proveedor:'La Manola',precio_unitario:24},
    {id:70,categoria:'Descartables',nombre:'Wipes sin pelusa x1000u',proveedor:'La Manola',precio_unitario:2.2},
  ],
  depi_servicios: [
    {id:1,categoria:'Zonas individuales',nombre:'Bozo',precio_ef:7000,precio_lista:8100},
    {id:2,categoria:'Zonas individuales',nombre:'Menton',precio_ef:7000,precio_lista:8100},
    {id:3,categoria:'Zonas individuales',nombre:'Patillas',precio_ef:7000,precio_lista:8100},
    {id:4,categoria:'Zonas individuales',nombre:'Barbilla',precio_ef:7000,precio_lista:8100},
    {id:5,categoria:'Zonas individuales',nombre:'Rostro completo',precio_ef:16000,precio_lista:18400},
    {id:6,categoria:'Zonas individuales',nombre:'Nuca',precio_ef:7000,precio_lista:8100},
    {id:7,categoria:'Zonas individuales',nombre:'Axilas',precio_ef:9500,precio_lista:11000},
    {id:8,categoria:'Zonas individuales',nombre:'Areolas',precio_ef:7000,precio_lista:8100},
    {id:9,categoria:'Zonas individuales',nombre:'Linea alba',precio_ef:7000,precio_lista:8100},
    {id:10,categoria:'Zonas individuales',nombre:'Panza',precio_ef:9200,precio_lista:10600},
    {id:11,categoria:'Zonas individuales',nombre:'Pecho',precio_ef:11000,precio_lista:12700},
    {id:12,categoria:'Zonas individuales',nombre:'Espalda baja',precio_ef:10000,precio_lista:11500},
    {id:13,categoria:'Zonas individuales',nombre:'Espalda completa',precio_ef:17500,precio_lista:20200},
    {id:14,categoria:'Zonas individuales',nombre:'Medios brazos',precio_ef:10500,precio_lista:12100},
    {id:15,categoria:'Zonas individuales',nombre:'Brazos completos',precio_ef:15000,precio_lista:17300},
    {id:16,categoria:'Zonas individuales',nombre:'Manos',precio_ef:6000,precio_lista:6900},
    {id:17,categoria:'Zonas individuales',nombre:'Cavado completo',precio_ef:17500,precio_lista:20200},
    {id:18,categoria:'Zonas individuales',nombre:'Cavado profundo (labios)',precio_ef:10000,precio_lista:11500},
    {id:19,categoria:'Zonas individuales',nombre:'Tira de cola',precio_ef:8000,precio_lista:9200},
    {id:20,categoria:'Zonas individuales',nombre:'Pelvis',precio_ef:9000,precio_lista:10400},
    {id:21,categoria:'Zonas individuales',nombre:'Media pierna',precio_ef:11500,precio_lista:13300},
    {id:22,categoria:'Zonas individuales',nombre:'Pierna entera',precio_ef:17000,precio_lista:19600},
    {id:23,categoria:'Zonas individuales',nombre:'Gluteos',precio_ef:9500,precio_lista:11000},
    {id:24,categoria:'Zonas individuales',nombre:'Dedos pies',precio_ef:6000,precio_lista:6900},
    {id:25,categoria:'Zonas individuales',nombre:'Empeine',precio_ef:6000,precio_lista:6900},
    {id:26,categoria:'Combos',nombre:'Combo 1 - Axilas + Cavado completo + Pierna entera + Tira de cola',precio_ef:32000,precio_lista:36800},
    {id:27,categoria:'Combos',nombre:'Combo 2 - Axilas + Cavado completo + media pierna + Tira de cola',precio_ef:27000,precio_lista:31100},
    {id:28,categoria:'Combos',nombre:'Combo 3 - Axilas + Cavado completo',precio_ef:17000,precio_lista:19600},
    {id:29,categoria:'Combos',nombre:'Combo 4 - Rostro + Axilas + Cavado completo + Pierna entera + Tira de cola',precio_ef:39000,precio_lista:44900},
    {id:30,categoria:'Combos',nombre:'Combo 5 - Axilas + Cavado + Rostro',precio_ef:29000,precio_lista:33400},
    {id:31,categoria:'Combos',nombre:'Cuerpo entero mujer',precio_ef:60000,precio_lista:69000},
    {id:32,categoria:'Combos',nombre:'Cuerpo entero hombre',precio_ef:70000,precio_lista:80500},
  ],
  depi_turnos: [],
  depi_jornadas: [],
  turnos: [],
  adelantos: [],
  liquidaciones: [],
  gastos: [],
  nextId: { chicas:10, servicios:59, turnos:1, adelantos:1, liquidaciones:1, gastos:1, insumos:71, depi_turnos:1, depi_jornadas:1 }
};

const db = new Low(adapter, defaultData);
await db.read();

if (!db.data) db.data = defaultData;
if (!db.data.nextId) db.data.nextId = { ...defaultData.nextId };
if (!db.data.chicas?.length) db.data.chicas = defaultData.chicas;
if (!db.data.servicios?.length) db.data.servicios = defaultData.servicios;
if (!db.data.insumos?.length) db.data.insumos = defaultData.insumos;
if (!db.data.depi_servicios?.length) db.data.depi_servicios = defaultData.depi_servicios;
if (!db.data.depi_turnos) db.data.depi_turnos = [];
if (!db.data.depi_jornadas) db.data.depi_jornadas = [];
if (!db.data.turnos) db.data.turnos = [];
if (!db.data.adelantos) db.data.adelantos = [];
if (!db.data.liquidaciones) db.data.liquidaciones = [];
if (!db.data.gastos) db.data.gastos = [];
if (!db.data.caja_shan) db.data.caja_shan = [];
if (!db.data.nextId.adelantos) db.data.nextId.adelantos = 1;
if (!db.data.nextId.liquidaciones) db.data.nextId.liquidaciones = 1;
if (!db.data.nextId.gastos) db.data.nextId.gastos = 1;
if (!db.data.nextId.insumos) db.data.nextId.insumos = 71;
if (!db.data.nextId.depi_turnos) db.data.nextId.depi_turnos = 1;
if (!db.data.nextId.depi_jornadas) db.data.nextId.depi_jornadas = 1;

// Agregar Noe y Sabri si no existen, eliminar Giuli
if (!db.data.chicas.find(c=>c.nombre==='Noe')) db.data.chicas.push({id:8,nombre:'Noe'});
if (!db.data.chicas.find(c=>c.nombre==='Sabri')) db.data.chicas.push({id:9,nombre:'Sabri'});
db.data.chicas = db.data.chicas.filter(c=>c.nombre!=='Giuli');

// MIGRACION DE PRECIOS — se aplica UNA sola vez por version. Despues mandan los precios que se editan en Config.
// Para una suba general: cambiar los precios de la lista y tambien PRECIOS_VERSION.
const PRECIOS_VERSION = '2026-12-16';
const preciosNuevos = {
  1:  {precio_ef:19000, precio_lista:22800},
  2:  {precio_ef:22000, precio_lista:26400},
  3:  {precio_ef:30000, precio_lista:36000},
  4:  {precio_ef:40000, precio_lista:48000},
  5:  {precio_ef:33000, precio_lista:39600},
  6:  {precio_ef:43000, precio_lista:51600},
  7:  {precio_ef:42000, precio_lista:50400},
  8:  {precio_ef:49000, precio_lista:58800},
  9:  {precio_ef:52000, precio_lista:62400},
  10: {precio_ef:42000, precio_lista:50400},
  11: {precio_ef:44000, precio_lista:52800},
  12: {precio_ef:4500,  precio_lista:5400},
  13: {precio_ef:4000,  precio_lista:4800},
  14: {precio_ef:22000, precio_lista:26400},
  15: {precio_ef:15000, precio_lista:18000},
  16: {precio_ef:23000, precio_lista:27600},
  17: {precio_ef:24000, precio_lista:28800},
  18: {precio_ef:28000, precio_lista:33600},
  19: {precio_ef:32000, precio_lista:38400},
  20: {precio_ef:31000, precio_lista:37200},
  21: {precio_ef:37000, precio_lista:44400},
  22: {precio_ef:42000, precio_lista:50400},
  23: {precio_ef:5000,  precio_lista:6000},
  24: {precio_ef:9000,  precio_lista:10800},
  25: {precio_ef:11000, precio_lista:13200},
  26: {precio_ef:15000, precio_lista:18000},
  27: {precio_ef:11000, precio_lista:13200},
  28: {precio_ef:36000, precio_lista:43200},
  29: {precio_ef:18000, precio_lista:21600},
  30: {precio_ef:27000, precio_lista:32400},
  31: {precio_ef:36000, precio_lista:43200},
  32: {precio_ef:6000,  precio_lista:7200},
  33: {precio_ef:11000, precio_lista:13200},
  34: {precio_ef:48000, precio_lista:57600},
  35: {precio_ef:43000, precio_lista:51600},
  36: {precio_ef:64000, precio_lista:76800},
  37: {precio_ef:78000, precio_lista:93600},
  38: {precio_ef:40000, precio_lista:48000},
  39: {precio_ef:44000, precio_lista:52800},
  40: {precio_ef:50000, precio_lista:60000},
  41: {precio_ef:40000, precio_lista:48000},
  42: {precio_ef:44000, precio_lista:52800},
  43: {precio_ef:49000, precio_lista:58800},
  44: {precio_ef:36000, precio_lista:43200},
  45: {precio_ef:39600, precio_lista:47520},
  46: {precio_ef:44100, precio_lista:52920},
  47: {precio_ef:36000, precio_lista:43200},
  48: {precio_ef:39600, precio_lista:47520},
  49: {precio_ef:45000, precio_lista:54000},
  50: {precio_ef:25000, precio_lista:30000},
  51: {precio_ef:5000,  precio_lista:6000},
  52: {precio_ef:7000,  precio_lista:8400},
  53: {precio_ef:10000, precio_lista:12000},
  54: {precio_ef:8000,  precio_lista:9600},
  55: {precio_ef:16000, precio_lista:19200},
  56: {precio_ef:6000,  precio_lista:7200},
  57: {precio_ef:6000,  precio_lista:7200},
  58: {precio_ef:47000, precio_lista:56400},
};

if (db.data.preciosVersion !== PRECIOS_VERSION) {
  db.data.servicios.forEach(s => {
    if (preciosNuevos[s.id]) {
      s.precio_ef = preciosNuevos[s.id].precio_ef;
      s.precio_lista = preciosNuevos[s.id].precio_lista;
    }
  });
  db.data.preciosVersion = PRECIOS_VERSION;
}

// Agregar servicios nuevos si no existen
defaultData.servicios.forEach(def => {
  if (!db.data.servicios.find(s => s.id === def.id)) {
    db.data.servicios.push(def);
  }
});

db.data.servicios.forEach(s => {
  const def = defaultData.servicios.find(d => d.id === s.id);
  if (def && s.costo_insumos === undefined) s.costo_insumos = def.costo_insumos;
});

await db.write();

const nextId = (key) => { const id = db.data.nextId[key]++; db.write(); return id; };
const COM = 0.37;

// ==================== CHICAS ====================
// =====================================================================
// COPIAS DE SEGURIDAD AUTOMATICAS (una por dia, se guardan las ultimas 30)
// =====================================================================
const BACKUP_DIR = join(dirname(DATA_PATH), 'backups');
const BACKUP_KEEP = 30;
function hacerBackup(forzar = false) {
  try {
    if (!fs.existsSync(BACKUP_DIR)) fs.mkdirSync(BACKUP_DIR, { recursive: true });
    const hoy = new Date().toLocaleDateString('sv-SE', { timeZone: 'America/Argentina/Buenos_Aires' });
    const file = join(BACKUP_DIR, 'zelva-' + hoy + '.json');
    if (fs.existsSync(file) && !forzar) return null;
    fs.writeFileSync(file, JSON.stringify(db.data));
    const viejos = fs.readdirSync(BACKUP_DIR).filter(f => /^zelva-\d{4}-\d{2}-\d{2}\.json$/.test(f)).sort();
    viejos.slice(0, Math.max(0, viejos.length - BACKUP_KEEP)).forEach(f => fs.unlinkSync(join(BACKUP_DIR, f)));
    return file;
  } catch (e) { console.error('Error haciendo backup:', e.message); return null; }
}
hacerBackup();
setInterval(() => hacerBackup(), 60 * 60 * 1000); // revisa cada hora si ya se hizo la de hoy

// =====================================================================
// CLAVES DE ACCESO
//   admin  -> todo
//   chicas -> Registrar, Turnos, Caja May, Depi
// Mientras no se creen las claves, el sistema funciona abierto como antes.
// =====================================================================
const hashClave = (clave, salt) => crypto.scryptSync(String(clave), salt, 32).toString('hex');
// SIN_CLAVES = true: el sistema queda abierto (sin pedir clave) por pedido de Angie (02/12/2026).
// Las claves guardadas NO se borran: para volver a activarlas, poner SIN_CLAVES = false.
const SIN_CLAVES = true;
function authCfg() { return db.data.auth || null; }
function clavesActivas() { const cfg = authCfg(); return !SIN_CLAVES && !!(cfg && cfg.admin); }
function claveOk(clave, h) {
  if (!h) return false;
  const a = Buffer.from(hashClave(clave, h.salt), 'hex'), b = Buffer.from(h.hash, 'hex');
  return a.length === b.length && crypto.timingSafeEqual(a, b);
}
function firmar(rol) {
  const exp = Date.now() + 30 * 24 * 60 * 60 * 1000;
  const base = rol + '.' + exp + '.' + (authCfg().version || 1);
  return base + '.' + crypto.createHmac('sha256', authCfg().secret).update(base).digest('hex');
}
function leerToken(tok) {
  const cfg = authCfg(); if (!cfg || !tok) return null;
  const parts = String(tok).split('.'); if (parts.length !== 4) return null;
  const [rol, exp, ver, sig] = parts; const base = rol + '.' + exp + '.' + ver;
  const ok = crypto.createHmac('sha256', cfg.secret).update(base).digest('hex');
  if (sig.length !== ok.length || !crypto.timingSafeEqual(Buffer.from(sig), Buffer.from(ok))) return null;
  if (Date.now() > Number(exp) || Number(ver) !== (cfg.version || 1)) return null;
  return (rol === 'admin' || rol === 'chicas') ? rol : null;
}
// Resetear la clave de Angie si se olvida: en Render, Environment, crear RESET_CLAVE_ANGIE con la clave nueva.
// Solo cambia la clave de Angie (la de las chicas y todos los datos quedan igual) y se aplica una sola vez por valor.
(async () => {
  const nueva = process.env.RESET_CLAVE_ANGIE;
  const cfg = authCfg();
  if (!nueva || !cfg || !cfg.admin) return;
  if (String(nueva).length < 6) { console.log('RESET_CLAVE_ANGIE: tiene que tener al menos 6 caracteres'); return; }
  const fp = crypto.createHash('sha256').update('reset:' + nueva).digest('hex');
  if (cfg.reset_fp === fp) return;
  const salt = crypto.randomBytes(16).toString('hex');
  cfg.admin = { salt, hash: hashClave(nueva, salt) };
  cfg.reset_fp = fp;
  await db.write();
  console.log('Clave de Angie reseteada desde RESET_CLAVE_ANGIE');
})();
// Clave temporal de Angie (19/11/2026): se aplica una sola vez. Solo se guarda el hash, no la clave.
(async () => {
  const RESET = { id: '2026-11-19', salt: '279facc2c71ffc98013432862c5e13b2', hash: 'fd76853441ce46288ccab6898ec29f2355c972636643f507dee8338f229b42b3' };
  const cfg = authCfg();
  if (!cfg || !cfg.admin || cfg.reset_codigo === RESET.id) return;
  cfg.admin = { salt: RESET.salt, hash: RESET.hash };
  cfg.reset_codigo = RESET.id;
  await db.write();
  console.log('Clave temporal de Angie aplicada');
})();
// Lo que pueden hacer las chicas (metodo + ruta)
const PERMISOS_CHICAS = [
  ['GET', /^\/api\/(chicas|servicios|turnos|resumen|depi-servicios|depi-turnos|depi-jornadas|caja-shan-ultimo)$/],
  ['GET', /^\/api\/(depi-resumen|caja-shan)\/[^/]+$/],
  ['GET', /^\/api\/(adelantos|gastos)$/],
  ['POST', /^\/api\/(turnos|adelantos|gastos|depi-turnos|depi-jornadas|caja-shan)$/],
  ['POST', /^\/api\/caja-shan\/[^/]+\/pago-depi$/],
  ['PUT', /^\/api\/depi-jornadas\/[^/]+$/],
  ['PUT', /^\/api\/turnos\/[^/]+$/],
  ['PUT', /^\/api\/turnos\/[^/]+\/facturado$/],
  ['DELETE', /^\/api\/(turnos|adelantos|gastos|depi-turnos)\/[^/]+$/],
  ['DELETE', /^\/api\/caja-shan\/[^/]+\/pago-depi\/[^/]+$/],
];
// Las chicas solo pueden borrar gastos, adelantos y turnos de depi cargados en las ultimas 24 hs.
// Los turnos (pestaña Turnos) los pueden borrar aunque sean viejos.
const COL_BORRAR = { adelantos:'adelantos', gastos:'gastos', 'depi-turnos':'depi_turnos' };
function puedeBorrarChicas(path) {
  const m = path.match(/^\/api\/(adelantos|gastos|depi-turnos)\/([^/]+)$/);
  if (!m) return true;
  const item = (db.data[COL_BORRAR[m[1]]] || []).find(x => x.id === parseInt(m[2]));
  if (!item) return true;
  const t = Date.parse(item.creado_at || '');
  return !isNaN(t) && (Date.now() - t) < 24 * 60 * 60 * 1000;
}

app.get('/api/auth/estado', (req, res) => {
  res.json({ configurado: clavesActivas(), rol: clavesActivas() ? leerToken(req.headers['x-zelva-token']) : 'admin' });
});
app.post('/api/auth/login', (req, res) => {
  const cfg = authCfg(); const { clave } = req.body || {};
  if (!clavesActivas()) return res.json({ token: null, rol: 'admin' });
  if (claveOk(clave, cfg.admin)) return res.json({ token: firmar('admin'), rol: 'admin' });
  if (claveOk(clave, cfg.chicas)) return res.json({ token: firmar('chicas'), rol: 'chicas' });
  res.status(401).json({ error: 'Clave incorrecta' });
});

// Control de acceso para todo /api
app.use((req, res, next) => {
  if (!req.path.startsWith('/api/') || req.path.startsWith('/api/auth/')) return next();
  if (!clavesActivas()) { req.rol = 'admin'; return next(); } // sin claves: abierto
  const rol = leerToken(req.headers['x-zelva-token']);
  if (!rol) return res.status(401).json({ error: 'Necesitas ingresar la clave', login: true });
  req.rol = rol;
  if (rol === 'admin') return next();
  const ok = PERMISOS_CHICAS.some(([m, re]) => m === req.method && re.test(req.path));
  if (!ok) return res.status(403).json({ error: 'Esta seccion es solo para la administradora' });
  if (req.path === '/api/resumen') {
    const orig = res.json.bind(res);
    res.json = d => { if (d && typeof d === 'object') ['salon','gastos','ganancia_real','costo_insumos'].forEach(k => delete d[k]); return orig(d); };
  }
  if (req.method === 'DELETE' && !puedeBorrarChicas(req.path)) return res.status(403).json({ error: 'Solo se puede borrar lo cargado en las ultimas 24 hs. Pedile a Angie.' });
  next();
});

// Crear o cambiar claves (solo admin, o cualquiera si todavia no hay claves)
app.post('/api/auth/claves', async (req, res) => {
  const { admin, chicas } = req.body || {};
  if (SIN_CLAVES) return res.status(403).json({ error: 'Las claves estan desactivadas en el codigo (SIN_CLAVES). Pedile a Claude que las vuelva a activar.' });
  const cfg = authCfg();
  if (cfg && cfg.admin && leerToken(req.headers['x-zelva-token']) !== 'admin') return res.status(403).json({ error: 'Solo la administradora' });
  if (!admin || String(admin).length < 6) return res.status(400).json({ error: 'La clave de administradora tiene que tener al menos 6 caracteres' });
  if (!chicas || String(chicas).length < 4) return res.status(400).json({ error: 'La clave de las chicas tiene que tener al menos 4 caracteres' });
  if (String(admin) === String(chicas)) return res.status(400).json({ error: 'Las dos claves tienen que ser distintas' });
  const mk = c => { const salt = crypto.randomBytes(16).toString('hex'); return { salt, hash: hashClave(c, salt) }; };
  db.data.auth = { secret: cfg?.secret || crypto.randomBytes(32).toString('hex'), version: (cfg?.version || 0) + 1, admin: mk(admin), chicas: mk(chicas), ...(cfg?.reset_fp ? { reset_fp: cfg.reset_fp } : {}), ...(cfg?.reset_codigo ? { reset_codigo: cfg.reset_codigo } : {}) };
  await db.write();
  res.json({ ok: true, token: firmar('admin'), rol: 'admin' });
});

// Backups (solo admin)
app.get('/api/backups', (req, res) => {
  if (req.rol !== 'admin') return res.status(403).json({ error: 'Solo la administradora' });
  try {
    const l = fs.existsSync(BACKUP_DIR) ? fs.readdirSync(BACKUP_DIR).filter(f => f.endsWith('.json')).sort().reverse() : [];
    res.json(l.map(f => ({ nombre: f, kb: Math.round(fs.statSync(join(BACKUP_DIR, f)).size / 1024) })));
  } catch (e) { res.json([]); }
});
app.get('/api/backup-descargar', (req, res) => {
  if (req.rol !== 'admin') return res.status(403).json({ error: 'Solo la administradora' });
  hacerBackup(true);
  const datos = { ...db.data }; delete datos.auth; // la copia no incluye las claves
  const hoy = new Date().toLocaleDateString('sv-SE', { timeZone: 'America/Argentina/Buenos_Aires' });
  res.setHeader('Content-Type', 'application/json');
  res.setHeader('Content-Disposition', 'attachment; filename="zelva-copia-' + hoy + '.json"');
  res.end(JSON.stringify(datos));
});

app.get('/api/chicas', (req, res) => res.json(db.data.chicas.sort((a,b)=>a.nombre.localeCompare(b.nombre))));
app.post('/api/chicas', async (req, res) => {
  const { nombre } = req.body;
  if (!nombre) return res.status(400).json({ error: 'Falta nombre' });
  if (db.data.chicas.find(c=>c.nombre===nombre)) return res.status(409).json({ error: 'Ya existe' });
  const id = nextId('chicas');
  db.data.chicas.push({ id, nombre });
  await db.write(); res.json({ id, nombre });
});
app.delete('/api/chicas/:id', async (req, res) => {
  db.data.chicas = db.data.chicas.filter(c=>c.id!==parseInt(req.params.id));
  await db.write(); res.json({ ok: true });
});

// ==================== SERVICIOS ====================
app.get('/api/servicios', (req, res) => res.json(db.data.servicios.sort((a,b)=>a.categoria.localeCompare(b.categoria)||a.nombre.localeCompare(b.nombre))));
app.post('/api/servicios', async (req, res) => {
  const { categoria, nombre, precio_ef, precio_lista, costo_insumos } = req.body;
  if (!nombre) return res.status(400).json({ error: 'Falta nombre' });
  const id = nextId('servicios');
  db.data.servicios.push({ id, categoria: categoria||'Otros', nombre, precio_ef: precio_ef||0, precio_lista: precio_lista||precio_ef||0, costo_insumos: costo_insumos||0 });
  await db.write(); res.json({ id });
});
app.put('/api/servicios/:id', async (req, res) => {
  const { precio_ef, precio_lista, costo_insumos } = req.body;
  const s = db.data.servicios.find(x=>x.id===parseInt(req.params.id));
  if (!s) return res.status(404).json({ error: 'No encontrado' });
  s.precio_ef = precio_ef; s.precio_lista = precio_lista;
  if (costo_insumos !== undefined) s.costo_insumos = costo_insumos;
  await db.write(); res.json({ ok: true });
});
app.delete('/api/servicios/:id', async (req, res) => {
  db.data.servicios = db.data.servicios.filter(s=>s.id!==parseInt(req.params.id));
  await db.write(); res.json({ ok: true });
});

// ==================== INSUMOS ====================
app.get('/api/insumos', (req, res) => res.json(db.data.insumos.sort((a,b)=>a.categoria.localeCompare(b.categoria)||a.nombre.localeCompare(b.nombre))));
app.post('/api/insumos', async (req, res) => {
  const { categoria, nombre, proveedor, precio_unitario } = req.body;
  if (!nombre) return res.status(400).json({ error: 'Falta nombre' });
  const id = nextId('insumos');
  db.data.insumos.push({ id, categoria: categoria||'Otros', nombre, proveedor: proveedor||'', precio_unitario: precio_unitario||0 });
  await db.write(); res.json({ id });
});
app.put('/api/insumos/:id', async (req, res) => {
  const ins = db.data.insumos.find(x=>x.id===parseInt(req.params.id));
  if (!ins) return res.status(404).json({ error: 'No encontrado' });
  if (req.body.nombre !== undefined) ins.nombre = req.body.nombre;
  if (req.body.proveedor !== undefined) ins.proveedor = req.body.proveedor;
  if (req.body.precio_unitario !== undefined) ins.precio_unitario = req.body.precio_unitario;
  await db.write(); res.json({ ok: true });
});
app.delete('/api/insumos/:id', async (req, res) => {
  db.data.insumos = db.data.insumos.filter(i=>i.id!==parseInt(req.params.id));
  await db.write(); res.json({ ok: true });
});

// ==================== DEPI SERVICIOS ====================
app.get('/api/depi-servicios', (req, res) => res.json(db.data.depi_servicios.sort((a,b)=>a.categoria.localeCompare(b.categoria)||a.nombre.localeCompare(b.nombre))));
app.put('/api/depi-servicios/:id', async (req, res) => {
  const s = db.data.depi_servicios.find(x=>x.id===parseInt(req.params.id));
  if (!s) return res.status(404).json({ error: 'No encontrado' });
  if (req.body.precio_ef !== undefined) s.precio_ef = req.body.precio_ef;
  if (req.body.precio_lista !== undefined) s.precio_lista = req.body.precio_lista;
  await db.write(); res.json({ ok: true });
});

// ==================== DEPI TURNOS ====================
app.get('/api/depi-turnos', (req, res) => {
  const { jornada_id, fecha } = req.query;
  let t = db.data.depi_turnos;
  if (jornada_id) t = t.filter(x=>x.jornada_id===parseInt(jornada_id));
  if (fecha) t = t.filter(x=>x.fecha===fecha);
  res.json([...t].sort((a,b)=>b.creado_at.localeCompare(a.creado_at)));
});
app.post('/api/depi-turnos', async (req, res) => {
  const { clienta, servicio, precio_ef, precio_lista, pago, sena, sena_fecha, fecha, obs, jornada_id } = req.body;
  if (!clienta||!servicio) return res.status(400).json({ error: 'Faltan campos' });
  const id = nextId('depi_turnos');
  db.data.depi_turnos.push({ id, clienta, servicio, precio_ef, precio_lista, pago:pago||'efectivo', sena:sena||0, sena_fecha:sena_fecha||null, fecha, obs:obs||'', jornada_id:jornada_id||null, creado_at: new Date().toISOString() });
  await db.write(); res.json({ id });
});
app.delete('/api/depi-turnos/:id', async (req, res) => {
  db.data.depi_turnos = db.data.depi_turnos.filter(t=>t.id!==parseInt(req.params.id));
  await db.write(); res.json({ ok: true });
});

// ==================== DEPI JORNADAS ====================
app.get('/api/depi-jornadas', (req, res) => res.json([...db.data.depi_jornadas].sort((a,b)=>b.fecha.localeCompare(a.fecha))));
app.post('/api/depi-jornadas', async (req, res) => {
  const { fecha, alquiler_maquina, horas_operadora, tarifa_operadora, viaticos, comida, obs } = req.body;
  if (!fecha) return res.status(400).json({ error: 'Falta fecha' });
  if (db.data.depi_jornadas.find(j=>j.fecha===fecha)) return res.status(409).json({ error: 'Ya existe jornada para esa fecha' });
  const id = nextId('depi_jornadas');
  db.data.depi_jornadas.push({ id, fecha, abierta:true, alquiler_maquina:alquiler_maquina||0, horas_operadora:horas_operadora||0, tarifa_operadora:tarifa_operadora||7000, viaticos:viaticos||0, comida:comida||0, obs:obs||'', creado_at: new Date().toISOString() });
  await db.write(); res.json({ id });
});
app.put('/api/depi-jornadas/:id', async (req, res) => {
  const j = db.data.depi_jornadas.find(x=>x.id===parseInt(req.params.id));
  if (!j) return res.status(404).json({ error: 'No encontrada' });
  Object.assign(j, req.body);
  await db.write(); res.json({ ok: true });
});
app.delete('/api/depi-jornadas/:id', async (req, res) => {
  db.data.depi_jornadas = db.data.depi_jornadas.filter(j=>j.id!==parseInt(req.params.id));
  await db.write(); res.json({ ok: true });
});

// ==================== DEPI RESUMEN ====================
app.get('/api/depi-resumen/:jornada_id', (req, res) => {
  const jid = parseInt(req.params.jornada_id);
  const jornada = db.data.depi_jornadas.find(j=>j.id===jid);
  if (!jornada) return res.status(404).json({ error: 'No encontrada' });
  // Precio segun medio de pago (transferencia = precio lista) y saldo = precio - sena.
  // Se calcula al vuelo: no modifica los turnos guardados.
  const turnos = db.data.depi_turnos.filter(t=>t.jornada_id===jid).map(t=>{
    const precio = t.pago==='transferencia' ? (t.precio_lista||t.precio_ef||0) : (t.precio_ef||0);
    const sena = Math.min(t.sena||0, precio);
    return { ...t, precio_cobrado: precio, saldo: precio - sena };
  });
  const total_senas = turnos.reduce((s,t)=>s+Math.min(t.sena||0, t.precio_cobrado),0);
  const total_ef = turnos.filter(t=>t.pago!=='transferencia').reduce((s,t)=>s+t.saldo,0);
  const total_transf_dia = turnos.filter(t=>t.pago==='transferencia').reduce((s,t)=>s+t.saldo,0);
  const total_transf = total_transf_dia + total_senas; // se mantiene por compatibilidad con el frontend
  const total_cobrado = total_senas + total_ef + total_transf_dia;
  const costo_operadora = jornada.horas_operadora * jornada.tarifa_operadora;
  const total_costos = jornada.alquiler_maquina + costo_operadora + jornada.viaticos + jornada.comida;
  const ganancia = total_cobrado - total_costos;
  res.json({ jornada, turnos, total_senas, total_ef, total_transf, total_transf_dia, total_cobrado, costo_operadora, total_costos, ganancia });
});

// ==================== TURNOS ====================
app.get('/api/turnos', (req, res) => {
  const { desde, hasta } = req.query;
  let turnos = db.data.turnos;
  if (desde && hasta) turnos = turnos.filter(t=>t.fecha>=desde&&t.fecha<=hasta);
  else if (desde) turnos = turnos.filter(t=>t.fecha>=desde);
  res.json([...turnos].sort((a,b)=>b.creado_at.localeCompare(a.creado_at)));
});
app.post('/api/turnos', async (req, res) => {
  const { chica, clienta, servicios, pago, pago2, monto_pago1, monto_pago2, cobrado, base_comision, fecha, origen, obs, sena_monto, descuento_monto, descuento_motivo } = req.body;
  if (!chica||!clienta||!servicios?.length||!pago) return res.status(400).json({ error: 'Faltan campos' });
  const costo_insumos = servicios.reduce((sum, s) => {
    const srv = db.data.servicios.find(x => x.nombre === s.nombre);
    return sum + (srv?.costo_insumos || s.costo_insumos || 0);
  }, 0);
  const id = nextId('turnos');
  db.data.turnos.push({ id, chica, clienta, servicios, pago, pago2:pago2||null, monto_pago1:pago2?(Number(monto_pago1)||0):null, monto_pago2:pago2?(Number(monto_pago2)||0):null, cobrado, base_comision, costo_insumos, fecha: normFecha(fecha)||fecha, origen:origen||'presencial', obs:obs||'', sena_monto:sena_monto||0, descuento_monto:descuento_monto||0, descuento_motivo:descuento_motivo||'', creado_at: new Date().toISOString() });
  await db.write(); res.json({ id });
});
// Editar un turno: guarda la version anterior en "historial" por si hay que volver atras
app.put('/api/turnos/:id', async (req, res) => {
  const t = db.data.turnos.find(x => x.id === parseInt(req.params.id));
  if (!t) return res.status(404).json({ error: 'Turno no encontrado' });
  const { chica, clienta, servicios, pago, pago2, monto_pago1, monto_pago2, cobrado, base_comision, fecha, origen, obs, sena_monto, descuento_monto, descuento_motivo } = req.body;
  if (!chica||!clienta||!servicios?.length||!pago) return res.status(400).json({ error: 'Faltan campos' });
  const f = normFecha(fecha);
  if (!f) return res.status(400).json({ error: 'Fecha invalida' });
  const { historial, ...anterior } = t;
  const costo_insumos = servicios.reduce((sum, s) => {
    const srv = db.data.servicios.find(x => x.nombre === s.nombre);
    return sum + (srv?.costo_insumos || s.costo_insumos || 0);
  }, 0);
  Object.assign(t, {
    chica, clienta, servicios, pago, pago2: pago2||null,
    monto_pago1: pago2 ? (Number(monto_pago1)||0) : null, monto_pago2: pago2 ? (Number(monto_pago2)||0) : null,
    cobrado, base_comision, costo_insumos, fecha: f, origen: origen||'presencial', obs: obs||'',
    sena_monto: sena_monto||0, descuento_monto: descuento_monto||0, descuento_motivo: descuento_motivo||'',
    editado_at: new Date().toISOString(), editado_por: req.rol || 'admin',
    historial: [...(historial||[]), { ...anterior, guardado_at: new Date().toISOString() }].slice(-5)
  });
  await db.write(); res.json({ ok: true, id: t.id });
});

// Tilde de "facturado" (tabla de turnos en Caja May). Solo toca ese dato: no cambia montos ni comisiones.
app.put('/api/turnos/:id/facturado', async (req, res) => {
  const t = db.data.turnos.find(x => x.id === parseInt(req.params.id));
  if (!t) return res.status(404).json({ error: 'Turno no encontrado' });
  if (typeof req.body?.facturado !== 'boolean') return res.status(400).json({ error: 'Falta indicar si esta facturado' });
  t.facturado = req.body.facturado;
  t.facturado_at = t.facturado ? new Date().toISOString() : null;
  await db.write(); res.json({ ok: true, facturado: t.facturado });
});

app.delete('/api/turnos/:id', async (req, res) => {
  db.data.turnos = db.data.turnos.filter(t=>t.id!==parseInt(req.params.id));
  await db.write(); res.json({ ok: true });
});

// ==================== ADELANTOS ====================
app.get('/api/adelantos', (req, res) => {
  const { chica } = req.query;
  let a = db.data.adelantos;
  if (chica) a = a.filter(x=>x.chica===chica);
  res.json([...a].sort((a,b)=>b.fecha.localeCompare(a.fecha)));
});
app.post('/api/adelantos', async (req, res) => {
  const { chica, monto, fecha, obs, medio } = req.body;
  if (!chica||!monto) return res.status(400).json({ error: 'Faltan campos' });
  const id = nextId('adelantos');
  db.data.adelantos.push({ id, chica, monto, fecha: normFecha(fecha)||new Date().toISOString().slice(0,10), obs:obs||'', medio: medio==='transferencia'?'transferencia':'efectivo', descontado:false, creado_at: new Date().toISOString() });
  await db.write(); res.json({ id });
});
app.put('/api/adelantos/:id', async (req, res) => {
  const a = db.data.adelantos.find(x=>x.id===parseInt(req.params.id));
  if (!a) return res.status(404).json({ error: 'No encontrado' });
  if (req.body.descontado !== undefined) a.descontado = req.body.descontado;
  await db.write(); res.json({ ok: true });
});
app.delete('/api/adelantos/:id', async (req, res) => {
  db.data.adelantos = db.data.adelantos.filter(a=>a.id!==parseInt(req.params.id));
  await db.write(); res.json({ ok: true });
});

// ==================== LIQUIDACIONES ====================
app.get('/api/liquidaciones', (req, res) => res.json([...db.data.liquidaciones].sort((a,b)=>b.creado_at.localeCompare(a.creado_at))));
app.post('/api/liquidaciones', async (req, res) => {
  const { chica, desde, hasta, comisiones, adelantosMonto, adelantosIds, total } = req.body;
  const id = nextId('liquidaciones');
  db.data.liquidaciones.push({ id, chica, desde, hasta, comisiones, adelantosMonto, total, pagada:false, creado_at: new Date().toISOString() });
  if (adelantosIds?.length) {
    adelantosIds.forEach(aid => {
      const a = db.data.adelantos.find(x=>x.id===aid);
      if (a) a.descontado = true;
    });
  }
  await db.write(); res.json({ id });
});
app.put('/api/liquidaciones/:id', async (req, res) => {
  const liq = db.data.liquidaciones.find(x=>x.id===parseInt(req.params.id));
  if (!liq) return res.status(404).json({ error: 'No encontrada' });
  if (req.body.pagada !== undefined) liq.pagada = req.body.pagada;
  await db.write(); res.json({ ok: true });
});
app.delete('/api/liquidaciones/:id', async (req, res) => {
  db.data.liquidaciones = db.data.liquidaciones.filter(l=>l.id!==parseInt(req.params.id));
  await db.write(); res.json({ ok: true });
});

// ==================== GASTOS ====================
app.get('/api/gastos', (req, res) => {
  const { desde, hasta } = req.query;
  let gastos = db.data.gastos||[];
  if (desde && hasta) gastos = gastos.filter(g=>g.fecha>=desde&&g.fecha<=hasta);
  else if (desde) gastos = gastos.filter(g=>g.fecha>=desde);
  res.json([...gastos].sort((a,b)=>b.fecha.localeCompare(a.fecha)));
});
app.post('/api/gastos', async (req, res) => {
  const { categoria, descripcion, monto, fecha, medio } = req.body;
  if (!categoria||!monto) return res.status(400).json({ error: 'Faltan campos' });
  const id = nextId('gastos');
  const g = { id, categoria, descripcion:descripcion||'', monto, fecha: normFecha(fecha)||new Date().toISOString().slice(0,10), creado_at: new Date().toISOString() };
  if (medio === 'efectivo' || medio === 'transferencia') g.medio = medio;
  db.data.gastos.push(g);
  await db.write(); res.json({ id });
});
app.delete('/api/gastos/:id', async (req, res) => {
  db.data.gastos = db.data.gastos.filter(g=>g.id!==parseInt(req.params.id));
  await db.write(); res.json({ ok: true });
});

// Monto de un turno cobrado con un medio de pago dado.
// En pagos mixtos usa los montos cargados (aunque sean $0); en pago simple usa el total cobrado.
function montoMedio(t, medio) {
  if (t.pago2) {
    return (t.pago === medio ? (t.monto_pago1 || 0) : 0) + (t.pago2 === medio ? (t.monto_pago2 || 0) : 0);
  }
  return t.pago === medio ? (t.cobrado || 0) : 0;
}

// ==================== RESUMEN ====================
app.get('/api/resumen', (req, res) => {
  const { desde, hasta } = req.query;
  let turnos = db.data.turnos;
  if (desde && hasta) turnos = turnos.filter(t=>t.fecha>=desde&&t.fecha<=hasta);
  else if (desde) turnos = turnos.filter(t=>t.fecha>=desde);
  const sum = (fn) => turnos.reduce((s,t)=>s+(fn(t)||0),0);
  const base_ef = sum(t=>t.base_comision);
  const cobrado = sum(t=>t.cobrado);
  const costo_insumos = sum(t=>t.costo_insumos||0);
  const byChica = {};
  turnos.forEach(t => {
    if (!byChica[t.chica]) byChica[t.chica]={chica:t.chica,turnos:0,base_ef:0,cobrado:0};
    byChica[t.chica].turnos++; byChica[t.chica].base_ef+=t.base_comision; byChica[t.chica].cobrado+=t.cobrado;
  });
  const srvCount = {};
  turnos.forEach(t => (t.servicios||[]).forEach(s => {
    const n = s.servicio||s.nombre;
    if (!srvCount[n]) srvCount[n]={nombre:n,cantidad:0,facturado:0};
    srvCount[n].cantidad++; srvCount[n].facturado+=s.precio_ef||0;
  }));
  let gastos = db.data.gastos||[];
  if (desde && hasta) gastos = gastos.filter(g=>g.fecha>=desde&&g.fecha<=hasta);
  else if (desde) gastos = gastos.filter(g=>g.fecha>=desde);
  const totalGastos = gastos.reduce((s,g)=>s+g.monto,0);
  const salon = cobrado - base_ef*COM;
  const ganancia_real = salon - costo_insumos - totalGastos;
  const senas = sum(t=>t.sena_monto||0);
  res.json({
    turnos: turnos.length, cobrado, comisiones: base_ef*COM, salon, senas,
    costo_insumos, gastos: totalGastos, ganancia_real,
    efectivo: sum(t=>montoMedio(t,'efectivo')),
    transferencia: sum(t=>montoMedio(t,'transferencia')),
    qr: sum(t=>montoMedio(t,'qr')),
    debito: sum(t=>montoMedio(t,'debito')),
    credito: sum(t=>montoMedio(t,'credito')),
    openpay: sum(t=>montoMedio(t,'openpay')),
    online: turnos.filter(t=>t.origen==='online').length,
    porChica: Object.values(byChica).map(c=>({...c,comision:c.base_ef*COM})).sort((a,b)=>a.chica.localeCompare(b.chica)),
    rankingServicios: Object.values(srvCount).sort((a,b)=>b.cantidad-a.cantidad).slice(0,10)
  });
});

// ── CAJA SHAN ──────────────────────────────────────────────────────────────
// GET cierre de un día específico
app.get('/api/caja-shan/:fecha', (req, res) => {
  const { fecha } = req.params;
  const cierres = db.data.caja_shan || [];
  const cierre = cierres.find(c => c.fecha === fecha);
  // Calcular totales automáticos desde turnos del día
  const turnos = (db.data.turnos || []).filter(t => t.fecha === fecha);
  const total = turnos.reduce((s,t) => s+(t.cobrado||0), 0);
  const cash = turnos.reduce((s,t) => s+montoMedio(t,'efectivo'), 0);
  const tarjeta = total - cash;
  // Adelantos dados en efectivo de la caja ese día (los viejos sin "medio" no se cuentan)
  const adelantosDia = (db.data.adelantos || []).filter(a => a.fecha === fecha && a.medio === 'efectivo');
  const adelantos = adelantosDia.reduce((s,a) => s+(Number(a.monto)||0), 0);
  const adelantos_detalle = adelantosDia.map(a => ({ id: a.id, chica: a.chica, monto: a.monto, obs: a.obs||'' }));
  // Gastos pagados en efectivo de la caja ese día (los viejos sin "medio" no se cuentan)
  const gastosDia = (db.data.gastos || []).filter(g => g.fecha === fecha && g.medio === 'efectivo');
  const gastos_caja = gastosDia.reduce((s,g) => s+(Number(g.monto)||0), 0);
  const gastos_detalle = gastosDia.map(g => ({ id: g.id, categoria: g.categoria, descripcion: g.descripcion||'', monto: g.monto }));
  res.json({ fecha, total, cash, tarjeta, adelantos, adelantos_detalle, gastos_caja, gastos_detalle, ...(cierre || {}) });
});

// GET último cierre (para encadenar inicio)
app.get('/api/caja-shan-ultimo', (req, res) => {
  const cierres = (db.data.caja_shan || []).sort((a,b) => a.fecha < b.fecha ? 1 : -1);
  res.json(cierres[0] || null);
});

// Pagos de depi hechos con efectivo de la caja del salón (no son gasto del salón)
app.post('/api/caja-shan/:fecha/pago-depi', async (req, res) => {
  const { fecha } = req.params;
  const { descripcion, monto } = req.body;
  if (!monto) return res.status(400).json({ error: 'Falta el monto' });
  if (!db.data.caja_shan) db.data.caja_shan = [];
  let c = db.data.caja_shan.find(x => x.fecha === fecha);
  if (!c) { c = { fecha }; db.data.caja_shan.push(c); }
  if (!c.pagos_depi) c.pagos_depi = [];
  const id = Date.now();
  c.pagos_depi.push({ id, descripcion: descripcion||'', monto: Number(monto)||0 });
  await db.write(); res.json({ id });
});
app.delete('/api/caja-shan/:fecha/pago-depi/:id', async (req, res) => {
  const c = (db.data.caja_shan||[]).find(x => x.fecha === req.params.fecha);
  if (c && c.pagos_depi) c.pagos_depi = c.pagos_depi.filter(p => p.id !== Number(req.params.id));
  await db.write(); res.json({ ok: true });
});

// Efectivo que ENTRA a la caja y no sale de los turnos de uñas (efectivo de depi, señas en efectivo)
app.post('/api/caja-shan/:fecha/ingreso', async (req, res) => {
  const { fecha } = req.params;
  const { tipo, descripcion, monto } = req.body;
  if (!monto) return res.status(400).json({ error: 'Falta el monto' });
  if (!db.data.caja_shan) db.data.caja_shan = [];
  let c = db.data.caja_shan.find(x => x.fecha === fecha);
  if (!c) { c = { fecha }; db.data.caja_shan.push(c); }
  if (!c.ingresos) c.ingresos = [];
  const id = Date.now();
  c.ingresos.push({ id, tipo: tipo||'depi', descripcion: descripcion||'', monto: Number(monto)||0 });
  await db.write(); res.json({ id });
});
app.delete('/api/caja-shan/:fecha/ingreso/:id', async (req, res) => {
  const c = (db.data.caja_shan||[]).find(x => x.fecha === req.params.fecha);
  if (c && c.ingresos) c.ingresos = c.ingresos.filter(p => p.id !== Number(req.params.id));
  await db.write(); res.json({ ok: true });
});

// POST guardar/actualizar cierre del día
app.post('/api/caja-shan', async (req, res) => {
  const { fecha, inicio, sobre, gastos } = req.body;
  if (!db.data.caja_shan) db.data.caja_shan = [];
  const idx = db.data.caja_shan.findIndex(c => c.fecha === fecha);
  if (idx >= 0) {
    db.data.caja_shan[idx] = { ...db.data.caja_shan[idx], fecha, inicio, sobre, gastos };
  } else {
    db.data.caja_shan.push({ fecha, inicio, sobre, gastos });
  }
  await db.write();
  res.json({ ok: true });
});

// ---- Revisión de fechas mal escritas (solo corrige el formato al apretar el botón) ----
const COLECCIONES_FECHA = ['turnos','gastos','adelantos','depi_turnos'];
function buscarFechasMal() {
  const out = [];
  COLECCIONES_FECHA.forEach(col => (db.data[col]||[]).forEach(x => {
    if (x.fecha != null && !fechaOk(x.fecha)) {
      out.push({ coleccion: col, id: x.id, fecha: x.fecha, corregida: normFecha(x.fecha), chica: x.chica||'', clienta: x.clienta||x.descripcion||'', monto: x.cobrado??x.monto??x.precio_ef??0 });
    }
  }));
  return out;
}
app.get('/api/fechas-mal', (req, res) => res.json(buscarFechasMal()));
app.post('/api/fechas-mal/corregir', async (req, res) => {
  const lista = buscarFechasMal().filter(x => x.corregida);
  if (!lista.length) return res.json({ corregidas: 0 });
  // copia de seguridad antes de tocar nada
  const fs = await import('fs');
  const backup = DATA_PATH + '.backup-' + new Date().toISOString().replace(/[:.]/g,'-') + '.json';
  fs.writeFileSync(backup, JSON.stringify(db.data));
  lista.forEach(x => {
    const item = (db.data[x.coleccion]||[]).find(y => y.id === x.id);
    if (item && item.fecha === x.fecha) { item.fecha_original = x.fecha; item.fecha = x.corregida; }
  });
  await db.write();
  res.json({ corregidas: lista.length, backup });
});

app.listen(PORT, () => console.log(`Zelva Beauty en puerto ${PORT}`));
