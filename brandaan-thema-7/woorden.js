/* =========================================================
   Brandaan thema 7 – begrippenlijst (Geschiedenis, groep 5-6)
   Tijd van pruiken en revoluties: slavernij

   Elk begrip: les, soort, woord, betekenis, voorbeeldzin.
   In de zin staat het woord tussen [haken]. Zo kan het spel
   het woord in de zin vet maken of er een gat van maken.
   ========================================================= */

const WEKEN = [
  { id: 1, naam: 'Les 1 Handel in mensen' },
  { id: 2, naam: 'Les 2 Leven als tot slaaf gemaakte' },
  { id: 3, naam: 'Les 3 Stop slavernij!' }
];

const W = (week, soort, woord, betekenis, zin) => ({ week, soort, woord, betekenis, zin });

const WOORDEN = [
  // ---------- Les 1 Handel in mensen ----------
  W(1, 'handel', 'de WIC', 'een handelsvereniging die handelde met Afrika en Amerika (West-Indische Compagnie)', 'De schepen van de [WIC] voeren naar West-Afrika en Amerika.'),
  W(1, 'handel', 'de handel in mensen', 'het kopen en verkopen van mensen die niets over zichzelf te vertellen hebben', 'De WIC deed aan [handel in mensen].'),
  W(1, 'plaats', 'Fort Elmina', 'een handelspost in West-Afrika waar gevangenen werden gekocht om naar Amerika verscheept te worden', 'In [Fort Elmina] kocht de WIC gevangenen voor Amerika.'),
  W(1, 'handel', 'de driehoekshandel', 'de handel tussen Europa, West-Afrika en Amerika in de tijd van pruiken en revoluties', 'Geweren naar Afrika, mensen naar Amerika en suiker naar de Republiek: dat heette de [driehoekshandel].'),
  W(1, 'plaats', 'Suriname', 'een land in Zuid-Amerika dat vroeger een kolonie van Nederland was', 'Veel gevangenen kwamen terecht in [Suriname].'),
  W(1, 'plaats', 'de kolonie', 'een gebied dat door een ander land is veroverd, meestal bedoeld voor de handel', 'Suriname was een [kolonie] van de Republiek.'),

  // ---------- Les 2 Leven als tot slaaf gemaakte ----------
  W(2, 'leven', 'de plantage', 'een grote boerderij in een warm land waar bijvoorbeeld katoen, tabak of suiker verbouwd wordt', 'De tot slaaf gemaakten kapten suikerriet op de [plantage].'),
  W(2, 'leven', 'de lijfstraf', 'een straf die pijn doet, bijvoorbeeld zweepslagen', 'De bazen gaven hun gevangenen soms een [lijfstraf].'),
  W(2, 'verzet', 'de marron', 'een ontsnapte tot slaaf gemaakte in Suriname die in het oerwoud is gaan wonen', 'Een [marron] was gevlucht naar het oerwoud.'),

  // ---------- Les 3 Stop slavernij! ----------
  W(3, 'verzet', 'de anti-slavernijbeweging', 'mensen die in opstand kwamen tegen de slavernij en de slavernij wilden afschaffen', 'De [anti-slavernijbeweging] vond dat alle mensen dezelfde rechten moesten krijgen.'),
  W(3, 'einde', 'de afschaffing van de slavernij', 'het verbieden van de slavernij; vanaf dat moment was het verboden om mensen te dwingen voor anderen te werken', 'Op 1 juli 1863 was de [afschaffing van de slavernij].'),
  W(3, 'herinneren', 'Keti Koti', 'het herdenken en vieren van de afschaffing van de slavernij; het betekent: gebroken ketens', 'Elk jaar op 1 juli is het [Keti Koti].'),
  W(3, 'herinneren', 'het monument', 'een beeld dat bedoeld is om je aan iets of iemand te herinneren', 'Het [monument] helpt ons de tijd van de slavernij niet te vergeten.')
];
WOORDEN.forEach((w, i) => { w.id = i; });

/* Woorden die zo op elkaar lijken dat ze nooit samen als keuze verschijnen */
const LIJKEN_OP = [];

/* Kennisvragen uit de lesteksten. Die komen ook in de oefentoets.
   goed = het goede antwoord, fout = de foute keuzes. */
const K = (week, vraag, goed, fout, uitleg) => ({ week, vraag, goed, fout, uitleg });
const KENNIS = [
  // Les 1
  K(1, 'Wat vervoerden de schepen van de WIC naar Fort Elmina in West-Afrika?', 'geweren en drank', ['suiker en katoen', 'tabak en koffie', 'goud en zilver'], 'De WIC bracht geweren en drank naar Afrika en kocht daar mensen.'),
  K(1, 'Wat werd er in Amerika gekocht voor de Republiek?', 'suiker, katoen en tabak', ['geweren en drank', 'specerijen en thee', 'hout en steen'], 'In Amerika kocht de WIC suiker, katoen en tabak voor de Republiek.'),
  K(1, 'Wie leverden de gevangenen in Afrika aan de WIC?', 'stamhoofden en mensenrovers', ['de koning van de Republiek', 'boeren uit Suriname', 'de marrons'], 'Stamhoofden leverden gevangenen. Ook waren er mensenrovers die mensen ontvoerden.'),
  K(1, 'Tussen welke drie gebieden ging de driehoekshandel?', 'Europa, West-Afrika en Amerika', ['Europa, Azië en Australië', 'Suriname, Indonesië en Nederland', 'Afrika, Azië en Amerika'], 'De driehoekshandel ging tussen Europa, West-Afrika en Amerika.'),
  K(1, 'Hoe was de reis van Afrika naar Amerika voor de gevangenen?', 'zwaar: sommigen werden ziek en stierven onderweg', ['kort en makkelijk', 'ze reisden als gewone passagiers', 'ze mochten zelf kiezen waar ze heen gingen'], 'De reis was zwaar. Sommige gevangenen werden ziek en stierven onderweg.'),
  K(1, 'In welke tijd werd de WIC opgericht?', 'de tijd van pruiken en revoluties', ['de tijd van jagers en boeren', 'de tijd van ridders en monniken', 'de tijd van wereldoorlogen'], 'De WIC werd opgericht in de tijd van pruiken en revoluties.'),

  // Les 2
  K(2, 'Wie werkten er eerst op de plantages in Suriname, voordat er Afrikanen kwamen?', 'indianen', ['Nederlanders', 'marrons', 'Chinezen'], 'Eerst werkten er indianen op de plantages, later Afrikanen.'),
  K(2, 'Wat deden tot slaaf gemaakten op een suikerplantage?', 'suikerriet kappen en werken in de suikerfabriek', ['katoen verkopen op de markt', 'schepen bouwen voor de WIC', 'les geven op school'], 'Op suikerplantages kapten ze suikerriet en werkten ze in een suikerfabriek.'),
  K(2, 'Hoe verzetten tot slaaf gemaakten zich bijvoorbeeld?', 'door te doen alsof ze ziek waren', ['door naar school te gaan', 'door een brief aan de koning te sturen', 'door extra hard te werken'], 'Ze verzetten zich bijvoorbeeld door te doen alsof ze ziek waren, of door te vluchten.'),
  K(2, 'Waarom vielen marrons soms plantages aan?', 'om gevangenen te bevrijden', ['om suiker te stelen voor de WIC', 'om er zelf eigenaar van te worden', 'omdat de WIC dat vroeg'], 'Marrons vielen soms plantages aan om gevangenen te bevrijden.'),
  K(2, 'Waar gingen marrons wonen?', 'in het oerwoud', ['in Fort Elmina', 'in de Republiek', 'op een schip van de WIC'], 'Marrons waren gevlucht en gingen in het oerwoud wonen.'),

  // Les 3
  K(3, 'Op welke datum werd de slavernij afgeschaft?', '1 juli 1863', ['1 januari 1800', '5 mei 1945', '1 juli 1963'], 'Op 1 juli 1863 werd de slavernij afgeschaft.'),
  K(3, 'Wat betekent Keti Koti?', 'gebroken ketens', ['vrije mensen', 'nieuw land', 'grote feestdag'], 'Keti Koti betekent: gebroken ketens.'),
  K(3, 'Wat moesten de vrijgemaakte gevangenen na 1863 nog doen?', 'nog tien jaar op de plantage werken voor weinig loon', ['meteen terug naar Afrika', 'tien jaar naar school', 'niets, ze waren meteen helemaal vrij'], 'Ze moesten nog tien jaar op de plantage blijven werken voor weinig loon.'),
  K(3, 'Was Nederland er vroeg of laat bij met het afschaffen van de slavernij?', 'laat: Nederland was een van de laatste landen', ['vroeg: Nederland was het eerste land', 'Nederland heeft de slavernij nooit afgeschaft', 'precies tegelijk met alle andere landen'], 'Nederland was een van de laatste landen die de slavernij afschafte.'),
  K(3, 'Wat vond de anti-slavernijbeweging?', 'dat alle mensen dezelfde rechten moesten krijgen', ['dat de WIC meer schepen moest bouwen', 'dat alleen rijke mensen naar school mochten', 'dat de plantages groter moesten worden'], 'Iedereen moest dezelfde rechten krijgen, naar school kunnen en christen kunnen worden.'),
  K(3, 'Komt slavernij nu nog voor?', 'ja, ook nu komt slavernij nog voor', ['nee, sinds 1863 nergens meer', 'alleen nog in Suriname', 'alleen nog in films'], 'Toch komt slavernij ook nu nog voor.')
];
KENNIS.forEach((k, i) => { k.id = 'k' + i; });

/* Samenvatting uit 'Leren voor de toets' (staat onder de begrippenlijst) */
const SAMENVATTING = [
  { week: 1, tekst: 'In de tijd van pruiken en revoluties werd de <b>WIC</b> opgericht. De WIC deed aan <b>handel in mensen</b>. De schepen van de WIC vervoerden geweren en drank naar <b>Fort Elmina</b> in West-Afrika. Daar kocht de WIC mensen die ze tot slaaf maakten voor Amerika. In Amerika werden suiker, katoen en tabak gekocht voor de Republiek. Dit heette de <b>driehoekshandel</b>. De gevangenen werden geleverd door stamhoofden in Afrika. Ook waren er mensenrovers die mensen ontvoerden. De reis naar Amerika was zwaar. Sommige gevangenen werden ziek en stierven onderweg. Veel gevangenen kwamen terecht in <b>Suriname</b>, een <b>kolonie</b> van de Republiek.' },
  { week: 2, tekst: 'De tot slaaf gemaakten werkten in Suriname op <b>plantages</b>. Eerst werkten er indianen, later Afrikanen. Het werk was zwaar. Op suikerplantages kapten tot slaaf gemaakten suikerriet en werkten ze in een suikerfabriek. Er waren ook gevangenen die andere gevangenen moesten bewaken, of die kookten voor de eigenaar. De bazen konden met hun gevangenen doen wat ze wilden, bijvoorbeeld <b>lijfstraffen</b> geven. De tot slaaf gemaakten verzetten zich door bijvoorbeeld te doen alsof ze ziek waren. Sommigen lukte het om het oerwoud in te vluchten. Zij worden <b>marrons</b> genoemd. Marrons vielen soms de plantages aan om gevangenen te bevrijden.' },
  { week: 3, tekst: 'In Europa vonden steeds meer mensen dat iedereen gelijk was. Zo ontstond de <b>anti-slavernijbeweging</b>. Alle mensen moesten dezelfde rechten krijgen. Iedereen moest naar school kunnen en christen kunnen worden. Op 1 juli 1863 was het zover: de <b>afschaffing van de slavernij</b>. Nederland was een van de laatste landen. De vrijgemaakte gevangenen moesten wel nog tien jaar blijven werken op de plantage voor weinig loon. Elk jaar wordt het einde van de slavernij herdacht en gevierd. Dat heet <b>Keti Koti</b>. Er zijn ook <b>monumenten</b> om de tijd van de slavernij niet te vergeten. Toch komt slavernij ook nu nog voor.' }
];
