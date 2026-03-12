import { PrismaClient, Categoria, Role } from '../app/generated/prisma/client'
import { PrismaPg } from '@prisma/adapter-pg'
import bcrypt from 'bcryptjs'
import * as dotenv from 'dotenv'
dotenv.config({ path: '.env.local' })

const adapter = new PrismaPg({ connectionString: process.env.DATABASE_URL! })
const prisma  = new PrismaClient({ adapter })

async function main() {
  console.log('Limpiando base de datos...')
  await prisma.evento.deleteMany()
  await prisma.usuario.deleteMany()
  await prisma.pueblo.deleteMany()

  console.log('Insertando pueblos...')
  await prisma.pueblo.createMany({
    data: [
      { id: 1, nombre: 'Palma' },
      { id: 2, nombre: 'Llucmajor' },
      { id: 3, nombre: 'Inca' },
      { id: 4, nombre: 'Andratx' },
      { id: 5, nombre: 'Sóller' },
    ],
  })

  console.log('Hasheando contraseñas e insertando usuarios...')
  const hash = (p: string) => bcrypt.hashSync(p, 12)

  await prisma.usuario.createMany({
    data: [
      { dni: '43182545E', nombre: 'adm',      apellidos: 'Admin',     email: 'adm@eventstoday.com',   password: hash('123456'), premium: false, role: Role.ADMIN },
      { dni: '45678123E', nombre: 'SALVA',     apellidos: 'CASTELL',   email: 'salva@castell.com',     password: hash('1234'),   premium: true  },
      { dni: '23456578X', nombre: 'Miguel',    apellidos: 'Picornell', email: 'miki@salsa.com',         password: hash('123456'), premium: true  },
      { dni: '34544567X', nombre: 'pedro',     apellidos: 'sanchez',   email: 'pedro@sanchez.com',     password: hash('123456'), premium: true  },
      { dni: '43546578X', nombre: 'pepe',      apellidos: 'perez',     email: 'pepe@perez.com',        password: hash('123456'), premium: false },
      { dni: '32456545X', nombre: 'juan',      apellidos: 'perez',     email: 'juan@perez.com',        password: hash('123456'), premium: true  },
      { dni: '43565434Z', nombre: 'juanjo',    apellidos: 'sanchez',   email: 'juanjo@gmail.com',      password: hash('123456'), premium: true  },
      { dni: '456545X',   nombre: 'paco',      apellidos: 'perez',     email: 'paco@gmail.com',        password: hash('123456'), premium: false },
      { dni: '45655676X', nombre: 'cristian',  apellidos: 'lopez',     email: 'cristian@gmail.com',    password: hash('123456'), premium: true  },
      { dni: '45654578X', nombre: 'cris',      apellidos: 'lopez',     email: 'cris@gmail.com',        password: hash('123456'), premium: true  },
      { dni: '4323435X',  nombre: 'Alvaro',    apellidos: 'sanchez',   email: 'alvaro@gmail.com',      password: hash('123456'), premium: true  },
      { dni: '44567898X', nombre: 'cristina',  apellidos: 'Garcia',    email: 'cristina@gmail.com',    password: hash('123456'), premium: true  },
    ],
  })

  const safe = (d: string) => {
    if (!d || d === '0000-00-00') return new Date('2019-06-01')
    return new Date(d)
  }
  const cat = (c: string): Categoria => {
    const m: Record<string, Categoria> = {
      concierto: Categoria.MUSICA, conciertos: Categoria.MUSICA,
      baile: Categoria.OCIO_NOCTURNO,
      feria: Categoria.CULTURA, ferias: Categoria.CULTURA,
      restaurantes: Categoria.GASTRONOMIA,
      fiesta: Categoria.OTROS,
    }
    return m[c.toLowerCase().trim()] ?? Categoria.OTROS
  }
  // pueblo ids: 6 → 1, 12 → 1 (no existen en pueblos)
  const pueblo = (id: number) => (id <= 5 ? id : 1)

  console.log('Insertando eventos...')
  await prisma.evento.createMany({
    data: [
      { titulo: 'Concierto de Bad Bunny',               foto: 'img/eventos/concierto.jpg',    descripcion: 'Nuevo concierto de Bad Bunny',                                                          precio: '20€',      hora: '22:00', fecha: safe('2019-05-23'), puebloId: pueblo(1), categoria: cat('concierto'),    llegar: 'https://goo.gl/maps/TVK672DuQTmDFRUf6', isPremium: true  },
      { titulo: 'Concierto Jazz',                        foto: 'img/eventos/concierto2.jpg',   descripcion: 'Concierto a la fresca de Jazz en Manacor',                                              precio: 'Free',     hora: '12:00', fecha: safe('2019-05-28'), puebloId: pueblo(2), categoria: cat('concierto'),    llegar: 'https://goo.gl/maps/nQhat4Nn241Yh9Ly5', isPremium: false },
      { titulo: 'Festival de Soul',                      foto: 'img/eventos/concierto3.jpg',   descripcion: 'Festival de música soul durante un fin de semana con artistas internacionales.',        precio: '30€',      hora: '20:00', fecha: safe('2019-06-11'), puebloId: pueblo(1), categoria: cat('concierto'),    llegar: 'https://www.facebook.com',               isPremium: false },
      { titulo: 'Vonda Shepard en Trui Teatre',          foto: 'img/eventos/concierto4.jpg',   descripcion: 'Gran éxito de gira por España. Vonda Shepard vuelve con todo su equipo.',               precio: '40€',      hora: '23:00', fecha: safe('2019-06-21'), puebloId: pueblo(1), categoria: cat('concierto'),    llegar: 'https://goo.gl/maps/GCknwsGnYrv28GK86', isPremium: false },
      { titulo: "Ismael Serrano - 'Hoy Es Siempre'",     foto: 'img/eventos/concierto5.jpg',   descripcion: 'El cantautor interpretará temas clásicos y últimas canciones en Trui Teatre.',          precio: '30€',      hora: '18:00', fecha: safe('2019-07-12'), puebloId: pueblo(4), categoria: cat('concierto'),    llegar: 'https://goo.gl/maps/Qt7AprNEhnuXX43X6', isPremium: false },
      { titulo: 'Sunset Classics',                       foto: 'img/eventos/concierto6.jpg',   descripcion: 'Jardín frente al mar, atardecer y música clásica en un icónico hotel.',                 precio: 'Free',     hora: '18:00', fecha: safe('2019-05-22'), puebloId: pueblo(5), categoria: cat('concierto'),    llegar: 'https://goo.gl/maps/zSMHL7aMTobNXBYE9', isPremium: false },
      { titulo: 'Festival Viva la Salsa',                foto: 'img/eventos/baile1.jpg',        descripcion: 'Festival de salsa con bailarines de talla mundial. ¡Clases incluidas!',                precio: '35-70€',   hora: '12:00', fecha: safe('2019-08-15'), puebloId: pueblo(5), categoria: cat('baile'),        llegar: 'https://goo.gl/maps/gorxbx9CD4eSYCmM8', isPremium: false },
      { titulo: 'Pura Salsa Mallorca',                   foto: 'img/eventos/baile2.jpg',        descripcion: 'Evento con los mejores bailarines de salsa en Calvià.',                                 precio: '4€',       hora: '14:00', fecha: safe('2019-06-17'), puebloId: pueblo(1), categoria: cat('baile'),        llegar: 'https://goo.gl/maps/RbNpAHwE5hh1BUxv6', isPremium: true  },
      { titulo: 'Clases de Tango Argentino',             foto: 'img/eventos/baile3.jpg',        descripcion: 'Aprende tango argentino en un fin de semana en Palma.',                                 precio: '40€',      hora: '14:00', fecha: safe('2019-08-16'), puebloId: pueblo(1), categoria: cat('baile'),        llegar: 'https://goo.gl/maps/2FxkNdsgkLHL8CRz8', isPremium: false },
      { titulo: 'Ball de Bot',                           foto: 'img/eventos/baile5.jpg',        descripcion: 'Clases de ball de bot en Llucmajor con exhibición de bailarines mallorquines.',        precio: 'Free',     hora: '14:00', fecha: safe('2019-07-25'), puebloId: pueblo(2), categoria: cat('baile'),        llegar: 'https://goo.gl/maps/88EEtb3kkx6hqTJa9', isPremium: false },
      { titulo: 'Feria Moros y Cristianos',              foto: 'img/eventos/feria.jpg',         descripcion: 'Participa en la épica batalla de Moros contra Cristianos.',                             precio: 'Free',     hora: '10:00', fecha: safe('2019-08-07'), puebloId: pueblo(3), categoria: cat('feria'),        llegar: 'https://goo.gl/maps/XEmRGiLSHBcQfiR6A', isPremium: false },
      { titulo: 'Feria Medieval',                        foto: 'img/eventos/feria1.jpg',        descripcion: 'Viaja atrás en el tiempo en la feria medieval anual de Capdepera.',                    precio: 'Free',     hora: '10:00', fecha: safe('2019-09-18'), puebloId: pueblo(4), categoria: cat('feria'),        llegar: 'https://goo.gl/maps/vKvBgX5GHiPg2JUF7', isPremium: false },
      { titulo: 'Fira del Pa amb Oli',                   foto: 'img/eventos/feria2.jpg',        descripcion: 'El plato más característico de Mallorca con embutidos y quesos.',                      precio: '5€',       hora: '10:00', fecha: safe('2019-07-03'), puebloId: pueblo(1), categoria: cat('feria'),        llegar: 'https://goo.gl/maps/HDv52JZuADniosKr9', isPremium: false },
      { titulo: 'Mesón La Rueda',                        foto: 'img/eventos/restaurante1.jpg',  descripcion: 'Restaurante de gran reputación en la zona de Génova, Palma.',                          precio: '30-50€',   hora: '12:00 - 23:00', fecha: safe('2019-08-09'), puebloId: pueblo(1), categoria: cat('restaurantes'), llegar: 'https://goo.gl/maps/r79sskSPRdyf7ed58', isPremium: true  },
      { titulo: "Menú Degustación Ca N'Eduardo",         foto: 'img/eventos/restaurante2.jpg',  descripcion: 'Casi 70 años de tradición junto al mar en el Paseo Marítimo.',                        precio: '40€',      hora: '9:00 - 23:00',  fecha: safe('2019-08-15'), puebloId: pueblo(1), categoria: cat('restaurantes'), llegar: 'https://goo.gl/maps/HsiAD4fTfuTcVDXd7', isPremium: true  },
      { titulo: 'Música en Directo - Garito Café',       foto: 'img/eventos/restaurante7.jpg',  descripcion: 'Tras 15 años, Garito Café combina comida, bebida y música en vivo.',                   precio: '20€',      hora: '22:00',         fecha: safe('2019-09-12'), puebloId: pueblo(2), categoria: cat('restaurantes'), llegar: 'https://goo.gl/maps/CT9ZtYRvzWG11zP16', isPremium: false },
      { titulo: 'Restaurante Romaní',                    foto: 'img/eventos/restaurante4.jpg',  descripcion: 'Cocina de autor con cocina casera. Destacan las carnes a la brasa.',                   precio: '20€',      hora: '9:00 - 23:00',  fecha: safe('2019-09-04'), puebloId: pueblo(3), categoria: cat('restaurantes'), llegar: 'https://goo.gl/maps/VK3m1sU9zAYS4txz8', isPremium: true  },
      { titulo: 'KOI Restaurante Japonés',               foto: 'img/eventos/restaurante5.jpg',  descripcion: 'Desde 2013, entre los primeros puestos de restaurantes japoneses de la isla.',         precio: '25€',      hora: '9:00 - 23:00',  fecha: safe('0000-00-00'), puebloId: pueblo(4), categoria: cat('restaurantes'), llegar: 'https://goo.gl/maps/5qYYR9JsAFMmtRR4A', isPremium: true  },
      { titulo: 'Restaurante Arrels',                    foto: 'img/eventos/restaurante6.jpg',  descripcion: 'Creación de la prestigiosa chef mallorquina Marga Coll. Exquisita cocina local.',      precio: '22€',      hora: '9:00 - 23:00',  fecha: safe('0000-00-00'), puebloId: pueblo(5), categoria: cat('restaurantes'), llegar: 'https://goo.gl/maps/fHn5FXw8h4878Aoh7', isPremium: false },
      { titulo: 'Feria Medieval Sóller',                 foto: 'img/eventos/feria1.jpg',        descripcion: 'Feria medieval en Sóller. Pásatelo genial en los diferentes puestos medievales.',      precio: 'Free',     hora: '9:00',          fecha: safe('2019-07-12'), puebloId: pueblo(5), categoria: cat('feria'),        llegar: 'https://goo.gl/maps/kJpeivq9G9xu8Jd56', isPremium: false },
      { titulo: 'Feria del Pa amb Oli - S\'Arenal',      foto: 'img/eventos/feria2.jpg',        descripcion: 'Feria del pa amb oli en S\'Arenal, Llucmajor.',                                        precio: '10€',      hora: '9:00',          fecha: safe('2019-06-04'), puebloId: pueblo(2), categoria: cat('feria'),        llegar: 'https://goo.gl/maps/5QqBMcZ8kyGSsNfW9', isPremium: false },
      { titulo: 'Tittos Night Party',                    foto: 'img/eventos/fiesta1.jpg',        descripcion: 'Fiesta este viernes en Tittos en el Paseo Marítimo. ¡No te lo pierdas!',               precio: '20€',      hora: '23:00',         fecha: safe('2019-05-24'), puebloId: pueblo(1), categoria: cat('fiesta'),       llegar: 'https://goo.gl/maps/irQCT1s7srrFJkSb7', isPremium: false },
      { titulo: 'Nikki Beach White Party 2019',          foto: 'img/eventos/fiesta7.jpg',        descripcion: 'White Party Mallorca en la playa del Arenal. ¡Obligatorio venir de blanco!',           precio: 'Free',     hora: '12:00',         fecha: safe('2019-06-13'), puebloId: pueblo(2), categoria: cat('fiesta'),       llegar: 'https://goo.gl/maps/nfdDho8cRbqbZqkV8', isPremium: false },
      { titulo: 'Noche de San Juan',                     foto: 'img/eventos/fiesta8.jpg',        descripcion: 'Disfruta de la noche de San Juan en la playa de Andratx.',                             precio: 'Free',     hora: '20:00',         fecha: safe('2019-06-13'), puebloId: pueblo(3), categoria: cat('fiesta'),       llegar: 'https://goo.gl/maps/vtKBvXMBAtZAhq8m8', isPremium: true  },
      { titulo: 'Feria de la Patata',                    foto: 'img/eventos/feria3.jpg',         descripcion: 'Feria de la patata en Inca. Disfruta de todos sus puestos.',                           precio: 'Free',     hora: '9:00',          fecha: safe('2019-05-29'), puebloId: pueblo(3), categoria: cat('feria'),        llegar: 'https://goo.gl/maps/eKqjvsoXHC7WWXCk9', isPremium: true  },
      { titulo: 'Noche de Salsa - Jockeys Club',         foto: 'img/eventos/baile5.jpg',         descripcion: 'Ven a la noche de salsa con Jone Line y disfruta de una noche increíble.',             precio: '10€',      hora: '22:00',         fecha: safe('2019-05-29'), puebloId: pueblo(1), categoria: cat('baile'),        llegar: 'https://goo.gl/maps/T4Cc1vqBKPyyH9aZ6', isPremium: true  },
      { titulo: 'Restaurante Port Vermell',              foto: 'img/eventos/feria3.jpg',         descripcion: 'Disfruta de las mejores gambas del Puerto de Sóller.',                                 precio: '30€',      hora: '12:30 - 23:30', fecha: safe('0000-00-00'), puebloId: pueblo(5), categoria: cat('restaurantes'), llegar: 'https://goo.gl/maps/DFHsCkV2Q27VmU7N8', isPremium: true  },
      { titulo: 'Concierto en Playa',                    foto: 'img/eventos/concierto6.jpg',     descripcion: 'Concierto en la playa de Sóller.',                                                      precio: '30€',      hora: '15:00',         fecha: safe('2019-06-12'), puebloId: pueblo(5), categoria: cat('conciertos'),   llegar: 'https://www.palma.com', isPremium: true  },
    ],
  })

  console.log('Seed completado correctamente.')
}

main()
  .catch((e) => { console.error(e); process.exit(1) })
  .finally(() => prisma.$disconnect())
