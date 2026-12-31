// Banners de la barra lateral. Cada uno lleva a una página propia del sitio;
// el titular y el apoyo salen de lo que esa página ya dice.
export interface BannerLateral {
  id: string;
  titular: string;
  apoyo: string;
  /** Palabra clave de la página de destino. */
  ancla: string;
  href: string;
  alt: string;
  /** Se comparan con la dirección de la página: primero el producto, después la ocasión. */
  producto?: RegExp;
  ocasion?: RegExp;
}

export const BANNERS: BannerLateral[] = [
  { id: 'estructural', titular: 'Tres capas para entrar', apoyo: 'Chaquetón y pantalonera, con DRD integrado.', ancla: 'Traje de bombero estructural', href: '/trajes/estructural/', alt: 'Dos bomberos avanzan con manguera frente a un incendio', producto: /(?:^|-)(?:estructural|chaqueton|pantalonera|drd|composite|capas|ntp|tpp|nfpa-1970|nfpa-1971)(?=-|$)/, ocasion: /(?:^|-)(?:traje|trajes|nfpa)(?=-|$)/ },
  { id: 'brigadista', titular: 'Lo justo para tu brigada', apoyo: 'Conato, primera respuesta y evacuación.', ancla: 'Traje de bombero brigadista', href: '/trajes/brigadista/', alt: 'Dos brigadistas lanzan agua con una manguera en una planta', producto: /(?:^|-)(?:brigadista|brigadistas|brigada|brigadas|nom-002|conato|overol|industrial|industriales)(?=-|$)/, ocasion: /(?:^|-)(?:empresa|empresas)(?=-|$)/ },
  { id: 'forestal', titular: 'Ligero para jornadas largas', apoyo: 'Camisola y pantalón de una sola capa.', ancla: 'Traje de bombero forestal', href: '/trajes/forestal/', alt: 'Brigada forestal de amarillo avanza por una ladera con humo', producto: /(?:^|-)(?:forestal|forestales|camisola|nuquera|nfpa-1950|nfpa-1977)(?=-|$)/ },
  { id: 'aproximacion', titular: 'Trabaja cerca del calor', apoyo: 'Para aeropuertos, refinerías y fundiciones.', ancla: 'Traje aluminizado de aproximación', href: '/trajes/aproximacion/', alt: 'Bombero con traje aluminizado avanza hacia un tanque en llamas', producto: /(?:^|-)(?:aproximacion|aluminizado|aluminizada|aluminizados|arff|radiante|polainas)(?=-|$)/, ocasion: /(?:^|-)(?:aeropuerto|refineria)(?=-|$)/ },
  { id: 'entrada', titular: 'Entrar, rescatar y salir', apoyo: 'Ingreso breve, siempre con ERA y protocolo.', ancla: 'Traje de entrada a la flama', href: '/trajes/entrada/', alt: 'Dos bomberos con traje aluminizado y equipo autónomo frente a un incendio', producto: /(?:^|-)(?:entrada|penetracion|horno|hornos|flama)(?=-|$)/ },
  { id: 'extricacion', titular: 'Entre metal y vidrio', apoyo: 'Resiste corte y punción en rescate vehicular.', ancla: 'Traje de extricación', href: '/trajes/extricacion/', alt: 'Tres rescatistas trabajan de noche sobre un auto chocado', producto: /(?:^|-)(?:extricacion|vehicular|vial|viales)(?=-|$)/ },
  { id: 'hazmat', titular: 'La sustancia manda', apoyo: 'Trajes, botas y guantes químicos.', ancla: 'Traje Hazmat', href: '/trajes/hazmat/', alt: 'Dos personas con traje amarillo pasan por una regadera de descontaminación', producto: /(?:^|-)(?:hazmat|quimico|quimicos|encapsulado|nivel-a|nivel-b|nivel-c|descontaminacion)(?=-|$)/ },
  { id: 'botas', titular: 'Agua, brasas, vidrio y lodo', apoyo: 'Estructurales, forestales y de brigada.', ancla: 'Botas de bombero', href: '/botas/', alt: 'Bota de bombero pisa el agua durante un incendio', producto: /(?:^|-)(?:bota|botas|calzado)(?=-|$)/ },
  { id: 'cascos', titular: 'Cinco cascos, cinco trabajos', apoyo: 'Lo probamos con la máscara de tu ERA.', ancla: 'Cascos de bombero', href: '/cascos/', alt: 'Cinco cascos de bombero de distinto tipo sobre una banca', producto: /(?:^|-)(?:casco|cascos|bullard|viking|cubrenuca|visor)(?=-|$)/ },
  { id: 'guantes', titular: 'Protege sin perder control', apoyo: 'Estructurales, forestales y de rescate.', ancla: 'Guantes de bombero', href: '/guantes/', alt: 'Bombero con guantes sostiene una boquilla que lanza agua', producto: /(?:^|-)(?:guante|guantes|veridian|firemax)(?=-|$)/ },
  { id: 'capuchas', titular: 'Cierra el hueco del cuello', apoyo: 'De una o dos capas y antipartículas.', ancla: 'Monja para bombero', href: '/capuchas/', alt: 'Dos monjas de bombero, una clara y una oscura, junto a una máscara', producto: /(?:^|-)(?:capucha|capuchas|monja|monjas|antiparticulas|majestic)(?=-|$)/, ocasion: /(?:^|-)(?:cancer)(?=-|$)/ },
  { id: 'era', titular: 'Tu propio aire', apoyo: 'Para combate, industria, espacio confinado o escape.', ancla: 'Equipo de respiración autónoma', href: '/equipo-de-respiracion-autonoma/', alt: 'Bombero con cilindro en la espalda entra a un pasillo con humo', producto: /(?:^|-)(?:era|respiracion|autonoma|scba|cilindro|cilindros|mascara|phantom|g1)(?=-|$)/, ocasion: /(?:^|-)(?:confinado|confinados)(?=-|$)/ },
  { id: 'herramientas', titular: 'Cada maniobra pide la suya', apoyo: 'Hacha, Halligan, Pulaski y McLeod.', ancla: 'Herramientas de bombero', href: '/herramientas/', alt: 'Bombero abre una puerta con una barra Halligan', producto: /(?:^|-)(?:herramienta|herramientas|hacha|halligan|pulaski|mcleod|batefuego|barra|gancho)(?=-|$)/ },
  { id: 'rescate', titular: 'Abrir, cortar y separar', apoyo: 'Herramienta hidráulica, cuerdas y arneses.', ancla: 'Equipo de rescate', href: '/rescate/', alt: 'Rescatista abre la puerta de un auto con herramienta hidráulica', producto: /(?:^|-)(?:rescate|hidraulica|arnes|arneses|cuerda|cuerdas|mosqueton|mosquetones|quijadas)(?=-|$)/ },
  { id: 'mangueras', titular: 'Una sola línea, bien unida', apoyo: 'Manguera, pitón, llave y adaptador.', ancla: 'Manguera contra incendio', href: '/mangueras-y-accesorios/', alt: 'Manguera roja conectada a un hidrante', producto: /(?:^|-)(?:manguera|mangueras|piton|chiflon|chiflones|hidrante|llave|adaptador|adaptadores|conexiones|coples)(?=-|$)/ },
  { id: 'kits', titular: 'Piezas que trabajan juntas', apoyo: 'Estructural, brigadista y forestal, por talla.', ancla: 'Equipo de bombero completo', href: '/kits/', alt: 'Traje, botas, casco, guantes y monja frente a un camión de bomberos', producto: /(?:^|-)(?:kit|kits|equipo|completo|dotacion)(?=-|$)/, ocasion: /(?:^|-)(?:estacion|estaciones|directorio|corporaciones|licitacion|tallas)(?=-|$)/ },
  { id: 'gabinetes', titular: 'Limpio, seco y a la mano', apoyo: 'Un lugar fijo para cada pieza del equipo.', ancla: 'Gabinetes para traje de bombero', href: '/gabinetes-para-traje-de-bombero/', alt: 'Trajes de bombero colgados en fila dentro de una estación', producto: /(?:^|-)(?:gabinete|gabinetes|almacenar|guardar|resguardo)(?=-|$)/, ocasion: /(?:^|-)(?:lavar|lavado|limpieza|mantenimiento)(?=-|$)/ },
  { id: 'accesorios', titular: 'Manos libres y vista clara', apoyo: 'Lámparas, goggles, cámara térmica y PASS.', ancla: 'Accesorios para bombero', href: '/accesorios/', alt: 'Bombero con lámpara en el casco usa una cámara térmica', producto: /(?:^|-)(?:accesorio|accesorios|lampara|linterna|goggles|camara|termica|pass|maleta)(?=-|$)/ },
];

const limpia = (ruta: string) => ruta.replace(/#.*$/, '').replace(/\.html$/, '').replace(/\/+$/, '') || '/';

/** Primero por producto y después por ocasión; si ninguno coincide, reparte según la dirección. Nunca enlaza a la página actual. */
export function elegirBanner(ruta: string, excluir: string[] = []): BannerLateral | undefined {
  const actual = limpia(ruta);
  const fuera = new Set([actual, ...excluir.map(limpia)]);
  const libres = BANNERS.filter((b) => !fuera.has(limpia(b.href)));
  const slug = actual.split('/').pop() ?? '';
  const suma = [...actual].reduce((t, c) => t + c.charCodeAt(0), 0);
  // Entre varios productos gana el que se nombra antes en la dirección.
  const nombrado = libres
    .map((b) => ({ b, en: b.producto ? slug.search(b.producto) : -1 }))
    .filter((x) => x.en >= 0)
    .sort((x, y) => x.en - y.en)[0]?.b;
  return nombrado ?? libres.find((b) => b.ocasion?.test(slug)) ?? libres[suma % libres.length];
}
