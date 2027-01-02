import type { Part } from './media.ts'

/**
 * 3D scenes made in code. Names and facts live here, shapes live in web/play/models/.
 * `backdrop` is the colour behind the scene.
 */
const p = (id: string, name: string, note: string): Part => ({ id, name, note })
export interface Scene3d {
  name: string
  alt: string
  backdrop: string
  parts: Part[]
  note?: string
}
export const MODELS = {
  solids: {
    name: 'Bangun ruang',
    alt: 'Tujuh bangun ruang berwarna di atas meja',
    backdrop: '#ffe9c7',
    parts: [
      p('cube', 'kubus', 'Enam sisi persegi yang sama besar, 12 rusuk, 8 titik sudut.'),
      p('box', 'balok', 'Tiga pasang sisi persegi panjang, 12 rusuk, 8 titik sudut.'),
      p('cylinder', 'tabung', 'Dua alas lingkaran dan satu sisi lengkung.'),
      p('cone', 'kerucut', 'Satu alas lingkaran dan satu titik puncak.'),
      p('sphere', 'bola', 'Satu sisi lengkung, tanpa rusuk dan titik sudut.'),
      p('pyramid', 'limas segi empat', 'Satu alas segi empat dan empat sisi tegak segitiga.'),
      p('prism', 'prisma segitiga', 'Dua alas segitiga yang sejajar dan tiga sisi tegak.'),
    ],
  },
  earth: {
    name: 'Lapisan Bumi',
    alt: 'Bumi yang dipotong sehingga lapisan dalamnya terlihat',
    backdrop: '#1b2a49',
    note: 'Tebal kerak diperbesar supaya terlihat.',
    parts: [
      p('crust', 'kerak', 'Lapisan paling luar dan paling tipis. Kita tinggal di sini.'),
      p('mantle', 'mantel', 'Lapisan paling tebal, dari batuan panas yang bergerak sangat pelan.'),
      p('outer', 'inti luar', 'Lapisan logam cair di sekeliling inti dalam.'),
      p('inner', 'inti dalam', 'Bola logam padat di pusat Bumi, bagian paling panas.'),
    ],
  },
  volcano: {
    name: 'Gunung api',
    alt: 'Gunung api yang dipotong sehingga dapur magmanya terlihat',
    backdrop: '#3a2440',
    note: 'Ukuran dapur magma tidak sesuai skala.',
    parts: [
      p('chamber', 'dapur magma', 'Tempat magma terkumpul di bawah gunung.'),
      p('vent', 'pipa kepundan', 'Saluran tempat magma naik.'),
      p('crater', 'kawah', 'Lubang di puncak tempat bahan letusan keluar.'),
      p('lava', 'lava', 'Magma yang sudah keluar ke permukaan.'),
      p('ash', 'abu vulkanik', 'Butiran batuan halus yang disemburkan ke udara.'),
      p('layers', 'lapisan batuan', 'Lava dan abu dari letusan lama yang menumpuk.'),
    ],
  },
  plant: {
    name: 'Bagian tumbuhan',
    alt: 'Tumbuhan tomat dengan akar yang terlihat di dalam tanah',
    backdrop: '#d7f0e3',
    parts: [
      p('root', 'akar', 'Menyerap air dan mineral dari tanah.'),
      p('stem', 'batang', 'Menopang tumbuhan dan mengangkut air serta makanan.'),
      p('leaf', 'daun', 'Tempat utama fotosintesis.'),
      p('flower', 'bunga', 'Alat perkembangbiakan tumbuhan.'),
      p('fruit', 'buah', 'Melindungi biji di dalamnya.'),
    ],
  },
  cell: {
    name: 'Sel tumbuhan',
    alt: 'Sel tumbuhan yang dibuka sehingga organelnya terlihat',
    backdrop: '#12403c',
    note: 'Warna dan ukuran organel dibuat supaya mudah dibedakan.',
    parts: [
      p('wall', 'dinding sel', 'Lapisan luar yang kaku dan memberi bentuk. Sel hewan tidak memilikinya.'),
      p('membrane', 'membran sel', 'Mengatur zat yang masuk dan keluar.'),
      p('nucleus', 'nukleus', 'Pusat pengatur kegiatan sel.'),
      p('vacuole', 'vakuola', 'Menyimpan air dan zat lain. Pada sel tumbuhan ukurannya besar.'),
      p('chloroplast', 'kloroplas', 'Tempat fotosintesis.'),
      p('mitochondrion', 'mitokondria', 'Tempat menghasilkan energi sel.'),
      p('ribosome', 'ribosom', 'Tempat pembuatan protein.'),
    ],
  },
  'water-cycle': {
    name: 'Siklus air',
    alt: 'Laut, gunung, awan, dan hujan dalam satu pemandangan kecil',
    backdrop: '#cfe8ff',
    parts: [
      p('evaporation', 'evaporasi', 'Panas Matahari membuat air laut menguap.'),
      p('condensation', 'kondensasi', 'Uap air mendingin menjadi titik air di awan.'),
      p('precipitation', 'presipitasi', 'Air turun sebagai hujan, salju, atau hujan es.'),
      p('runoff', 'limpasan', 'Air hujan mengalir di permukaan menuju laut.'),
      p('infiltration', 'infiltrasi', 'Sebagian air meresap ke dalam tanah.'),
      p('transpiration', 'transpirasi', 'Tumbuhan melepas uap air lewat daunnya.'),
    ],
  },
  solar: {
    name: 'Tata surya',
    alt: 'Matahari dan delapan planet pada lintasannya',
    backdrop: '#0b1026',
    note: 'Jarak dan ukuran tidak sesuai skala.',
    parts: [
      p('sun', 'Matahari', 'Bintang di pusat tata surya.'),
      p('mercury', 'Merkurius', 'Planet terkecil dan paling dekat dengan Matahari.'),
      p('venus', 'Venus', 'Planet terpanas di tata surya.'),
      p('earth', 'Bumi', 'Planet yang kita tinggali.'),
      p('mars', 'Mars', 'Tampak merah karena besi berkarat di permukaannya.'),
      p('jupiter', 'Jupiter', 'Planet terbesar di tata surya.'),
      p('saturn', 'Saturnus', 'Cincinnya paling mudah terlihat.'),
      p('uranus', 'Uranus', 'Porosnya sangat miring, jadi tampak menggelinding.'),
      p('neptune', 'Neptunus', 'Planet terjauh dari Matahari.'),
    ],
  },
  molecules: {
    name: 'Bentuk molekul',
    alt: 'Enam model molekul dari bola dan batang',
    backdrop: '#1f1d47',
    note: 'Warna bola mengikuti kebiasaan model molekul. Ukuran atom tidak sesuai skala.',
    parts: [
      p('co2', 'CO₂', 'Garis lurus, sudut 180°.'),
      p('h2o', 'H₂O', 'Bentuk sudut, sekitar 104,5°.'),
      p('nh3', 'NH₃', 'Piramida segitiga, sekitar 107°.'),
      p('ch4', 'CH₄', 'Tetrahedral, 109,5°.'),
      p('bf3', 'BF₃', 'Segitiga datar, 120°.'),
      p('sf6', 'SF₆', 'Oktahedral, 90°.'),
    ],
  },
  butterfly: {
    name: 'Siklus hidup kupu-kupu',
    alt: 'Telur, ulat, kepompong, dan kupu-kupu di satu ranting',
    backdrop: '#ffe3ea',
    parts: [
      p('egg', 'telur', 'Induk kupu-kupu meletakkan telur di daun.'),
      p('larva', 'ulat', 'Ulat makan daun dan berganti kulit beberapa kali.'),
      p('pupa', 'kepompong', 'Tubuh ulat berubah di dalam kepompong.'),
      p('adult', 'kupu-kupu', 'Kupu-kupu dewasa keluar, terbang, lalu bertelur lagi.'),
    ],
  },
  machines: {
    name: 'Pesawat sederhana',
    alt: 'Tuas, bidang miring, katrol, roda berporos, dan sekrup',
    backdrop: '#e4e0ff',
    parts: [
      p('lever', 'tuas', 'Batang yang berputar pada titik tumpu. Contohnya jungkat-jungkit.'),
      p('ramp', 'bidang miring', 'Permukaan landai yang memperkecil gaya, tetapi jaraknya lebih panjang.'),
      p('pulley', 'katrol', 'Roda beralur dengan tali. Katrol tetap mengubah arah gaya.'),
      p('wheel', 'roda berporos', 'Roda dan poros berputar bersama.'),
      p('screw', 'sekrup', 'Bidang miring yang melilit batang.'),
    ],
  },
} as const satisfies Record<string, Scene3d>
export type ModelName = keyof typeof MODELS
export const MODEL_NAMES = Object.keys(MODELS) as [ModelName, ...ModelName[]]
