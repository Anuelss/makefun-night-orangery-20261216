// The three evenings in the orangery. Each level names its differences as
// variant keys the painter understands, with the spot a player must click
// (panel coordinates, 600 x 480) and a fair radius for that spot.
// Later evenings hide smaller, quieter changes and allow less slack.

export const PANEL_W = 600;
export const PANEL_H = 480;

export const LEVELS = [
  {
    id: 'dusk',
    name: 'Evening One — Dusk',
    short: 'Dusk',
    seconds: 240,
    hints: 3,
    palette: {
      skyTop: '#274b6d', skyMid: '#7a5a7e', skyLow: '#e08a5a',
      glass: 'rgba(190,225,235,0.10)', frame: '#2c2118', wall: '#3d2f24',
      floor: '#5a4030', floorLine: '#46301f', leaf: '#2e7d4f', leafDark: '#1d5738',
      leafLight: '#57a86b', glow: '#ffd98a',
    },
    differences: [
      { key: 'moonFull',      x: 512, y: 64,  r: 40, label: 'The moon filled in' },
      { key: 'lanternOut',    x: 300, y: 104, r: 34, label: 'The middle lantern went out' },
      { key: 'butterflyGone', x: 148, y: 138, r: 34, label: 'A butterfly slipped away' },
      { key: 'clockHands',    x: 208, y: 168, r: 38, label: 'The clock jumped ahead' },
      { key: 'vaseFlowers',   x: 332, y: 276, r: 40, label: 'The vase changed its blooms' },
      { key: 'catAsleep',     x: 176, y: 410, r: 42, label: 'Marmalade fell asleep' },
      { key: 'bookSpine',     x: 404, y: 330, r: 34, label: 'A book swapped its cover' },
      { key: 'shelfPotStripe',x: 522, y: 222, r: 34, label: 'A pot lost its stripe' },
      { key: 'basketOrange',  x: 458, y: 424, r: 38, label: 'An orange rolled off' },
      { key: 'bulbMissing',   x: 92,  y: 74,  r: 32, label: 'One festoon bulb vanished' },
    ],
  },
  {
    id: 'rain',
    name: 'Evening Two — Rain on Glass',
    short: 'Rain',
    seconds: 210,
    hints: 3,
    palette: {
      skyTop: '#17384a', skyMid: '#2d5a66', skyLow: '#7fa08a',
      glass: 'rgba(170,220,225,0.13)', frame: '#201a14', wall: '#2e2a22',
      floor: '#4a3a2c', floorLine: '#382b1e', leaf: '#256b4a', leafDark: '#174a33',
      leafLight: '#47976a', glow: '#ffe3a1',
    },
    differences: [
      { key: 'birdGone',      x: 452, y: 128, r: 36, label: 'The wren left its branch' },
      { key: 'steamGone',     x: 272, y: 292, r: 34, label: 'The teapot stopped steaming' },
      { key: 'cupColour',     x: 368, y: 340, r: 32, label: 'A cup changed colour' },
      { key: 'hangingPot',    x: 96,  y: 196, r: 36, label: 'The hanging pot was repainted' },
      { key: 'telescopeLens', x: 486, y: 300, r: 36, label: 'The telescope lens went dark' },
      { key: 'rugDot',        x: 300, y: 438, r: 36, label: 'The rug lost a medallion' },
      { key: 'signLetter',    x: 300, y: 196, r: 40, label: 'The plaque lost a letter' },
      { key: 'ladderPlant',   x: 62,  y: 330, r: 36, label: 'A fern climbed the ladder' },
      { key: 'starExtra',     x: 392, y: 56,  r: 32, label: 'A new star pricked through' },
      { key: 'canSpout',      x: 540, y: 414, r: 38, label: 'The watering can turned round' },
    ],
  },
  {
    id: 'midnight',
    name: 'Evening Three — Midnight',
    short: 'Midnight',
    seconds: 180,
    hints: 2,
    palette: {
      skyTop: '#0d1b3a', skyMid: '#22335e', skyLow: '#4a4a72',
      glass: 'rgba(160,190,240,0.09)', frame: '#17120e', wall: '#241d18',
      floor: '#3d2f24', floorLine: '#2c2118', leaf: '#1f5c40', leafDark: '#123d2a',
      leafLight: '#3c8560', glow: '#ffedb8',
    },
    differences: [
      { key: 'moonCrater',    x: 512, y: 64,  r: 34, label: 'A crater appeared on the moon' },
      { key: 'catBell',       x: 196, y: 392, r: 30, label: "Marmalade's bell went missing" },
      { key: 'flowerCount',   x: 332, y: 276, r: 36, label: 'One bloom joined the vase' },
      { key: 'bulbColour',    x: 208, y: 66,  r: 28, label: 'A festoon bulb changed colour' },
      { key: 'bookLine',      x: 404, y: 330, r: 30, label: 'A title line faded off a book' },
      { key: 'fernFrond',     x: 528, y: 356, r: 34, label: 'The fern grew a frond' },
      { key: 'clockSecond',   x: 208, y: 168, r: 34, label: 'The second hand stopped' },
      { key: 'orangeLeaf',    x: 458, y: 424, r: 34, label: 'An orange sprouted a leaf' },
      { key: 'cupHandle',     x: 368, y: 340, r: 30, label: 'A cup handle swapped sides' },
      { key: 'monsteraHole',  x: 112, y: 300, r: 36, label: 'A monstera leaf tore a new hole' },
    ],
  },
];
