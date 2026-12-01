/* LEONIDA: editorial objectives, independent of verified game facts. */
(function(root){"use strict";
const translations=Object.freeze({
 "open-gta6:vehicle-spawn-002":"La source indique des avions de chasse dans un hangar de F-16.",
 "open-gta6:standout-vehicle-086":"La source présente cette Maibatsu Penumbra FF comme un hommage à Paul Walker.",
 "open-gta6:standout-vehicle-087":"Une Invetero Coquette rouge de 1964 est signalée à cet emplacement.",
 "open-gta6:standout-vehicle-088":"Une Twinstripe Vigero est signalée à l’extérieur de l’Isla Tropical de Brian.",
 "open-gta6:standout-vehicle-089":"Une Pegassi Tempesta dorée est signalée ici.",
 "open-gta6:weapon-spawn-001":"Un fusil de précision est signalé au sommet de la tour.",
 "open-gta6:weapon-spawn-002":"La source conseille de regarder au milieu de l’épave du navire.",
 "open-gta6:weapon-spawn-003":"Le fusil à pompe légendaire est signalé près de l’épave d’un bateau de contrebandiers.",
 "open-gta6:weapon-spawn-006":"L’arme est signalée dans l’entrepôt derrière le prêteur sur gages.",
 "open-gta6:weapon-spawn-009":"La source signale une invitation à entrer par effraction en haut de l’escalier. Le SMS-01 serait dans une mallette sur la table de la cuisine ; six armes sont signalées dans la maison.",
 "open-gta6:hidden-package-002":"Épave sous-marine vers laquelle le joueur serait envoyé lors d’une mission secondaire de Kenton.",
 "open-gta6:hidden-package-004":"La carte de basketball est signalée à l’intérieur du conteneur.",
 "open-gta6:hidden-package-005":"La carte argentée de Serena est signalée sur le fauteuil La-Z-Boy.",
 "open-gta6:hidden-package-010":"La carte de Cleo est signalée dans un petit entrepôt près d’une rivière, dans la campagne de Leonida.",
 "open-gta6:message-bottle-001":"La bouteille est signalée sur le versant est de la petite colline, au sud de l’île.",
 "open-gta6:gang-compound-001":"Repaire du gang PTT Youngin$ à Southside, Vice City. La source annonce des objets spéciaux et de la contrebande en récompense d’un raid dans le jeu, avec l’édition Ultimate.",
 "open-gta6:bank-001":"Banque Fleeca sur SW 4th Street, Vice Beach. La source annonce un braquage des guichets et un butin de 10 000 à 30 000 $ dans le jeu.",
 "open-gta6:bank-002":"Grande banque avec billets marqués. La source indique l’utilisation d’un brouilleur de dispositif de marquage pour le braquage du coffre dans le jeu, et annonce un butin de 75 000 à 135 000 $.",
 "open-gta6:convenience-store-002":"Supermarché ouvert 24 h/24 et 7 j/7 à Key Lento selon la source.",
 "open-gta6:convenience-store-003":"Épicerie sur El Joven Boulevard, à Southside, Vice City.",
 "open-gta6:golf-001":"Club de golf de Leaf Links, dans le comté de Vice-Dale.",
 "open-gta6:gym-001":"Salle de sport située sur SW 4th Street à Vice Beach.",
 "open-gta6:cinema-001":"Cinéma de Port Gellhorn. La position est estimée à partir des bandes-annonces et captures d’écran.",
 "open-gta6:random-event-001":"La source décrit une créature des marais qui crie, tue un cerf puis s’enfuit dans la forêt en dégageant de la fumée verte.",
 "open-gta6:smash-n-grab-001":"Petite bijouterie d’entrée de gamme. La source indique une sécurité faible et un butin de 1 000 à 10 000 $ dans le jeu."
});
const sourceTexts=Object.freeze({"open-gta6:vehicle-spawn-002":"F-16 Hangar - Grab yourself a fighter jet","open-gta6:standout-vehicle-086":"Paul Walker Maibatsu Penumbra FF","open-gta6:standout-vehicle-087":"At this location you can find a red 1964 Invetero Coquette.","open-gta6:standout-vehicle-088":"Outside of Brian's Isla Tropical is a Twinstripe Vigero.","open-gta6:standout-vehicle-089":"Located here is a gold Pegassi Tempesta.","open-gta6:weapon-spawn-001":"On top of the tower there is an sniper rifle","open-gta6:weapon-spawn-002":"Check the middle of the ship wreck","open-gta6:weapon-spawn-003":"Next to a wrecked smuggler's boat","open-gta6:weapon-spawn-006":"Inside the warehouse behind pawn shop","open-gta6:weapon-spawn-009":"Go up the stairs to get the break-in prompt. The SMS-01 sniper rifle is in a gun case on the kitchen table. The house holds six weapons in all: the AR the gun nut carries, the sniper, a rocket launcher, an MG and two revolvers.","open-gta6:hidden-package-002":"Underwater shipwreck. Player directed here as a part of a side mission for Kenton","open-gta6:hidden-package-004":"Inside the container","open-gta6:hidden-package-005":"Located on the La-Z-Boy chair","open-gta6:hidden-package-010":"Found in a small warehouse besides a river in rural Leonida","open-gta6:message-bottle-001":"On the eastern side of the small hill, on the south part of the island.","open-gta6:gang-compound-001":"The compound of one of Southside Vice City's loudest gangs. Raid it and get away to score special items and contraband. Part of the Ultimate Edition.","open-gta6:bank-001":"A Fleeca bank on SW 4th Street, Vice Beach. Teller robbery; Take value: $10,000 - $30,000","open-gta6:bank-002":"Large bank with marked bills on site. A viable robbery target now that you have a dye pack jammer.; Robbery: Vault; Take value: $75,000 - $135,000","open-gta6:convenience-store-002":"A 24/7 supermarket in Key Lento.","open-gta6:convenience-store-003":"A grocery store on El Joven Boulevard, Southside, Vice City.","open-gta6:golf-001":"A golf club in Leaf Links, Vice-Dale County.","open-gta6:gym-001":"A gym in SW 4th St, Vice Beach.","open-gta6:cinema-001":"A cinema in Port Gellhorn. Its position is estimated from the trailers and screenshots.","open-gta6:random-event-001":"Swamp monster heard screaming and killing a deer then running off into the forest with green smoke coming off it","open-gta6:smash-n-grab-001":"Small, low-end jewelry store with a range of merchandise.; Security: Low; Take value: $1,000 - $10,000"});
const supplements=Object.freeze({
 "open-gta6:food-and-drink-013": {
  "name": "Marbles - Key Lento",
  "kind": "services",
  "area": "Key Lento",
  "text": "Fast-food Marbles dans le secteur de Key Lento. Sa nourriture donne un bonus temporaire aux statistiques ; icône burger bleue sur la carte du jeu.",
  "sourceId": "p86-rest-marbles-key-lento",
  "url": "https://mygta6map.com/fr/",
  "confidence": "low"
 },
 "open-gta6:food-and-drink-017": {
  "name": "Pollo Diablo - Hamlet",
  "kind": "services",
  "area": "Hamlet",
  "text": "Fast-food Pollo Diablo dans le secteur de Hamlet. Sa nourriture donne un bonus temporaire aux statistiques ; icône burger bleue sur la carte du jeu.",
  "sourceId": "p86-rest-pollo-diablo-hamlet",
  "url": "https://mygta6map.com/fr/",
  "confidence": "low"
 },
 "open-gta6:food-and-drink-028": {
  "name": "Taco Bomb - Waning Sands",
  "kind": "services",
  "area": "Waning Sands",
  "text": "Fast-food Taco Bomb dans le secteur de Waning Sands. Sa nourriture donne un bonus temporaire aux statistiques ; icône burger bleue sur la carte du jeu.",
  "sourceId": "p86-rest-taco-bomb-waning-sands",
  "url": "https://mygta6map.com/fr/",
  "confidence": "low"
 },
 "open-gta6:food-and-drink-029": {
  "name": "Pollo Diablo - Waning Sands",
  "kind": "services",
  "area": "Waning Sands",
  "text": "Fast-food Pollo Diablo dans le secteur de Waning Sands. Sa nourriture donne un bonus temporaire aux statistiques ; icône burger bleue sur la carte du jeu.",
  "sourceId": "p86-rest-pollo-diablo-waning-sands",
  "url": "https://mygta6map.com/fr/",
  "confidence": "low"
 },
 "open-gta6:food-and-drink-031": {
  "name": "Marbles - Ambrosia",
  "kind": "services",
  "area": "Ambrosia",
  "text": "Fast-food Marbles dans le secteur de Ambrosia. Sa nourriture donne un bonus temporaire aux statistiques ; icône burger bleue sur la carte du jeu.",
  "sourceId": "p86-rest-marbles-ambrosia",
  "url": "https://mygta6map.com/fr/",
  "confidence": "low"
 },
 "open-gta6:vehicle-spawn-010": {
  "name": "Pfister Neon",
  "kind": "vehicles",
  "area": "Capri",
  "text": "Parking, public car parks, Capri. Signalée dans les parkings publics de Capri.",
  "sourceId": "v88r-pfister-neon",
  "url": "https://mygta6map.com/fr/vehicules/",
  "confidence": "low"
 },
 "open-gta6:standout-vehicle-088": {
  "name": "Twinstripe Vigero",
  "kind": "vehicles",
  "area": "Key Lento",
  "text": "Box fermé, Brian's Lockup, Key Lento. Véhicule Standout unique. Une seule source pour l’instant. (série : Street Racer)",
  "sourceId": "v88r-std-twinstripe-vigero",
  "url": "https://mygta6map.com/fr/vehicules/",
  "confidence": "low"
 },
 "open-gta6:phone-store-002": {
  "name": "Game Horde",
  "kind": "services",
  "area": "Port Gellhorn",
  "text": "Électronique « Game Horde », secteur au nord de Port Gellhorn. Seul le quartier est publié : le point indique la zone, pas la porte d’entrée.",
  "sourceId": "p86-electronics-game-horde-north-of-port-gellhorn",
  "url": "https://mygta6map.com/fr/",
  "confidence": "low"
 },
 "open-gta6:clothing-046": {
  "name": "Key Lento Kahuna",
  "kind": "services",
  "area": "Key Lento",
  "text": "Key Lento Kahuna — souvenirs & maillots, Key Lento, Mariana County.",
  "sourceId": "c88-key-lento-kahuna-key-lento",
  "url": "https://mygta6map.com/fr/tenues/magasins/#key-lento-kahuna",
  "confidence": "medium"
 },
 "open-gta6:clothing-005": {
  "name": "Lost Mines Souvenirs",
  "kind": "services",
  "area": "Capri",
  "text": "Lost Mines Souvenirs — souvenirs & maillots, Capri, Mariana County.",
  "sourceId": "c88-lost-mines-souvenirs-capri",
  "url": "https://mygta6map.com/fr/tenues/magasins/#lost-mines-souvenirs",
  "confidence": "medium"
 },
 "gtadb:L1229": {
  "name": "Larry's Lagoon",
  "kind": "services",
  "area": "Ocean Beach, Vice Beach",
  "text": "Larry's Lagoon — souvenirs & maillots, Vice Beach, Vice-Dale County. Même rue que Waves, Gifts A GoGo et Beach Please.",
  "sourceId": "c88-larrys-lagoon-vice-beach",
  "url": "https://mygta6map.com/fr/tenues/magasins/#larrys-lagoon",
  "confidence": "medium"
 },
 "open-gta6:clothing-063": {
  "name": "Waves",
  "kind": "services",
  "area": "Vice Beach",
  "text": "Waves — souvenirs & maillots, Vice Beach, Vice-Dale County.",
  "sourceId": "c88-waves-vice-beach",
  "url": "https://mygta6map.com/fr/tenues/magasins/#waves",
  "confidence": "medium"
 },
 "open-gta6:clothing-064": {
  "name": "Gifts A GoGo",
  "kind": "services",
  "area": "Vice Beach",
  "text": "Gifts A GoGo — souvenirs & maillots, Vice Beach, Vice-Dale County.",
  "sourceId": "c88-gifts-a-gogo-vice-beach",
  "url": "https://mygta6map.com/fr/tenues/magasins/#gifts-a-gogo",
  "confidence": "medium"
 },
 "open-gta6:clothing-066": {
  "name": "Nifty Threads Island Wear",
  "kind": "services",
  "area": "Key Lento",
  "text": "Nifty Threads Island Wear — friperie, Key Lento, Mariana County.",
  "sourceId": "c88-nifty-threads-island-wear-key-lento",
  "url": "https://mygta6map.com/fr/tenues/magasins/#nifty-threads-island-wear",
  "confidence": "medium"
 },
 "open-gta6:clothing-067": {
  "name": "Hamlet Thrift",
  "kind": "services",
  "area": "Hamlet",
  "text": "Hamlet Thrift — friperie, Hamlet, Vice-Dale County.",
  "sourceId": "c88-hamlet-thrift-hamlet",
  "url": "https://mygta6map.com/fr/tenues/magasins/#hamlet-thrift",
  "confidence": "medium"
 },
 "gtadb:L703": {
  "name": "Aline's Thrift Store",
  "kind": "services",
  "area": "La Perle, Vice City",
  "text": "Aline's Thrift Store — friperie, La Perle, Vice-Dale County.",
  "sourceId": "c88-alines-thrift-store-la-perle",
  "url": "https://mygta6map.com/fr/tenues/magasins/#alines-thrift-store",
  "confidence": "medium"
 },
 "open-gta6:footwear-001": {
  "name": "Flip Flop House",
  "kind": "services",
  "area": "Key Lento",
  "text": "Flip Flop House — chaussures, Key Lento, Mariana County.",
  "sourceId": "c88-flip-flop-house-key-lento",
  "url": "https://mygta6map.com/fr/tenues/magasins/#flip-flop-house",
  "confidence": "medium"
 },
 "open-gta6:haircut-004": {
  "name": "Barnacle Beauties",
  "kind": "services",
  "area": "Key Lento",
  "text": "Barnacle Beauties — coiffeurs & instituts, Key Lento, Mariana County. Salon unisexe.",
  "sourceId": "c88-barnacle-beauties-key-lento",
  "url": "https://mygta6map.com/fr/tenues/coiffeurs-tatoueurs/#barnacle-beauties",
  "confidence": "medium"
 },
 "open-gta6:haircut-005": {
  "name": "Lori Scott Hair & Beauty",
  "kind": "services",
  "area": "Watson Bay",
  "text": "Lori Scott Hair & Beauty — coiffeurs & instituts, Watson Bay, Mariana County. Salon unisexe.",
  "sourceId": "c88-lori-scott-hair-beauty-watson-bay",
  "url": "https://mygta6map.com/fr/tenues/coiffeurs-tatoueurs/#lori-scott-hair-beauty",
  "confidence": "medium"
 },
 "open-gta6:haircut-006": {
  "name": "Hair By Clair",
  "kind": "services",
  "area": "Capri",
  "text": "Hair By Clair — coiffeurs & instituts, Capri, Mariana County. Institut de beauté haut de gamme.",
  "sourceId": "c88-hair-by-clair-capri",
  "url": "https://mygta6map.com/fr/tenues/coiffeurs-tatoueurs/#hair-by-clair",
  "confidence": "medium"
 },
 "open-gta6:haircut-017": {
  "name": "Pearl House Hair Salon",
  "kind": "services",
  "area": "Port Gellhorn",
  "text": "Pearl House Hair Salon — coiffeurs & instituts, Port Gellhorn, Kelly County. Salon unisexe.",
  "sourceId": "c88-pearl-house-hair-salon-port-gellhorn",
  "url": "https://mygta6map.com/fr/tenues/coiffeurs-tatoueurs/#pearl-house-hair-salon",
  "confidence": "medium"
 },
 "open-gta6:haircut-018": {
  "name": "Captain Starlings Barber Shop",
  "kind": "services",
  "area": "Ambrosia",
  "text": "Captain Starlings Barber Shop — coiffeurs & instituts, Ambrosia, Kelly County. Salon unisexe.",
  "sourceId": "c88-captain-starlings-barber-shop-ambrosia",
  "url": "https://mygta6map.com/fr/tenues/coiffeurs-tatoueurs/#captain-starlings-barber-shop",
  "confidence": "medium"
 },
 "open-gta6:tattoo-002": {
  "name": "The Inked Mermaid",
  "kind": "services",
  "area": "Key Lento",
  "text": "The Inked Mermaid — tatoueurs, Key Lento, Mariana County. American Traditional. 65 tatouages et 7 piercings, de 50 $ à 8 120 $. Seul studio du comté de Mariana.",
  "sourceId": "c88-the-inked-mermaid-key-lento",
  "url": "https://mygta6map.com/fr/tenues/coiffeurs-tatoueurs/#the-inked-mermaid",
  "confidence": "medium"
 },
 "open-gta6:tattoo-003": {
  "name": "Layin’ Ink",
  "kind": "services",
  "area": "Hamlet",
  "text": "Layin' Ink — tatoueurs, Hamlet, Vice-Dale County. Black & Gray. 14 tatouages, de 450 $ à 7 560 $.",
  "sourceId": "c88-layin-ink-hamlet",
  "url": "https://mygta6map.com/fr/tenues/coiffeurs-tatoueurs/#layin-ink",
  "confidence": "medium"
 },
 "open-gta6:tattoo-010": {
  "name": "Blood Sugar Tattoo",
  "kind": "services",
  "area": "Ambrosia",
  "text": "Blood Sugar Tattoo — tatoueurs, Ambrosia, Kelly County. Lettering. 8 tatouages, de 130 $ à 4 220 $.",
  "sourceId": "c88-blood-sugar-tattoo-ambrosia",
  "url": "https://mygta6map.com/fr/tenues/coiffeurs-tatoueurs/#blood-sugar-tattoo",
  "confidence": "medium"
 }
});
const actions={vehicles:"Repérer le véhicule et vérifier s’il est disponible",weapons:"Localiser l’arme et vérifier si elle est récupérable",collection:"Retrouver l’objet de collection et vérifier son obtention",money:"Vérifier le gain annoncé et ses conditions dans le jeu",secrets:"Examiner le repère et vérifier le secret signalé",activities:"Identifier l’activité et vérifier ses conditions d’accès",services:"Localiser le service et vérifier son accessibilité",transport:"Identifier le point de transport",explore:"Explorer le lieu et relever ses particularités",geography:"Identifier le repère pour s’orienter",lodging:"Localiser le lieu et vérifier son accessibilité",buildings:"Identifier le bâtiment",infrastructure:"Repérer l’infrastructure",public:"Localiser le lieu public"};
const specific={card:"Retrouver la carte de collection",bottle:"Retrouver la bouteille et son message",meteorite:"Repérer le fragment de météorite",treasure:"Examiner le point de trésor signalé",mural:"Identifier la fresque ou le motif signalé",magazine:"Retrouver le magazine",streetart:"Identifier l’œuvre de rue",race:"Vérifier l’accès à l’épreuve",bridge:"Identifier le passage sous le pont signalé",stunt:"Vérifier le point de cascade signalé",fishing:"Repérer le lieu de pêche",hunting:"Repérer la zone de chasse",shop:"Identifier le commerce et ses services",safehouse:"Vérifier si la planque est accessible",food:"Localiser le point de restauration"};
function guide(p,nearby,config,done){
 const french=typeof p.description_fr==="string"&&p.description_fr.trim()||(sourceTexts[p.id]===p.description?translations[p.id]:"")||"";
 const original=typeof p.description==="string"?p.description.trim():"";
 const area=p.area?" — "+p.area:"";
 const type=nearby?.types?.[p.kind]||p.kind||"Point d’intérêt";
 const objective=((Object.hasOwn(specific,p.type)?specific[p.type]:null)||(Object.hasOwn(actions,p.kind)?actions[p.kind]:null)||"Identifier le point signalé")+" : "+p.name+area+".";
 const access=nearby?.availability?.(p,config||{})||{state:"unknown",reason:"Prérequis non documentés."};
 const extra=supplements[p.id];
 const supplement=extra&&extra.name===p.name&&extra.kind===p.kind&&extra.area===p.area?extra:null;
 return {supplement,objective,objectiveStatus:done?"Terminé dans ta partie":access.state==="locked"?"Prérequis non satisfaits":access.state==="missable"?"Disponibilité à vérifier":"À vérifier en jeu",french,original,summary:p.name+area+". Catégorie : "+type+".",access};
}
const api={guide,translations,supplements};if(typeof module!=="undefined"&&module.exports)module.exports=api;else root.LeonidaGuide=api;
})(typeof globalThis!=="undefined"?globalThis:this);
