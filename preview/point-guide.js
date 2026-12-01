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
const batch001=Object.freeze({
 "open-gta6:standout-vehicle-090": [
  "Located here is a Pegassi Gold Rush Tempesta.",
  "Une Pegassi Gold Rush Tempesta est signalée ici."
 ],
 "open-gta6:standout-vehicle-091": [
  "Unique Declasse Akane in Anime wrap",
  "Declasse Akane unique avec une décoration inspirée des animés."
 ],
 "open-gta6:standout-vehicle-092": [
  "Toyota AE 86 in colector condition",
  "Toyota AE 86 en état de collection."
 ],
 "open-gta6:standout-vehicle-095": [
  "Shyster Flower Child Woodland",
  "Shyster Flower Child Woodland."
 ],
 "open-gta6:standout-vehicle-096": [
  "Orange barn find Gauntlet.",
  "Gauntlet orange à découvrir dans une grange."
 ],
 "open-gta6:standout-vehicle-098": [
  "Parked in Key Lento.",
  "Stationné à Key Lento."
 ],
 "open-gta6:standout-vehicle-099": [
  "Black Phoenix with a gold firebird on the hood.",
  "Phoenix noire ornée d’un oiseau de feu doré sur le capot."
 ],
 "open-gta6:standout-vehicle-100": [
  "Parked inside the garage behind the gas station.",
  "Stationné dans le garage derrière la station-service."
 ],
 "open-gta6:standout-vehicle-101": [
  "Cheetah with a custom livery and the POUNCE number plate.",
  "Cheetah avec une livrée personnalisée et la plaque POUNCE."
 ],
 "open-gta6:standout-vehicle-102": [
  "Purple Infernus around the side of the building.",
  "Infernus violette sur le côté du bâtiment."
 ],
 "open-gta6:standout-vehicle-103": [
  "In the junkyard.",
  "Dans la casse automobile."
 ],
 "open-gta6:standout-vehicle-104": [
  "Parked out front of the milk bar.",
  "Stationné devant le milk-bar."
 ],
 "open-gta6:standout-vehicle-105": [
  "A racing-style Rebel found in the barn.",
  "Rebel de style course signalé dans la grange."
 ],
 "open-gta6:standout-vehicle-106": [
  "A variant of the Principe Lectro, in Emilio's garage.",
  "Variante de la Principe Lectro dans le garage d’Emilio."
 ],
 "open-gta6:standout-vehicle-107": [
  "In the garage downstairs. The code for the back door of the garage is on the photos upstairs.",
  "Dans le garage au niveau inférieur. Le code de la porte arrière du garage figure sur les photos à l’étage."
 ],
 "open-gta6:standout-vehicle-108": [
  "Parked at the Gator Shack.",
  "Stationné au Gator Shack."
 ],
 "open-gta6:standout-vehicle-109": [
  "Graffiti version.",
  "Version décorée de graffitis."
 ],
 "open-gta6:standout-vehicle-110": [
  "In the garage.",
  "Dans le garage."
 ],
 "open-gta6:standout-vehicle-111": [
  "Flame-painted Mallard plane in the hangar.",
  "Avion Mallard décoré de flammes dans le hangar."
 ],
 "open-gta6:standout-vehicle-112": [
  "Vanessa's pink Pfister Growler can be unlocked here, and the garage it is in becomes yours.",
  "La Pfister Growler rose de Vanessa peut être débloquée ici ; son garage devient alors le tien, selon la source."
 ],
 "open-gta6:standout-vehicle-114": [
  "Parked in the alley with the murals.",
  "Stationné dans la ruelle ornée de fresques."
 ],
 "open-gta6:standout-vehicle-115": [
  "In front of the house covered in paint.",
  "Devant la maison couverte de peinture."
 ],
 "open-gta6:standout-vehicle-116": [
  "Drift-spec Elegy in the garage.",
  "Elegy préparée pour le drift dans le garage."
 ],
 "open-gta6:standout-vehicle-117": [
  "Off-road pickup with a US-flag paint job, a barbecue and camping gear in the bed.",
  "Pick-up tout-terrain peint aux couleurs du drapeau américain, avec barbecue et matériel de camping dans la benne."
 ],
 "open-gta6:standout-vehicle-118": [
  "Off-road 1990s classic on big wheels (like a mini monster truck), white with black stripes.",
  "Classique tout-terrain des années 1990, blanc à bandes noires et grandes roues, rappelant un mini monster truck."
 ],
 "open-gta6:standout-vehicle-119": [
  "In the garage.",
  "Dans le garage."
 ],
 "open-gta6:standout-vehicle-120": [
  "Green hatchback stripped down to the body, drivable, off-road modified.",
  "Citadine verte à carrosserie dépouillée, roulante et modifiée pour le tout-terrain."
 ],
 "open-gta6:standout-vehicle-121": [
  "A unique teal vintage hot rod with black flame decals, from the DriveShaft Famous set.",
  "Hot rod vintage unique bleu-vert avec motifs de flammes noires, de la série DriveShaft Famous."
 ],
 "open-gta6:standout-vehicle-122": [
  "A mobility scooter.",
  "Scooter de mobilité."
 ],
 "open-gta6:standout-vehicle-126": [
  "In the garage.",
  "Dans le garage."
 ],
 "open-gta6:standout-vehicle-130": [
  "In the garage.",
  "Dans le garage."
 ],
 "open-gta6:standout-vehicle-144": [
  "In the garage.",
  "Dans le garage."
 ],
 "open-gta6:standout-vehicle-145": [
  "In the garage.",
  "Dans le garage."
 ],
 "open-gta6:standout-vehicle-153": [
  "Set: Mudder; One-off Vapid Marshall with a vibrant custom livery, discovered in a barn in Mount Kalaga National Park.",
  "Série : Mudder ; Vapid Marshall unique à la livrée personnalisée colorée, découvert dans une grange du parc national du mont Kalaga."
 ],
 "open-gta6:standout-vehicle-167": [
  "Set: Mudder; One-off Vapid Marshall with a vibrant custom livery, discovered in a barn in Mount Kalaga National Park.",
  "Série : Mudder ; Vapid Marshall unique à la livrée personnalisée colorée, découvert dans une grange du parc national du mont Kalaga."
 ],
 "open-gta6:standout-vehicle-171": [
  "Set: Leonida Man; Well-used '78 Osprey Journey showing signs of sexual adventure. Found at an RV park in Watson Bay.",
  "Série : Leonida Man ; Osprey Journey de 1978 bien usé, portant des traces de rencontres intimes. Signalé dans un parc de camping-cars à Watson Bay."
 ],
 "open-gta6:standout-vehicle-212": [
  "Set: Ultra-Luxe",
  "Série : Ultra-Luxe"
 ],
 "open-gta6:standout-vehicle-259": [
  "Set: Ripped & Shredded",
  "Série : Ripped & Shredded"
 ],
 "open-gta6:standout-vehicle-260": [
  "Set: Patriot",
  "Série : Patriot"
 ],
 "open-gta6:standout-vehicle-261": [
  "Set: Retro",
  "Série : Retro"
 ],
 "open-gta6:standout-vehicle-262": [
  "Set: Retro",
  "Série : Retro"
 ],
 "open-gta6:standout-vehicle-263": [
  "Set: All-Terrain",
  "Série : All-Terrain"
 ],
 "open-gta6:standout-vehicle-268": [
  "Set: Ultra-Luxe",
  "Série : Ultra-Luxe"
 ],
 "open-gta6:standout-vehicle-276": [
  "Set: Mudder",
  "Série : Mudder"
 ],
 "open-gta6:standout-vehicle-277": [
  "Set: Leonida Man; Well-used '78 Osprey Journey showing signs of sexual adventure. Found at an RV park in Watson Bay.",
  "Série : Leonida Man ; Osprey Journey de 1978 bien usé, portant des traces de rencontres intimes. Signalé dans un parc de camping-cars à Watson Bay."
 ],
 "open-gta6:standout-vehicle-283": [
  "Set: Mudder; One-off Vapid Marshall with a vibrant custom livery, discovered in a barn in Mount Kalaga National Park.",
  "Série : Mudder ; Vapid Marshall unique à la livrée personnalisée colorée, découvert dans une grange du parc national du mont Kalaga."
 ],
 "open-gta6:vehicle-spawn-005": [
  "Hidden by a garage and bushes.",
  "Dissimulé près d’un garage et de buissons."
 ],
 "open-gta6:vehicle-spawn-007": [
  "Randy´s request vehicle spawn point",
  "Point d’apparition du véhicule demandé par Randy."
 ],
 "open-gta6:vehicle-spawn-009": [
  "Nice Western Sovereign 107 hidden behind a locked gate of Canoes and Kayaks rental.",
  "Western Sovereign 107 dissimulée derrière le portail fermé du loueur de canoës et kayaks."
 ],
 "open-gta6:vehicle-spawn-010": [
  "Orange Pfister Neon parked in the driveway of this house.",
  "Pfister Neon orange stationnée dans l’allée de cette maison."
 ],
 "open-gta6:vehicle-spawn-011": [
  "Parked near the cabin.",
  "Stationné près de la cabane."
 ],
 "open-gta6:vehicle-spawn-012": [
  "On the shore, next to a couple sitting by a fire.",
  "Sur le rivage, près d’un couple assis autour d’un feu."
 ],
 "open-gta6:vehicle-spawn-013": [
  "Classic convertible just outside the barn with the Karin Cheshire Rebel.",
  "Cabriolet classique juste à l’extérieur de la grange où se trouve le Karin Cheshire Rebel."
 ],
 "open-gta6:vehicle-spawn-014": [
  "On the roof of the hospital.",
  "Sur le toit de l’hôpital."
 ],
 "open-gta6:vehicle-spawn-017": [
  "At the Port Gellhorn raceway, between the stands.",
  "Sur le circuit de Port Gellhorn, entre les tribunes."
 ],
 "open-gta6:vehicle-spawn-018": [
  "Tempesta with the off-road kit.",
  "Tempesta équipée du kit tout-terrain."
 ],
 "open-gta6:vehicle-spawn-024": [
  "Guaranteed Tempesta spawn: if it is not here, save and reload until it appears.",
  "La source annonce un point d’apparition garanti de la Tempesta : si elle est absente, sauvegarde puis recharge jusqu’à son apparition."
 ],
 "open-gta6:vehicle-spawn-033": [
  "A Bombora S23 CCS boat.",
  "Un bateau Bombora S23 CCS."
 ],
 "open-gta6:vehicle-spawn-034": [
  "A Bombora S23 CCS boat.",
  "Un bateau Bombora S23 CCS."
 ],
 "open-gta6:vehicle-spawn-061": [
  "In the garage.",
  "Dans le garage."
 ],
 "open-gta6:vehicle-spawn-121": [
  "In the garage.",
  "Dans le garage."
 ],
 "open-gta6:vehicle-spawn-123": [
  "In the garage.",
  "Dans le garage."
 ],
 "open-gta6:vehicle-spawn-139": [
  "In the garage.",
  "Dans le garage."
 ],
 "open-gta6:weapon-spawn-010": [
  "Inside a crate in the large block enclosure.",
  "Dans une caisse à l’intérieur du grand enclos en blocs."
 ],
 "open-gta6:weapon-spawn-011": [
  "At the top of the tower, in a corner.",
  "Au sommet de la tour, dans un coin."
 ],
 "open-gta6:weapon-spawn-014": [
  "In the main building connected to the pier.",
  "Dans le bâtiment principal relié à la jetée."
 ],
 "open-gta6:weapon-spawn-015": [
  "Behind a door.",
  "Derrière une porte."
 ],
 "open-gta6:weapon-spawn-016": [
  "You get this rifle after the random event with the two hunters, once you've dropped the injured hunter at the hospital.",
  "Le fusil est obtenu après l’événement aléatoire des deux chasseurs, une fois le chasseur blessé déposé à l’hôpital, selon la source."
 ],
 "open-gta6:weapon-spawn-017": [
  "Assault rifle sitting on top of 55 gallon drum",
  "Fusil d’assaut posé sur un fût de 55 gallons."
 ],
 "open-gta6:weapon-spawn-018": [
  "In the enterable low-level garage, there's a bag with golf clubs. You can choose 1 of 4 different types",
  "Dans le garage accessible au niveau inférieur, un sac contient des clubs de golf : quatre types sont proposés, dont un peut être choisi."
 ],
 "open-gta6:weapon-spawn-027": [
  "Leaning on the railing of a wooden deck by the beach, next to a collectible card.",
  "Appuyé contre la rambarde d’une terrasse en bois près de la plage, à côté d’une carte à collectionner."
 ],
 "open-gta6:weapon-spawn-028": [
  "Inside the trailer with all the antennas.",
  "Dans la caravane équipée de nombreuses antennes."
 ],
 "open-gta6:weapon-spawn-029": [
  "Grenade launcher pickup in the alley behind the shops.",
  "Lance-grenades signalé dans la ruelle derrière les commerces."
 ],
 "open-gta6:weapon-spawn-030": [
  "On the roof of the tower in Ambrosia, next to the Immigrantasma (Blue) card.",
  "Sur le toit de la tour à Ambrosia, près de la carte Immigrantasma bleue."
 ],
 "open-gta6:weapon-spawn-031": [
  "Compact pistol on the roof of the 247 store in Key Lento.",
  "Pistolet compact sur le toit du magasin 247 à Key Lento."
 ],
 "open-gta6:weapon-spawn-032": [
  "Near the seaplane, on top of the small building to the right of the water tank (facing the water).",
  "Près de l’hydravion, sur le petit bâtiment à droite du réservoir d’eau, en regardant vers l’eau."
 ],
 "open-gta6:weapon-spawn-033": [
  "Unique bat. Pick it up next to the red mesh cage near Dino Golf.",
  "Batte unique à récupérer près de la cage grillagée rouge, à proximité de Dino Golf."
 ],
 "open-gta6:weapon-spawn-034": [
  "Assault rifle pickup.",
  "Fusil d’assaut à récupérer."
 ],
 "open-gta6:weapon-spawn-035": [
  "Inside the derailed train.",
  "Dans le train déraillé."
 ],
 "open-gta6:weapon-spawn-036": [
  "On top of the hay bales.",
  "Sur les bottes de foin."
 ],
 "open-gta6:weapon-spawn-037": [
  "Unique weapon at the back of the garage.",
  "Arme unique au fond du garage."
 ],
 "open-gta6:weapon-spawn-039": [
  "Underwater. Look for floating debris and dive straight down to the sunken boat. The weapon is under the boat.",
  "Sous l’eau : repère les débris flottants puis plonge vers le bateau coulé. L’arme est signalée sous celui-ci."
 ],
 "open-gta6:weapon-spawn-040": [
  "At the shipwreck in the Featherstone Islands: in one of the crates on the beach.",
  "À l’épave des Featherstone Islands, dans l’une des caisses sur la plage."
 ],
 "open-gta6:weapon-spawn-042": [
  "In a crate inside the warehouse.",
  "Dans une caisse à l’intérieur de l’entrepôt."
 ],
 "open-gta6:weapon-spawn-043": [
  "In the crate.",
  "Dans la caisse."
 ],
 "open-gta6:weapon-spawn-044": [
  "On a crate in the fence's yard.",
  "Sur une caisse dans la cour du receleur."
 ],
 "open-gta6:weapon-spawn-046": [
  "Inside the last open train car, in a wooden box.",
  "Dans le dernier wagon ouvert, à l’intérieur d’une caisse en bois."
 ],
 "open-gta6:weapon-spawn-048": [
  "On the top floor, near the safe.",
  "Au dernier étage, près du coffre."
 ],
 "open-gta6:weapon-spawn-049": [
  "In a chest full of Molotovs.",
  "Dans un coffre rempli de cocktails Molotov."
 ],
 "open-gta6:weapon-spawn-053": [
  "In a crate you can break open.",
  "Dans une caisse que l’on peut briser dans le jeu."
 ],
 "open-gta6:weapon-spawn-055": [
  "Revolver. On the floor of a wrecked cabin in the middle of the Pelican Valley swamp.",
  "Revolver au sol dans une cabane en ruine au milieu du marais de Pelican Valley."
 ],
 "open-gta6:weapon-spawn-056": [
  "Contents may vary: a member found a shotgun in it.",
  "Le contenu peut varier : un membre indique y avoir trouvé un fusil à pompe."
 ],
 "open-gta6:ahol-street-art-052": [
  "Ocean Beach.",
  "Ocean Beach."
 ],
 "open-gta6:ahol-street-art-084": [
  "Ocean Beach.",
  "Ocean Beach."
 ],
 "open-gta6:card-americas-next-top-hooker-013": [
  "At the top of the tower.",
  "Au sommet de la tour."
 ],
 "open-gta6:card-backyard-wrestling-014": [
  "In the bedroom of the trailer.",
  "Dans la chambre de la caravane."
 ],
 "open-gta6:card-backyard-wrestling-015": [
  "On the roof.",
  "Sur le toit."
 ],
 "open-gta6:card-ed-comics-004": [
  "In the bedroom of the trailer.",
  "Dans la chambre de la caravane."
 ],
 "open-gta6:card-ed-comics-007": [
  "In the shed.",
  "Dans la remise."
 ],
 "open-gta6:card-ed-comics-014": [
  "In the trailer.",
  "Dans la caravane."
 ],
 "open-gta6:card-legends-of-ratface-012": [
  "In the garage.",
  "Dans le garage."
 ],
 "open-gta6:card-liberty-city-penetrators-009": [
  "In the garage.",
  "Dans le garage."
 ],
 "open-gta6:card-liberty-city-penetrators-011": [
  "In a yellow box.",
  "Dans une boîte jaune."
 ],
 "open-gta6:card-liberty-city-swingers-011": [
  "In the garage.",
  "Dans le garage."
 ],
 "open-gta6:card-los-santos-corkers-017": [
  "In the garage.",
  "Dans le garage."
 ],
 "open-gta6:card-los-santos-panic-012": [
  "In the garage.",
  "Dans le garage."
 ],
 "open-gta6:card-los-santos-panic-014": [
  "On the rooftop.",
  "Sur le toit."
 ],
 "open-gta6:card-los-santos-pounders-014": [
  "In the upstairs bedroom.",
  "Dans la chambre à l’étage."
 ],
 "open-gta6:card-right-wing-001": [
  "At the top of the tower, in a corner.",
  "Au sommet de la tour, dans un coin."
 ],
 "open-gta6:card-right-wing-013": [
  "On the table.",
  "Sur la table."
 ],
 "open-gta6:card-right-wing-019": [
  "On the roof.",
  "Sur le toit."
 ],
 "open-gta6:card-right-wing-021": [
  "In the garage.",
  "Dans le garage."
 ],
 "open-gta6:card-vice-city-club-de-futbol-012": [
  "In the garage.",
  "Dans le garage."
 ],
 "open-gta6:card-vice-city-club-de-futbol-014": [
  "In the garage.",
  "Dans le garage."
 ],
 "open-gta6:card-vice-city-flamingos-019": [
  "At the top of the radio tower.",
  "Au sommet de la tour radio."
 ],
 "open-gta6:card-vice-city-manatees-004": [
  "In a yellow box.",
  "Dans une boîte jaune."
 ],
 "open-gta6:card-vice-city-narcos-005": [
  "On top of the building",
  "Sur le toit du bâtiment."
 ],
 "open-gta6:cocaine-flamingo-011": [
  "In front of the house.",
  "Devant la maison."
 ],
 "open-gta6:cocaine-flamingo-012": [
  "In front of the house.",
  "Devant la maison."
 ],
 "open-gta6:collectible-card-115": [
  "On the roof of the gas station.",
  "Sur le toit de la station-service."
 ],
 "open-gta6:hidden-package-045": [
  "On the rooftop.",
  "Sur le toit."
 ],
 "open-gta6:hidden-package-053": [
  "On the roof of the gas station.",
  "Sur le toit de la station-service."
 ],
 "open-gta6:hidden-package-054": [
  "Under the dock.",
  "Sous le quai."
 ],
 "open-gta6:hidden-package-077": [
  "In the garage.",
  "Dans le garage."
 ],
 "open-gta6:hidden-package-092": [
  "In the house.",
  "Dans la maison."
 ],
 "open-gta6:hidden-package-150": [
  "In front of the house.",
  "Devant la maison."
 ],
 "open-gta6:hidden-package-164": [
  "In front of the house.",
  "Devant la maison."
 ],
 "open-gta6:hidden-package-199": [
  "On the table.",
  "Sur la table."
 ],
 "open-gta6:luxury-watch-016": [
  "In the upstairs bedroom.",
  "Dans la chambre à l’étage."
 ],
 "open-gta6:magazine-037": [
  "In the grocery store at the entrance",
  "Dans l’épicerie, à l’entrée."
 ],
 "open-gta6:magazine-038": [
  "In the grocery store at the entrance",
  "Dans l’épicerie, à l’entrée."
 ],
 "open-gta6:magazine-062": [
  "Under the bridge.",
  "Sous le pont."
 ],
 "open-gta6:meteorite-015": [
  "Under the bridge.",
  "Sous le pont."
 ],
 "open-gta6:meteorite-034": [
  "Under the dock.",
  "Sous le quai."
 ],
 "open-gta6:meteorite-054": [
  "On the beach.",
  "Sur la plage."
 ],
 "open-gta6:meteorite-100": [
  "Under the bridge.",
  "Sous le pont."
 ],
 "open-gta6:meteorite-102": [
  "Under the bridge.",
  "Sous le pont."
 ],
 "open-gta6:treasure-004": [
  "Contains 6 artifacts. Unlocked after completing Kenton's first three requests and checking in with him. In shallow water: you can see the wreck from above.",
  "Contient six artefacts. Débloqué après les trois premières demandes de Kenton et un retour auprès de lui. En eau peu profonde : l’épave est visible depuis la surface."
 ],
 "open-gta6:treasure-005": [
  "Contains 6 artifacts. Unlocked after completing Kenton's first three requests and checking in with him. In shallow water: you can see the wreck from above.",
  "Contient six artefacts. Débloqué après les trois premières demandes de Kenton et un retour auprès de lui. En eau peu profonde : l’épave est visible depuis la surface."
 ],
 "open-gta6:waink-curiosity-045": [
  "Scan it with WAiNK.",
  "Scanne le repère avec WAiNK."
 ],
 "open-gta6:waink-curiosity-049": [
  "Scan it with the WAiNK app (a path tag, not a real manhole cover).",
  "Scanne le repère avec l’application WAiNK (il s’agit d’un marqueur de chemin, pas d’une véritable plaque d’égout)."
 ],
 "open-gta6:waink-curiosity-050": [
  "Scan it with the WAiNK app (a path tag, not a real manhole cover).",
  "Scanne le repère avec l’application WAiNK (il s’agit d’un marqueur de chemin, pas d’une véritable plaque d’égout)."
 ],
 "open-gta6:waink-curiosity-051": [
  "Scan it with the WAiNK app (a path tag, not a real manhole cover).",
  "Scanne le repère avec l’application WAiNK (il s’agit d’un marqueur de chemin, pas d’une véritable plaque d’égout)."
 ],
 "open-gta6:waink-curiosity-052": [
  "Scan it with the WAiNK app (a path tag, not a real manhole cover).",
  "Scanne le repère avec l’application WAiNK (il s’agit d’un marqueur de chemin, pas d’une véritable plaque d’égout)."
 ],
 "open-gta6:waink-curiosity-053": [
  "Scan it with the WAiNK app (a path tag, not a real manhole cover).",
  "Scanne le repère avec l’application WAiNK (il s’agit d’un marqueur de chemin, pas d’une véritable plaque d’égout)."
 ],
 "open-gta6:waink-curiosity-054": [
  "Scan it with the WAiNK app (a path tag, not a real manhole cover).",
  "Scanne le repère avec l’application WAiNK (il s’agit d’un marqueur de chemin, pas d’une véritable plaque d’égout)."
 ],
 "open-gta6:waink-curiosity-055": [
  "Scan it with the WAiNK app (a path tag, not a real manhole cover).",
  "Scanne le repère avec l’application WAiNK (il s’agit d’un marqueur de chemin, pas d’une véritable plaque d’égout)."
 ],
 "open-gta6:waink-curiosity-056": [
  "Scan it with the WAiNK app (a path tag, not a real manhole cover).",
  "Scanne le repère avec l’application WAiNK (il s’agit d’un marqueur de chemin, pas d’une véritable plaque d’égout)."
 ],
 "open-gta6:waink-curiosity-057": [
  "Scan it with the WAiNK app (a path tag, not a real manhole cover).",
  "Scanne le repère avec l’application WAiNK (il s’agit d’un marqueur de chemin, pas d’une véritable plaque d’égout)."
 ],
 "open-gta6:waink-curiosity-058": [
  "Scan it with the WAiNK app (a path tag, not a real manhole cover).",
  "Scanne le repère avec l’application WAiNK (il s’agit d’un marqueur de chemin, pas d’une véritable plaque d’égout)."
 ],
 "open-gta6:waink-curiosity-062": [
  "Scan it with WAiNK.",
  "Scanne le repère avec WAiNK."
 ],
 "open-gta6:waink-curiosity-063": [
  "Scan it with WAiNK.",
  "Scanne le repère avec WAiNK."
 ],
 "open-gta6:waink-curiosity-064": [
  "Scan it with WAiNK.",
  "Scanne le repère avec WAiNK."
 ],
 "open-gta6:waink-curiosity-065": [
  "Scan it with WAiNK.",
  "Scanne le repère avec WAiNK."
 ],
 "open-gta6:waink-curiosity-066": [
  "Scan it with WAiNK.",
  "Scanne le repère avec WAiNK."
 ],
 "open-gta6:bank-006": [
  "Small bank with marked bills on site. A viable robbery target now that you have a dye pack jammer.; Robbery: Teller; Security: Medium; Take value: $5,000 - $20,000",
  "Petite banque contenant des billets marqués. Cible de braquage dans le jeu si tu possèdes un brouilleur de dispositif de marquage. ; Type de braquage dans le jeu : Guichets ; Sécurité : Moyenne ; Butin annoncé : 5 000 $ à 20 000 $"
 ],
 "open-gta6:bank-007": [
  "Small bank with marked bills on site. A viable robbery target now that you have a dye pack jammer.; Robbery: Teller; Security: Medium; Take value: $5,000 - $20,000",
  "Petite banque contenant des billets marqués. Cible de braquage dans le jeu si tu possèdes un brouilleur de dispositif de marquage. ; Type de braquage dans le jeu : Guichets ; Sécurité : Moyenne ; Butin annoncé : 5 000 $ à 20 000 $"
 ],
 "open-gta6:bank-008": [
  "Large bank with marked bills on site. A viable robbery target now that you have a dye pack jammer.; Robbery: Teller; Security: High; Take value: $10,000 - $30,000",
  "Grande banque contenant des billets marqués. Cible de braquage dans le jeu si tu possèdes un brouilleur de dispositif de marquage. ; Type de braquage dans le jeu : Guichets ; Sécurité : Élevée ; Butin annoncé : 10 000 $ à 30 000 $"
 ],
 "open-gta6:bank-009": [
  "Small bank with marked bills on site. A viable robbery target now that you have a dye pack jammer.; Robbery: Teller; Security: Medium; Take value: $5,000 - $20,000",
  "Petite banque contenant des billets marqués. Cible de braquage dans le jeu si tu possèdes un brouilleur de dispositif de marquage. ; Type de braquage dans le jeu : Guichets ; Sécurité : Moyenne ; Butin annoncé : 5 000 $ à 20 000 $"
 ],
 "open-gta6:bank-010": [
  "Large bank with marked bills on site. A viable robbery target now that you have a dye pack jammer.; Robbery: Teller; Security: High; Take value: $5,000 - $20,000",
  "Grande banque contenant des billets marqués. Cible de braquage dans le jeu si tu possèdes un brouilleur de dispositif de marquage. ; Type de braquage dans le jeu : Guichets ; Sécurité : Élevée ; Butin annoncé : 5 000 $ à 20 000 $"
 ],
 "open-gta6:bank-011": [
  "Small bank with marked bills on site. A viable robbery target now that you have a dye pack jammer.; Robbery: Teller; Security: Medium; Take value: $5,000 - $15,000",
  "Petite banque contenant des billets marqués. Cible de braquage dans le jeu si tu possèdes un brouilleur de dispositif de marquage. ; Type de braquage dans le jeu : Guichets ; Sécurité : Moyenne ; Butin annoncé : 5 000 $ à 15 000 $"
 ],
 "open-gta6:bank-012": [
  "Small bank with marked bills on site. A viable robbery target now that you have a dye pack jammer.; Robbery: Teller; Security: Medium; Take value: $5,000 - $20,000",
  "Petite banque contenant des billets marqués. Cible de braquage dans le jeu si tu possèdes un brouilleur de dispositif de marquage. ; Type de braquage dans le jeu : Guichets ; Sécurité : Moyenne ; Butin annoncé : 5 000 $ à 20 000 $"
 ],
 "open-gta6:bank-013": [
  "Large bank with marked bills on site. A viable robbery target now that you have a dye pack jammer.; Robbery: Teller; Security: Medium; Take value: $15,000 - $45,000",
  "Grande banque contenant des billets marqués. Cible de braquage dans le jeu si tu possèdes un brouilleur de dispositif de marquage. ; Type de braquage dans le jeu : Guichets ; Sécurité : Moyenne ; Butin annoncé : 15 000 $ à 45 000 $"
 ],
 "open-gta6:bank-014": [
  "Small bank with marked bills on site. A viable robbery target now that you have a dye pack jammer.; Robbery: Teller; Security: High; Take value: $15,000 - $45,000",
  "Petite banque contenant des billets marqués. Cible de braquage dans le jeu si tu possèdes un brouilleur de dispositif de marquage. ; Type de braquage dans le jeu : Guichets ; Sécurité : Élevée ; Butin annoncé : 15 000 $ à 45 000 $"
 ],
 "open-gta6:bank-015": [
  "Small bank with marked bills on site. A viable robbery target now that you have a dye pack jammer.; Robbery: Teller; Security: Medium; Take value: $5,000 - $15,000",
  "Petite banque contenant des billets marqués. Cible de braquage dans le jeu si tu possèdes un brouilleur de dispositif de marquage. ; Type de braquage dans le jeu : Guichets ; Sécurité : Moyenne ; Butin annoncé : 5 000 $ à 15 000 $"
 ],
 "open-gta6:bank-016": [
  "Small bank with marked bills on site. A viable robbery target now that you have a dye pack jammer.; Robbery: Teller; Security: Low; Take value: $5,000 - $15,000",
  "Petite banque contenant des billets marqués. Cible de braquage dans le jeu si tu possèdes un brouilleur de dispositif de marquage. ; Type de braquage dans le jeu : Guichets ; Sécurité : Faible ; Butin annoncé : 5 000 $ à 15 000 $"
 ],
 "open-gta6:bank-017": [
  "Large bank with marked bills on site. A viable robbery target now that you have a dye pack jammer.; Robbery: Teller; Security: High; Take value: $15,000 - $45,000",
  "Grande banque contenant des billets marqués. Cible de braquage dans le jeu si tu possèdes un brouilleur de dispositif de marquage. ; Type de braquage dans le jeu : Guichets ; Sécurité : Élevée ; Butin annoncé : 15 000 $ à 45 000 $"
 ],
 "open-gta6:bank-018": [
  "Small bank with marked bills on site. A viable robbery target now that you have a dye pack jammer.; Robbery: Teller; Security: Medium; Take value: $5,000 - $15,000",
  "Petite banque contenant des billets marqués. Cible de braquage dans le jeu si tu possèdes un brouilleur de dispositif de marquage. ; Type de braquage dans le jeu : Guichets ; Sécurité : Moyenne ; Butin annoncé : 5 000 $ à 15 000 $"
 ],
 "open-gta6:bank-019": [
  "Large bank with marked bills on site. A viable robbery target now that you have a dye pack jammer.; Robbery: Vault; Security: High; Take value: $100,000 - $150,000",
  "Grande banque contenant des billets marqués. Cible de braquage dans le jeu si tu possèdes un brouilleur de dispositif de marquage. ; Type de braquage dans le jeu : Coffre ; Sécurité : Élevée ; Butin annoncé : 100 000 $ à 150 000 $"
 ],
 "open-gta6:bank-020": [
  "Small bank with marked bills on site. A viable robbery target now that you have a dye pack jammer.; Robbery: Vault; Security: High; Take value: $65,000 - $110,000",
  "Petite banque contenant des billets marqués. Cible de braquage dans le jeu si tu possèdes un brouilleur de dispositif de marquage. ; Type de braquage dans le jeu : Coffre ; Sécurité : Élevée ; Butin annoncé : 65 000 $ à 110 000 $"
 ],
 "open-gta6:bank-021": [
  "Large bank with marked bills on site. A viable robbery target now that you have a dye pack jammer.; Robbery: Vault; Security: High; Take value: $135,000 - $205,000",
  "Grande banque contenant des billets marqués. Cible de braquage dans le jeu si tu possèdes un brouilleur de dispositif de marquage. ; Type de braquage dans le jeu : Coffre ; Sécurité : Élevée ; Butin annoncé : 135 000 $ à 205 000 $"
 ],
 "open-gta6:bank-022": [
  "Large bank with marked bills on site. A viable robbery target now that you have a dye pack jammer.; Robbery: Vault; Security: High; Take value: $100,000 - $150,000",
  "Grande banque contenant des billets marqués. Cible de braquage dans le jeu si tu possèdes un brouilleur de dispositif de marquage. ; Type de braquage dans le jeu : Coffre ; Sécurité : Élevée ; Butin annoncé : 100 000 $ à 150 000 $"
 ],
 "open-gta6:bank-023": [
  "Large bank with marked bills on site. A viable robbery target now that you have a dye pack jammer.; Robbery: Vault; Security: High; Take value: $135,000 - $205,000",
  "Grande banque contenant des billets marqués. Cible de braquage dans le jeu si tu possèdes un brouilleur de dispositif de marquage. ; Type de braquage dans le jeu : Coffre ; Sécurité : Élevée ; Butin annoncé : 135 000 $ à 205 000 $"
 ],
 "open-gta6:bank-024": [
  "Large bank with marked bills on site. A viable robbery target now that you have a dye pack jammer.; Robbery: Vault; Security: Medium; Take value: $75,000 - $135,000",
  "Grande banque contenant des billets marqués. Cible de braquage dans le jeu si tu possèdes un brouilleur de dispositif de marquage. ; Type de braquage dans le jeu : Coffre ; Sécurité : Moyenne ; Butin annoncé : 75 000 $ à 135 000 $"
 ],
 "open-gta6:bank-025": [
  "Large bank with marked bills on site. A viable robbery target now that you have a dye pack jammer.; Robbery: Vault; Security: High; Take value: $95,000 - $140,000",
  "Grande banque contenant des billets marqués. Cible de braquage dans le jeu si tu possèdes un brouilleur de dispositif de marquage. ; Type de braquage dans le jeu : Coffre ; Sécurité : Élevée ; Butin annoncé : 95 000 $ à 140 000 $"
 ],
 "open-gta6:gang-operation-009": [
  "Gang: M7",
  "Gang : M7"
 ],
 "open-gta6:gang-operation-011": [
  "Gang: La Polilla Negra",
  "Gang : La Polilla Negra"
 ],
 "open-gta6:gang-operation-012": [
  "Unlocked in the final chapter.",
  "Débloqué au dernier chapitre."
 ],
 "open-gta6:gang-operation-013": [
  "Unlocked in the final chapter.",
  "Débloqué au dernier chapitre."
 ],
 "open-gta6:gang-operation-018": [
  "Gang: San4San",
  "Gang : San4San"
 ],
 "open-gta6:gang-operation-022": [
  "Gang: The Guardia Brothers",
  "Gang : The Guardia Brothers"
 ],
 "open-gta6:gang-operation-023": [
  "Gang: The Guardia Brothers",
  "Gang : The Guardia Brothers"
 ],
 "open-gta6:liquor-store-001": [
  "Liquor store selling beer, snacks, and smokes.; Security: Low; Take value: $100 - $1,000",
  "Magasin de boissons alcoolisées proposant bières, en-cas et cigarettes. ; Sécurité : Faible ; Butin annoncé : 100 $ à 1 000 $"
 ],
 "open-gta6:liquor-store-003": [
  "Liquor store selling beer, snacks, and smokes.; Security: Low; Take value: $100 - $1,000",
  "Magasin de boissons alcoolisées proposant bières, en-cas et cigarettes. ; Sécurité : Faible ; Butin annoncé : 100 $ à 1 000 $"
 ],
 "open-gta6:liquor-store-004": [
  "Liquor store selling beer, snacks, and smokes.; Security: Low; Take value: $500 - $2,000",
  "Magasin de boissons alcoolisées proposant bières, en-cas et cigarettes. ; Sécurité : Faible ; Butin annoncé : 500 $ à 2 000 $"
 ],
 "open-gta6:liquor-store-005": [
  "Liquor store selling beer, snacks, and smokes.; Security: Low; Take value: $100 - $1,000",
  "Magasin de boissons alcoolisées proposant bières, en-cas et cigarettes. ; Sécurité : Faible ; Butin annoncé : 100 $ à 1 000 $"
 ],
 "open-gta6:liquor-store-006": [
  "Liquor store selling beer, snacks, and smokes.; Security: Low; Take value: $100 - $1,000",
  "Magasin de boissons alcoolisées proposant bières, en-cas et cigarettes. ; Sécurité : Faible ; Butin annoncé : 100 $ à 1 000 $"
 ],
 "open-gta6:liquor-store-007": [
  "Liquor store selling beer, snacks, and smokes.; Security: Low; Take value: $100 - $1,000",
  "Magasin de boissons alcoolisées proposant bières, en-cas et cigarettes. ; Sécurité : Faible ; Butin annoncé : 100 $ à 1 000 $"
 ],
 "open-gta6:liquor-store-008": [
  "Liquor store selling beer, snacks, and smokes.; Security: Low; Take value: $500 - $2,000",
  "Magasin de boissons alcoolisées proposant bières, en-cas et cigarettes. ; Sécurité : Faible ; Butin annoncé : 500 $ à 2 000 $"
 ],
 "open-gta6:liquor-store-009": [
  "Liquor store selling beer, snacks, and smokes.; Security: Low; Take value: $100 - $1,000",
  "Magasin de boissons alcoolisées proposant bières, en-cas et cigarettes. ; Sécurité : Faible ; Butin annoncé : 100 $ à 1 000 $"
 ],
 "open-gta6:liquor-store-010": [
  "Liquor store selling beer, snacks, and smokes.; Security: Low; Take value: $1,000 - $3,000",
  "Magasin de boissons alcoolisées proposant bières, en-cas et cigarettes. ; Sécurité : Faible ; Butin annoncé : 1 000 $ à 3 000 $"
 ],
 "open-gta6:liquor-store-011": [
  "Liquor store selling beer, snacks, and smokes.; Security: Low; Take value: $1,000 - $3,000",
  "Magasin de boissons alcoolisées proposant bières, en-cas et cigarettes. ; Sécurité : Faible ; Butin annoncé : 1 000 $ à 3 000 $"
 ],
 "open-gta6:liquor-store-012": [
  "Liquor store selling beer, snacks, and smokes.; Security: Low; Take value: $1,000 - $3,000",
  "Magasin de boissons alcoolisées proposant bières, en-cas et cigarettes. ; Sécurité : Faible ; Butin annoncé : 1 000 $ à 3 000 $"
 ],
 "open-gta6:liquor-store-013": [
  "Liquor store selling beer, snacks, and smokes.; Security: Low; Take value: $1,000 - $3,000",
  "Magasin de boissons alcoolisées proposant bières, en-cas et cigarettes. ; Sécurité : Faible ; Butin annoncé : 1 000 $ à 3 000 $"
 ],
 "open-gta6:pay-n-spray-001": [
  "Garage offering repairs and resprays to lower recognition. They also buy and register vehicles with standard trackers.",
  "Garage proposant réparations et nouvelles peintures pour réduire les risques de reconnaissance. Il achète et immatricule aussi les véhicules équipés de traceurs standard."
 ],
 "open-gta6:pay-n-spray-002": [
  "Garage offering repairs and resprays to lower recognition. They also buy and register vehicles with standard trackers.",
  "Garage proposant réparations et nouvelles peintures pour réduire les risques de reconnaissance. Il achète et immatricule aussi les véhicules équipés de traceurs standard."
 ],
 "open-gta6:pay-n-spray-003": [
  "Garage offering repairs and resprays to lower recognition. They also buy and register vehicles with standard trackers.",
  "Garage proposant réparations et nouvelles peintures pour réduire les risques de reconnaissance. Il achète et immatricule aussi les véhicules équipés de traceurs standard."
 ],
 "open-gta6:pay-n-spray-004": [
  "Garage offering repairs and resprays to lower recognition. They also buy and register vehicles with standard trackers.",
  "Garage proposant réparations et nouvelles peintures pour réduire les risques de reconnaissance. Il achète et immatricule aussi les véhicules équipés de traceurs standard."
 ],
 "open-gta6:pay-n-spray-005": [
  "Garage offering repairs and resprays to lower recognition. They also buy and register vehicles with standard trackers.",
  "Garage proposant réparations et nouvelles peintures pour réduire les risques de reconnaissance. Il achète et immatricule aussi les véhicules équipés de traceurs standard."
 ],
 "open-gta6:pay-n-spray-006": [
  "Garage offering repairs and resprays to lower recognition. They also buy and register vehicles with standard trackers.",
  "Garage proposant réparations et nouvelles peintures pour réduire les risques de reconnaissance. Il achète et immatricule aussi les véhicules équipés de traceurs standard."
 ],
 "open-gta6:pay-n-spray-007": [
  "Garage offering repairs and resprays to lower recognition. They also buy and register vehicles with standard trackers.",
  "Garage proposant réparations et nouvelles peintures pour réduire les risques de reconnaissance. Il achète et immatricule aussi les véhicules équipés de traceurs standard."
 ],
 "open-gta6:pay-n-spray-008": [
  "Garage offering repairs and resprays to lower recognition. They also buy and register vehicles with standard trackers.",
  "Garage proposant réparations et nouvelles peintures pour réduire les risques de reconnaissance. Il achète et immatricule aussi les véhicules équipés de traceurs standard."
 ],
 "open-gta6:pay-n-spray-009": [
  "Garage offering repairs and resprays to lower recognition. They also buy and register vehicles with standard trackers.",
  "Garage proposant réparations et nouvelles peintures pour réduire les risques de reconnaissance. Il achète et immatricule aussi les véhicules équipés de traceurs standard."
 ],
 "open-gta6:pay-n-spray-010": [
  "Garage offering repairs and resprays to lower recognition. They also buy and register vehicles with standard trackers.",
  "Garage proposant réparations et nouvelles peintures pour réduire les risques de reconnaissance. Il achète et immatricule aussi les véhicules équipés de traceurs standard."
 ],
 "open-gta6:pay-n-spray-011": [
  "Garage offering repairs and resprays to lower recognition. They also buy and register vehicles with standard trackers.",
  "Garage proposant réparations et nouvelles peintures pour réduire les risques de reconnaissance. Il achète et immatricule aussi les véhicules équipés de traceurs standard."
 ],
 "open-gta6:pay-n-spray-012": [
  "Garage offering repairs and resprays to lower recognition. They also buy and register vehicles with standard trackers.",
  "Garage proposant réparations et nouvelles peintures pour réduire les risques de reconnaissance. Il achète et immatricule aussi les véhicules équipés de traceurs standard."
 ],
 "open-gta6:pay-n-spray-013": [
  "Garage offering repairs and resprays to lower recognition. They also buy and register vehicles with standard trackers.",
  "Garage proposant réparations et nouvelles peintures pour réduire les risques de reconnaissance. Il achète et immatricule aussi les véhicules équipés de traceurs standard."
 ],
 "open-gta6:pay-n-spray-014": [
  "Garage offering repairs and resprays to lower recognition. They also buy and register vehicles with standard trackers.",
  "Garage proposant réparations et nouvelles peintures pour réduire les risques de reconnaissance. Il achète et immatricule aussi les véhicules équipés de traceurs standard."
 ],
 "open-gta6:pay-n-spray-015": [
  "Garage offering repairs and resprays to lower recognition. They also buy and register vehicles with standard trackers.",
  "Garage proposant réparations et nouvelles peintures pour réduire les risques de reconnaissance. Il achète et immatricule aussi les véhicules équipés de traceurs standard."
 ],
 "open-gta6:pay-n-spray-016": [
  "Garage offering repairs and resprays to lower recognition. They also buy and register vehicles with standard trackers.",
  "Garage proposant réparations et nouvelles peintures pour réduire les risques de reconnaissance. Il achète et immatricule aussi les véhicules équipés de traceurs standard."
 ],
 "open-gta6:pay-n-spray-017": [
  "Garage offering repairs and resprays to lower recognition. They also buy and register vehicles with standard trackers.",
  "Garage proposant réparations et nouvelles peintures pour réduire les risques de reconnaissance. Il achète et immatricule aussi les véhicules équipés de traceurs standard."
 ],
 "open-gta6:pay-n-spray-018": [
  "Garage offering repairs and resprays to lower recognition. They also buy and register vehicles with standard trackers.",
  "Garage proposant réparations et nouvelles peintures pour réduire les risques de reconnaissance. Il achète et immatricule aussi les véhicules équipés de traceurs standard."
 ],
 "open-gta6:pay-n-spray-019": [
  "Garage offering repairs and resprays to lower recognition. They also buy and register vehicles with standard trackers.",
  "Garage proposant réparations et nouvelles peintures pour réduire les risques de reconnaissance. Il achète et immatricule aussi les véhicules équipés de traceurs standard."
 ],
 "open-gta6:payday-loan-001": [
  "Loan store with marked bills on site. A viable robbery target now that you have a dye pack jammer.; Security: Medium; Take value: $5,000 - $15,000",
  "Agence de prêts contenant des billets marqués. Cible de braquage dans le jeu si tu possèdes un brouilleur de dispositif de marquage. ; Sécurité : Moyenne ; Butin annoncé : 5 000 $ à 15 000 $"
 ],
 "open-gta6:payday-loan-002": [
  "Loan store with marked bills on site. A viable robbery target now that you have a dye pack jammer.; Security: Medium; Take value: $5,000 - $15,000",
  "Agence de prêts contenant des billets marqués. Cible de braquage dans le jeu si tu possèdes un brouilleur de dispositif de marquage. ; Sécurité : Moyenne ; Butin annoncé : 5 000 $ à 15 000 $"
 ],
 "open-gta6:payday-loan-003": [
  "Loan store with marked bills on site. A viable robbery target now that you have a dye pack jammer.; Security: Medium; Take value: $5,000 - $15,000",
  "Agence de prêts contenant des billets marqués. Cible de braquage dans le jeu si tu possèdes un brouilleur de dispositif de marquage. ; Sécurité : Moyenne ; Butin annoncé : 5 000 $ à 15 000 $"
 ],
 "open-gta6:payday-loan-004": [
  "Loan store with marked bills on site. A viable robbery target now that you have a dye pack jammer.; Security: High; Take value: $15,000 - $25,000",
  "Agence de prêts contenant des billets marqués. Cible de braquage dans le jeu si tu possèdes un brouilleur de dispositif de marquage. ; Sécurité : Élevée ; Butin annoncé : 15 000 $ à 25 000 $"
 ],
 "open-gta6:payday-loan-005": [
  "Loan store with marked bills on site. A viable robbery target now that you have a dye pack jammer.; Security: Medium; Take value: $5,000 - $15,000",
  "Agence de prêts contenant des billets marqués. Cible de braquage dans le jeu si tu possèdes un brouilleur de dispositif de marquage. ; Sécurité : Moyenne ; Butin annoncé : 5 000 $ à 15 000 $"
 ],
 "open-gta6:payday-loan-006": [
  "Loan store with marked bills on site. A viable robbery target now that you have a dye pack jammer.; Security: Medium; Take value: $5,000 - $15,000",
  "Agence de prêts contenant des billets marqués. Cible de braquage dans le jeu si tu possèdes un brouilleur de dispositif de marquage. ; Sécurité : Moyenne ; Butin annoncé : 5 000 $ à 15 000 $"
 ],
 "open-gta6:payday-loan-007": [
  "Loan store with marked bills on site. A viable robbery target now that you have a dye pack jammer.; Security: Medium; Take value: $2,000 - $10,000",
  "Agence de prêts contenant des billets marqués. Cible de braquage dans le jeu si tu possèdes un brouilleur de dispositif de marquage. ; Sécurité : Moyenne ; Butin annoncé : 2 000 $ à 10 000 $"
 ],
 "open-gta6:safe-063": [
  "In the garage.",
  "Dans le garage."
 ],
 "open-gta6:safe-065": [
  "In the garage.",
  "Dans le garage."
 ],
 "open-gta6:safe-089": [
  "In the upstairs bedroom.",
  "Dans la chambre à l’étage."
 ],
 "open-gta6:safe-090": [
  "Inside the building.",
  "À l’intérieur du bâtiment."
 ],
 "open-gta6:safe-124": [
  "Inside the building.",
  "À l’intérieur du bâtiment."
 ],
 "open-gta6:scoop-container-006": [
  "Open it with the Cut-Off Tool.",
  "À ouvrir avec l’outil de découpe."
 ],
 "open-gta6:scoop-container-011": [
  "Open it with the Cut-Off Tool.",
  "À ouvrir avec l’outil de découpe."
 ],
 "open-gta6:scoop-container-015": [
  "Open it with the Cut-Off Tool.",
  "À ouvrir avec l’outil de découpe."
 ],
 "open-gta6:scoop-container-019": [
  "Open it with the Cut-Off Tool.",
  "À ouvrir avec l’outil de découpe."
 ],
 "open-gta6:scoop-container-024": [
  "Open it with the Cut-Off Tool.",
  "À ouvrir avec l’outil de découpe."
 ],
 "open-gta6:scoop-container-027": [
  "Open it with the Cut-Off Tool.",
  "À ouvrir avec l’outil de découpe."
 ],
 "open-gta6:scoop-container-029": [
  "Open it with the Cut-Off Tool.",
  "À ouvrir avec l’outil de découpe."
 ],
 "open-gta6:scoop-container-030": [
  "A member found some cash inside.",
  "Un membre de la communauté indique y avoir trouvé de l’argent liquide."
 ],
 "open-gta6:scoop-container-037": [
  "On the beach.",
  "Sur la plage."
 ],
 "open-gta6:scoop-container-038": [
  "Open it with the Cut-Off Tool.",
  "À ouvrir avec l’outil de découpe."
 ],
 "open-gta6:scoop-container-049": [
  "On the roof of the building.",
  "Sur le toit du bâtiment."
 ],
 "open-gta6:yellow-loot-box-005": [
  "Random contents (a card, cash, jewelry...).",
  "Contenu aléatoire : carte, argent liquide, bijoux, etc."
 ],
 "open-gta6:yellow-loot-box-041": [
  "Inside the building.",
  "À l’intérieur du bâtiment."
 ],
 "open-gta6:yellow-loot-box-069": [
  "Random contents (a card, cash, jewelry...).",
  "Contenu aléatoire : carte, argent liquide, bijoux, etc."
 ],
 "open-gta6:yellow-loot-box-075": [
  "Random contents (a card, cash, jewelry...).",
  "Contenu aléatoire : carte, argent liquide, bijoux, etc."
 ],
 "open-gta6:yellow-loot-box-081": [
  "In the garage.",
  "Dans le garage."
 ],
 "open-gta6:yellow-loot-box-083": [
  "On the roof.",
  "Sur le toit."
 ],
 "open-gta6:yellow-loot-box-087": [
  "On the building roof.",
  "Sur le toit du bâtiment."
 ],
 "open-gta6:yellow-loot-box-095": [
  "On the roof.",
  "Sur le toit."
 ],
 "open-gta6:yellow-loot-box-097": [
  "On the building roof.",
  "Sur le toit du bâtiment."
 ],
 "open-gta6:yellow-loot-box-107": [
  "On the roof.",
  "Sur le toit."
 ],
 "open-gta6:yellow-loot-box-130": [
  "On the rooftop.",
  "Sur le toit."
 ],
 "open-gta6:yellow-loot-box-136": [
  "Under the bridge.",
  "Sous le pont."
 ],
 "open-gta6:yellow-loot-box-162": [
  "In the garage.",
  "Dans le garage."
 ],
 "open-gta6:yellow-loot-box-168": [
  "Random contents (a card, cash, jewelry...).",
  "Contenu aléatoire : carte, argent liquide, bijoux, etc."
 ],
 "open-gta6:yellow-loot-box-171": [
  "On the roof.",
  "Sur le toit."
 ],
 "open-gta6:yellow-loot-box-173": [
  "On the roof.",
  "Sur le toit."
 ],
 "open-gta6:yellow-loot-box-178": [
  "Inside the building.",
  "À l’intérieur du bâtiment."
 ],
 "open-gta6:yellow-loot-box-192": [
  "At the top of the radio tower.",
  "Au sommet de la tour radio."
 ],
 "open-gta6:yellow-loot-box-204": [
  "Random contents (a card, cash, jewelry...).",
  "Contenu aléatoire : carte, argent liquide, bijoux, etc."
 ],
 "open-gta6:yellow-loot-box-206": [
  "At the top of the tower.",
  "Au sommet de la tour."
 ],
 "open-gta6:yellow-loot-box-210": [
  "On the roof.",
  "Sur le toit."
 ],
 "open-gta6:yellow-loot-box-211": [
  "Random contents (a card, cash, jewelry...).",
  "Contenu aléatoire : carte, argent liquide, bijoux, etc."
 ],
 "open-gta6:yellow-loot-box-214": [
  "Random contents (a card, cash, jewelry...).",
  "Contenu aléatoire : carte, argent liquide, bijoux, etc."
 ],
 "open-gta6:yellow-loot-box-232": [
  "On the roof of the building.",
  "Sur le toit du bâtiment."
 ],
 "open-gta6:yellow-loot-box-233": [
  "On the roof.",
  "Sur le toit."
 ],
 "open-gta6:yellow-loot-box-242": [
  "On the roof of the building.",
  "Sur le toit du bâtiment."
 ],
 "open-gta6:yellow-loot-box-244": [
  "On the roof.",
  "Sur le toit."
 ],
 "open-gta6:yellow-loot-box-245": [
  "On top of the tower.",
  "Au sommet de la tour."
 ],
 "open-gta6:yellow-loot-box-248": [
  "In the trailer.",
  "Dans la caravane."
 ],
 "open-gta6:yellow-loot-box-256": [
  "At the top of the tower.",
  "Au sommet de la tour."
 ],
 "open-gta6:yellow-loot-box-302": [
  "Inside the building.",
  "À l’intérieur du bâtiment."
 ],
 "open-gta6:yellow-loot-box-305": [
  "Behind the house.",
  "Derrière la maison."
 ],
 "open-gta6:yellow-loot-box-312": [
  "On the roof.",
  "Sur le toit."
 ],
 "open-gta6:yellow-loot-box-330": [
  "On the roof.",
  "Sur le toit."
 ],
 "open-gta6:yellow-loot-box-331": [
  "On the roof.",
  "Sur le toit."
 ],
 "open-gta6:yellow-loot-box-341": [
  "Inside the building.",
  "À l’intérieur du bâtiment."
 ],
 "open-gta6:yellow-loot-box-342": [
  "A member found some cash inside.",
  "Un membre de la communauté indique y avoir trouvé de l’argent liquide."
 ],
 "open-gta6:yellow-loot-box-352": [
  "On the roof.",
  "Sur le toit."
 ],
 "open-gta6:yellow-loot-box-359": [
  "On the roof.",
  "Sur le toit."
 ],
 "open-gta6:yellow-loot-box-360": [
  "On top of the radio tower.",
  "Au sommet de la tour radio."
 ],
 "open-gta6:yellow-loot-box-362": [
  "In the garage.",
  "Dans le garage."
 ],
 "open-gta6:yellow-loot-box-364": [
  "A member found some cash inside.",
  "Un membre de la communauté indique y avoir trouvé de l’argent liquide."
 ],
 "open-gta6:yellow-loot-box-371": [
  "On the roof.",
  "Sur le toit."
 ],
 "open-gta6:yellow-loot-box-376": [
  "In the shed.",
  "Dans la remise."
 ],
 "open-gta6:yellow-loot-box-403": [
  "On the roof.",
  "Sur le toit."
 ],
 "open-gta6:yellow-loot-box-410": [
  "On the table.",
  "Sur la table."
 ],
 "open-gta6:yellow-loot-box-414": [
  "Behind the house.",
  "Derrière la maison."
 ],
 "open-gta6:yellow-loot-box-420": [
  "Under the bridge.",
  "Sous le pont."
 ],
 "open-gta6:yellow-loot-box-431": [
  "Under the bridge.",
  "Sous le pont."
 ],
 "open-gta6:yellow-loot-box-440": [
  "On the roof.",
  "Sur le toit."
 ],
 "open-gta6:yellow-loot-box-447": [
  "On the roof.",
  "Sur le toit."
 ],
 "open-gta6:yellow-loot-box-455": [
  "Under the bridge.",
  "Sous le pont."
 ],
 "open-gta6:parachuting-002": [
  "On top of the radio tower.",
  "Au sommet de la tour radio."
 ],
 "open-gta6:parachuting-004": [
  "On top of the tower.",
  "Au sommet de la tour."
 ],
 "open-gta6:parachuting-009": [
  "At the top of the tower.",
  "Au sommet de la tour."
 ],
 "open-gta6:random-event-018": [
  "Help push the van out of the mud.",
  "Aide à dégager la camionnette embourbée."
 ],
 "open-gta6:random-event-055": [
  "One of the three skunk ape effigies.",
  "L’une des trois effigies du Skunk Ape."
 ],
 "open-gta6:random-event-056": [
  "One of the three skunk ape effigies.",
  "L’une des trois effigies du Skunk Ape."
 ],
 "open-gta6:random-event-057": [
  "One of the three skunk ape effigies.",
  "L’une des trois effigies du Skunk Ape."
 ],
 "open-gta6:random-event-182": [
  "Help push the van out of the mud.",
  "Aide à dégager la camionnette embourbée."
 ],
 "open-gta6:smash-n-grab-002": [
  "Pawn shop that buys collectibles, like cards, doubloons and meteorites.; Security: Medium; Take value: $4,500 - $12,000",
  "Prêteur sur gages qui rachète les objets de collection, notamment cartes, doublons et météorites. ; Sécurité : Moyenne ; Butin annoncé : 4 500 $ à 12 000 $"
 ],
 "open-gta6:smash-n-grab-003": [
  "Small, high-end jewelry store with luxury pieces for wealthy clientele.; Security: Medium; Take value: $9,000 - $20,000",
  "Petite bijouterie haut de gamme proposant des pièces de luxe à une clientèle aisée. ; Sécurité : Moyenne ; Butin annoncé : 9 000 $ à 20 000 $"
 ],
 "open-gta6:smash-n-grab-004": [
  "Pawn shop that buys collectibles, like cards, doubloons and meteorites.; Security: Low; Take value: $4,500 - $12,000",
  "Prêteur sur gages qui rachète les objets de collection, notamment cartes, doublons et météorites. ; Sécurité : Faible ; Butin annoncé : 4 500 $ à 12 000 $"
 ],
 "open-gta6:smash-n-grab-005": [
  "Pawn shop that buys collectibles, like cards, doubloons and meteorites.; Security: Low; Take value: $4,500 - $12,000",
  "Prêteur sur gages qui rachète les objets de collection, notamment cartes, doublons et météorites. ; Sécurité : Faible ; Butin annoncé : 4 500 $ à 12 000 $"
 ],
 "open-gta6:smash-n-grab-006": [
  "Pawn shop that buys collectibles, like cards, doubloons and meteorites.; Security: Low; Take value: $4,500 - $12,000",
  "Prêteur sur gages qui rachète les objets de collection, notamment cartes, doublons et météorites. ; Sécurité : Faible ; Butin annoncé : 4 500 $ à 12 000 $"
 ],
 "open-gta6:smash-n-grab-007": [
  "Small, high-end jewelry store with luxury pieces for wealthy clientele.; Security: Medium; Take value: $14,000 - $25,000",
  "Petite bijouterie haut de gamme proposant des pièces de luxe à une clientèle aisée. ; Sécurité : Moyenne ; Butin annoncé : 14 000 $ à 25 000 $"
 ],
 "open-gta6:smash-n-grab-008": [
  "Small, high-end jewelry store with luxury pieces for wealthy clientele.; Security: Medium; Take value: $9,000 - $20,000",
  "Petite bijouterie haut de gamme proposant des pièces de luxe à une clientèle aisée. ; Sécurité : Moyenne ; Butin annoncé : 9 000 $ à 20 000 $"
 ],
 "open-gta6:smash-n-grab-009": [
  "Pawn shop that buys collectibles, like cards, doubloons and meteorites.; Security: Low; Take value: $1,000 - $10,000",
  "Prêteur sur gages qui rachète les objets de collection, notamment cartes, doublons et météorites. ; Sécurité : Faible ; Butin annoncé : 1 000 $ à 10 000 $"
 ],
 "open-gta6:smash-n-grab-010": [
  "Large, low-end jewelry store with a range of merchandise.; Security: Medium; Take value: $14,000 - $25,000",
  "Grande bijouterie d’entrée de gamme proposant un assortiment de produits. ; Sécurité : Moyenne ; Butin annoncé : 14 000 $ à 25 000 $"
 ],
 "open-gta6:smash-n-grab-011": [
  "Large, low-end jewelry store with a range of merchandise.; Security: Medium; Take value: $4,500 - $12,000",
  "Grande bijouterie d’entrée de gamme proposant un assortiment de produits. ; Sécurité : Moyenne ; Butin annoncé : 4 500 $ à 12 000 $"
 ],
 "open-gta6:smash-n-grab-012": [
  "Small, low-end jewelry store with a range of merchandise.; Security: Medium; Take value: $9,000 - $20,000",
  "Petite bijouterie d’entrée de gamme proposant un assortiment de produits. ; Sécurité : Moyenne ; Butin annoncé : 9 000 $ à 20 000 $"
 ],
 "open-gta6:smash-n-grab-013": [
  "Small, low-end jewelry store with a range of merchandise.; Security: Medium; Take value: $9,000 - $20,000",
  "Petite bijouterie d’entrée de gamme proposant un assortiment de produits. ; Sécurité : Moyenne ; Butin annoncé : 9 000 $ à 20 000 $"
 ],
 "open-gta6:smash-n-grab-014": [
  "Pawn shop that buys collectibles, like cards, doubloons and meteorites.; Security: Low; Take value: $1,000 - $10,000",
  "Prêteur sur gages qui rachète les objets de collection, notamment cartes, doublons et météorites. ; Sécurité : Faible ; Butin annoncé : 1 000 $ à 10 000 $"
 ],
 "open-gta6:smash-n-grab-015": [
  "Small, low-end jewelry store with a range of merchandise.; Security: Low; Take value: $1,000 - $10,000",
  "Petite bijouterie d’entrée de gamme proposant un assortiment de produits. ; Sécurité : Faible ; Butin annoncé : 1 000 $ à 10 000 $"
 ],
 "open-gta6:smash-n-grab-016": [
  "Small, low-end jewelry store with a range of merchandise.; Security: Low; Take value: $1,000 - $10,000",
  "Petite bijouterie d’entrée de gamme proposant un assortiment de produits. ; Sécurité : Faible ; Butin annoncé : 1 000 $ à 10 000 $"
 ],
 "open-gta6:smash-n-grab-017": [
  "Pawn shop that buys collectibles, like cards, doubloons and meteorites.; Security: Low; Take value: $4,500 - $12,000",
  "Prêteur sur gages qui rachète les objets de collection, notamment cartes, doublons et météorites. ; Sécurité : Faible ; Butin annoncé : 4 500 $ à 12 000 $"
 ],
 "open-gta6:smash-n-grab-018": [
  "Pawn shop that buys collectibles, like cards, doubloons and meteorites.; Security: Medium; Take value: $4,500 - $12,000",
  "Prêteur sur gages qui rachète les objets de collection, notamment cartes, doublons et météorites. ; Sécurité : Moyenne ; Butin annoncé : 4 500 $ à 12 000 $"
 ],
 "open-gta6:smash-n-grab-019": [
  "Pawn shop that buys collectibles, like cards, doubloons and meteorites.; Security: Low; Take value: $1,000 - $10,000",
  "Prêteur sur gages qui rachète les objets de collection, notamment cartes, doublons et météorites. ; Sécurité : Faible ; Butin annoncé : 1 000 $ à 10 000 $"
 ],
 "open-gta6:smash-n-grab-020": [
  "Pawn shop that buys collectibles, like cards, doubloons and meteorites.; Security: Low; Take value: $4,500 - $12,000",
  "Prêteur sur gages qui rachète les objets de collection, notamment cartes, doublons et météorites. ; Sécurité : Faible ; Butin annoncé : 4 500 $ à 12 000 $"
 ],
 "open-gta6:smash-n-grab-021": [
  "Pawn shop that buys collectibles, like cards, doubloons and meteorites.; Security: Low; Take value: $4,500 - $12,000",
  "Prêteur sur gages qui rachète les objets de collection, notamment cartes, doublons et météorites. ; Sécurité : Faible ; Butin annoncé : 4 500 $ à 12 000 $"
 ],
 "open-gta6:smash-n-grab-022": [
  "Small, high-end jewelry store with luxury pieces for wealthy clientele.; Security: Medium; Take value: $14,000 - $25,000",
  "Petite bijouterie haut de gamme proposant des pièces de luxe à une clientèle aisée. ; Sécurité : Moyenne ; Butin annoncé : 14 000 $ à 25 000 $"
 ],
 "open-gta6:smash-n-grab-023": [
  "Large, high-end jewelry store with luxury pieces for wealthy clientele.; Security: Medium; Take value: $14,000 - $25,000",
  "Grande bijouterie haut de gamme proposant des pièces de luxe à une clientèle aisée. ; Sécurité : Moyenne ; Butin annoncé : 14 000 $ à 25 000 $"
 ],
 "open-gta6:smash-n-grab-024": [
  "Small, high-end jewelry store with luxury pieces for wealthy clientele.; Security: Medium; Take value: $14,000 - $25,000",
  "Petite bijouterie haut de gamme proposant des pièces de luxe à une clientèle aisée. ; Sécurité : Moyenne ; Butin annoncé : 14 000 $ à 25 000 $"
 ],
 "open-gta6:smash-n-grab-025": [
  "Large, high-end jewelry store with luxury pieces for wealthy clientele.; Security: Medium; Take value: $14,000 - $25,000",
  "Grande bijouterie haut de gamme proposant des pièces de luxe à une clientèle aisée. ; Sécurité : Moyenne ; Butin annoncé : 14 000 $ à 25 000 $"
 ],
 "open-gta6:smash-n-grab-026": [
  "Small, high-end jewelry store with luxury pieces for wealthy clientele.; Security: Medium; Take value: $9,000 - $20,000",
  "Petite bijouterie haut de gamme proposant des pièces de luxe à une clientèle aisée. ; Sécurité : Moyenne ; Butin annoncé : 9 000 $ à 20 000 $"
 ],
 "open-gta6:smash-n-grab-027": [
  "Pawn shop that buys collectibles, like cards, doubloons and meteorites.; Security: Medium; Take value: $4,500 - $12,000",
  "Prêteur sur gages qui rachète les objets de collection, notamment cartes, doublons et météorites. ; Sécurité : Moyenne ; Butin annoncé : 4 500 $ à 12 000 $"
 ],
 "open-gta6:smash-n-grab-028": [
  "Large, low-end jewelry store with a range of merchandise.; Security: Medium; Take value: $14,000 - $25,000",
  "Grande bijouterie d’entrée de gamme proposant un assortiment de produits. ; Sécurité : Moyenne ; Butin annoncé : 14 000 $ à 25 000 $"
 ],
 "open-gta6:smash-n-grab-029": [
  "Small, high-end jewelry store with luxury pieces for wealthy clientele.; Security: Medium; Take value: $14,000 - $25,000",
  "Petite bijouterie haut de gamme proposant des pièces de luxe à une clientèle aisée. ; Sécurité : Moyenne ; Butin annoncé : 14 000 $ à 25 000 $"
 ],
 "open-gta6:smash-n-grab-030": [
  "Small, high-end jewelry store with luxury pieces for wealthy clientele.; Security: Medium; Take value: $9,000 - $20,000",
  "Petite bijouterie haut de gamme proposant des pièces de luxe à une clientèle aisée. ; Sécurité : Moyenne ; Butin annoncé : 9 000 $ à 20 000 $"
 ],
 "open-gta6:smash-n-grab-031": [
  "Large, low-end jewelry store with a range of merchandise.; Security: Medium; Take value: $14,000 - $25,000",
  "Grande bijouterie d’entrée de gamme proposant un assortiment de produits. ; Sécurité : Moyenne ; Butin annoncé : 14 000 $ à 25 000 $"
 ],
 "open-gta6:smash-n-grab-032": [
  "Large, high-end jewelry store with luxury pieces for wealthy clientele.; Security: Medium; Take value: $14,000 - $25,000",
  "Grande bijouterie haut de gamme proposant des pièces de luxe à une clientèle aisée. ; Sécurité : Moyenne ; Butin annoncé : 14 000 $ à 25 000 $"
 ],
 "open-gta6:smash-n-grab-033": [
  "Pawn shop that buys collectibles, like cards, doubloons and meteorites.; Security: Low; Take value: $1,000 - $10,000",
  "Prêteur sur gages qui rachète les objets de collection, notamment cartes, doublons et météorites. ; Sécurité : Faible ; Butin annoncé : 1 000 $ à 10 000 $"
 ],
 "open-gta6:smash-n-grab-034": [
  "Pawn shop that buys collectibles, like cards, doubloons and meteorites.; Security: Low; Take value: $1,000 - $10,000",
  "Prêteur sur gages qui rachète les objets de collection, notamment cartes, doublons et météorites. ; Sécurité : Faible ; Butin annoncé : 1 000 $ à 10 000 $"
 ],
 "open-gta6:smash-n-grab-035": [
  "Pawn shop that buys collectibles, like cards, doubloons and meteorites.; Security: Medium; Take value: $4,500 - $12,000",
  "Prêteur sur gages qui rachète les objets de collection, notamment cartes, doublons et météorites. ; Sécurité : Moyenne ; Butin annoncé : 4 500 $ à 12 000 $"
 ],
 "open-gta6:ammu-nation-004": [
  "Ammu-Nation distributor that stocks guns, mods, ammo, and equipment.; Inventory: Expanded",
  "Distributeur Ammu-Nation proposant armes, modifications, munitions et équipements. ; Stock : Élargi"
 ],
 "open-gta6:ammu-nation-005": [
  "Ammu-Nation distributor that stocks guns, mods, ammo, and equipment.; Inventory: Standard",
  "Distributeur Ammu-Nation proposant armes, modifications, munitions et équipements. ; Stock : Standard"
 ],
 "open-gta6:ammu-nation-006": [
  "Ammu-Nation distributor that stocks guns, mods, ammo, and equipment.; Inventory: Limited",
  "Distributeur Ammu-Nation proposant armes, modifications, munitions et équipements. ; Stock : Limité"
 ],
 "open-gta6:ammu-nation-007": [
  "Ammu-Nation distributor that stocks guns, mods, ammo, and equipment.; Inventory: Hunting",
  "Distributeur Ammu-Nation proposant armes, modifications, munitions et équipements. ; Stock : Chasse"
 ],
 "open-gta6:ammu-nation-008": [
  "Ammu-Nation distributor that stocks guns, mods, ammo, and equipment.; Inventory: Standard",
  "Distributeur Ammu-Nation proposant armes, modifications, munitions et équipements. ; Stock : Standard"
 ],
 "open-gta6:ammu-nation-009": [
  "Ammu-Nation distributor that stocks guns, mods, ammo, and equipment.; Inventory: Expanded",
  "Distributeur Ammu-Nation proposant armes, modifications, munitions et équipements. ; Stock : Élargi"
 ],
 "open-gta6:ammu-nation-010": [
  "Ammu-Nation distributor that stocks guns, mods, ammo, and equipment.; Inventory: Expanded",
  "Distributeur Ammu-Nation proposant armes, modifications, munitions et équipements. ; Stock : Élargi"
 ],
 "open-gta6:ammu-nation-011": [
  "Ammu-Nation distributor that stocks guns, mods, ammo, and equipment.; Inventory: Standard",
  "Distributeur Ammu-Nation proposant armes, modifications, munitions et équipements. ; Stock : Standard"
 ],
 "open-gta6:ammu-nation-012": [
  "Ammu-Nation distributor that stocks guns, mods, ammo, and equipment.; Inventory: Standard",
  "Distributeur Ammu-Nation proposant armes, modifications, munitions et équipements. ; Stock : Standard"
 ],
 "open-gta6:ammu-nation-013": [
  "Ammu-Nation distributor that stocks guns, mods, ammo, and equipment.; Inventory: Standard",
  "Distributeur Ammu-Nation proposant armes, modifications, munitions et équipements. ; Stock : Standard"
 ],
 "open-gta6:ammu-nation-014": [
  "Ammu-Nation distributor that stocks guns, mods, ammo, and equipment.; Inventory: Standard",
  "Distributeur Ammu-Nation proposant armes, modifications, munitions et équipements. ; Stock : Standard"
 ],
 "open-gta6:ammu-nation-015": [
  "Ammu-Nation distributor that stocks guns, mods, ammo, and equipment.; Inventory: Standard",
  "Distributeur Ammu-Nation proposant armes, modifications, munitions et équipements. ; Stock : Standard"
 ],
 "open-gta6:ammu-nation-016": [
  "Ammu-Nation distributor that stocks guns, mods, ammo, and equipment.; Inventory: Standard",
  "Distributeur Ammu-Nation proposant armes, modifications, munitions et équipements. ; Stock : Standard"
 ],
 "open-gta6:ammu-nation-017": [
  "Ammu-Nation distributor that stocks guns, mods, ammo, and equipment.; Inventory: Standard",
  "Distributeur Ammu-Nation proposant armes, modifications, munitions et équipements. ; Stock : Standard"
 ],
 "open-gta6:ammu-nation-018": [
  "Ammu-Nation distributor that stocks guns, mods, ammo, and equipment.; Inventory: Expanded",
  "Distributeur Ammu-Nation proposant armes, modifications, munitions et équipements. ; Stock : Élargi"
 ],
 "open-gta6:ammu-nation-019": [
  "Ammu-Nation distributor that stocks guns, mods, ammo, and equipment.; Inventory: Standard",
  "Distributeur Ammu-Nation proposant armes, modifications, munitions et équipements. ; Stock : Standard"
 ],
 "open-gta6:ammu-nation-021": [
  "Ammu-Nation distributor that stocks guns, mods, ammo, and equipment.; Inventory: Expanded",
  "Distributeur Ammu-Nation proposant armes, modifications, munitions et équipements. ; Stock : Élargi"
 ],
 "open-gta6:ammu-nation-022": [
  "Ammu-Nation distributor that stocks guns, mods, ammo, and equipment.; Inventory: Standard",
  "Distributeur Ammu-Nation proposant armes, modifications, munitions et équipements. ; Stock : Standard"
 ],
 "open-gta6:ammu-nation-023": [
  "Ammu-Nation distributor that stocks guns, mods, ammo, and equipment.; Inventory: Standard",
  "Distributeur Ammu-Nation proposant armes, modifications, munitions et équipements. ; Stock : Standard"
 ],
 "open-gta6:ammu-nation-024": [
  "Ammu-Nation distributor that stocks guns, mods, ammo, and equipment.; Inventory: Standard",
  "Distributeur Ammu-Nation proposant armes, modifications, munitions et équipements. ; Stock : Standard"
 ],
 "open-gta6:ammu-nation-025": [
  "Ammu-Nation distributor that stocks guns, mods, ammo, and equipment.; Inventory: Hunting",
  "Distributeur Ammu-Nation proposant armes, modifications, munitions et équipements. ; Stock : Chasse"
 ],
 "open-gta6:car-wash-002": [
  "Drive-thru car wash that offers a quick in-and-out service.",
  "Station de lavage automobile proposant un service rapide sans quitter le véhicule."
 ],
 "open-gta6:car-wash-003": [
  "Drive-thru car wash that offers a quick in-and-out service.",
  "Station de lavage automobile proposant un service rapide sans quitter le véhicule."
 ],
 "open-gta6:car-wash-004": [
  "Drive-thru car wash that offers a quick in-and-out service.",
  "Station de lavage automobile proposant un service rapide sans quitter le véhicule."
 ],
 "open-gta6:car-wash-005": [
  "Drive-thru car wash that offers a quick in-and-out service.",
  "Station de lavage automobile proposant un service rapide sans quitter le véhicule."
 ],
 "open-gta6:car-wash-006": [
  "Drive-thru car wash that offers a quick in-and-out service.",
  "Station de lavage automobile proposant un service rapide sans quitter le véhicule."
 ],
 "open-gta6:car-wash-008": [
  "Drive-thru car wash that offers a quick in-and-out service.",
  "Station de lavage automobile proposant un service rapide sans quitter le véhicule."
 ],
 "open-gta6:clothing-006": [
  "Clothing store specializing in denim, selling everyday attire, footwear, and accessories.; Style: Casual",
  "Magasin spécialisé dans le denim, proposant vêtements de tous les jours, chaussures et accessoires. ; Style : Décontracté"
 ],
 "open-gta6:clothing-007": [
  "Clothing store specializing in denim, selling everyday attire, footwear, and accessories.; Style: Casual",
  "Magasin spécialisé dans le denim, proposant vêtements de tous les jours, chaussures et accessoires. ; Style : Décontracté"
 ],
 "open-gta6:clothing-008": [
  "Clothing store specializing in denim, selling everyday attire, footwear, and accessories.; Style: Casual",
  "Magasin spécialisé dans le denim, proposant vêtements de tous les jours, chaussures et accessoires. ; Style : Décontracté"
 ],
 "open-gta6:clothing-009": [
  "Clothing store specializing in denim, selling everyday attire, footwear, and accessories.; Style: Casual",
  "Magasin spécialisé dans le denim, proposant vêtements de tous les jours, chaussures et accessoires. ; Style : Décontracté"
 ],
 "open-gta6:clothing-011": [
  "Neighborhood clothing store selling streetwear and accessories.; Style: Streetwear",
  "Magasin de quartier proposant vêtements streetwear et accessoires. ; Style : Streetwear"
 ],
 "open-gta6:clothing-012": [
  "Neighborhood clothing store selling streetwear and accessories.; Style: Streetwear",
  "Magasin de quartier proposant vêtements streetwear et accessoires. ; Style : Streetwear"
 ],
 "open-gta6:clothing-013": [
  "Clothing store specializing in denim, selling everyday attire, footwear, and accessories.; Style: Casual",
  "Magasin spécialisé dans le denim, proposant vêtements de tous les jours, chaussures et accessoires. ; Style : Décontracté"
 ],
 "open-gta6:clothing-014": [
  "Boutique retailer selling everyday attire, footwear, and accessories.; Style: Casual",
  "Boutique proposant vêtements de tous les jours, chaussures et accessoires. ; Style : Décontracté"
 ],
 "open-gta6:clothing-015": [
  "Clothing store specializing in denim, selling everyday attire, footwear, and accessories.; Style: Casual",
  "Magasin spécialisé dans le denim, proposant vêtements de tous les jours, chaussures et accessoires. ; Style : Décontracté"
 ],
 "open-gta6:clothing-016": [
  "Clothing and lifestyle store selling everyday attire, footwear, and accessories.; Style: Casual",
  "Magasin de vêtements et de produits lifestyle proposant tenues de tous les jours, chaussures et accessoires. ; Style : Décontracté"
 ],
 "open-gta6:clothing-017": [
  "Boutique retailer selling everyday attire, footwear, and accessories.; Style: Casual",
  "Boutique proposant vêtements de tous les jours, chaussures et accessoires. ; Style : Décontracté"
 ],
 "open-gta6:clothing-018": [
  "Clothing and lifestyle store selling everyday attire, footwear, and accessories.; Style: Casual",
  "Magasin de vêtements et de produits lifestyle proposant tenues de tous les jours, chaussures et accessoires. ; Style : Décontracté"
 ],
 "open-gta6:clothing-019": [
  "Boutique retailer selling everyday attire, footwear, and accessories.; Style: Casual",
  "Boutique proposant vêtements de tous les jours, chaussures et accessoires. ; Style : Décontracté"
 ],
 "open-gta6:clothing-020": [
  "Boutique retailer selling everyday attire, footwear, and accessories.; Style: Casual",
  "Boutique proposant vêtements de tous les jours, chaussures et accessoires. ; Style : Décontracté"
 ],
 "open-gta6:clothing-021": [
  "Clothing and lifestyle store selling everyday attire, footwear, and accessories.; Style: Casual",
  "Magasin de vêtements et de produits lifestyle proposant tenues de tous les jours, chaussures et accessoires. ; Style : Décontracté"
 ],
 "open-gta6:clothing-022": [
  "Retail chain selling athletic clothing, footwear, and accessories.; Style: Sportswear",
  "Chaîne de magasins proposant vêtements de sport, chaussures et accessoires. ; Style : Sport"
 ],
 "open-gta6:clothing-023": [
  "Retail chain specializing in jerseys, selling team apparel, footwear, and accessories.; Style: Sportswear",
  "Chaîne spécialisée dans les maillots, proposant vêtements d’équipes, chaussures et accessoires. ; Style : Sport"
 ],
 "open-gta6:clothing-025": [
  "Retail chain selling athletic clothing, footwear, and accessories.; Style: Sportswear",
  "Chaîne de magasins proposant vêtements de sport, chaussures et accessoires. ; Style : Sport"
 ],
 "open-gta6:clothing-026": [
  "Retail chain specializing in jerseys, selling team apparel, footwear, and accessories.; Style: Sportswear",
  "Chaîne spécialisée dans les maillots, proposant vêtements d’équipes, chaussures et accessoires. ; Style : Sport"
 ],
 "open-gta6:clothing-027": [
  "Retail chain selling athletic clothing, footwear, and accessories.; Style: Sportswear",
  "Chaîne de magasins proposant vêtements de sport, chaussures et accessoires. ; Style : Sport"
 ],
 "open-gta6:clothing-028": [
  "Retail chain specializing in jerseys, selling team apparel, footwear, and accessories.; Style: Sportswear",
  "Chaîne spécialisée dans les maillots, proposant vêtements d’équipes, chaussures et accessoires. ; Style : Sport"
 ],
 "open-gta6:clothing-029": [
  "Retail chain selling athletic clothing, footwear, and accessories.; Style: Sportswear",
  "Chaîne de magasins proposant vêtements de sport, chaussures et accessoires. ; Style : Sport"
 ],
 "open-gta6:clothing-030": [
  "Retail chain selling athletic clothing, footwear, and accessories.; Style: Sportswear",
  "Chaîne de magasins proposant vêtements de sport, chaussures et accessoires. ; Style : Sport"
 ],
 "open-gta6:clothing-031": [
  "Retail chain specializing in jerseys, selling team apparel, footwear, and accessories.; Style: Sportswear",
  "Chaîne spécialisée dans les maillots, proposant vêtements d’équipes, chaussures et accessoires. ; Style : Sport"
 ],
 "open-gta6:clothing-032": [
  "Retail chain selling athletic clothing, footwear, and accessories.; Style: Sportswear",
  "Chaîne de magasins proposant vêtements de sport, chaussures et accessoires. ; Style : Sport"
 ],
 "open-gta6:clothing-033": [
  "Fashion retailer selling vibrant clubwear, footwear, and accessories.; Style: Formal",
  "Boutique de mode proposant tenues de soirée aux couleurs vives, chaussures et accessoires. ; Style : Habillé"
 ],
 "open-gta6:clothing-034": [
  "Fashion retailer selling high-end clothes, footwear, and accessories.; Style: Formal",
  "Boutique de mode proposant vêtements haut de gamme, chaussures et accessoires. ; Style : Habillé"
 ],
 "open-gta6:clothing-035": [
  "Fashion retailer selling vibrant clubwear, footwear, and accessories.; Style: Formal",
  "Boutique de mode proposant tenues de soirée aux couleurs vives, chaussures et accessoires. ; Style : Habillé"
 ],
 "open-gta6:clothing-036": [
  "Fashion retailer selling vibrant clubwear, footwear, and accessories.; Style: Formal",
  "Boutique de mode proposant tenues de soirée aux couleurs vives, chaussures et accessoires. ; Style : Habillé"
 ],
 "open-gta6:clothing-037": [
  "Fashion retailer selling high-end clothes, footwear, and accessories.; Style: Formal",
  "Boutique de mode proposant vêtements haut de gamme, chaussures et accessoires. ; Style : Habillé"
 ],
 "open-gta6:clothing-038": [
  "Fashion retailer selling vibrant clubwear, footwear, and accessories.; Style: Formal",
  "Boutique de mode proposant tenues de soirée aux couleurs vives, chaussures et accessoires. ; Style : Habillé"
 ],
 "open-gta6:clothing-039": [
  "Fashion retailer selling high-end clothes, footwear, and accessories.; Style: Formal",
  "Boutique de mode proposant vêtements haut de gamme, chaussures et accessoires. ; Style : Habillé"
 ],
 "open-gta6:clothing-040": [
  "Fashion retailer selling vibrant clubwear, footwear, and accessories.; Style: Formal",
  "Boutique de mode proposant tenues de soirée aux couleurs vives, chaussures et accessoires. ; Style : Habillé"
 ],
 "open-gta6:clothing-041": [
  "Fashion retailer selling high-end clothes, footwear, and accessories.; Style: Formal",
  "Boutique de mode proposant vêtements haut de gamme, chaussures et accessoires. ; Style : Habillé"
 ],
 "open-gta6:clothing-042": [
  "Fashion retailer selling high-end clothes, footwear, and accessories.; Style: Formal",
  "Boutique de mode proposant vêtements haut de gamme, chaussures et accessoires. ; Style : Habillé"
 ],
 "open-gta6:clothing-050": [
  "Souvenir store in a mall, selling accessories and summer wear.; Style: Souvenir",
  "Boutique de souvenirs dans un centre commercial, proposant accessoires et vêtements d’été. ; Style : Souvenirs"
 ],
 "open-gta6:clothing-059": [
  "Souvenir store in a mall, selling accessories and summer wear.; Style: Souvenir",
  "Boutique de souvenirs dans un centre commercial, proposant accessoires et vêtements d’été. ; Style : Souvenirs"
 ],
 "open-gta6:clothing-060": [
  "Low-end souvenir store selling accessories and summer wear.; Style: Souvenir",
  "Boutique de souvenirs bon marché proposant accessoires et vêtements d’été. ; Style : Souvenirs"
 ],
 "open-gta6:clothing-062": [
  "Large souvenir store selling accessories and summer wear.; Style: Souvenir",
  "Grande boutique de souvenirs proposant accessoires et vêtements d’été. ; Style : Souvenirs"
 ],
 "open-gta6:clothing-063": [
  "Large souvenir store selling accessories and summer wear.; Style: Souvenir",
  "Grande boutique de souvenirs proposant accessoires et vêtements d’été. ; Style : Souvenirs"
 ],
 "open-gta6:clothing-064": [
  "Low-end souvenir store selling accessories and summer wear.; Style: Souvenir",
  "Boutique de souvenirs bon marché proposant accessoires et vêtements d’été. ; Style : Souvenirs"
 ],
 "open-gta6:clothing-066": [
  "Vintage store selling clothing, footwear, and accessories at a bargain.; Style: Thrift",
  "Boutique vintage proposant vêtements, chaussures et accessoires à petit prix. ; Style : Friperie"
 ],
 "open-gta6:clothing-067": [
  "Vintage store selling clothing, footwear, and accessories at a bargain.; Style: Thrift",
  "Boutique vintage proposant vêtements, chaussures et accessoires à petit prix. ; Style : Friperie"
 ],
 "open-gta6:clothing-068": [
  "Vintage store selling clothing, footwear, and accessories at a bargain.; Style: Thrift",
  "Boutique vintage proposant vêtements, chaussures et accessoires à petit prix. ; Style : Friperie"
 ],
 "open-gta6:clothing-069": [
  "Vintage store selling clothing, footwear, and accessories at a bargain.; Style: Thrift",
  "Boutique vintage proposant vêtements, chaussures et accessoires à petit prix. ; Style : Friperie"
 ],
 "open-gta6:clothing-070": [
  "Vintage store selling clothing, footwear, and accessories at a bargain.; Style: Thrift",
  "Boutique vintage proposant vêtements, chaussures et accessoires à petit prix. ; Style : Friperie"
 ],
 "open-gta6:clothing-072": [
  "Behind the house.",
  "Derrière la maison."
 ],
 "open-gta6:electronics-001": [
  "Electronics shop selling headphones, earbuds, and phone cases.",
  "Magasin d’électronique vendant casques, écouteurs et coques de téléphone."
 ],
 "open-gta6:electronics-002": [
  "Electronics shop selling headphones, earbuds, and phone cases.",
  "Magasin d’électronique vendant casques, écouteurs et coques de téléphone."
 ],
 "open-gta6:electronics-003": [
  "Electronics shop selling headphones, earbuds, and phone cases.",
  "Magasin d’électronique vendant casques, écouteurs et coques de téléphone."
 ],
 "open-gta6:electronics-004": [
  "Electronics shop selling headphones, earbuds, and phone cases.",
  "Magasin d’électronique vendant casques, écouteurs et coques de téléphone."
 ],
 "open-gta6:electronics-005": [
  "Electronics shop selling headphones, earbuds, and phone cases.",
  "Magasin d’électronique vendant casques, écouteurs et coques de téléphone."
 ],
 "open-gta6:electronics-006": [
  "Electronics shop selling headphones, earbuds, and phone cases.",
  "Magasin d’électronique vendant casques, écouteurs et coques de téléphone."
 ],
 "open-gta6:electronics-007": [
  "Electronics shop selling headphones, earbuds, and phone cases.",
  "Magasin d’électronique vendant casques, écouteurs et coques de téléphone."
 ],
 "open-gta6:electronics-008": [
  "Electronics shop selling headphones, earbuds, and phone cases.",
  "Magasin d’électronique vendant casques, écouteurs et coques de téléphone."
 ],
 "open-gta6:electronics-009": [
  "Electronics shop selling headphones, earbuds, and phone cases.",
  "Magasin d’électronique vendant casques, écouteurs et coques de téléphone."
 ],
 "open-gta6:electronics-010": [
  "Electronics shop selling headphones, earbuds, and phone cases.",
  "Magasin d’électronique vendant casques, écouteurs et coques de téléphone."
 ],
 "open-gta6:electronics-011": [
  "Electronics shop selling headphones, earbuds, and phone cases.",
  "Magasin d’électronique vendant casques, écouteurs et coques de téléphone."
 ],
 "open-gta6:electronics-012": [
  "Electronics shop selling headphones, earbuds, and phone cases.",
  "Magasin d’électronique vendant casques, écouteurs et coques de téléphone."
 ],
 "open-gta6:electronics-013": [
  "Electronics shop selling headphones, earbuds, and phone cases.",
  "Magasin d’électronique vendant casques, écouteurs et coques de téléphone."
 ],
 "open-gta6:electronics-014": [
  "Electronics shop selling headphones, earbuds, and phone cases.",
  "Magasin d’électronique vendant casques, écouteurs et coques de téléphone."
 ],
 "open-gta6:food-and-drink-017": [
  "South Leonida's favorite fast food chain for Latin-Caribbean inspired dishes, with dine-in and drive-thru options.; Security: Low; Take value: $100 - $1,000",
  "Chaîne de restauration rapide prisée dans le sud de Leonida, proposant des plats d’inspiration latino-caribéenne sur place ou au drive. ; Sécurité : Faible ; Butin annoncé : 100 $ à 1 000 $"
 ],
 "open-gta6:food-and-drink-019": [
  "Classic burger chain and a Leonida favorite, with dine-in and drive-thru options.; Security: Low; Take value: $100 - $1,000",
  "Chaîne classique de hamburgers appréciée à Leonida, sur place ou au drive. ; Sécurité : Faible ; Butin annoncé : 100 $ à 1 000 $"
 ],
 "open-gta6:food-and-drink-020": [
  "South Leonida's favorite fast food chain for Latin-Caribbean inspired dishes, with dine-in and drive-thru options.; Security: Low; Take value: $500 - $2,000",
  "Chaîne de restauration rapide prisée dans le sud de Leonida, proposant des plats d’inspiration latino-caribéenne sur place ou au drive. ; Sécurité : Faible ; Butin annoncé : 500 $ à 2 000 $"
 ],
 "open-gta6:food-and-drink-022": [
  "Classic burger chain and a Leonida favorite, with dine-in and drive-thru options.; Security: Low; Take value: $100 - $1,000",
  "Chaîne classique de hamburgers appréciée à Leonida, sur place ou au drive. ; Sécurité : Faible ; Butin annoncé : 100 $ à 1 000 $"
 ],
 "open-gta6:food-and-drink-023": [
  "Fast-food chain that is south Leonida's first choice for fried chicken, with dine-in and drive-thru options.; Security: Low; Take value: $500 - $2,000",
  "Chaîne de restauration rapide spécialisée dans le poulet frit, très appréciée dans le sud de Leonida, sur place ou au drive. ; Sécurité : Faible ; Butin annoncé : 500 $ à 2 000 $"
 ],
 "open-gta6:food-and-drink-026": [
  "Fast-food chain popular for its Mexican-inspired culinary creations, with dine-in and drive-thru options.; Security: Low; Take value: $1,000 - $3,000",
  "Chaîne de restauration rapide populaire pour ses créations d’inspiration mexicaine, sur place ou au drive. ; Sécurité : Faible ; Butin annoncé : 1 000 $ à 3 000 $"
 ],
 "open-gta6:food-and-drink-027": [
  "Fast-food chain that is south Leonida's first choice for fried chicken, with dine-in and drive-thru options.; Security: Low; Take value: $1,000 - $3,000",
  "Chaîne de restauration rapide spécialisée dans le poulet frit, très appréciée dans le sud de Leonida, sur place ou au drive. ; Sécurité : Faible ; Butin annoncé : 1 000 $ à 3 000 $"
 ],
 "open-gta6:food-and-drink-028": [
  "Fast-food chain popular for its Mexican-inspired culinary creations, with dine-in and drive-thru options.; Security: Low; Take value: $500 - $2,000",
  "Chaîne de restauration rapide populaire pour ses créations d’inspiration mexicaine, sur place ou au drive. ; Sécurité : Faible ; Butin annoncé : 500 $ à 2 000 $"
 ],
 "open-gta6:food-and-drink-029": [
  "South Leonida's favorite fast food chain for Latin-Caribbean inspired dishes, with dine-in and drive-thru options.; Security: Low; Take value: $500 - $2,000",
  "Chaîne de restauration rapide prisée dans le sud de Leonida, proposant des plats d’inspiration latino-caribéenne sur place ou au drive. ; Sécurité : Faible ; Butin annoncé : 500 $ à 2 000 $"
 ],
 "open-gta6:food-and-drink-030": [
  "Fast-food chain popular for its Mexican-inspired culinary creations, with dine-in and drive-thru options.; Security: Low; Take value: $100 - $1,000",
  "Chaîne de restauration rapide populaire pour ses créations d’inspiration mexicaine, sur place ou au drive. ; Sécurité : Faible ; Butin annoncé : 100 $ à 1 000 $"
 ],
 "open-gta6:food-and-drink-031": [
  "Classic burger chain and a Leonida favorite, with dine-in and drive-thru options.; Security: Low; Take value: $500 - $2,000",
  "Chaîne classique de hamburgers appréciée à Leonida, sur place ou au drive. ; Sécurité : Faible ; Butin annoncé : 500 $ à 2 000 $"
 ],
 "open-gta6:food-and-drink-032": [
  "Fast-food chain popular for its Mexican-inspired culinary creations, with dine-in and drive-thru options.; Security: Low; Take value: $500 - $2,000",
  "Chaîne de restauration rapide populaire pour ses créations d’inspiration mexicaine, sur place ou au drive. ; Sécurité : Faible ; Butin annoncé : 500 $ à 2 000 $"
 ],
 "open-gta6:food-and-drink-033": [
  "South Leonida's favorite fast food chain for Latin-Caribbean inspired dishes, with dine-in and drive-thru options.; Security: Low; Take value: $500 - $2,000",
  "Chaîne de restauration rapide prisée dans le sud de Leonida, proposant des plats d’inspiration latino-caribéenne sur place ou au drive. ; Sécurité : Faible ; Butin annoncé : 500 $ à 2 000 $"
 ],
 "open-gta6:food-and-drink-034": [
  "Fast food stall.",
  "Stand de restauration rapide."
 ],
 "open-gta6:food-and-drink-035": [
  "Fast food stall.",
  "Stand de restauration rapide."
 ],
 "open-gta6:food-and-drink-036": [
  "Fast food stall.",
  "Stand de restauration rapide."
 ],
 "open-gta6:food-and-drink-037": [
  "Fast food stall.",
  "Stand de restauration rapide."
 ],
 "open-gta6:footwear-002": [
  "High-end shoe store specializing in dress shoes, boots, and sandals.",
  "Magasin de chaussures haut de gamme spécialisé dans les chaussures habillées, bottes et sandales."
 ],
 "open-gta6:footwear-003": [
  "Shoe store selling discount sneakers, boots, and sandals.",
  "Magasin proposant baskets, bottes et sandales à prix réduits."
 ],
 "open-gta6:footwear-004": [
  "Shoe store specializing in sneakers and accessories.",
  "Magasin de chaussures spécialisé dans les baskets et accessoires."
 ],
 "open-gta6:footwear-005": [
  "Shoe store selling discount sneakers, boots, and sandals.",
  "Magasin proposant baskets, bottes et sandales à prix réduits."
 ],
 "open-gta6:footwear-006": [
  "High-end shoe store specializing in dress shoes, boots, and sandals.",
  "Magasin de chaussures haut de gamme spécialisé dans les chaussures habillées, bottes et sandales."
 ],
 "open-gta6:footwear-007": [
  "High-end shoe store specializing in dress shoes, boots, and sandals.",
  "Magasin de chaussures haut de gamme spécialisé dans les chaussures habillées, bottes et sandales."
 ],
 "open-gta6:footwear-008": [
  "Shoe store specializing in sneakers and accessories.",
  "Magasin de chaussures spécialisé dans les baskets et accessoires."
 ],
 "open-gta6:footwear-009": [
  "Shoe store selling discount sneakers, boots, and sandals.",
  "Magasin proposant baskets, bottes et sandales à prix réduits."
 ],
 "open-gta6:footwear-010": [
  "High-end shoe store specializing in dress shoes, boots, and sandals.",
  "Magasin de chaussures haut de gamme spécialisé dans les chaussures habillées, bottes et sandales."
 ],
 "open-gta6:footwear-011": [
  "Shoe store specializing in sneakers and accessories.",
  "Magasin de chaussures spécialisé dans les baskets et accessoires."
 ],
 "open-gta6:footwear-012": [
  "Shoe store specializing in sneakers and accessories.",
  "Magasin de chaussures spécialisé dans les baskets et accessoires."
 ],
 "open-gta6:footwear-013": [
  "High-end shoe store specializing in dress shoes, boots, and sandals.",
  "Magasin de chaussures haut de gamme spécialisé dans les chaussures habillées, bottes et sandales."
 ],
 "open-gta6:footwear-014": [
  "Shoe store selling discount sneakers, boots, and sandals.",
  "Magasin proposant baskets, bottes et sandales à prix réduits."
 ],
 "open-gta6:footwear-015": [
  "Shoe store selling discount sneakers, boots, and sandals.",
  "Magasin proposant baskets, bottes et sandales à prix réduits."
 ],
 "open-gta6:footwear-016": [
  "Shoe store specializing in sneakers and accessories.",
  "Magasin de chaussures spécialisé dans les baskets et accessoires."
 ],
 "open-gta6:footwear-017": [
  "Shoe store specializing in sneakers and accessories.",
  "Magasin de chaussures spécialisé dans les baskets et accessoires."
 ],
 "open-gta6:garage-010": [
  "Parking spots: 1",
  "Places de stationnement : 1"
 ],
 "open-gta6:garage-011": [
  "Parking spots: 2",
  "Places de stationnement : 2"
 ],
 "open-gta6:garage-012": [
  "Parking spots: 2",
  "Places de stationnement : 2"
 ],
 "open-gta6:garage-013": [
  "Parking spots: 3",
  "Places de stationnement : 3"
 ],
 "open-gta6:gas-station-004": [
  "A gas station in Waning Sands.",
  "Station-service à Waning Sands."
 ],
 "open-gta6:gas-station-010": [
  "A gas station in Southside, Vice City.",
  "Station-service à Southside, Vice City."
 ],
 "open-gta6:gas-station-011": [
  "A gas station in Capri.",
  "Station-service à Capri."
 ],
 "open-gta6:gas-station-012": [
  "A gas station in Capri.",
  "Station-service à Capri."
 ],
 "open-gta6:gas-station-014": [
  "A gas station in Waning Sands.",
  "Station-service à Waning Sands."
 ],
 "open-gta6:gas-station-016": [
  "A gas station in Southside, Vice City.",
  "Station-service à Southside, Vice City."
 ],
 "open-gta6:landmark-029": [
  "An office tower in Downtown Vice City.",
  "Tour de bureaux dans le centre de Vice City."
 ],
 "open-gta6:landmark-031": [
  "An office tower in Downtown Vice City.",
  "Tour de bureaux dans le centre de Vice City."
 ],
 "open-gta6:marina-004": [
  "A marina in Key Lento.",
  "Port de plaisance à Key Lento."
 ],
 "open-gta6:marina-005": [
  "A marina in Key Lento.",
  "Port de plaisance à Key Lento."
 ],
 "open-gta6:public-transport-004": [
  "A metromover station in Salton, Vice City.",
  "Station du Metromover à Salton, Vice City."
 ],
 "open-gta6:public-transport-031": [
  "A metromover station in Salton, Vice City.",
  "Station du Metromover à Salton, Vice City."
 ],
 "open-gta6:weapon-spawn-013": [
  "Manatee Motel, Pelican Valley: a fully upgraded legendary sniper rifle. Kill the tiger, then keep the wall to your right and go to the next room with the open door. There is also about $2,000 and some bricks of cocaine.",
  "Motel Manatee, Pelican Valley : fusil de précision légendaire entièrement amélioré. Dans le jeu, élimine le tigre, puis longe le mur à ta droite jusqu’à la pièce suivante dont la porte est ouverte. La source signale également environ 2 000 $ et des pains de cocaïne."
 ],
 "open-gta6:weapon-spawn-019": [
  "Los Santos Corkers Baseball Bat laying in the corner in that large warehouse when enter from the backyard. There's also a crowbar, sledgehammer and 3 types of hammer around the large hall",
  "Batte de baseball des Los Santos Corkers dans un coin du grand entrepôt, en entrant par l’arrière-cour. La grande salle contient aussi un pied-de-biche, une masse et trois types de marteaux."
 ],
 "open-gta6:weapon-spawn-020": [
  "Inside a caged room inside of the warehouse (look for the room with the forklift in it). To access the gun you must use the forklift to move the stack of storage boxes",
  "Dans une pièce grillagée de l’entrepôt, à repérer grâce au chariot élévateur. Dans le jeu, utilise celui-ci pour déplacer la pile de caisses et accéder à l’arme."
 ],
 "open-gta6:weapon-spawn-021": [
  "In the ammu nation shop at the entrance",
  "Dans le magasin Ammu-Nation, à l’entrée."
 ],
 "open-gta6:weapon-spawn-024": [
  "$8000 Marked Bills Screenshot from Norzza's youTube video.",
  "La source signale 8 000 $ en billets marqués, d’après une capture de la vidéo YouTube de Norzza."
 ],
 "open-gta6:weapon-spawn-041": [
  "Under the overpass, near a bright construction light and shovels: break open the large wooden crate for 3 or more frag grenades.",
  "Sous le viaduc, près d’un puissant éclairage de chantier et de pelles : dans le jeu, brise la grande caisse en bois pour obtenir au moins trois grenades à fragmentation."
 ],
 "open-gta6:weapon-spawn-045": [
  "Under the bridge in a large wooden crate, just behind a large construction light with shovels and cones.",
  "Sous le pont, dans une grande caisse en bois juste derrière un puissant éclairage de chantier, avec pelles et cônes."
 ],
 "open-gta6:weapon-spawn-047": [
  "Break into the house through the side door: the gun is on the kitchen counter with plenty of ammo next to it, and there's body armor in the bedroom.",
  "Dans le jeu, entre dans la maison par la porte latérale : l’arme est sur le plan de travail de la cuisine, avec de nombreuses munitions à proximité. Un gilet pare-balles se trouve dans la chambre."
 ],
 "open-gta6:weapon-spawn-052": [
  "Break open the crate at the end of the destroyed building, behind the drug deal gone wrong.",
  "Dans le jeu, brise la caisse au bout du bâtiment détruit, derrière les lieux de la transaction de drogue qui a mal tourné."
 ],
 "open-gta6:weapon-spawn-050": [
  "In the safe. Door code: 789987, safe code: 031462.",
  "Dans le coffre. Codes indiqués par la source dans le jeu : porte 789987, coffre 031462."
 ],
 "open-gta6:weapon-spawn-051": [
  "Enter at the Escaped Prisoners barn: underground, at the end of the collapsed tunnel, by the dead prisoner.",
  "Entrée par la grange des prisonniers évadés : sous terre, au bout du tunnel effondré, près du prisonnier mort."
 ],
 "open-gta6:weapon-spawn-057": [
  "Unique weapon, inside the house in the gaming room.",
  "Arme unique dans la salle de jeux de la maison."
 ],
 "open-gta6:weapon-spawn-058": [
  "Crate with 3 sticky bombs.",
  "Caisse contenant trois bombes collantes."
 ],
 "open-gta6:weapon-spawn-059": [
  "Unique weapon, for sale only at this Ammu-Nation.",
  "Arme unique vendue uniquement dans cet Ammu-Nation."
 ],
 "open-gta6:weapon-spawn-060": [
  "Unique weapon, on the coffee table on the second floor of the warehouse.",
  "Arme unique sur la table basse au deuxième niveau de l’entrepôt."
 ],
 "open-gta6:weapon-spawn-061": [
  "Up top, by the card.",
  "En hauteur, près de la carte."
 ],
 "open-gta6:weapon-spawn-062": [
  "Unique SMG very close to the door.",
  "Mitraillette unique tout près de la porte."
 ],
 "open-gta6:weapon-spawn-063": [
  "On a weapon case, close to the safe.",
  "Sur une mallette d’arme, près du coffre."
 ],
 "open-gta6:weapon-spawn-064": [
  "In the garage of the robbery opportunity.",
  "Dans le garage du point de braquage signalé dans le jeu."
 ],
 "open-gta6:weapon-spawn-066": [
  "Two unique 1922 pistols inside the caravan.",
  "Deux pistolets 1922 uniques à l’intérieur de la caravane."
 ],
 "open-gta6:weapon-spawn-067": [
  "Go into the house and search the oven.",
  "Entre dans la maison et fouille le four, dans le jeu."
 ],
 "open-gta6:weapon-spawn-068": [
  "Inside a metal box.",
  "Dans une boîte métallique."
 ],
 "open-gta6:weapon-spawn-069": [
  "On the sea floor, right under the Cocaine Yacht.",
  "Sur le fond marin, juste sous le yacht Cocaine Yacht."
 ],
 "open-gta6:weapon-spawn-070": [
  "Unique AR: in a weapon case beside the safe in the right dorm.",
  "Fusil d’assaut unique dans une mallette d’arme près du coffre, dans le dortoir de droite."
 ],
 "open-gta6:weapon-spawn-071": [
  "Unique revolver in a SCOOP crate, alongside a few bricks of cocaine.",
  "Revolver unique dans une caisse SCOOP, à côté de quelques pains de cocaïne."
 ],
 "open-gta6:weapon-spawn-072": [
  "After killing Booker you can take this gun off his body.",
  "Après avoir éliminé Booker dans le jeu, l’arme peut être récupérée sur son corps selon la source."
 ],
 "open-gta6:weapon-spawn-073": [
  "In a trailer.",
  "Dans une caravane."
 ],
 "open-gta6:weapon-spawn-074": [
  "A unique weapon you can buy from this store.",
  "Arme unique disponible à l’achat dans ce magasin."
 ],
 "open-gta6:weapon-spawn-075": [
  "In the room with the two safes.",
  "Dans la pièce contenant les deux coffres."
 ],
 "open-gta6:weapon-spawn-076": [
  "Shoot the glider down by aiming at its ropes.",
  "Dans le jeu, fais tomber le planeur en visant ses cordes."
 ],
 "open-gta6:weapon-spawn-077": [
  "In the underwater cave: scuba gear can be picked up at the stairs.",
  "Dans la grotte sous-marine. Un équipement de plongée est signalé au niveau de l’escalier."
 ],
 "open-gta6:weapon-spawn-078": [
  "In front of Dunk's trailer: shoot the rope holding the couch in the tree, then sit on it to find the revolver.",
  "Devant la caravane de Dunk : dans le jeu, tire sur la corde qui retient le canapé dans l’arbre, puis assieds-toi dessus pour trouver le revolver."
 ],
 "open-gta6:unique-weapon-001": [
  "For sale at Pawn & Gun in Port Gellhorn.",
  "En vente chez Pawn & Gun à Port Gellhorn."
 ]
});
const actions={vehicles:"Repérer le véhicule et vérifier s’il est disponible",weapons:"Localiser l’arme et vérifier si elle est récupérable",collection:"Retrouver l’objet de collection et vérifier son obtention",money:"Vérifier le gain annoncé et ses conditions dans le jeu",secrets:"Examiner le repère et vérifier le secret signalé",activities:"Identifier l’activité et vérifier ses conditions d’accès",services:"Localiser le service et vérifier son accessibilité",transport:"Identifier le point de transport",explore:"Explorer le lieu et relever ses particularités",geography:"Identifier le repère pour s’orienter",lodging:"Localiser le lieu et vérifier son accessibilité",buildings:"Identifier le bâtiment",infrastructure:"Repérer l’infrastructure",public:"Localiser le lieu public"};
const specific={card:"Retrouver la carte de collection",bottle:"Retrouver la bouteille et son message",meteorite:"Repérer le fragment de météorite",treasure:"Examiner le point de trésor signalé",mural:"Identifier la fresque ou le motif signalé",magazine:"Retrouver le magazine",streetart:"Identifier l’œuvre de rue",race:"Vérifier l’accès à l’épreuve",bridge:"Identifier le passage sous le pont signalé",stunt:"Vérifier le point de cascade signalé",fishing:"Repérer le lieu de pêche",hunting:"Repérer la zone de chasse",shop:"Identifier le commerce et ses services",safehouse:"Vérifier si la planque est accessible",food:"Localiser le point de restauration"};
function guide(p,nearby,config,done){
 const french=typeof p.description_fr==="string"&&p.description_fr.trim()||(sourceTexts[p.id]===p.description?translations[p.id]:"")||(Object.hasOwn(batch001,p.id)&&batch001[p.id][0]===p.description?batch001[p.id][1]:"")||"";
 const original=typeof p.description==="string"?p.description.trim():"";
 const area=p.area?" — "+p.area:"";
 const type=nearby?.types?.[p.kind]||p.kind||"Point d’intérêt";
 const objective=((Object.hasOwn(specific,p.type)?specific[p.type]:null)||(Object.hasOwn(actions,p.kind)?actions[p.kind]:null)||"Identifier le point signalé")+" : "+p.name+area+".";
 const access=nearby?.availability?.(p,config||{})||{state:"unknown",reason:"Prérequis non documentés."};
 const extra=supplements[p.id];
 const supplement=extra&&extra.name===p.name&&extra.kind===p.kind&&extra.area===p.area?extra:null;
 return {supplement,objective,objectiveStatus:done?"Terminé dans ta partie":access.state==="locked"?"Prérequis non satisfaits":access.state==="missable"?"Disponibilité à vérifier":"À vérifier en jeu",french,original,summary:p.name+area+". Catégorie : "+type+".",access};
}
const visibleKinds=Object.freeze(["vehicles","weapons","collection","money","secrets"]);
function visiblePoints(points){return points.filter(p=>p&&p.confidence!=="withdrawn"&&visibleKinds.includes(p.kind))}
const api={guide,translations,supplements,batch001,visibleKinds,visiblePoints};if(typeof module!=="undefined"&&module.exports)module.exports=api;else root.LeonidaGuide=api;
})(typeof globalThis!=="undefined"?globalThis:this);
