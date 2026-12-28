# EMDR

**Dit is een demo, niet bedoeld voor professioneel gebruik.**

EMDR-tools van Bij Blom:

- `zelf/`: een getrainde EMDR-therapeut doet zelf een sessie.
- `vliegangst/`: zelfhulp bij vliegangst voor cliënten, na instructie van de behandelaar: psychoeducatie, vermijding en veiligheidsgedrag, en zelf rondes doen.
- `behandelaar/` en `client/`: EMDR op afstand, waarbij de behandelaar met een sessiecode het scherm van de cliënt bedient.

## Zelfsessie

- Tempo instellen met het balletje, met eventueel een extra reactietaak.
- Fase 3: beeld, NC, PC, VoC, emotie, SUD en lichaam.
- Sets met instelbare duur en verschillende vormen van werkgeheugenbelasting: oogbewegingen (horizontaal, verticaal, diagonaal, cirkel, liggende acht, sprongen, willekeurig), klikjes links en rechts (in de maat of willekeurig), vlinderknuffel, terugtellen en letters noemen.
- Tussen sets: "Wat komt er op? Concentreer je daarop." Met de spatiebalk start de volgende set.
- Terug naar target, installatie, lichaamsscan en afsluiting, met een sessielog om te kopiëren.

## Gebruik

Open `index.html` voor het startscherm, of `zelf/index.html` voor de zelfsessie. Er is geen installatie of server nodig. Wat iemand invult blijft in de eigen browser en wordt nergens naartoe gestuurd.

Bij EMDR op afstand gaan alleen besturingssignalen (start, stop, tempo, SUD/VoC-cijfers) tussen behandelaar en cliënt. Die lopen via twee openbare MQTT-servers (broker.emqx.io en broker.hivemq.com) en zijn versleuteld (AES-GCM) met een sleutel die uit de sessiecode wordt afgeleid. Targetinhoud en cognities worden niet verstuurd. De MQTT-bibliotheek staat in `shared/vendor/` (MIT-licentie).
