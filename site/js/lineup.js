// Channel Woe: the name, the channels and where each game lives. Read by the page and by sw.js.
// src: 'pages:<path>/' is a live game on the same site; 'copy:<folder>/' is a build kept in this repo under builds/.
// native: true means the game follows the watch standard itself (?watch=1&style=...), so it needs no adapter.
// wow: 3 for the best-looking games (long turns), 2, or 1 for a short turn in the mix.
// styles: the different runs, id and title, and mins, the longest the channel stays before it moves on.
self.WOE = {
  name: 'Channel Woe',
  call: 'WOE-TV',
  games: [
    { id: 'minuit', name: 'Minuit', line: 'A black cat crosses Paris', wow: 3, src: 'pages:minuit/',
      styles: [['first', 'The 38 bus', 12], ['second', 'Another way out', 12], ['third', 'Under the city', 12], ['fourth', 'The long way', 12], ['fifth', 'Over the roofs', 12]] },
    { id: 'permafrost', name: 'Permafrost', line: 'Six dogs, one sleigh, no hurry', wow: 3, src: 'pages:permafrost/', path: 'game/index.html',
      styles: [['run', 'The Long Run', 6], ['flight', 'Reindeer weather', 7], ['night', 'Every lamp lit', 6], ['storm', 'Straight into it', 5]] },
    { id: 'glowstead', name: 'Glowstead', line: 'A farm that glows after dark', wow: 3, src: 'pages:glowstead/', query: 'dev',
      styles: [['tour', 'Dawn, harvest, dark', 12], ['weather', 'Ten kinds of odd weather', 8], ['out', 'Creek, mine and salt lake', 7], ['grow', 'From bare dirt to a town', 7]] },
    { id: 'weefling', name: 'Weefling', line: 'A small diver and a quiet reef', wow: 3, src: 'pages:weefling/',
      patch: [['// exposed for the automated play-test', 'globalThis.__weefling = { G, D, S: () => S, applyState, watch, PATCHES, dive, camera, composer, ORDER, home, place, townS, LAMPS, travel, DECOR, kit };']],
      styles: [['reef', 'The reef wakes up', 10], ['night', 'After dark', 6], ['village', 'The village under the sea', 9], ['home', 'A morning of odd jobs', 6]] },
    { id: 'soosh', name: 'Soosh', line: 'Dinner is trying to leave', wow: 2, src: 'pages:soosh/',
      styles: [['first', 'Early service', 6], ['middle', 'Lunch lull', 6], ['teatime', 'Tea time', 6], ['late', 'Midnight board', 6], ['ending', 'Last orders', 6]] },
    { id: 'vassalia', name: 'Vassalia', line: 'Eight countries, one throne each', wow: 2, src: 'pages:Anatolia/', path: 'play/index.html',
      styles: [['irq', 'Between two rivers', 9], ['tur', 'Anatolia by the province', 9], ['jpn', 'Castles in blossom', 9], ['gbr', 'The wars of the counties', 9], ['irl', 'Four green fields', 9], ['chn', 'All under heaven', 9], ['pak', 'Up the Indus', 9], ['usa', 'Coast to coast', 9]] },
    { id: 'mise', name: 'Mise', line: 'Two restaurants, one long night', wow: 2, src: 'pages:mise/',
      styles: [['service', 'A full house on Friday', 8], ['margine', 'White tablecloths, harbour lights', 8], ['night', 'Prep to goodnight', 9], ['festa', 'Street party, then rain', 6], ['orca', 'The orca has a booking', 6]] },
    { id: 'gullane', name: 'Gullane Links', line: 'Eighteen holes and a caddie', wow: 2, src: 'pages:gullane-links/',
      styles: [['round', 'Golden evening', 10], ['dawn', 'First light', 10], ['wind', 'Into the wind', 10], ['shorts', 'The short holes', 7], ['second', 'The other course', 10]] },
    { id: 'wollongong', name: 'Field Notes', line: 'A walk around campus', wow: 1, src: 'pages:wollongong/',
      styles: [['walk', 'Past the ponds', 4], ['gold', 'Late sun on the water', 5], ['mist', 'Before anyone’s up', 6], ['dusk', 'The long way round', 4]] },
    { id: 'mountainside', name: 'Mountainside', line: 'Fortune favours the well insured', wow: 2, src: 'pages:ozbot/mountain/',
      styles: [['valley', 'A year over Jindabyne', 6], ['build', 'Seventy-four front doors', 4], ['hazard', 'Fire, hail and snow', 5]] },
    { id: 'kurrajong', name: 'Kurrajong Downs', line: 'Cattle, wheat and weather', wow: 2, src: 'pages:kurrajong-downs/',
      styles: [['season', 'Sowing round to harvest', 9], ['hard', 'Dust, fire and flood', 5], ['day', 'First light to the stars', 5]] },
    { id: 'ozbot', name: 'OzBot', line: 'The whole country on one table', wow: 2, src: 'pages:ozbot/',
      styles: [['year', 'Whatever the news brings', 7], ['wild', 'Cyclones, fires and locusts', 5], ['lap', 'A lap of the country', 5]] },
    { id: 'mahjong', name: 'Mahjong with Confucius', line: 'The master takes the east seat', wow: 1, src: 'pages:mahjong-with-confucius/',
      styles: [['rain', 'Rain on the pond', 9], ['snow', 'Snow and lanterns', 9], ['gold', 'Maple light', 9], ['dawn', 'Plum blossom at dawn', 9]] },
    { id: 'kaizen', name: 'Kaizen', line: 'Insurance sales as combat', wow: 1, src: 'pages:kaizen/',
      styles: [['golf', 'Tanaka-san knows a caddie', 6], ['alone', 'One stamp at a time', 6], ['neon', 'After dark in Akihabara', 6], ['waffle', 'Nodding along', 5]] },
    { id: 'nhuum', name: 'Nhuum', line: 'Every solution brings you closer', wow: 1, src: 'pages:nhuum/', query: 'haunt=2,0.35',
      styles: [['line', 'One unbroken line', 4], ['glass', 'The order of things', 4], ['ink', 'Tribute, in ink', 4]] },
    { id: 'lull', name: 'Lull models', line: 'The model cabinet', wow: 1, src: 'pages:lull/', path: 'index.html', query: 'stations=1',
      styles: [['models', 'A turn around the cabinet', 3]] },
  ],
};
// The address a game is opened at inside play/<id>/.
self.WOE.address = (g, style, dpr) => (g.path || '') + '?' + (g.query ? g.query + '&' : '') + (g.native ? 'watch=1&' : '') + 'tv=1&style=' + encodeURIComponent(style || '') + '&dpr=' + (dpr || 1.5);
