import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';
import { createGame } from '../js/game.js';

const world = JSON.parse(readFileSync(new URL('../world/workshop.json', import.meta.url), 'utf8'));

test('a player can follow the clue trail and ring the bell', () => {
  const game = createGame(world);
  assert.match(game.run('cat briefing.txt'), /\/sorting and \/dispatch/);
  assert.match(game.run('ls /'), /vault\/ \[locked\]/);
  assert.equal(game.run('cd /sorting'), '');
  assert.match(game.run('grep "SLEIGH" manifest.txt'), /ribbon: NO/);
  assert.equal(game.run('cd ../dispatch'), '');
  assert.match(game.run("grep 'TAKEOFF' radio.log"), /trailer: EL/);
  assert.match(game.run('unlock noel'), /unlocked/);
  assert.equal(game.run('cd /vault'), '');
  assert.match(game.run('cat bell.txt'), /ring/);
  assert.match(game.run('ring'), /cleared for takeoff/);
  assert.equal(game.won, true);
  assert.match(game.run('ring'), /already taken off/);
  game.run('reset');
  assert.equal(game.won, false);
  assert.equal(game.path, '/foyer');
  assert.match(game.run('cd /vault'), /Permission denied/);
});

test('a locked vault and unsupported commands cannot reach the objective', () => {
  const game = createGame(world);
  assert.match(game.run('cat ../../vault/bell.txt'), /Permission denied/);
  assert.match(game.run('grep bell /vault/bell.txt'), /Permission denied/);
  assert.match(game.run('unlock wrong'), /did not open/);
  assert.match(game.run('ring'), /inside the vault/);
  assert.match(game.run('cat /etc/passwd'), /No such file/);
  assert.match(game.run('sh something'), /Unknown command/);
  assert.equal(game.won, false);
});
