function randomInt(min, max) {
  return Math.floor(Math.random() * (max - min + 1)) + min;
}

function pickRandom(items) {
  if (!Array.isArray(items) || items.length === 0) {
    return undefined;
  }
  return items[randomInt(0, items.length - 1)];
}

function chance(probability) {
  return Math.random() < probability;
}

module.exports = {
  randomInt,
  pickRandom,
  chance
};
