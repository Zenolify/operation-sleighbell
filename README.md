# Operation Sleighbell

A Christmas escape room played through a browser terminal. The North Pole’s sleigh bell has disappeared. Explore the workshop, piece together the vault code, and ring the bell to clear the sleigh for takeoff.

## Play locally

From the repository root, start a local web server with Python 3.

```sh
python3 -m http.server 8000 --bind 127.0.0.1
```

Open <http://localhost:8000> and try `ls`, `cat briefing.txt`, and `help`. The game uses browser JavaScript and a JSON world. The command handler reads only that in-game world. You can play on a static host with no API key or application server.

Run the game engine checks with Node.js 20 or later.

```sh
npm test
```

## Team work

Pick a task, create a feature branch from `main`, open a small pull request, and run the game before merging. Each pass through `main` should still give the team a complete puzzle to demo.

| Task | Files to own | First deliverable |
| --- | --- | --- |
| Write the workshop puzzles | `world/workshop.json` | Improve the clue trail and get one fresh player to solve it |
| Polish the mobile terminal | `index.html`, `styles.css`, `js/app.js` | Make the game comfortable on a phone and improve command entry |
| Build the room race | New server or service files, plus an integration in `js/app.js` coordinated with the UI owner | Demo two players completing runs with one shared board |
| Run the demo | Hosting and rehearsal | Open the shared URL on a phone, then rehearse the clue trail and finish before the code freeze |

The base game keeps each run in the browser. A competitive shared board needs the server to verify a win from its own state because the browser downloads the puzzle and answer. A second puzzle or AI-generated workshop can use the same JSON format, but the hand-written workshop is the demo fallback.

## Code map

- `world/workshop.json` contains the virtual directory tree, clue files, and objective. Each absolute room path maps to a room with `children` and `files`.
- `js/game.js` maintains game state and implements the in-game commands. `createGame(world)` returns `run(command)`, `path`, and `won`.
- `js/app.js` renders commands and output. It dispatches `sleighbell:win` on the first win of a run.
