# Erzeugt daten/angebote.json aus den von Hand geprüften Startdaten. Danach pflegt werkzeuge/sammeln.mjs weiter.
# Zeile: Name | Preis-Kürzel | Straße | PLZ | Webseite
# Kürzel: F frei, 50% Rabatt, E ermäßigt (Höhe nicht genannt), oder Schild=deutsch//englisch
import json,re,sys,hashlib
plz={}
for x in json.load(open(sys.argv[1])): plz.setdefault(x['zipcode'],(x['place'],float(x['latitude']),float(x['longitude'])))
P={}; O=[]
def pas(id,stadt,name,land,lat,lon,zoom,wer,wer_en,amt,quellen,hinweis=''):
    P[id]=dict(id=id,stadt=stadt,name=name,land=land,lat=lat,lon=lon,zoom=zoom,wer=wer,wer_en=wer_en,link=amt,quellen=quellen)
    if hinweis: P[id]['hinweis'],P[id]['hinweis_en']=hinweis.split('//')
def add(p,q,stand,txt):
    for l in txt.strip().splitlines():
        n,k,s,z,u=[x.strip() for x in l.split('|')]
        if k=='F': b,d,e='frei','Eintritt frei','Free entry'
        elif k=='E': b,d,e='günstiger','Ermäßigt. Die genaue Höhe erfährst du beim Veranstalter.','Reduced. Ask the organiser for the exact amount.'
        elif re.fullmatch(r'\d+%',k): b=k.replace('%',' %'); d=f'{b} Ermäßigung'; e=f'{k[:-1]}% off'
        else: b,r=k.split('=',1); d,e=r.split('//')
        o=dict(id=p+'-'+hashlib.sha1((p+n).encode()).hexdigest()[:8],pass_=p,name=n,schild=b,preis=d,preis_en=e,web=('https://'+u if u and not u.startswith('http') else u),quelle=q,stand=stand)
        if z:
            ort,la,lo=plz[z]; o.update(adresse=f'{s}, {z} {ort}',lat=la,lon=lo,genau=False)
        o['pass']=o.pop('pass_'); O.append(o)
SOZ='Wer Grundsicherung, Bürgergeld, Sozialhilfe, Wohngeld oder Leistungen für Asylbewerber bekommt'
ENS='People receiving basic income support, social assistance, housing benefit or asylum seeker benefits'
H='https://www.hannover.de/Leben-in-der-Region-Hannover/Soziales/Sozialleistungen-weitere-Hilfen/HannoverAktivPass'
hd='https://www.hannover.de/content/download/'
hk,hf,hs,hj=[hd+x for x in ('221974/file/240410_Kunst,%20Kultur%20und%20Bildung.pdf','221976/file/Freizeit%20und%20Sport.pdf','221978/file/Shopping%20und%20Service.pdf','221979/file/Angebote%20fuer%20Kinder%20und%20Jugendliche.pdf')]
hz,hg='https://www.zoo-hannover.de/sozialkonditionen','https://herrenhaeuser-gaerten.hannover.de/Besuch-planen/Eintrittspreise'
pas('hannover','Hannover','HannoverAktivPass','Niedersachsen',52.374,9.738,12,'Wer in der Stadt Hannover gemeldet ist und Bürgergeld, Grundsicherung, Sozialhilfe, Wohngeld oder Leistungen für Asylbewerber bekommt. Kinder ab Geburt. Meist kommt der Pass automatisch per Post.','Residents of the city of Hanover receiving basic income support, social assistance, housing benefit or asylum seeker benefits. Children from birth. The pass usually arrives by post automatically.',H,[hk,hf,hs,hj,hz,hg])
add('hannover',hz,'2026-12','Erlebnis-Zoo Hannover | 11,05 €=Erwachsene 11,05 €, 17 bis 24 Jahre 8,65 €, 3 bis 16 Jahre 7,35 €, unter 3 frei. Winterpreise, bitte Pass und Ausweis mitbringen.//Adults €11.05, ages 17 to 24 €8.65, ages 3 to 16 €7.35, under 3 free. Winter prices, bring your pass and ID. | Adenauerallee 1 | 30175 | www.zoo-hannover.de/sozialkonditionen')
add('hannover',hg,'2026-12','Herrenhäuser Gärten | 50%| Herrenhäuser Straße 4 | 30419 | herrenhaeuser-gaerten.hannover.de')
add('hannover',hs,'2026-12','''fairKauf Kaufhaus City | 20 %=20 % Rabatt auf den Einkauf//20% off your purchase | Limburgstraße 1 | 30159 | www.fairkauf-hannover.de
fairKauf Linden | 20 %=20 % Rabatt auf den Einkauf//20% off your purchase | Deisterstraße 77 | 30449 | www.fairkauf-hannover.de
fairKauf Mühlenberg | 20 %=20 % Rabatt auf den Einkauf//20% off your purchase | Tresckowstraße 18b | 30457 | www.fairkauf-hannover.de
fairKauf Möbel Vahrenwald | 20 %=20 % Rabatt auf den Einkauf//20% off your purchase | Vahrenwalder Straße 207 | 30165 | www.fairkauf-hannover.de
AfB gebrauchte Computer | 10 %=10 % Rabatt auf gebrauchte Computer und Geräte//10% off used computers and devices | Meelbaumstraße 14 | 30165 | www.afb-group.eu/hannover
Geschenkdesign Friese | 10 %=10 % Rabatt auf alle Grußkarten//10% off all greeting cards | Stünkelstraße 12 | 30419 | www.geschenkdesign-friese.de
Haireffekt Friseur | 25 %=25 % Ermäßigung auf verschiedene Leistungen//25% off various services | Vahrenwalder Straße 140 | 30165 | ''')
add('hannover',hk,'2024-04','''collegium musicum der Universität | frei=Freier Eintritt zu Konzerten, Pass an der Abendkasse zeigen//Free entry to concerts, show your pass at the box office | Welfengarten 1 | 30167 | www.orchester.uni-hannover.de
Sprengel Museum | E | Kurt-Schwitters-Platz 1 | 30169 | www.sprengel-museum.de
Museum August Kestner | E | Trammplatz 3 | 30159 | www.museum-august-kestner.de
Landesmuseum Hannover | E | Willy-Brandt-Allee 5 | 30169 | www.landesmuseum-hannover.niedersachsen.de
Museum Wilhelm Busch | E | Georgengarten 1 | 30167 | www.karikatur-museum.de
Kunstverein Hannover | E | Sophienstraße 2 | 30159 | www.kunstverein-hannover.de
Kestner Gesellschaft | E | Goseriede 11 | 30159 | www.kestnergesellschaft.de
Staatsoper Hannover | E | Opernplatz 1 | 30159 | www.staatstheater-hannover.de
Schauspiel Hannover | E | Prinzenstraße 9 | 30159 | www.staatstheater-hannover.de
Kommunales Kino im Künstlerhaus | E | Sophienstraße 2 | 30159 | www.koki-hannover.de
Kulturzentrum Pavillon | E | Lister Meile 4 | 30161 | www.pavillon-hannover.de
Kulturzentrum Faust | E | Zur Bettfedernfabrik 3 | 30451 | www.kulturzentrum-faust.de
MeRz Theater | E | Brehmstraße 10 | 30173 | www.merz-theater.de
die hinterbuehne | E | Hildesheimer Straße 39a | 30169 | www.die-hinterbuehne.de
Stadtbibliothek Hannover | frei=Keine Lesegebühr//No library fee | Hildesheimer Straße 12 | 30169 | www.stadtbibliothek-hannover.de
Volkshochschule Hannover | E | Burgstraße 14 | 30159 | www.vhs-hannover.de''')
add('hannover',hf,'2026-11','''Hannover Indians, Eishockey | E | Am Pferdeturm 7 | 30625 | www.hannover-indians.de
Die Recken, Handball | günstiger=Ermäßigter Eintritt bei Heimspielen//Reduced entry to home games | | | www.die-recken.de
SEA LIFE Hannover | E | Herrenhäuser Straße 4a | 30419 | www.visitsealife.com/hannover
Tanzschule u-dance | E | Wörthstraße 38 | 30161 | www.u-dance.de
OLANDOs Dance Complex | 20 %=20 % Rabatt auf die Mitgliedschaft//20% off membership | | | www.olandos.de
ADAC Marathon Hannover | bis 50 %=Bis zu 50 % Rabatt auf die Startgebühr//Up to 50% off the entry fee | | | www.marathon-hannover.de/hannover-aktiv-pass
Sportvereine für Kinder und Jugendliche | Zuschuss=Der Vereinsbeitrag kann übernommen werden//Club fees can be covered | | | www.hannover.de/sport''')
add('hannover',hj,'2026-11','''Kindermuseum Zinnober | E | Badenstedter Straße 48 | 30453 | www.kindermuseum-hannover.de
Jugend Ferien-Service | 50 %=Ferienfahrten zum halben Preis//Holiday trips at half price | | | www.jugendferienservice-hannover.de''')
M='https://stadt.muenchen.de/dam//Home/Stadtverwaltung/Sozialreferat/sozialamt/Broschuere_Muenchen_Pass_alle_Sprachen/broschuere-muenchen-pass-deutsch.pdf'
pas('muenchen','München','München-Pass','Bayern',48.137,11.575,12,'Wer in München wohnt und Grundsicherung, Bürgergeld, Wohngeld, Kinderzuschlag oder Leistungen für Asylbewerber bekommt, ein FSJ, FÖJ oder den Bundesfreiwilligendienst macht oder ein geringes Einkommen hat.','Munich residents receiving basic income support, housing benefit, child supplement or asylum seeker benefits, volunteers in FSJ, FÖJ or BFD, and people on a low income.',M,[M])
S1='1 €=Sonntags 1 € Eintritt//€1 entry on Sundays'
add('muenchen',M,'2026-06',f'''Deutsches Museum | E | Museumsinsel 1 | 80538 | www.deutsches-museum.de
Haus der Kunst | E | Prinzregentenstraße 1 | 80538 | www.hausderkunst.de
Jüdisches Museum München | F | St.-Jakobs-Platz 16 | 80331 | www.juedisches-museum-muenchen.de
Lenbachhaus | F | Luisenstraße 33 | 80333 | www.lenbachhaus.de
Museum Villa Stuck | F | Prinzregentenstraße 60 | 81675 | www.villastuck.de
NS-Dokumentationszentrum | frei=Eintritt frei für alle//Free entry for everyone | Max-Mannheimer-Platz 1 | 80333 | www.nsdoku.de
Kunsthalle München | günstiger=Ermäßigter Eintritt, auch zusätzlich zum günstigen Dienstag//Reduced entry, also on top of the discounted Tuesday | Theatinerstraße 8 | 80333 | www.kunsthalle-muc.de
Alte Pinakothek | {S1} | Barer Straße 27 | 80333 | www.pinakothek.de
Pinakothek der Moderne | {S1} | Barer Straße 40 | 80333 | www.pinakothek.de
Museum Brandhorst | {S1} | Theresienstraße 35a | 80333 | www.pinakothek.de
Sammlung Schack | {S1} | Prinzregentenstraße 9 | 80538 | www.pinakothek.de
Bayerisches Nationalmuseum | {S1} | Prinzregentenstraße 3 | 80538 | www.bayerisches-nationalmuseum.de
Paläontologisches Museum | {S1} | Richard-Wagner-Straße 10 | 80333 | www.bspg.snsb.de
Glyptothek | {S1} | Königsplatz 3 | 80333 | www.antike-am-koenigsplatz.de
Staatliche Antikensammlungen | {S1} | Königsplatz 1 | 80333 | www.antike-am-koenigsplatz.de
Museum Reich der Kristalle | {S1} | Theresienstraße 41 | 80333 | www.mineralogische-staatssammlung.de
Museum Fünf Kontinente | {S1} | Maximilianstraße 42 | 80538 | www.museum-fuenf-kontinente.de
Museum für Abgüsse klassischer Bildwerke | {S1} | Katharina-von-Bora-Straße 10 | 80333 | www.abgussmuseum.de
Museum Ägyptischer Kunst | {S1} | Gabelsbergerstraße 35 | 80333 | www.smaek.de
Bier- und Oktoberfestmuseum | E | Sterneckerstraße 2 | 80331 | www.bier-und-oktoberfestmuseum.de
Kindermuseum München | E | Arnulfstraße 3 | 80335 | www.kindermuseum-muenchen.de
Kinderkunsthaus | frei=Kostenlose Tickets, vorher online buchen//Free tickets, book online in advance | Römerstraße 21 | 80801 | www.kinderkunsthaus.de
Bayerische Staatsoper | günstiger=Ermäßigte Restkarten an der Abendkasse//Reduced last-minute tickets at the box office | Max-Joseph-Platz 2 | 80539 | www.staatsoper.de
Residenztheater | günstiger=Ermäßigte Karten ab 30 Minuten vor Beginn, solange es welche gibt//Reduced tickets from 30 minutes before the show, while available | Max-Joseph-Platz 1 | 80539 | www.residenztheater.de
Deutsches Theater | günstiger=Ermäßigte Restkarten ab 60 Minuten vor Beginn//Reduced last-minute tickets from 60 minutes before the show | Schwanthalerstraße 13 | 80336 | www.deutsches-theater.de
Gärtnerplatztheater | günstiger=Ermäßigte Restkarten an der Abendkasse//Reduced last-minute tickets at the box office | Gärtnerplatz 3 | 80469 | www.gaertnerplatztheater.de
Hofspielhaus | günstiger=Ermäßigte Karten am Tag der Vorstellung//Reduced tickets on the day of the show | Falkenturmstraße 8 | 80331 | www.hofspielhaus.de
Münchner Kammerspiele | E | Maximilianstraße 26 | 80539 | www.muenchner-kammerspiele.de
Münchner Marionettentheater | E | Blumenstraße 32 | 80331 | www.muema-theater.de
Münchner Theater für Kinder | E | Dachauer Straße 46 | 80335 | www.mtfk.de
Münchner Volkstheater | E | Tumblingerstraße 29 | 80337 | www.muenchner-volkstheater.de
Schauburg | E | Franz-Joseph-Straße 47 | 80801 | www.schauburg.net
Pasinger Fabrik | E | August-Exter-Straße 1 | 81245 | www.pasinger-fabrik.de
Jazzclub Unterfahrt | günstiger=Ermäßigte Karten an der Abendkasse//Reduced tickets at the box office | Einsteinstraße 42 | 81675 | www.unterfahrt.de
Arena Kino | E | Hans-Sachs-Straße 7 | 80469 | www.arena-kino.de
Monopol Kino | E | Schleißheimer Straße 127 | 80797 | www.monopol-kino.de
Neues Maxim | E | Landshuter Allee 33 | 80637 | www.neues-maxim.de
Rio Filmpalast | E | Rosenheimer Straße 46 | 81669 | www.riopalast.de
Theatiner Filmtheater | günstiger=Ermäßigt, gilt nicht für die Hauptvorstellung//Reduced, not valid for the main screening | Theatinerstraße 32 | 80333 | www.theatiner-film.de
Tierpark Hellabrunn | E | Tierparkstraße 30 | 81543 | www.hellabrunn.de
Botanischer Garten | E | Menzinger Straße 65 | 80638 | www.botmuc.de
Allianz Arena Tour | günstiger=Ermäßigter Eintritt, Karten direkt vor Ort//Reduced entry, tickets on site | Werner-Heisenberg-Allee 25 | 80939 | www.allianz-arena.com
Auffahrt Rathausturm | günstiger=Ermäßigte Karten in der Touristinformation im Rathaus//Reduced tickets at the tourist office in the town hall | Marienplatz 8 | 80331 | www.muenchen.travel
Südturm der Frauenkirche | E | Frauenplatz 1 | 80331 | www.muenchner-dom.de
Turm Alter Peter | E | Rindermarkt 1 | 80331 | www.alterpeter.de
Riesenrad Umadum | E | Atelierstraße 11 | 81671 | www.umadum.info
Volkssternwarte | E | Rosenheimer Straße 145h | 81671 | www.sternwarte-muenchen.de
Eisbahn im Prinzregentenstadion | E | Prinzregentenstraße 80 | 81675 | www.muenchen.de/freizeit/eislaufen
Hallen- und Sommerbäder der SWM | günstiger=Ermäßigter oder freier Eintritt in allen Bädern//Reduced or free entry to all pools | | | www.swm.de/baeder
KulturRaum München | frei=Kostenlose Karten für viele Kulturveranstaltungen, vorher anmelden//Free tickets for many cultural events, register first | | | www.kulturraum-muenchen.de
Münchner Stadtbibliothek | günstiger=Ermäßigter Jahresbeitrag//Reduced annual fee | | | www.muenchner-stadtbibliothek.de
Münchner Volkshochschule | günstiger=Ermäßigte Kursgebühren//Reduced course fees | | | www.mvhs.de
Bus und Bahn: Monatskarte S | günstiger=Ermäßigte Monatskarte S des MVV//Reduced monthly ticket S from MVV | | | go.muenchen.de/isarcards
Medikamentenhilfe | günstiger=Verbilligte Medikamente in teilnehmenden Apotheken//Cheaper medicine at participating pharmacies | | | www.muenchen.de/medikamentenhilfe
Sozialer Mittagstisch | frei=Kostenloses Mittagessen für Seniorinnen und Senioren//Free lunch for seniors | | | t1p.de/mpb-mittagstisch''')
k1,k2,k3=['https://www.stadt-koeln.de/artikel/%s/index.html'%x for x in('02171','02174','02169')]
pas('koeln','Köln','Köln-Pass','Nordrhein-Westfalen',50.938,6.96,12,'Wer Sozialhilfe, Grundsicherung, Bürgergeld, Wohngeld, Kinderzuschlag oder Leistungen für Asylbewerber bekommt oder ein geringes Einkommen hat. Manche bekommen ihn automatisch, andere stellen einen Antrag.','People receiving social assistance, basic income support, housing benefit, child supplement or asylum seeker benefits, or with a low income. Some get it automatically, others apply.','https://www.stadt-koeln.de/artikel/65954/index.html',[k1,k2,k3])
DS='frei=Ständige Sammlung frei//Permanent collection free'
add('koeln',k1,'2026-10',f'''Kölnisches Stadtmuseum | {DS} | Minoritenstraße 13 | 50667 | www.museenkoeln.de/koelnisches-stadtmuseum
MAKK, Museum für Angewandte Kunst | {DS} | An der Rechtschule 7 | 50667 | museenkoeln.de/portal/MAKK
Museum für Ostasiatische Kunst | {DS} | Universitätsstraße 100 | 50674 | www.museum-fuer-ostasiatische-kunst.de
Museum Ludwig | {DS} | Heinrich-Böll-Platz 1 | 50667 | www.museum-ludwig.de
Museum Schnütgen | {DS} | Cäcilienstraße 29 | 50667 | www.museum-schnuetgen.de
Rautenstrauch-Joest-Museum | {DS} | Cäcilienstraße 29 | 50667 | www.museenkoeln.de/rautenstrauch-joest-museum
Römisch-Germanisches Museum | {DS} | Cäcilienstraße 46 | 50667 | www.roemisch-germanisches-museum.de
Wallraf-Richartz-Museum | {DS} | Obenmarspforten 40 | 50667 | www.wallraf.museum
NS-Dokumentationszentrum | frei=Dauerausstellung, Gedenkstätte und Sonderausstellungen frei//Permanent exhibition, memorial and special exhibitions free | Appellhofplatz 23 | 50667 | www.nsdok.de
Deutsches Sport und Olympia Museum | 6,50 €=Erwachsene 6,50 €//Adults €6.50 | Im Zollhafen 1 | 50678 | www.sportmuseum.de
Kolumba | 5 €=Erwachsene 5 €, bis 18 Jahre frei//Adults €5, free up to age 18 | Kolumbastraße 4 | 50667 | www.kolumba.de
Schokoladenmuseum | 9,50 €=Erwachsene 9,50 € montags bis freitags, 11 € am Wochenende und an Feiertagen. Bis 18 Jahre frei.//Adults €9.50 Monday to Friday, €11 on weekends and holidays. Free up to age 18. | Am Schokoladenmuseum 1a | 50678 | www.schokoladenmuseum.de''')
add('koeln',k2,'2026-10','''Volkshochschule Köln | 50 %=50 % Ermäßigung auf Kurse//50% off courses | Cäcilienstraße 35 | 50667 | www.koelner-vhs.de
Rheinische Musikschule | 50 %=50 % Ermäßigung auf Unterricht und Leihinstrumente//50% off lessons and instrument hire | Vogelsanger Straße 28 | 50823 | www.stadt-koeln.de/leben-in-koeln/rheinische-musikschule/gebuehren-und-tarife
COMEDIA Theater | günstiger=Ermäßigte Eintrittskarten//Reduced tickets | Vondelstraße 4 | 50677 | www.comedia-koeln.de/tickets
Hänneschen-Theater | bis 50 %=Bis zu 50 % Ermäßigung//Up to 50% off | Eisenmarkt 2 | 50667 | www.haenneschen.de
Kölner Philharmonie | 25 %=25 % Rabatt bei Konzerten der KölnMusik//25% off KölnMusik concerts | Bischofsgartenstraße 1 | 50667 | www.koelner-philharmonie.de/de/kartenkauf
Theater im Bauturm | günstiger=Ermäßigte Eintrittskarten//Reduced tickets | Aachener Straße 24 | 50674 | www.theaterimbauturm.de
Oper Köln | 50% | | | www.oper.koeln/de
Schauspiel Köln | 50% | | | buehnen.koeln
WDR Orchester und Chor | 50 %=50 % Ermäßigung auf Konzerte//50% off concerts | | | www1.wdr.de/orchester-und-chor
Stadtbibliothek Köln | 10 €=10 € für 12 Monate, 5 € für 6 Monate, bis 20 Jahre kostenlos//€10 for 12 months, €5 for 6 months, free up to age 20 | | | www.stadt-koeln.de/service/produkt/bibliothekskarte-der-stadtbibliothek''')
add('koeln',k3,'2026-10','''Kölner Zoo | 50 %=50 % Ermäßigung, außer bei Sonderveranstaltungen//50% off, except for special events | Riehler Straße 173 | 50735 | koelnerzoo.de
Kölner Seilbahn | 6 €=Hin und zurück 6 €, Kinder 3 €//Return trip €6, children €3 | Riehler Straße 180 | 50735 | www.koelner-seilbahn.de
Kölner Dom, Turm | 3 €=Turm 3 €, zusammen mit der Schatzkammer 4,50 €//Tower €3, with the treasury €4.50 | Domkloster 4 | 50667 | www.koelner-dom.de
KD Schifffahrt | 20 %=20 % auf Panorama- und Linienfahrten, auch für eine Begleitperson//20% off panorama and scheduled trips, also for one companion | Frankenwerft 35 | 50667 | www.k-d.com/de
Kölner Haie, Eishockey | 20 %=Etwa 20 % je Preiskategorie//About 20% in each price category | Willy-Brandt-Platz 3 | 50679 | www.haie.de
Slide Cologne, Eislaufen | 25 %=Eislaufen und Eisdisco: Kinder 50 %, Erwachsene 25 % Ermäßigung//Ice skating and ice disco: children 50%, adults 25% off | | | www.slide-cologne.de
KölnBäder | 25 %=Ab 17 Jahren 25 %, unter 17 Jahren 50 % Rabatt. Gilt nicht für die Sauna.//25% off from age 17, 50% off under 17. Not valid for saunas. | | | www.koelnbaeder.de
Movie Park Germany | 27,90 €=27,90 € pro Person ab 4 Jahren, höchstens 5 Personen//€27.90 per person from age 4, up to 5 people | Warner-Allee 1 | 46244 | www.moviepark.de
plusX Freizeitgutscheine | frei=Kostenlose Gutscheine, zum Beispiel für Klettern und Kino//Free vouchers, for example for climbing and cinema | | | www.plusx.social/activities
Sportverein für Kinder und Jugendliche | frei=Mitgliedschaft bis 18 Jahre kostenlos//Free membership up to age 18 | | | www.stadt-koeln.de/leben-in-koeln/freizeit-natur-sport/sportstadt/foerderprogramm-sport-fuer-koeln/kids-junge-erwachsene-seniorinnen-die-clubs''')
D='https://www.duesseldorf.de/duesselpass/verguenstigungskatalog'
pas('duesseldorf','Düsseldorf','Düsselpass','Nordrhein-Westfalen',51.227,6.78,12,SOZ+'. Genaue Regeln stehen bei der Stadt.',ENS+'. The city website has the exact rules.','https://www.duesseldorf.de/duesselpass',[D])
SP='1 €=Benutzung 1 €, Jahreskarte 20 €//Use for €1, annual pass €20'; FH='30 %=30 % auf alle Artikel mit der faircard//30% off everything with the faircard'
add('duesseldorf',D,'2026-12',f'''Aquazoo Löbbecke Museum | F | Kaiserswerther Straße 380 | 40474 | aquazoo-duesseldorf.de
Filmmuseum | F | Schulstraße 4 | 40213 | filmmuseum-duesseldorf.de
Hetjens-Museum | F | Schulstraße 4 | 40213 | www.duesseldorf.de/hetjens
Goethe-Museum | F | Jacobistraße 2 | 40211 | www.goethe-museum.de
Heine-Institut | frei=Museum frei, Veranstaltungen ermäßigt//Museum free, events reduced | Bilker Straße 12 | 40213 | www.duesseldorf.de/heineinstitut
Schumann-Haus | frei=Museum frei, Veranstaltungen ermäßigt//Museum free, events reduced | Bilker Straße 15 | 40213 | www.duesseldorf.de/schumannhaus
Kunstpalast | F | Ehrenhof 4 | 40479 | www.kunstpalast.de
NRW-Forum | F | Ehrenhof 2 | 40479 | www.nrw-forum.de
Kunstsammlung K20 | F | Grabbeplatz 5 | 40213 | www.kunstsammlung.de
Kunstsammlung K21 | F | Ständehausstraße 1 | 40217 | www.kunstsammlung.de
Mahn- und Gedenkstätte | F | Mühlenstraße 29 | 40213 | www.ns-gedenkstaetten.de/nrw
SchifffahrtMuseum | frei=Eintritt frei, sonntags kostenlose Führungen//Free entry, free guided tours on Sundays | Burgplatz 10 | 40213 | www.schifffahrtmuseum.de
Stadtmuseum | F | Berger Allee 2 | 40213 | www.duesseldorf.de/stadtmuseum
Theatermuseum | F | Jägerhofstraße 11 | 40211 | theater-museum.de
KIT, Kunst im Tunnel | 3 €=3 € statt 4 €//€3 instead of €4 | Mannesmannufer 1b | 40213 | www.kunst-im-tunnel.de
Kunsthalle Düsseldorf | 3 €=3 € statt 6 €//€3 instead of €6 | Grabbeplatz 4 | 40213 | www.kunsthalle-duesseldorf.de
Deutsche Oper am Rhein | 50 %=50 % auf reguläre Vorstellungen//50% off regular performances | Heinrich-Heine-Allee 24 | 40213 | www.operamrhein.de
Schauspielhaus | 50 %=50 % Ermäßigung, an der Abendkasse 2 € pro Karte//50% off, €2 per ticket at the box office | Gustaf-Gründgens-Platz 1 | 40211 | www.dhaus.de
Tonhalle | 50 %=50 % bei Eigenveranstaltungen//50% off the venue’s own events | Ehrenhof 1 | 40479 | www.tonhalle.de
Forum Freies Theater | E | Konrad-Adenauer-Platz 1 | 40210 | www.forum-freies-theater.de
zakk | 50 %=50 % an der Abendkasse, Partys 5 €//50% off at the box office, parties €5 | Fichtenstraße 40 | 40233 | www.zakk.de
Jazz-Schmiede | 50 %=50 % bei Eigenveranstaltungen, nur Abendkasse//50% off the venue’s own events, box office only | Himmelgeister Straße 107g | 40225 | www.jazz-schmiede.de
Schloss und Park Benrath | E | Benrather Schlossallee 100 | 40597 | www.schloss-benrath.de
Eisstadion Brehmstraße | 1,30 €=Eintritt 1,30 €, Zwölferkarte 13 €//Entry €1.30, twelve visits €13 | Brehmstraße 27 | 40239 | www.duesseldorf.de/sportamt/sportstaetten/eisstadion-brehmstrasse
Eissporthalle Benrath | 5,50 €=Erwachsene 5,50 €, Jugendliche 3,50 €. Nicht bei Disco.//Adults €5.50, teens €3.50. Not valid for disco nights. | Kappeler Straße 107 | 40597 | eissporthalle-duesseldorf.de
Arena Sportpark | {SP} | Am Staad 11 | 40474 | www.duesseldorf.de/sportamt/sportstaetten/arena-sportpark
Rather Waldstadion | {SP} | Wilhelm-Unger-Straße 7 | 40472 | www.duesseldorf.de/sportamt/sportstaetten/rather-waldstadion
Strandbad Unterbacher See | E | Kleiner Torfbruch 31 | 40627 | www.unterbachersee.de
Freibad Kaiserswerth | 1 € weniger=1 € Ermäßigung auf Einzelkarten//€1 off single tickets | Kreuzbergstraße 33 | 40489 | www.flossen-weg.de
Düsseldorfer Bäder | 3,15 €=Erwachsene zahlen den Kinderpreis, zum Beispiel 3,15 € statt 4,80 €//Adults pay the child price, for example €3.15 instead of €4.80 | | | www.baeder-duesseldorf.de
Stadtbüchereien | frei=Keine Benutzungsgebühr//No library fee | Konrad-Adenauer-Platz 1 | 40210 | www.duesseldorf.de/stadtbuechereien
Volkshochschule Düsseldorf | 50 %=50 % auf die Kerngebühr von Kursen//50% off the basic course fee | | | vhs.duesseldorf.de
Clara-Schumann-Musikschule | günstiger=Unterricht zum niedrigsten Tarif//Lessons at the lowest rate | Prinz-Georg-Straße 80 | 40479 | clara-schumann-musikschule.de
ASG-Bildungsforum | 25 %=25 % auf Kurse//25% off courses | Gerresheimer Straße 90 | 40233 | www.asg-bildungsforum.de
Caritas Kaufhaus Wertvoll | 30 %=30 % auf gebrauchte Kleidung und Möbel//30% off used clothes and furniture | Harffstraße 40 | 40591 | www.kaufhaus-wertvoll.de
fairhaus Eller | {FH} | Gumbertstraße 83 | 40229 | www.fairhaus-duesseldorf.de
fairhaus Flingern | {FH} | Fichtenstraße 42 | 40233 | www.fairhaus-duesseldorf.de
fairhaus Garath | {FH} | Kurt-Schumacher-Straße 3 | 40595 | www.fairhaus-duesseldorf.de
fairhaus Gerresheim | {FH} | Benderstraße 38 | 40625 | www.fairhaus-duesseldorf.de
fairhaus Holthausen | {FH} | Bonner Straße 1 | 40589 | www.fairhaus-duesseldorf.de
fairhaus Rath | {FH} | Westfalenstraße 40 | 40472 | www.fairhaus-duesseldorf.de
DRK-Kindershop | 30% | Kölner Landstraße 404 | 40589 | www.drk-duesseldorf.de
Bäckerei Terbuyken | günstiger=10 Brötchen 3,80 € statt 4,40 €, Brot ab 3,10 €//10 rolls €3.80 instead of €4.40, bread from €3.10 | Ludenberger Straße 14 | 40699 | www.baeckerei-terbuyken.com
Meeple und Macchiato, Spielecafé | 4 €=Spielgebühr 4 € statt 8 € am Tag//Play fee €4 instead of €8 a day | Brunnenstraße 30 | 40223 | www.meepleundmacchiato.de
Altstadtführung | 9 €=9 € statt 18 €//€9 instead of €18 | Rheinstraße 3 | 40213 | www.duesseldorf-tourismus.de
Mieterverein Düsseldorf | 50 €=Jahresbeitrag 50 € statt 84 €//Annual fee €50 instead of €84 | Oststraße 47 | 40211 | www.mieterverein-duesseldorf.de
Pempelfort-Apotheke | 20 %=20 % auf rezeptfreie Artikel//20% off non-prescription items | Bagelstraße 96 | 40479 | www.pempelfort-apotheke-duesseldorf.de
Kulturliste Düsseldorf | frei=Kostenlose Karten für ausgewählte Veranstaltungen//Free tickets for selected events | | | www.kulturliste-duesseldorf.de
Düsselferien | 17 €=1 Woche 17 € statt 35 €, 2 Wochen 34 €, 3 Wochen 50 €//1 week €17 instead of €35, 2 weeks €34, 3 weeks €50 | | | www.duesseldorf.de
Stromspar-Check | frei=Kostenlose Beratung, dazu Soforthilfen im Wert von etwa 70 €//Free advice plus energy-saving items worth about €70 | Harffstraße 40 | 40591 | www.stromspar-check.de''')
MS='https://www.stadt-muenster.de/sozialamt/muenster-pass/verguenstigungen'
pas('muenster','Münster','Münster-Pass','Nordrhein-Westfalen',51.962,7.626,12,'Menschen mit geringem Einkommen. Den Pass gibt es beim Sozialamt.','People on a low income. The pass is issued by the social welfare office.','https://www.stadt-muenster.de/sozialamt/muenster-pass',[MS])
add('muenster',MS,'2026-12','''Allwetterzoo | F | Sentruper Straße 315 | 48161 | www.allwetterzoo.de
Kunstmuseum Pablo Picasso | 10 €=Eintritt 10 €//Entry €10 | Picassoplatz 1 | 48143 | www.kunstmuseum-picasso-muenster.de
Mühlenhof-Freilichtmuseum | 3,50 €=Einzelkarte 3,50 €, Familienkarte 8 €//Single ticket €3.50, family ticket €8 | Theo-Breider-Weg 1 | 48149 | www.muehlenhof-muenster.org
Friedenssaal im Rathaus | F | Prinzipalmarkt 10 | 48143 | www.stadt-muenster.de
Theater Münster | 50 %=50 % auf Tageskarten, mindestens 6 €//50% off day tickets, minimum €6 | Neubrückenstraße 63 | 48143 | www.theater-muenster.com
Theater im Pumpenhaus | E | Gartenstraße 123 | 48147 | www.pumpenhaus.de
Charivari Puppentheater | günstiger=Ermäßigt für Kinder und Erwachsene//Reduced for children and adults | Körnerstraße 3 | 48151 | www.charivari-theater.de
Cinema | günstiger=Ermäßigt in allen Vorstellungen//Reduced for all screenings | Warendorfer Straße 45 | 48145 | www.cinema-muenster.de
Cineplex | günstiger=Ermäßigt in allen Vorstellungen//Reduced for all screenings | Albersloher Weg 14 | 48155 | www.cineplex.de
Schloßtheater | günstiger=Ermäßigt in allen Vorstellungen//Reduced for all screenings | Melchersstraße 81 | 48149 | www.cineplex.de
Kap.8 im Bürgerhaus Kinderhaus | 50 %=50 % im Vorverkauf für viele Veranstaltungen//50% off advance tickets for many events | Idenbrockplatz 8 | 48159 | www.stadt-muenster.de/kap8
Stadtbücherei | 12 €=12 € für 12 Monate, unter 18 Jahren kostenlos//€12 for 12 months, free under 18 | Alter Steinweg 11 | 48143 | www.stadt-muenster.de/buecherei
Volkshochschule | 50 %=50 % auf Kurse//50% off courses | Aegidiistraße 70 | 48143 | vhs.muenster.de
Westfälische Schule für Musik | 50 %=50 % auf Unterricht, Früherziehung kostenlos//50% off lessons, early music education free | Himmelreichallee 50 | 48149 | www.stadt-muenster.de/musikschule
Bennohaus | 50 %=50 % auf ausgewählte Kurse//50% off selected courses | Bennostraße 5 | 48155 | bennohaus.info
SC Preußen Münster | günstiger=Ermäßigt auf Steh- und Sitzplätzen//Reduced for standing and seated tickets | Fiffi-Gerritzen-Weg 1 | 48153 | www.scpreussen-muenster.de
Frei- und Hallenbäder | 50 %=Einzelkarte für Erwachsene, Jahres- und Saisonkarten zum halben Preis//Adult single tickets, annual and season passes at half price | | | www.stadt-muenster.de/sportamt/baeder
Kulturliste Münster | frei=Kostenlose Karten für viele Veranstaltungen//Free tickets for many events | | | www.kulturliste-muenster.de
Sportvereine | 50 %=Mehrere Vereine halbieren den Beitrag, zum Beispiel BSV Roxel, SC Sprakel und TV Wolbeck//Several clubs halve their fees, for example BSV Roxel, SC Sprakel and TV Wolbeck | | | www.stadt-muenster.de/sozialamt/muenster-pass/verguenstigungen
Bus und Bahn | günstiger=Ermäßigte Abos der Stadtwerke//Reduced subscriptions from Stadtwerke | Berliner Platz 22 | 48143 | www.stadtwerke-muenster.de/muensterpass''')
U='https://pflegestuetzpunkt.ulm.de/-/media/ulm/so/downloads/soziale-verguenstigungen/partner_der_lobbycard_und_kinderbonuscard_ab_05_2024.pdf'
pas('ulm','Ulm','LobbyCard','Baden-Württemberg',48.399,9.992,13,'Menschen mit geringem Einkommen in Ulm. Fragen beantwortet die Stadt unter lobbycard@ulm.de.','People on a low income in Ulm. The city answers questions at lobbycard@ulm.de.','https://www.ulm.de',[U])
add('ulm',U,'2024-05','''Museum Ulm | F | Marktplatz 9 | 89073 | www.museumulm.de
Museum Brot und Kunst | F | Salzstadelgasse 10 | 89073 | museumbrotundkunst.de
Donauschwäbisches Zentralmuseum | F | Schillerstraße 1 | 89073 | www.dzm-museum.de
Kunsthalle Weishaupt | F | Hans-und-Sophie-Scholl-Platz 1 | 89073 | www.kunsthalle-weishaupt.de
Naturkundliches Bildungszentrum | 1,60 €=Erwachsene 1,60 €, Kinder frei, Jahreskarte 5 €//Adults €1.60, children free, annual pass €5 | Kornhausgasse 3 | 89073 |
Tiergarten Ulm | 4 €=Erwachsene 4 €, Kinder 2 €//Adults €4, children €2 | Friedrichsau 40 | 89073 | tiergarten.ulm.de
Westbad | 3 €=Erwachsene 3 €, Kinder 1 €//Adults €3, children €1 | Moltkestraße 30 | 89077 |
Donaubad Erlebnisbad | 1 € weniger=1 € Ermäßigung auf Einzelkarten//€1 off single tickets | Wiblinger Straße 55 | 89231 | www.donaubad.de
Theater Ulm | bis 50 %=Bis zu 50 % Ermäßigung//Up to 50% off | Herbert-von-Karajan-Platz 1 | 89073 | www.theater-ulm.de
Theater Neu-Ulm | ab 4 €=4 bis 6 € je nach Platz//€4 to €6 depending on the seat | Hermann-Köhl-Straße 1 | 89231 | www.theater-neu-ulm.de
Ulmer Münster, Turm | günstiger=Ermäßigte Turmbesteigung//Reduced tower climb | Münsterplatz 1 | 89073 | www.ulmer-muenster.de
einstein Boulderhalle | 50% | Blaubeurer Straße 100 | 89077 | 
Stadthaus Ulm | günstiger=Ermäßigt bei Eigenveranstaltungen//Reduced for the venue’s own events | Münsterplatz 50 | 89073 | stadthaus.ulm.de
Stadtbibliothek Ulm | frei=Keine Jahresgebühr//No annual fee | Vestgasse 1 | 89073 | stadtbibliothek.ulm.de
Ulmer Volkshochschule | 20 %=20 % auf Kurse, Einzelveranstaltungen frei//20% off courses, single events free | Kornhausplatz 5 | 89073 | www.vh-ulm.de
Familien-Bildungsstätte | 40 %=40 % Ermäßigung, außer große Reisen//40% off, except long trips | Sattlergasse 6 | 89073 | www.fbs-ulm.de
Musikschule Ulm | 50% | Marktplatz 19 | 89073 |
Mittagstisch im Weststadthaus | 4,50 €=Mittagessen 4,50 €//Lunch €4.50 | Moltkestraße 10 | 89077 |
Ulmer Tafelladen | ein Drittel=Lebensmittel für höchstens ein Drittel des Preises//Groceries for at most a third of the price | Schaffnerstraße 17 | 89073 | www.drk-ulm.de
KleiderOase DRK | 50% | Schaffnerstraße 17 | 89073 | www.drk-ulm.de
Foto-Video-Klein | 10 €=4 Passbilder für 10 €//4 passport photos for €10 | Frauenstraße 28 | 89073 |
Friseursalon Fenske | 10% | Pfullendorfer Straße 3 | 89079 |
Achims Fußpflege | 5 € weniger=5 € Rabatt auf Fußpflege//€5 off foot care | Karlstraße 90 | 89073 |
Neutor-Apotheke | 10 %=10 % auf das Sortiment//10% off the range | Olgastraße 83 | 89073 |
Jugendfarm Ulm | 50 %=50 % auf Eintritt, Beitrag und Ferienbetreuung//50% off entry, fees and holiday care | Unterer Kuhberg 30 | 89077 |
TSG Söflingen | 50 %=50 % auf den Jahresbeitrag//50% off the annual fee | Harthauser Straße 99 | 89081 | www.tsg-soeflingen.de
Verbraucherzentrale | 10 €=Beratung für 10 €//Advice for €10 | Frauengraben 2 | 89073 | www.verbraucherzentrale-bawue.de
Kulturloge Ulm | frei=Kostenlose Karten für Angemeldete//Free tickets once registered | Radgasse 8 | 89073 |
Bus und Bahn: Monatskarte | 50 %=50 % auf die Monatskarte für Erwachsene//50% off the adult monthly ticket | Neue Straße 79 | 89073 | www.swu.de''')
FR='https://der-frankfurter.de/2025/07/31/charity-thema-der-frankfurter-pass-kann-was/'
pas('frankfurt','Frankfurt am Main','Frankfurt-Pass','Hessen',50.112,8.68,12,'Wer in Frankfurt wohnt und ein geringes Einkommen hat oder Bürgergeld, Sozialhilfe, Wohngeld, Kinderzuschlag oder Leistungen für Asylbewerber bekommt.','Frankfurt residents on a low income or receiving basic income support, social assistance, housing benefit, child supplement or asylum seeker benefits.','https://frankfurt.de/leistungen/Familie-Kinder-und-Jugend-8958408/Finanzielle-und-sonstige-Hilfen-8958417/Frankfurt-Pass',[FR])
add('frankfurt',FR,'2025-07','''Zoo Frankfurt | 1 €=Erwachsene 1 €, Jugendliche ab 15 Jahren 0,50 €//Adults €1, teens from 15 €0.50 | Bernhard-Grzimek-Allee 1 | 60316 | www.zoo-frankfurt.de
Palmengarten | F | Siesmayerstraße 61 | 60323 | www.palmengarten.de
Stadtbücherei Frankfurt | frei=Kostenloser Ausweis//Free library card | Hasengasse 4 | 60311 | frankfurt.de/stadtbuecherei
Titus Thermen | 2 €=Erwachsene 2 €, Kinder und Jugendliche 1 €//Adults €2, children and teens €1 | Walter-Möller-Platz 2 | 60439 | www.frankfurter-baeder.de
Hallen- und Freibäder | 1 €=Erwachsene 1 €, Jugendliche ab 15 Jahren 0,50 €, Kinder bis 14 Jahre frei//Adults €1, teens from 15 €0.50, children up to 14 free | | | www.frankfurter-baeder.de
Senckenberg Naturmuseum | E | Senckenberganlage 25 | 60325 | museumfrankfurt.senckenberg.de
Eissporthalle Frankfurt | E | Am Bornheimer Hang 4 | 60386 | www.eissporthalle-frankfurt.de
Deutschlandticket | 29 €=29 € im Monat, Stand Juli 2025//€29 a month, as of July 2025 | | | www.rmv-frankfurt.de''')
L='https://www.l.de/sportbaeder/preisuebersicht/'; LP='https://www.leipzig.de/leben-in-leipzig/soziales/soziale-hilfen/leipzig-pass'
pas('leipzig','Leipzig','Leipzig-Pass','Sachsen',51.34,12.375,12,'Menschen und Familien mit geringem Einkommen, die in Leipzig wohnen.','People and families on a low income living in Leipzig.',LP,[L,LP])
s27='2,70 €=2,70 € mit Leipzig-Pass//€2.70 with the Leipzig-Pass'
add('leipzig',L,'2026-12',f'''Sportbad an der Elster | ab 2,70 €=1 Stunde 2,70 €, 2 Stunden 3,50 €, Sauna 15,80 €//1 hour €2.70, 2 hours €3.50, sauna €15.80 | Antonienstraße 8 | 04229 | www.l.de/sportbaeder
Grünauer Welle | ab 2,70 €=1 Stunde 2,70 €, 3 Stunden 4 €, Sauna 15,80 €//1 hour €2.70, 3 hours €4, sauna €15.80 | Stuttgarter Allee 7 | 04209 | www.l.de/sportbaeder
Sportbad am Rabet | ab 2,70 €=1 Stunde 2,70 €, 2 Stunden 3,50 €//1 hour €2.70, 2 hours €3.50 | | | www.l.de/sportbaeder
Schwimmhalle Mitte | 3 €=3 € mit Leipzig-Pass//€3 with the Leipzig-Pass | Kirschbergstraße 84 | 04159 | www.l.de/sportbaeder
Schwimmhalle Nord | {s27} | Kleiststraße 54 | 04157 | www.l.de/sportbaeder
Schwimmhalle Nordost | {s27} | Volbedingstraße 39 | 04357 | www.l.de/sportbaeder
Schwimmhalle Süd | {s27} | Tarostraße 10 | 04103 | www.l.de/sportbaeder
Schwimmhalle Südost | {s27} | Kolmstraße 35 | 04299 | www.l.de/sportbaeder
Schwimmhalle West | {s27} | Hans-Driesch-Straße 52b | 04179 | www.l.de/sportbaeder''')
N='https://tiergarten.nuernberg.de/presse/detail/news/zum-1-februar-2026-tiergarten-erhoeht-eintrittsgebuehren'
pas('nuernberg','Nürnberg','Nürnberg-Pass','Bayern',49.453,11.077,12,'Menschen mit geringem Einkommen in Nürnberg. Die Stadt hat dafür auch eine eigene App.','People on a low income in Nuremberg. The city also has its own app for it.','https://www.nuernberg.de',[N])
add('nuernberg',N,'2026-02','Tiergarten Nürnberg | 8,20 €=Erwachsene 8,20 €, Kinder 4,40 €//Adults €8.20, children €4.40 | Am Tiergarten 30 | 90480 | tiergarten.nuernberg.de')
Z='https://www.zoo-dresden.de/besuch-planen/preise/'
pas('dresden','Dresden','Dresden-Pass','Sachsen',51.05,13.738,12,'Menschen mit geringem Einkommen in Dresden.','People on a low income in Dresden.','https://www.dresden.de',[Z])
add('dresden',Z,'2026-10','Zoo Dresden | 7,50 €=Erwachsene 7,50 € von November bis Februar, 9 € von März bis Oktober. Jahreskarte 35 €.//Adults €7.50 from November to February, €9 from March to October. Annual pass €35. | Tiergartenstraße 1 | 01219 | www.zoo-dresden.de/besuch-planen/preise')
B1,B2='https://www.berlin.de/sen/kultur/kulturpolitik/kulturelle-teilhabe/ermaessigungen/','https://beratung-kann-helfen.de/service/sozialticket-und-mehr'
pas('berlin','Berlin','Leistungsbescheid (früher berlinpass)','Berlin',52.518,13.405,11,SOZ+'. Einen eigenen Pass gibt Berlin nicht mehr aus, meist reicht der aktuelle Bescheid mit Ausweis.',ENS+'. Berlin no longer issues its own pass, your current benefit notice and ID are usually enough.',B1,[B1,B2],'In Berlin zeigst du deinen aktuellen Leistungsbescheid.//In Berlin you show your current benefit notice.')
add('berlin',B1,'2026-12','''3-Euro-Ticket für Theater, Oper und Konzert | 3 €=Karten für 3 €, wenn die Vorstellung nicht ausverkauft ist. Meist an der Abendkasse.//Tickets for €3 if the show isn’t sold out. Usually at the box office. | | | www.berlin.de/sen/kultur/kulturpolitik/kulturelle-teilhabe/ermaessigungen
KulturLeben Berlin | frei=Kostenlose Karten für Menschen mit geringem Einkommen, vorher anmelden//Free tickets for people on a low income, register first | | | www.kulturleben-berlin.de''')
add('berlin',B2,'2026-01','''Berlin-Ticket S | 27,50 €=Monatskarte AB für 27,50 €//Monthly ticket for zones AB, €27.50 | | | www.bvg.de
Stadtbibliotheken Berlin | frei=Kostenloser Bibliotheksausweis//Free library card | | | www.voebb.de''')
HD='https://www.heidelberg.de/HD/Rathaus/Heidelberg_Pass.html'
pas('heidelberg','Heidelberg','Heidelberg-Pass','Baden-Württemberg',49.409,8.69,13,'Wer Bürgergeld, Grundsicherung, Wohngeld, Kinderzuschlag oder Leistungen für Asylbewerber bekommt. Für Familien, Rentnerinnen und Rentner mit kleinem Einkommen gibt es den Heidelberg-Pass+.','People receiving basic income support, housing benefit, child supplement or asylum seeker benefits. Families and pensioners on a small income can get the Heidelberg-Pass+.',HD,[HD])
add('heidelberg',HD,'2026-12','''Kurpfälzisches Museum | günstiger=Unter 17 Jahren frei, Erwachsene zahlen den ermäßigten Preis//Free under 17, adults pay the reduced price | Hauptstraße 97 | 69117 | www.museum-heidelberg.de
Stadtbücherei Heidelberg | 10 €=Bücherei-Card für 10 €, unter 17 Jahren kostenlos//Library card for €10, free under 17 | Poststraße 15 | 69115 | stadtbuecherei.heidelberg.de
Theater und Orchester | 50 %=50 % im Vorverkauf, dazu bis zu 4 kostenlose Vorstellungen im Monat//50% off advance tickets, plus up to 4 free shows a month | Theaterstraße 10 | 69117 | theater.heidelberg.de
Volkshochschule Heidelberg | 30 %=30 % auf Kurse und Vorträge//30% off courses and talks | Bergheimer Straße 76 | 69115 | www.vhs-hd.de
Musik- und Singschule | 50 %=Unter 11 Jahren kostenlos, danach 50 %//Free under 11, then 50% off | Kirchstraße 2 | 69115 | musikschule.heidelberg.de
Akademie für Ältere | 50 %=50 % auf den Jahresbeitrag//50% off the annual fee | | | www.akademie-fuer-aeltere.de
Schwimmbäder | günstiger=Eigener Tarif der Stadtwerke//Special rate from Stadtwerke | | | www.swhd.de/baederpreise
Sportverein | bis 50 €=Zuschuss bis 50 € im ersten Jahr, danach ein Drittel des Beitrags//Up to €50 towards the first year, then a third of the fee | | | www.heidelberg.de''')
MD='https://www.magdeburg.de/PDF/Informationsblatt_Stadtpass_OCC.PDF?ObjSvrID=37&ObjID=44987&ObjLa=1&Ext=PDF&WTR=1&_ts=1787124608'
pas('magdeburg','Magdeburg','Stadtpass Otto-City-Card','Sachsen-Anhalt',52.13,11.63,12,'Wer Sozialleistungen bekommt. Der Pass gilt mindestens 6 Monate und wird bei der Stadt beantragt.','People receiving social benefits. The pass is valid for at least 6 months, apply at the city.','https://www.magdeburg.de',[MD])
add('magdeburg',MD,'2026-12','''Zoo Magdeburg | E | Zooallee 1 | 39124 | www.zoo-magdeburg.de
Elbauenpark | E | Tessenowstraße 7 | 39114 | www.elbauenpark.de
Gruson-Gewächshäuser | E | Schönebecker Straße 129b | 39104 | www.gruson-gewaechshaeuser.de
Kulturhistorisches Museum | E | Otto-von-Guericke-Straße 68 | 39104 | www.khm-magdeburg.de
Kunstmuseum Kloster Unser Lieben Frauen | E | Regierungsstraße 4 | 39104 | www.kunstmuseum-magdeburg.de
Technikmuseum | E | Dodendorfer Straße 65 | 39112 | www.technikmuseum-magdeburg.de
Theater Magdeburg | E | Universitätsplatz 9 | 39104 | www.theater-magdeburg.de
Puppentheater | E | Warschauer Straße 25 | 39104 | www.puppentheater-magdeburg.de
Moritzhof | E | Moritzplatz 1 | 39124 | www.moritzhof-magdeburg.de
Festung Mark | E | Hohepfortewall 1 | 39104 | www.festungmark.com
Stadtbibliothek Magdeburg | E | Breiter Weg 109 | 39104 | www.magdeburg-stadtbibliothek.de
Hallen- und Freibäder | E | | | www.magdeburg.de
Sozialticket der MVB | 19 €=Monatskarte für 19 €//Monthly ticket for €19 | | | www.mvbnet.de/fahrkarten/sozialticket''')
BI,BP='https://www.bielefeld.de/sites/default/files/datei/2026/Nachteilsausgleiche-und-Verguenstigungen-fuer-Betreute-260622.pdf','https://bielefeldpass.de/'
pas('bielefeld','Bielefeld','Bielefeld-Pass','Nordrhein-Westfalen',52.022,8.53,13,'Menschen mit geringem Einkommen in Bielefeld.','People on a low income in Bielefeld.',BP,[BP,BI])
add('bielefeld',BI,'2026-06','''Historisches Museum | F | Ravensberger Park 2 | 33607 | www.historisches-museum-bielefeld.de
Naturkunde-Museum namu | F | Kreuzstraße 20 | 33602 | www.namu-ev.de
Museum Huelsmann | F | Ravensberger Park 3 | 33607 | www.museumhuelsmann.de
Theater Bielefeld | E | Niederwall 27 | 33602 | www.theater-bielefeld.de
Stadtbibliothek Bielefeld | günstiger=Ermäßigte Gebühren//Reduced fees | Neumarkt 1 | 33602 | www.stadtbibliothek-bielefeld.de
Die Ankleide | günstiger=Günstige Kleidung//Affordable clothing | Werner-Bock-Straße 17 | 33602 | bielefeldpass.de/ankleide
Bäder und Eisbahn | E | | | bielefeldpass.de/schwimmbaeder-eisbahn
BI-Pass Ticket | 34 €=Monatsticket 34 €, 9-Uhr-Ticket 17 €//Monthly ticket €34, off-peak ticket from 9 am €17 | | | bielefeldpass.de/sozialticket
Deutschlandticket sozial | 53 €=53 € im Monat//€53 a month | | | bielefeldpass.de''')
KA='https://web1.karlsruhe.de/service/Buergerdienste/leistung.php?id=6002451'
pas('karlsruhe','Karlsruhe','Karlsruher Pass','Baden-Württemberg',49.009,8.404,12,'Wer in Karlsruhe wohnt und Bürgergeld, Grundsicherung, Wohngeld, Kinderzuschlag oder Leistungen für Asylbewerber bekommt oder ein geringes Einkommen hat.','Karlsruhe residents receiving basic income support, housing benefit, child supplement or asylum seeker benefits, or on a low income.',KA,[KA])
add('karlsruhe',KA,'2026-12','''Zoologischer Stadtgarten | E | Ettlinger Straße 6 | 76137 | www.karlsruhe.de/zoo
Frei- und Hallenbäder | E | | | www.ka-baeder.de
Bus und Bahn: Monatskarte | günstiger=Ermäßigte Monatskarte des KVV//Reduced monthly ticket from KVV | | | www.kvv.de
Bildungsgutschein ab 60 | 120 €=Bildungsgutscheine im Wert von 120 € für Menschen ab 60//Education vouchers worth €120 for people aged 60 and over | | | web1.karlsruhe.de/service/Buergerdienste/leistung.php?id=6002451''')
HB='https://bunnsackerweg.schule.bremen.de/sixcms/media.php/13/Bremen%20Pass%20INNEN%20Stand%20Juli%202023.pdf'
pas('bremen','Bremen','Bremen-Pass','Bremen',53.076,8.807,12,SOZ+'. Ausgegeben wird er vom Jobcenter oder dem Amt für Soziale Dienste.',ENS+'. Issued by the job centre or the social services office.','https://www.service.bremen.de/dienstleistungen/bremen-pass-beantragen-10182',[HB])
add('bremen',HB,'2023-07','''Bremer Museen | günstiger=Ermäßigter Eintritt in vielen Museen//Reduced entry to many museums | | | www.museeninbremen.de
Bremer Theater und Konzerthäuser | günstiger=Ermäßigte Karten in mehreren Häusern//Reduced tickets at several venues | | | www.bremen.de
Stadtbibliothek Bremen | günstiger=Ermäßigte Bib-Card//Reduced library card | Am Wall 201 | 28195 | www.stabi-hb.de
Volkshochschule Bremen | günstiger=Kostenlose oder ermäßigte Kurse//Free or reduced courses | | | www.vhs-bremen.de
StadtTicket | günstiger=Ermäßigtes Ticket für Bus und Bahn//Reduced ticket for bus and tram | | | www.service.bremen.de/dienstleistungen/ermaessigtes-nahverkehrsticket-stadtticket-bremen-beantragen-10191''')
g='Menschen mit geringem Einkommen. Genaue Regeln stehen bei der Stadt.'; ge='People on a low income. The city website has the exact rules.'
pas('stuttgart','Stuttgart','Bonuscard + Kultur','Baden-Württemberg',48.776,9.182,12,g,ge,'https://www.service-bw.de/zufi/leistungen/6001941',['https://www.stuttgart.de/medien/ibs/bonuscard-partner-mit-kultur-fuer-alle-stand-01-2026.pdf'])
pas('bonn','Bonn','Bonn-Ausweis','Nordrhein-Westfalen',50.735,7.1,12,g,ge,'https://www.bonn.de/bonn-ausweis',['https://www.bonn.de/themen-entdecken/soziales-gesellschaft/kultur-mit-bonn-ausweis-erleben.php'])
pas('mannheim','Mannheim','Sozialpass','Baden-Württemberg',49.488,8.467,12,g,ge,'https://www.mannheim.de',['https://www.mannheim.de/sites/default/files/2023-06/Merkblatt%20f%C3%BCr%20Sozialpassinhaber.pdf'])
assert len({o['id'] for o in O})==len(O)
json.dump(dict(version=1,erzeugt='2026-12-31T22:00:00Z',kartenserver='https://tile.openstreetmap.org/{z}/{x}/{y}.png',paesse=list(P.values()),angebote=O),open('daten/angebote.json','w'),ensure_ascii=False,indent=1)
from collections import Counter
c=Counter(o['pass'] for o in O); print(len(P),len(O),sum('lat' in o for o in O),dict(c))
for o in O:
    if 'lat' in o and (abs(o['lat']-P[o['pass']]['lat'])>.12 or abs(o['lon']-P[o['pass']]['lon'])>.2): print('weit weg',o['name'],o['adresse'])
