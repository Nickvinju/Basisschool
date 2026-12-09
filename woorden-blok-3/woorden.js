/* =========================================================
   Woorden blok 3 – woordenlijst (Taal, blok 3, les 1 t/m 9)

   Elk woord: week, soort, woord, betekenis, voorbeeldzin.
   In de zin staat het woord tussen [haken]. Zo kan het spel
   het woord in de zin vet maken of er een gat van maken.
   ========================================================= */

const WEKEN = [
  { id: 1, naam: 'Les 1-2-3' },
  { id: 2, naam: 'Les 4-5-6' },
  { id: 3, naam: 'Les 7-8-9' }
];

const W = (week, soort, woord, betekenis, zin) => ({ week, soort, woord, betekenis, zin });

const WOORDEN = [
  // ---------- Les 1-2-3 ----------
  W(1, 'zelfstandig naamwoord', 'de afkomst', 'de familie of het land waar je vandaan komt', 'Mariam is van Indonesische [afkomst], haar ouders komen uit Indonesië.'),
  W(1, 'zelfstandig naamwoord', 'de heimwee', 'het verlangen naar huis, bijvoorbeeld als je op vakantie bent', 'Na een week in het buitenland krijg ik vaak [heimwee].'),
  W(1, 'zelfstandig naamwoord', 'het raakvlak', 'de dingen die hetzelfde zijn', 'In onze muzieksmaak hebben we veel [raakvlakken], we houden van dezelfde zangers.'),
  W(1, 'zelfstandig naamwoord', 'de specialist', 'iemand die heel veel van één ding weet of één ding heel goed kan', 'Die voetballer is een [specialist] in het nemen van vrije trappen.'),
  W(1, 'zelfstandig naamwoord', 'het vermoeden', 'het idee dat iets waarschijnlijk zo is', 'Ik heb het [vermoeden] dat hij de waarheid spreekt.'),
  W(1, 'zelfstandig naamwoord', 'het overzicht', 'een korte en handige manier om dingen te laten zien', 'Op het [overzicht] van het feestprogramma zie je snel wat er wanneer te doen is.'),
  W(1, 'zelfstandig naamwoord', 'de regio', 'het gebied rondom een stad of dorp', 'In de [regio] Utrecht zijn veel bossen.'),
  W(1, 'zelfstandig naamwoord', 'de streek', 'het gebied', 'In deze [streek] zijn veel rivieren.'),
  W(1, 'zelfstandig naamwoord', 'de schoonfamilie', 'de familie van je geliefde', 'De familie van mijn moeder is de [schoonfamilie] van mijn vader.'),
  W(1, 'werkwoord', 'opdelen', 'in stukken verdelen', 'Papa wil de pizza in zes gelijke stukken [opdelen].'),
  W(1, 'werkwoord', 'overlappen', 'een stukje over elkaar heen liggen', 'De vloer ligt vol met kleden die elkaar [overlappen].'),
  W(1, 'werkwoord', 'variëren', 'verschillend zijn', 'De kinderen in onze klas [variëren] erg in lengte.'),
  W(1, 'werkwoord', 'uitsterven', 'ophouden met bestaan, doodgaan', 'De sneeuwluipaard wordt met [uitsterven] bedreigd.'),
  W(1, 'bijvoeglijk naamwoord', 'gevoelig', 'als je snel een bepaald gevoel krijgt van dingen die gebeuren', 'Mijn [gevoelige] zus kan niet tegen zielige films, want daar wordt ze verdrietig van.'),
  W(1, 'bijvoeglijk naamwoord', 'oorspronkelijk', 'zoals het vanaf het begin was', 'Het [oorspronkelijke] idee was om een musical te maken.'),
  W(1, 'bijvoeglijk naamwoord', 'exact', 'precies', 'De film begint om [exact] drie uur.'),
  W(1, 'bijvoeglijk naamwoord', 'globaal', 'ongeveer, niet helemaal precies', 'De [globale] schatting is dat bij de demonstratie vijfduizend mensen zijn.'),
  W(1, 'bijvoeglijk naamwoord', 'karakteristiek', 'opvallend door bepaalde kenmerken', 'In Edam zie je veel huizen met [karakteristieke] gevels.'),
  W(1, 'uitdrukking', 'iets een goede zaak vinden', 'het ermee eens zijn', 'Ik [vind] een helm dragen op de fiets [een goede zaak].'),
  W(1, 'uitdrukking', 'om precies te zijn', 'om het helemaal te laten kloppen', 'Hij komt rond twee uur binnen. [Om precies te zijn]: om drie minuten over twee.'),

  // ---------- Les 4-5-6 ----------
  W(2, 'zelfstandig naamwoord', 'de notitie', 'de tekst die je opschrijft om iets niet te vergeten', 'Ik heb een [notitie] gemaakt van de boodschappen die ik moet doen.'),
  W(2, 'zelfstandig naamwoord', 'de overeenkomst', 'de afspraak over iets waarover je het eens geworden bent', 'We hebben thuis een [overeenkomst] over wie wanneer mag gamen.'),
  W(2, 'zelfstandig naamwoord', 'de streektaal', 'de taal die in een bepaald gebied gesproken wordt', 'Voor een buitenstaander is [streektaal] vaak moeilijk te verstaan.'),
  W(2, 'zelfstandig naamwoord', 'de versie', 'de manier waarop je iets uitvoert', 'Ik heb de nieuwste [versie] van mijn favoriete game.'),
  W(2, 'zelfstandig naamwoord', 'de voorstander', 'iemand die ergens vóór is', 'Kevin is een [voorstander] van meer tekenles op school: hij is dol op tekenen.'),
  W(2, 'werkwoord', 'dreigen', 'bijna gebeuren van iets wat je niet wilt', 'Alle uitstapjes waar ik zo’n zin in had, [dreigen] niet door te gaan!'),
  W(2, 'werkwoord', 'selecteren', 'uitzoeken of kiezen', 'Welke spelers zal de coach voor de wedstrijd [selecteren]?'),
  W(2, 'werkwoord', 'vastleggen', 'ervoor zorgen dat dingen later terug te zien, te horen of te lezen zijn', 'Alle toeristen willen de mooie zonsondergang [vastleggen].'),
  W(2, 'werkwoord', 'aanmoedigen', 'proberen om iemand iets te laten presteren', 'We willen dat onze club kampioen wordt, dus we gaan de spelers [aanmoedigen].'),
  W(2, 'werkwoord', 'stimuleren', 'ervoor zorgen dat iets gebeurt', 'Deze leuke boeken [stimuleren] de leerlingen om meer te lezen.'),
  W(2, 'werkwoord', 'tegengaan', 'proberen iets te stoppen', 'Op school willen we pesten [tegengaan].'),
  W(2, 'uitdrukking', 'op locatie', 'op de plaats waar het gebeurt', 'De zwemkampioen wordt [op locatie] geïnterviewd, in het zwembad.'),
  W(2, 'uitdrukking', 'de gesloten vraag', 'een vraag die je met één of twee woorden kunt beantwoorden', 'Een [gesloten vraag] is: Ben jij dol op fruit?'),
  W(2, 'uitdrukking', 'de open vraag', 'een vraag die ervoor zorgt dat je gaat vertellen', 'Een [open vraag] is: Wat heb jij in je vakantie gedaan?'),
  W(2, 'uitdrukking', 'het behoud van', 'het zorgen dat iets niet verloren gaat', 'Wij voeren met de klas actie voor [het behoud van] het regenwoud.'),
  W(2, 'uitdrukking', 'het halve werk', 'als je dat hebt of hebt gedaan, is de rest niet moeilijk meer', 'Als je gaat klussen, is goed gereedschap [het halve werk].'),
  W(2, 'uitdrukking', 'het ijs breken', 'ervoor zorgen dat een ander zich prettig voelt', 'Met een grapje probeer ik [het ijs] te [breken].'),
  W(2, 'uitdrukking', 'iets onder de knie krijgen', 'iets leren en steeds beter worden', 'Mijn kleine zusje begint het fietsen [onder de knie] te [krijgen], ze valt niet meer zo vaak.'),
  W(2, 'uitdrukking', 'onder druk staan', 'het moeilijk hebben, bijna verdwijnen', 'Sommige diersoorten [staan] zwaar [onder druk], ze sterven bijna uit doordat het klimaat verandert.'),
  W(2, 'overig', 'onlangs', 'kortgeleden', 'Die foto heb ik [onlangs] nog gezien, namelijk vorige week.'),

  // ---------- Les 7-8-9 ----------
  W(3, 'zelfstandig naamwoord', 'de aantekening', 'de korte tekst die je opschrijft om iets te onthouden, de notitie', 'Ik maak een [aantekening] van wat de leerkracht zegt, zodat ik het niet vergeet.'),
  W(3, 'zelfstandig naamwoord', 'de conclusie', 'dat wat je begrijpt door informatie die je krijgt', 'De bel gaat. [Conclusie]: er staat iemand voor de deur.'),
  W(3, 'zelfstandig naamwoord', 'het lettertype', 'de manier waarop letters zijn vormgegeven', 'Ik gebruik voor mijn verhaal een makkelijk leesbaar [lettertype].'),
  W(3, 'zelfstandig naamwoord', 'het script', 'een plan dat je opschrijft voor iets wat je gaat maken', 'Ik schrijf eerst een [script], daarna maak ik de presentatie.'),
  W(3, 'zelfstandig naamwoord', 'de uitkomst', 'het resultaat', 'De [uitkomst] van mijn onderzoek is verrassend.'),
  W(3, 'zelfstandig naamwoord', 'de wetenschapper', 'iemand die een studie heeft gevolgd over een onderwerp', 'De [wetenschapper] ontdekte een manier om zout water zoet te maken.'),
  W(3, 'werkwoord', 'aanpakken', 'doen', 'Als we het werk samen [aanpakken], is het zo gebeurd.'),
  W(3, 'werkwoord', 'formuleren', 'op een bepaalde manier iets zeggen of opschrijven', 'Kun je die moeilijke zin anders [formuleren]? Ik begrijp nu niet wat je bedoelt.'),
  W(3, 'werkwoord', 'raadplegen', 'informatie opzoeken', 'Voor dat moeilijke woord [raadpleegt] Joshua het woordenboek op internet.'),
  W(3, 'bijvoeglijk naamwoord', 'digitaal', 'op de computer', 'Een blog is een [digitaal] dagboek.'),
  W(3, 'bijvoeglijk naamwoord', 'spaarzaam', 'zuinig', 'Als je niet veel geld hebt, moet je er [spaarzaam] mee omgaan.'),
  W(3, 'uitdrukking', 'het moeten doen met', 'niets beters hebben dan', 'Papa heeft vanavond geen tijd om te koken. We [moeten het doen met] diepvriespizza’s.'),
  W(3, 'uitdrukking', 'verwijzen naar', 'naar een andere plaats sturen', 'Dat boek staat hier niet, daarvoor [verwijs] ik je [naar] de schoolbieb.'),
  W(3, 'uitdrukking', 'voor geen meter', 'helemaal niet', 'Wat een slechte puntenslijper. Hij werkt [voor geen meter]!'),
  W(3, 'overig', 'puntsgewijs', 'punt voor punt', 'In het recept staat [puntsgewijs] hoe je pasta moet koken.')
];
WOORDEN.forEach((w, i) => { w.id = i; });

/* Woorden die zo op elkaar lijken dat ze nooit samen als keuze verschijnen */
const LIJKEN_OP = [
  ['de notitie', 'de aantekening'],
  ['de streek', 'de regio'],
  ['exact', 'om precies te zijn'],
  ['aanmoedigen', 'stimuleren'],
  ['de uitkomst', 'de conclusie'],
  ['de streek', 'de streektaal']
];

/* Woordclusters: een kopwoord met de woorden die erbij horen.
   Clusters met hetzelfde 'paar' staan in het boek tegenover elkaar. */
const CLUSTERS = [
  { week: 1, paar: 'precies', kop: 'globaal', leden: ['ongeveer', 'bij benadering'] },
  { week: 1, paar: 'precies', kop: 'exact', leden: ['precies', 'nauwkeurig'] },
  { week: 1, paar: 'gebied', kop: 'het gebied', leden: ['de streek', 'de regio', 'de provincie', 'het gewest'] },
  { week: 2, paar: 'remmen', kop: 'tegengaan', leden: ['afremmen'] },
  { week: 2, paar: 'remmen', kop: 'stimuleren', leden: ['aanmoedigen'] },
  { week: 2, paar: 'vraag', kop: 'de gesloten vraag', leden: ['vraagt om een kort antwoord', 'begint vaak met een werkwoord'] },
  { week: 2, paar: 'vraag', kop: 'de open vraag', leden: ['vraagt om een lang antwoord', 'begint vaak met een vraagwoord'] }
];
