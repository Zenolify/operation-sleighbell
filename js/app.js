import { createGame } from './game.js';

const transcript = document.querySelector('#transcript');
const form = document.querySelector('#command-form');
const input = document.querySelector('#command');
const runButton = document.querySelector('#run');
const prompt = document.querySelector('#prompt');
const status = document.querySelector('#status');
const shortcuts = document.querySelectorAll('[data-command]');

function write(text, className) {
  if (!text) return;
  const line = document.createElement('p');
  line.textContent = text;
  if (className) line.className = className;
  transcript.append(line);
  transcript.scrollTop = transcript.scrollHeight;
}

try {
  const response = await fetch(new URL('../world/workshop.json', import.meta.url));
  if (!response.ok) throw new Error(`HTTP ${response.status}`);
  const game = createGame(await response.json());

  function run(command) {
    const line = command.trim();
    if (!line) return;
    if (line.toLowerCase() === 'reset') transcript.replaceChildren();
    write(`${game.path} $ ${line}`, 'entry');
    const alreadyWon = game.won;
    write(game.run(line));
    prompt.textContent = `${game.path} $`;
    status.textContent = game.won ? 'Sleigh launched' : 'Bell missing';
    if (game.won && !alreadyWon) document.dispatchEvent(new Event('sleighbell:win'));
  }

  input.disabled = false;
  runButton.disabled = false;
  prompt.textContent = `${game.path} $`;
  status.textContent = 'Bell missing';
  write('Start with ls and cat briefing.txt. Type help for the full command list.');

  form.addEventListener('submit', (event) => {
    event.preventDefault();
    run(input.value);
    input.value = '';
    input.focus();
  });

  for (const button of shortcuts) {
    button.addEventListener('click', () => run(button.dataset.command));
  }
} catch (error) {
  status.textContent = 'Connection failed';
  write('Could not load the workshop. Refresh this page to try again.');
  console.error(error);
}
