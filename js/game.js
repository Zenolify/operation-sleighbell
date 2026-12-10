const HELP = [
  'ls [path]           List a directory',
  'cd <path>           Move to a directory',
  'pwd                 Show your location',
  'cat <file>          Read a file',
  'grep <text> <file>  Find lines containing text',
  'unlock <code>       Unlock the vault',
  'ring                Ring the sleigh bell',
  'reset               Start a new run',
].join('\n');

function resolvePath(current, path) {
  const segments = path.startsWith('/') ? [] : current.split('/').filter(Boolean);
  for (const segment of path.split('/')) {
    if (segment === '..') segments.pop();
    else if (segment && segment !== '.') segments.push(segment);
  }
  return `/${segments.join('/')}`;
}

export function createGame(world) {
  let current = world.start;
  let unlocked = false;
  let won = false;

  function locked(path) {
    const goal = world.goal.room;
    return !unlocked && (path === goal || path.startsWith(`${goal}/`));
  }

  function readFile(rawPath) {
    const path = resolvePath(current, rawPath);
    if (locked(path)) return { error: 'Permission denied. The vault is locked.' };
    const lastSlash = path.lastIndexOf('/');
    const files = world.rooms[path.slice(0, lastSlash) || '/']?.files;
    const name = path.slice(lastSlash + 1);
    if (!files || !Object.hasOwn(files, name)) return { error: `No such file: ${rawPath}` };
    return { content: files[name] };
  }

  function move(command, rawPath) {
    const path = resolvePath(current, rawPath);
    if (locked(path)) return 'Permission denied. The vault is locked.';
    if (!Object.hasOwn(world.rooms, path)) return `No such directory: ${rawPath}`;
    if (command === 'cd') {
      current = path;
      return '';
    }
    const room = world.rooms[path];
    const folders = room.children.map((name) => {
      const label = `${name}/`;
      return locked(resolvePath(path, name)) ? `${label} [locked]` : label;
    });
    return [...folders, ...Object.keys(room.files)].join('\n') || '(empty)';
  }

  function run(input) {
    const [name, ...args] = input.trim().match(/"[^"]*"|'[^']*'|\S+/g) ?? [];
    const values = args.map((value) => value.replace(/^(['"])(.*)\1$/, '$2'));
    const [first, second] = values;

    switch (name?.toLowerCase()) {
      case undefined: return '';
      case 'help': return HELP;
      case 'pwd': return current;
      case 'ls': return move('ls', first || '.');
      case 'cd': return first ? move('cd', first) : 'Usage: cd <path>';
      case 'cat': {
        if (!first) return 'Usage: cat <file>';
        const file = readFile(first);
        return file.error ?? file.content;
      }
      case 'grep': {
        if (!first || !second) return 'Usage: grep <text> <file>';
        const file = readFile(second);
        if (file.error) return file.error;
        const matches = file.content.split('\n').filter((line) => line.includes(first));
        return matches.join('\n') || '(no matches)';
      }
      case 'unlock':
        if (!first) return 'Usage: unlock <code>';
        if (first.toUpperCase() !== world.goal.code) return 'That code did not open the vault.';
        unlocked = true;
        return 'The vault is unlocked.';
      case 'ring':
        if (won) return 'The sleigh has already taken off.';
        if (!unlocked || current !== world.goal.room) return 'Find the bell inside the vault first.';
        won = true;
        return 'The bell rings across the workshop. The sleigh is cleared for takeoff!';
      case 'reset':
        current = world.start;
        unlocked = false;
        won = false;
        return 'A new run has started.';
      default: return `Unknown command: ${name}. Type help to see the available commands.`;
    }
  }

  return {
    run,
    get path() { return current; },
    get won() { return won; },
  };
}
