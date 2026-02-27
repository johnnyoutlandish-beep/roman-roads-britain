import { useState, useEffect, useRef, useCallback } from "react";

// ═══════════════════════════════════════════════════════════════
// ROMAN ROADS OF BRITAIN — Interactive Map v9
// An interactive visualization of Roman Britain's road network,
// settlements, and military installations c. 43-410 CE
// ═══════════════════════════════════════════════════════════════

// Map projection helpers — convert lat/lng to SVG coordinates
// Using a simple Mercator-like projection tuned for Britain
const PROJECT = (lat, lng, bounds) => {
  const x = ((lng - bounds.minLng) / (bounds.maxLng - bounds.minLng)) * bounds.width + bounds.padX;
  const latRad = (lat * Math.PI) / 180;
  const mercY = Math.log(Math.tan(Math.PI / 4 + latRad / 2));
  const minLatRad = (bounds.minLat * Math.PI) / 180;
  const maxLatRad = (bounds.maxLat * Math.PI) / 180;
  const minMercY = Math.log(Math.tan(Math.PI / 4 + minLatRad / 2));
  const maxMercY = Math.log(Math.tan(Math.PI / 4 + maxLatRad / 2));
  const y = bounds.height - ((mercY - minMercY) / (maxMercY - minMercY)) * bounds.height + bounds.padY;
  return { x, y };
};

const BOUNDS = {
  minLat: 49.9, maxLat: 56.0, minLng: -5.8, maxLng: 2.0,
  width: 500, height: 700, padX: 40, padY: 30
};

// ═══════════════════════════════════════════════════════════════
// DATA: SETTLEMENTS
// ═══════════════════════════════════════════════════════════════
const SETTLEMENTS = [
  // Coloniae & Major Cities
  { id: "londinium", name: "Londinium", modern: "London", lat: 51.5074, lng: -0.0901, type: "colonia", founded: 47, pop: "30,000-60,000", desc: "Provincial capital and largest city. Major port on the Thames." },
  { id: "eboracum", name: "Eboracum", modern: "York", lat: 53.9583, lng: -1.0803, type: "legionary", founded: 71, pop: "15,000-25,000", desc: "Legionary fortress of VI Victrix. Two emperors died here: Septimius Severus (211) and Constantius Chlorus (306). Constantine the Great proclaimed emperor here." },
  { id: "camulodunum", name: "Camulodunum", modern: "Colchester", lat: 51.8891, lng: 0.9031, type: "colonia", founded: 43, pop: "15,000-20,000", desc: "First Roman capital of Britain. Colonia for veteran soldiers. Destroyed by Boudicca in 60 CE." },
  { id: "lindum", name: "Lindum Colonia", modern: "Lincoln", lat: 53.2307, lng: -0.5407, type: "colonia", founded: 48, pop: "10,000-15,000", desc: "Former legionary fortress converted to colonia c. 90 CE." },
  { id: "glevum", name: "Glevum", modern: "Gloucester", lat: 51.8667, lng: -2.2431, type: "colonia", founded: 49, pop: "8,000-12,000", desc: "Colonia established for veterans of Legio II Augusta." },
  { id: "verulamium", name: "Verulamium", modern: "St Albans", lat: 51.7504, lng: -0.3441, type: "municipium", founded: 43, pop: "15,000-20,000", desc: "Only known municipium in Britain. Destroyed by Boudicca 60 CE, rebuilt grander." },
  { id: "aquae_sulis", name: "Aquae Sulis", modern: "Bath", lat: 51.3811, lng: -2.3590, type: "town", founded: 60, pop: "5,000-10,000", desc: "Famous temple and bathing complex dedicated to Sulis Minerva." },
  { id: "corinium", name: "Corinium Dobunnorum", modern: "Cirencester", lat: 51.7167, lng: -1.9667, type: "civitas", founded: 49, pop: "12,000-15,000", desc: "Second largest town in Roman Britain. Capital of Britannia Prima." },
  { id: "calleva", name: "Calleva Atrebatum", modern: "Silchester", lat: 51.3553, lng: -1.0892, type: "civitas", founded: 45, pop: "5,000-9,000", desc: "Tribal capital of the Atrebates. Unique for never being built over." },
  { id: "venta_belgarum", name: "Venta Belgarum", modern: "Winchester", lat: 51.0632, lng: -1.3081, type: "civitas", founded: 50, pop: "5,000-8,000", desc: "Tribal capital of the Belgae." },
  { id: "durovernum", name: "Durovernum Cantiacorum", modern: "Canterbury", lat: 51.2802, lng: 1.0789, type: "civitas", founded: 43, pop: "5,000-8,000", desc: "Tribal capital of the Cantiaci." },
  { id: "noviomagus", name: "Noviomagus Reginorum", modern: "Chichester", lat: 50.8365, lng: -0.7792, type: "civitas", founded: 43, pop: "4,000-6,000", desc: "Tribal capital of the Regini. Fishbourne Palace nearby." },
  { id: "isca_dumnoniorum", name: "Isca Dumnoniorum", modern: "Exeter", lat: 50.7236, lng: -3.5275, type: "civitas", founded: 55, pop: "5,000-8,000", desc: "Former legionary base, became tribal capital of the Dumnonii." },
  { id: "ratae", name: "Ratae Corieltauvorum", modern: "Leicester", lat: 52.6369, lng: -1.1398, type: "civitas", founded: 50, pop: "5,000-8,000", desc: "Tribal capital with notable Jewry Wall bath house remains." },
  { id: "viroconium", name: "Viroconium Cornoviorum", modern: "Wroxeter", lat: 52.6703, lng: -2.6447, type: "civitas", founded: 58, pop: "5,000-8,000", desc: "Fourth largest town. Former legionary base of XIV Gemina." },
  { id: "deva", name: "Deva Victrix", modern: "Chester", lat: 53.1905, lng: -2.8909, type: "legionary", founded: 79, pop: "10,000-15,000", desc: "Legionary fortress of XX Valeria Victrix. Largest amphitheatre in Britain." },
  { id: "isca_silurum", name: "Isca Augusta", modern: "Caerleon", lat: 51.6118, lng: -2.9522, type: "legionary", founded: 75, pop: "5,000-8,000", desc: "Legionary fortress of II Augusta. Well-preserved amphitheatre and baths." },
  { id: "durnovaria", name: "Durnovaria", modern: "Dorchester", lat: 50.7156, lng: -2.4374, type: "civitas", founded: 60, pop: "4,000-6,000", desc: "Tribal capital of the Durotriges." },
  { id: "isurium", name: "Isurium Brigantum", modern: "Aldborough", lat: 54.0885, lng: -1.3859, type: "civitas", founded: 72, pop: "3,000-5,000", desc: "Tribal capital of the Brigantes, the largest British tribe." },
  { id: "petuaria", name: "Petuaria", modern: "Brough-on-Humber", lat: 53.7271, lng: -0.5804, type: "town", founded: 70, pop: "2,000-3,000", desc: "River port and ferry crossing on the Humber." },
  { id: "danum", name: "Danum", modern: "Doncaster", lat: 53.5228, lng: -1.1288, type: "fort", founded: 71, pop: "1,000-2,000", desc: "Fort at crossing of the River Don." },
  { id: "mamucium", name: "Mamucium", modern: "Manchester", lat: 53.4760, lng: -2.2533, type: "fort", founded: 79, pop: "1,000-2,000", desc: "Fort controlling routes through the Pennines." },
  { id: "mancunium", name: "Cataractonium", modern: "Catterick", lat: 54.3784, lng: -1.6306, type: "town", founded: 72, pop: "2,000-4,000", desc: "Important town on Dere Street, bridge over the Swale." },
  { id: "luguvallium", name: "Luguvallium", modern: "Carlisle", lat: 54.8951, lng: -2.9382, type: "fort", founded: 72, pop: "3,000-5,000", desc: "Major fort at western end of Hadrian's Wall corridor." },
  { id: "pons_aelius", name: "Pons Aelius", modern: "Newcastle", lat: 54.9689, lng: -1.6113, type: "fort", founded: 122, pop: "1,000-2,000", desc: "Bridge fort on Hadrian's Wall over the Tyne." },
  { id: "segedunum", name: "Segedunum", modern: "Wallsend", lat: 54.9912, lng: -1.5317, type: "fort", founded: 122, pop: "600-1,000", desc: "Eastern terminus of Hadrian's Wall." },
  { id: "vindolanda", name: "Vindolanda", modern: "Chesterholm", lat: 54.9913, lng: -2.3606, type: "fort", founded: 85, pop: "1,000-2,000", desc: "Famous for preserved wooden writing tablets. Pre-dates Hadrian's Wall." },
  { id: "vercovicium", name: "Vercovicium", modern: "Housesteads", lat: 55.0076, lng: -2.3264, type: "fort", founded: 124, pop: "800-1,000", desc: "Best preserved fort on Hadrian's Wall." },
  { id: "banna", name: "Banna", modern: "Birdoswald", lat: 54.9889, lng: -2.6064, type: "fort", founded: 112, pop: "500-1,000", desc: "Fort on Hadrian's Wall with visible Wall remains." },
  { id: "corstopitum", name: "Corstopitum", modern: "Corbridge", lat: 54.9762, lng: -2.0261, type: "town", founded: 79, pop: "3,000-5,000", desc: "Major supply base south of Hadrian's Wall. Important road junction." },
  { id: "rutupiae", name: "Rutupiae", modern: "Richborough", lat: 51.2942, lng: 1.3256, type: "fort", founded: 43, pop: "2,000-3,000", desc: "Main port of entry. Landing site of Claudian invasion." },
  { id: "dubris", name: "Dubris", modern: "Dover", lat: 51.1279, lng: 1.3134, type: "fort", founded: 43, pop: "2,000-3,000", desc: "Channel port with lighthouse (pharos) still standing." },
  { id: "portus_lemanis", name: "Portus Lemanis", modern: "Lympne", lat: 51.0736, lng: 1.0294, type: "fort", founded: 270, pop: "500-1,000", desc: "Saxon Shore fort guarding the coast." },
  { id: "regulbium", name: "Regulbium", modern: "Reculver", lat: 51.3781, lng: 1.1953, type: "fort", founded: 200, pop: "500-1,000", desc: "Saxon Shore fort on the north Kent coast." },
  { id: "venta_icenorum", name: "Venta Icenorum", modern: "Caistor St Edmund", lat: 52.5893, lng: 1.3195, type: "civitas", founded: 70, pop: "3,000-5,000", desc: "Tribal capital of the Iceni, Boudicca's people." },
  { id: "durobrivae", name: "Durobrivae", modern: "Water Newton", lat: 52.5699, lng: -0.3959, type: "town", founded: 44, pop: "3,000-5,000", desc: "Major pottery production centre. Ermine Street crossing." },
  { id: "lactodorum", name: "Lactodorum", modern: "Towcester", lat: 52.1330, lng: -0.9930, type: "town", founded: 48, pop: "1,000-2,000", desc: "Town on Watling Street." },
  { id: "letocetum", name: "Letocetum", modern: "Wall", lat: 52.6528, lng: -1.8440, type: "mansio", founded: 50, pop: "500-1,000", desc: "Mansio (official rest station) on Watling Street." },
  { id: "pennocrucium", name: "Pennocrucium", modern: "Penkridge", lat: 52.7249, lng: -2.1158, type: "town", founded: 50, pop: "500-1,000", desc: "Settlement on Watling Street." },
  { id: "mediolanum", name: "Mediolanum", modern: "Whitchurch", lat: 52.9689, lng: -2.6832, type: "town", founded: 50, pop: "1,000-2,000", desc: "Town on route to Chester." },
  { id: "bremetennacum", name: "Bremetennacum", modern: "Ribchester", lat: 53.8733, lng: -2.5372, type: "fort", founded: 72, pop: "1,000-2,000", desc: "Cavalry fort on the Ribble. Famous bronze helmet found here." },
  { id: "coccium", name: "Coccium", modern: "Wigan", lat: 53.5450, lng: -2.6325, type: "fort", founded: 80, pop: "500-1,000", desc: "Fort on road from Chester to the north." },
  { id: "moridunum", name: "Moridunum", modern: "Carmarthen", lat: 51.8560, lng: -4.3128, type: "civitas", founded: 75, pop: "2,000-3,000", desc: "Tribal capital of the Demetae. Westernmost significant Roman town." },
  { id: "nidum", name: "Nidum", modern: "Neath", lat: 51.6604, lng: -3.8031, type: "fort", founded: 75, pop: "500-1,000", desc: "Fort in South Wales." },
  { id: "segontium", name: "Segontium", modern: "Caernarfon", lat: 53.1399, lng: -4.2694, type: "fort", founded: 77, pop: "500-1,000", desc: "Fort in northwest Wales controlling the Menai Strait." },
  { id: "derventio", name: "Derventio", modern: "Malton", lat: 54.1344, lng: -0.7967, type: "fort", founded: 72, pop: "1,000-2,000", desc: "Fort controlling route to the coast." },
  { id: "calcaria", name: "Calcaria", modern: "Tadcaster", lat: 53.8836, lng: -1.2636, type: "town", founded: 70, pop: "1,000-2,000", desc: "Town on road between York and the south. Named for limestone." },
  { id: "cambodunum", name: "Cambodunum", modern: "Slack", lat: 53.6358, lng: -1.8681, type: "fort", founded: 79, pop: "500-1,000", desc: "Fort in the Pennines on the road to Manchester." },
  { id: "lagentium", name: "Lagentium", modern: "Castleford", lat: 53.7253, lng: -1.3561, type: "fort", founded: 71, pop: "500-1,000", desc: "Fort at a crossing of the River Aire." },
  { id: "alauna", name: "Alauna", modern: "Maryport", lat: 54.7127, lng: -3.4956, type: "fort", founded: 122, pop: "500-1,000", desc: "Coastal fort extending Hadrian's Wall defences." },
  { id: "arbeia", name: "Arbeia", modern: "South Shields", lat: 54.9970, lng: -1.4320, type: "fort", founded: 129, pop: "600-1,000", desc: "Supply fort at mouth of the Tyne supporting Hadrian's Wall." },
  { id: "coria", name: "Coria", modern: "Corbridge", lat: 54.9762, lng: -2.0261, type: "town", founded: 79, pop: "3,000-5,000", desc: "Major supply depot and road junction south of Hadrian's Wall." },
  { id: "cilurnum", name: "Cilurnum", modern: "Chesters", lat: 55.0237, lng: -2.1347, type: "fort", founded: 124, pop: "500-800", desc: "Cavalry fort on Hadrian's Wall with well-preserved bath house." },
  { id: "aesica", name: "Aesica", modern: "Great Chesters", lat: 55.0000, lng: -2.4500, type: "fort", founded: 128, pop: "500-800", desc: "Fort on Hadrian's Wall." },
  { id: "condercum", name: "Condercum", modern: "Benwell", lat: 54.9750, lng: -1.6750, type: "fort", founded: 122, pop: "500-800", desc: "Fort on Hadrian's Wall with Vallum crossing and temple." },
];
