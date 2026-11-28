# Phrases That Save My Day · Frases que salvan mi día

Real-life phrases in **English** and **Latin American Spanish**, organized by situation (restaurant, airport, doctor…) and in 5 levels.

Frases de la vida real en **inglés** y **español latinoamericano**, organizadas por situación y en 5 niveles.

- **Aprende inglés** (for Spanish speakers): grammar explanation of every phrase, verb guide, phrasal verbs, prepositions, frequency words.
- **Learn Spanish** (for English speakers): grammar structure of each phrase, full verb conjugation, masculine/feminine highlighting, Spanish prepositions.

## How it works
`index.html` is generated — edit the data files and run:

```
python3 build.py
```

| File | Content |
|---|---|
| `phrases.txt`, `level4.txt`, `level5.txt` | Situations, levels 1–5 |
| `pv.txt` | Uses of GET, TAKE, PUT… (English phrasal verbs) |
| `prepositions.txt` | English prepositions |
| `preposiciones.txt` | Spanish prepositions |
| `verbs.txt`, `verbos.txt` | English and Spanish verb dictionaries |
| `adj.txt` | Adjective variations |
| `es-engine.js` | Spanish conjugation, verb detection, gender and grammar |
| `template.html` | Page layout and English-mode logic |
