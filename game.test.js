const test = require("node:test");
const assert = require("node:assert/strict");
const { scoreGuess } = require("./game.js");

test("scores exact positions and colour matches", () => {
  assert.deepEqual(scoreGuess(["red","blue","green","yellow"], ["red","green","blue","purple"]), { signals: 3, positions: 1 });
});
test("does not over-count duplicate colours", () => {
  assert.deepEqual(scoreGuess(["red","red","blue","green"], ["red","blue","blue","blue"]), { signals: 2, positions: 2 });
});
test("recognises a solved sequence", () => {
  assert.deepEqual(scoreGuess(["a","b","c","d"], ["a","b","c","d"]), { signals: 4, positions: 4 });
});
