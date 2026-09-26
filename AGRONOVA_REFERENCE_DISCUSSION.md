# Référence de discussion AGRONOVA

Conversation partagée par le propriétaire du projet, à utiliser avec les cinq documents de spécification :
https://chatgpt.com/share/6ab81a01-9330-83ea-a93b-c4b6dfda858b

## Règles opérationnelles à retenir

- Hiérarchie : utilisateur → exploitation → bâtiment → lot → événements du lot. Un nouvel achat de sujets crée un nouveau lot.
- Effectif vivant = sujets payés + bonus − mortalités − ventes − sorties.
- Les sujets bonus coûtent zéro à l'achat, mais supportent les frais de production. Les pertes sont attribuées aux bonus en premier, puis aux sujets payés.
- Au jour D, le coût par sujet est calculé automatiquement depuis le prix d'achat et les charges connues cumulées à D, rapportés aux sujets présents. Les dépenses comprennent l'aliment consommé, les soins, le transport, le loyer et les autres coûts réellement saisis ou attribués au lot.
- L'aliment consommé estimé est distinct de l'aliment réellement distribué. Les achats d'aliments sont un décaissement et leur stock non consommé ne doit pas être compté comme un coût de production.
- La table opérationnelle de consommation du lien est :

| Jour | g/sujet/jour | Jour | g/sujet/jour | Jour | g/sujet/jour |
|---:|---:|---:|---:|---:|---:|
| J1 | 13 | J16 | 80 | J31 | 167 |
| J2 | 17 | J17 | 86 | J32 | 172 |
| J3 | 20 | J18 | 92 | J33 | 177 |
| J4 | 23 | J19 | 98 | J34 | 182 |
| J5 | 27 | J20 | 104 | J35 | 186 |
| J6 | 31 | J21 | 110 | J36 | 191 |
| J7 | 35 | J22 | 116 | J37 | 196 |
| J8 | 39 | J23 | 122 | J38 | 201 |
| J9 | 43 | J24 | 128 | J39 | 206 |
| J10 | 48 | J25 | 134 | J40 | 211 |
| J11 | 53 | J26 | 140 | J41 | 216 |
| J12 | 58 | J27 | 145 | J42 | 221 |
| J13 | 63 | J28 | 151 | J43 | 226 |
| J14 | 69 | J29 | 157 | J44 | 231 |
| J15 | 74 | J30 | 162 | J45 | 236 |

- Une simulation est hypothétique et ne change aucun événement réel. Le taux de bénéfice demandé est une majoration du coût : prix visé = coût × (1 + taux).
- À la fin du lot, présenter le bilan net et les pertes historiques incluses une seule fois dans les coûts. Alerter autour de J60 sans clôturer automatiquement.
- Les valeurs commerciales non confirmées et formules sans rapport avec l'élevage ne doivent pas être intégrées.

## Provenance des courbes

La nouvelle discussion donne les consommations opérationnelles J1–J45. Les poids moyens visibles dans l'application proviennent de la photo `IMG-20260830-WA0024.png`; ils restent une donnée source distincte. Ne pas mélanger ces deux courbes ni présenter une estimation normative comme une mesure réelle.
