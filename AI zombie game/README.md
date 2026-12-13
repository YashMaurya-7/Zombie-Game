# AI Zombie Survival

A browser-based AI mini project demonstrating pathfinding algorithms.

## Run
1. Extract the ZIP file.
2. Open `index.html` in Chrome, Edge, or Firefox.
3. Use arrow keys or WASD to move. On mobile, use the on-screen controls.

## Gameplay
- Collect all three energy cores.
- Reach the extraction helicopter.
- Zombies move after each player move.
- Avoid walls and zombies.

## AI algorithms
- **BFS (Breadth-First Search):** Uses a queue and explores the grid level by level. Finds a shortest path on this unweighted map.
- **DFS (Depth-First Search):** Uses a stack and explores a branch deeply before backtracking. It does not guarantee a shortest path.
- **A* Search:** Uses `f(n) = g(n) + h(n)` with Manhattan distance as its heuristic.

Change the selected algorithm in the AI Pathfinding panel to change how zombies search for the player.

## Files
- `index.html` — page structure
- `style.css` — game design and responsive layout
- `script.js` — map, gameplay, and AI search implementations

## Suggested project explanation
The map is represented as a 2D grid. Each walkable cell is a node and each legal move to an adjacent cell is an edge. Walls are blocked cells. When the player moves, each zombie runs the selected search algorithm to calculate a path to the player's current position, then moves one step along that path.

## Possible future improvements
- Add random map generation.
- Add weighted terrain and Uniform Cost Search.
- Add multiple difficulty levels.
- Show the complete explored-node animation for each search.
