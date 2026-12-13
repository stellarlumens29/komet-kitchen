// KOMET KITCHEN data: every card, customer, relic and event in the game.
// Cards are dishes. Tags (spicy / sweet / fresh / hearty) drive combos:
// playing a card whose tag differs from the previous card this turn is a
// "taste combo" and adds bonus flavour (damage or block) via combo fields.

export const TAGS = {
  spicy:  { label: 'SPICY',  color: '#ff5a3c', soft: '#ffd9d0' },
  sweet:  { label: 'SWEET',  color: '#ff7ab8', soft: '#ffe0ef' },
  fresh:  { label: 'FRESH',  color: '#2ec4a6', soft: '#d2f5ec' },
  hearty: { label: 'HEARTY', color: '#ffb703', soft: '#ffefc4' },
};

// fx fields: dmg, hits, block, draw, energy, heal, stars, sizzle (damage over
// time), seasoned (takes +50% damage), chilled (attacks for less), strength,
// exhaust, all (hits every customer), comboDmg / comboBlock on taste combo.
export const CARDS = [
  // starter deck
  { id:'sambal-slap', name:'Sambal Slap', cost:1, type:'attack', tag:'spicy', rarity:'starter', dmg:7, text:'Deal 7. A rude awakening.' },
  { id:'rice-bowl', name:'Rice Bowl', cost:1, type:'skill', tag:'hearty', rarity:'starter', block:6, text:'Gain 6 Block. Warm and filling.' },
  { id:'cucumber-cool', name:'Cucumber Cool', cost:1, type:'attack', tag:'fresh', rarity:'starter', dmg:4, block:3, text:'Deal 4. Gain 3 Block.' },
  { id:'sugar-rush', name:'Sugar Rush', cost:0, type:'skill', tag:'sweet', rarity:'starter', energy:1, exhaust:true, text:'Gain 1 Energy. Exhaust.' },
  // common
  { id:'chili-rain', name:'Chili Rain', cost:1, type:'attack', tag:'spicy', rarity:'common', dmg:3, hits:2, text:'Deal 3 twice.' },
  { id:'satay-skewer', name:'Satay Skewer', cost:1, type:'attack', tag:'hearty', rarity:'common', dmg:8, text:'Deal 8.' },
  { id:'mint-breeze', name:'Mint Breeze', cost:1, type:'skill', tag:'fresh', rarity:'common', block:6, draw:1, text:'Gain 6 Block. Draw 1.' },
  { id:'palm-sugar', name:'Palm Sugar Glaze', cost:1, type:'attack', tag:'sweet', rarity:'common', dmg:5, seasoned:2, text:'Deal 5. Apply 2 Seasoned.' },
  { id:'ginger-snap', name:'Ginger Snap', cost:0, type:'attack', tag:'spicy', rarity:'common', dmg:4, text:'Deal 4.' },
  { id:'banana-leaf', name:'Banana Leaf Wrap', cost:1, type:'skill', tag:'fresh', rarity:'common', block:8, text:'Gain 8 Block.' },
  { id:'peanut-crunch', name:'Peanut Crunch', cost:2, type:'attack', tag:'hearty', rarity:'common', dmg:13, text:'Deal 13.' },
  { id:'lime-squeeze', name:'Lime Squeeze', cost:1, type:'skill', tag:'fresh', rarity:'common', draw:2, text:'Draw 2.' },
  { id:'honey-drizzle', name:'Honey Drizzle', cost:1, type:'skill', tag:'sweet', rarity:'common', heal:3, block:3, text:'Heal 3. Gain 3 Block.' },
  { id:'wok-toss', name:'Wok Toss', cost:1, type:'attack', tag:'spicy', rarity:'common', dmg:5, comboDmg:5, text:'Deal 5. Taste combo: +5.' },
  { id:'soup-ladle', name:'Soup Ladle', cost:1, type:'attack', tag:'hearty', rarity:'common', dmg:6, comboBlock:6, text:'Deal 6. Taste combo: +6 Block.' },
  // uncommon
  { id:'volcano-sambal', name:'Volcano Sambal', cost:2, type:'attack', tag:'spicy', rarity:'uncommon', dmg:9, sizzle:4, text:'Deal 9. Apply 4 Sizzling.' },
  { id:'frosty-es-campur', name:'Frosty Es Campur', cost:1, type:'skill', tag:'sweet', rarity:'uncommon', block:7, chilled:2, text:'Gain 7 Block. Apply 2 Chilled to all.' },
  { id:'herb-garden', name:'Herb Garden', cost:1, type:'power', tag:'fresh', rarity:'uncommon', power:'herb', text:'Power: fresh cards draw 1 extra card each turn, once.' },
  { id:'rendang-slow', name:'Slow Rendang', cost:2, type:'attack', tag:'hearty', rarity:'uncommon', dmg:16, text:'Deal 16. Worth the wait.' },
  { id:'tamarind-twist', name:'Tamarind Twist', cost:1, type:'attack', tag:'fresh', rarity:'uncommon', dmg:6, seasoned:3, text:'Deal 6. Apply 3 Seasoned.' },
  { id:'caramel-net', name:'Caramel Net', cost:2, type:'skill', tag:'sweet', rarity:'uncommon', block:12, draw:1, text:'Gain 12 Block. Draw 1.' },
  { id:'pepper-storm', name:'Pepper Storm', cost:2, type:'attack', tag:'spicy', rarity:'uncommon', dmg:6, all:true, text:'Deal 6 to ALL customers.' },
  { id:'second-helping', name:'Second Helping', cost:1, type:'skill', tag:'hearty', rarity:'uncommon', draw:2, energy:1, exhaust:true, text:'Draw 2. Gain 1 Energy. Exhaust.' },
  { id:'soursop-sorbet', name:'Soursop Sorbet', cost:1, type:'attack', tag:'sweet', rarity:'uncommon', dmg:7, chilled:1, text:'Deal 7. Apply 1 Chilled.' },
  { id:'turmeric-glow', name:'Turmeric Glow', cost:1, type:'power', tag:'hearty', rarity:'uncommon', power:'glow', text:'Power: gain 3 Block at the start of each turn.' },
  { id:'basil-blast', name:'Basil Blast', cost:1, type:'attack', tag:'fresh', rarity:'uncommon', dmg:4, hits:3, text:'Deal 4 three times.' },
  { id:'chili-oil', name:'Chili Oil Drizzle', cost:1, type:'power', tag:'spicy', rarity:'uncommon', power:'oil', text:'Power: spicy cards deal +2 damage.' },
  // rare
  { id:'meteor-meatball', name:'Meteor Meatball', cost:3, type:'attack', tag:'hearty', rarity:'rare', dmg:28, text:'Deal 28. Incoming!' },
  { id:'supernova-sambal', name:'Supernova Sambal', cost:3, type:'attack', tag:'spicy', rarity:'rare', dmg:14, all:true, sizzle:3, text:'Deal 14 to ALL. Apply 3 Sizzling.' },
  { id:'rainbow-dessert', name:'Rainbow Dessert', cost:2, type:'skill', tag:'sweet', rarity:'rare', heal:8, draw:2, text:'Heal 8. Draw 2.' },
  { id:'comet-curry', name:'Comet Curry', cost:2, type:'attack', tag:'spicy', rarity:'rare', dmg:10, comboDmg:10, draw:1, text:'Deal 10. Draw 1. Taste combo: +10.' },
  { id:'grand-feast', name:'Grand Feast', cost:3, type:'skill', tag:'hearty', rarity:'rare', block:18, energy:1, text:'Gain 18 Block. Gain 1 Energy.' },
  { id:'aurora-salad', name:'Aurora Salad', cost:2, type:'power', tag:'fresh', rarity:'rare', power:'aurora', text:'Power: taste combos also draw 1 card.' },
  { id:'starfruit-nova', name:'Starfruit Nova', cost:1, type:'attack', tag:'fresh', rarity:'rare', dmg:9, draw:1, text:'Deal 9. Draw 1.' },
  { id:'golden-syrup', name:'Golden Syrup', cost:0, type:'skill', tag:'sweet', rarity:'rare', energy:2, exhaust:true, text:'Gain 2 Energy. Exhaust.' },
];

export const STARTER_DECK = [
  'sambal-slap','sambal-slap','sambal-slap','sambal-slap',
  'rice-bowl','rice-bowl','rice-bowl','rice-bowl',
  'cucumber-cool','sugar-rush',
];

// Customers: hungry planets. intents cycle: atk (damage), buff (strength),
// debuff (adds a Bland card to your discard), block (gains shield), charge.
export const CUSTOMERS = [
  { id:'snack-asteroid', name:'Snack Asteroid', hp:26, hue:'#ffb703', shape:'rock',
    moves:[{k:'atk',v:6},{k:'atk',v:8},{k:'buff',v:2}] },
  { id:'grumpy-moon', name:'Grumpy Moon', hp:34, hue:'#cdb4f6', shape:'moon',
    moves:[{k:'atk',v:7},{k:'block',v:8},{k:'atk',v:10}] },
  { id:'spice-sprite', name:'Spice Sprite', hp:24, hue:'#ff8fa3', shape:'sprite',
    moves:[{k:'atk',v:5},{k:'atk',v:5},{k:'debuff'}] },
  { id:'jelly-comet', name:'Jelly Comet', hp:30, hue:'#7be0d3', shape:'jelly',
    moves:[{k:'buff',v:2},{k:'atk',v:9},{k:'atk',v:7}] },
  { id:'pickyeater', name:'Picky Eater Prime', hp:42, hue:'#a7d46f', shape:'blob',
    moves:[{k:'debuff'},{k:'atk',v:11},{k:'block',v:10},{k:'atk',v:8}] },
  { id:'sour-saturn', name:'Sour Saturn', hp:48, hue:'#ffd166', shape:'ring',
    moves:[{k:'atk',v:10},{k:'buff',v:3},{k:'atk',v:13}] },
  { id:'frost-giant', name:'Frost Giant', hp:56, hue:'#9fd8ff', shape:'giant',
    moves:[{k:'block',v:12},{k:'atk',v:14},{k:'atk',v:9}] },
  { id:'void-gourmand', name:'Void Gourmand', hp:64, hue:'#8e7cc3', shape:'void',
    moves:[{k:'atk',v:12},{k:'debuff'},{k:'atk',v:16},{k:'buff',v:2}] },
];

export const ELITES = [
  { id:'michelin-meteor', name:'Michelin Meteor', hp:68, hue:'#ff5a3c', shape:'rock',
    moves:[{k:'atk',v:13},{k:'buff',v:3},{k:'atk',v:17}] },
  { id:'galaxy-glutton', name:'Galaxy Glutton', hp:76, hue:'#f15bb5', shape:'blob',
    moves:[{k:'atk',v:11},{k:'atk',v:11},{k:'debuff'},{k:'atk',v:15}] },
];

export const BOSS = { id:'critic-supreme', name:'CRITIC SUPREME', hp:132, hue:'#ffe45e', shape:'critic',
  moves:[{k:'atk',v:14},{k:'debuff'},{k:'buff',v:3},{k:'atk',v:17},{k:'block',v:16},{k:'atk',v:16}] };

export const RELICS = [
  { id:'wok-of-dawn', name:'Wok of Dawn', text:'Start each battle with 6 Block.' },
  { id:'spice-pouch', name:'Spice Pouch', text:'Spicy cards deal +1 damage.' },
  { id:'bottomless-pot', name:'Bottomless Pot', text:'Draw 1 extra card each turn.' },
  { id:'sugar-heart', name:'Sugar Heart', text:'Heal 4 after every battle.' },
  { id:'comet-spatula', name:'Comet Spatula', text:'+1 Energy on the first turn of each battle.' },
  { id:'golden-tongue', name:'Golden Tongue', text:'Taste combos deal +3 bonus damage.' },
  { id:'star-apron', name:'Star Apron', text:'Gain 4 Block whenever you play a hearty card.' },
  { id:'tip-jar', name:'Tip Jar', text:'Gain 12 extra stars after every battle.' },
];

export const EVENTS = [
  { title:'A Wandering Spice Merchant', body:'Her cart smells like cinnamon and starlight. She offers a trade.',
    choices:[
      { label:'Trade 25 stars for a random relic', need:25, fx:'relic' },
      { label:'Taste her mystery soup (heal 12)', fx:'heal12' },
      { label:'Wave and fly on', fx:'none' },
    ] },
  { title:'Floating Farmers Market', body:'Stalls drift in a slow orbit, piled with glowing produce.',
    choices:[
      { label:'Buy a rare dish card (40 stars)', need:40, fx:'rare' },
      { label:'Snack on free samples (heal 8)', fx:'heal8' },
      { label:'Remove a card from your deck (30 stars)', need:30, fx:'remove' },
    ] },
  { title:'The Sleepy Nebula', body:'A warm pink cloud hums a lullaby. Your crew yawns in unison.',
    choices:[
      { label:'Nap in the nebula (heal 18)', fx:'heal18' },
      { label:'Bottle the nebula (gain a relic, lose 6 HP)', fx:'relicHurt' },
      { label:'Push through the drowsiness', fx:'none' },
    ] },
];

export const BLAND = { id:'bland', name:'Bland!', cost:1, type:'curse', tag:'hearty', rarity:'curse',
  text:'Unplayable. Clogs your hand. A critic slipped this in.' };
