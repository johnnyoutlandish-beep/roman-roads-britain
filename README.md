# Roman Roads of Britain — Interactive Map

An interactive canvas-based map of Roman roads in Britain, built with React.

## Features

- **30 Roman roads** with historically accurate routes, construction dates, and modern equivalents
- **55 settlements** with Latin names, etymologies, what survives, and visiting info
- **Timeline slider** — watch the network grow from AD 43 to 410
- **Distance calculator** — measure routes between settlements with march/courier times
- **Etymology layer** — see how modern place names betray Roman origins (-chester, -caster, Strat-, -wich)
- **A-Road overlay** — see which modern A-roads follow Roman routes
- **Eboracum inset** — detailed York fortress overlay (principia, gates, streets, surviving remains)
- **Hadrian's Wall inset** — 15 forts coast to coast with visiting info
- **Pan, zoom, pinch** — works on desktop and mobile

## Getting Started

This is a single-file React component designed to run as a Claude artifact (claude.ai).

To run locally:

```bash
npx create-react-app roman-roads --template minimal
cd roman-roads
# Replace src/App.jsx with the artifact file
cp src/roman_roads_v8.jsx src/App.jsx
npm start
```

Or use Vite:

```bash
npm create vite@latest roman-roads -- --template react
cd roman-roads
npm install
cp src/roman_roads_v8.jsx src/App.jsx
npm run dev
```

## Architecture

Currently a single-file artifact (`roman_roads_v8.jsx`). Planned split:

```
src/
  data/
    roads.js          # 30 roads with coordinates
    settlements.js    # 55 settlements with etymology
    ghostNames.js     # Place names revealing Roman origins
    yorkInset.js      # Eboracum fortress features
    wallInset.js      # Hadrian's Wall forts
  components/
    MainMap.jsx       # Canvas rendering + interaction
    InsetOverlay.jsx  # York/Wall detail views  
    Panels.jsx        # Timeline, distance, etymology UI
  utils/
    geo.js            # Haversine, coordinate transforms
    routing.js        # Dijkstra-style route finder
  App.jsx             # State management, layout
```

## Data Sources

Road routes based on Margary numbering system and OS Map of Roman Britain. Settlement locations, Latin names, and etymologies from standard references. All coordinates approximate.

## Version History

- **v8**: 30 roads, 55 settlements. Added Via Devana, Maiden Way, High Street, Road to Caerwent, London-Brighton, + 15 new settlements including Winchester, Richborough, Caerwent, Ambleside
- **v7**: Eboracum and Hadrian's Wall insets
- **v6**: 20 roads, 40 settlements. Wales, Pennines, Fens coverage
- **v5**: Etymology layer with ghost names and suffix guide
- **v4**: Distance calculator with route finding
- **v3**: Timeline slider, A-road overlay
- **v2**: UK outline, settlement types, info panels
- **v1**: Basic canvas map with 10 roads

## License

MIT
