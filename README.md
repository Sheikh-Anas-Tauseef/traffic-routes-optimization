# 🚦 Traffic Routes Optimization.

A web-based pathfinding visualizer that compares **Dijkstra's Algorithm** and **A\* Algorithm** side by side on a weighted grid representing a traffic network. Built with vanilla HTML, CSS, and JavaScript — no frameworks, no dependencies beyond Bootstrap.

## Project Structure

```mermaid
classDiagram
    class InputManager {
        +gridWidth
        +gridHeight
        +sourceX
        +sourceY
        +destX
        +destY
        +readInputs()
        +setEditing(enabled)
    }

    class WeightMatrix {
        +width
        +height
        +matrix[][]
        +createWeightMatrix(w, h, sx, sy, dx, dy)
    }

    class GridRenderer {
        +container
        +weights[][]
        +buildGridFromWeights(container, weights, sx, sy, dx, dy)
        +renderPath(path, sx, sy, dx, dy, grid)
    }

    class Dijkstra {
        +dist[][]
        +prev[][]
        +visited[][]
        +dijkstra(w, h, sx, sy, dx, dy, grid)
        +reconstructPath()
    }

    class AStar {
        +gScore[][]
        +fScore[][]
        +prev[][]
        +closed[][]
        +aStar(w, h, sx, sy, dx, dy, grid)
        +manhattan(x1, y1, x2, y2)
        +reconstructPath()
    }

    class Cell {
        +x
        +y
        +weight
        +classList
        +dataset
    }

    class ResultDisplay {
        +dijkstraInfo
        +astarInfo
        +cost
        +nodes
        +timeMs
    }

    InputManager --> WeightMatrix : provides dimensions
    WeightMatrix --> GridRenderer : supplies weights
    GridRenderer --> Cell : creates
    GridRenderer --> Dijkstra : passes grid
    GridRenderer --> AStar : passes grid
    Dijkstra --> ResultDisplay : returns path + cost + time
    AStar --> ResultDisplay : returns path + cost + time
    Cell ..> Dijkstra : weight via dataset
    Cell ..> AStar : weight via dataset
```

## Features

- **Dual Visualization** — Dijkstra's and A\* grids rendered side by side with the same weight map for a fair comparison
- **Weighted Traffic Cells** — Normal roads (weight 1), moderate traffic in yellow (weight 2), heavy traffic in red (weight 3)
- **Performance Metrics** — Each algorithm reports path cost, number of nodes visited, and execution time in milliseconds
- **Interactive Grid** — Enter any grid dimensions and source/destination coordinates; a new randomized traffic layout is generated every run
- **Edit / Reset Flow** — Inputs lock during visualization and unlock cleanly on reset, preventing mid-run tampering

## Traffic Weight System

| Cell Color | Symbol | Weight | Meaning |
|---|---|---|---|
| White | `.` | 1 | Free road |
| Yellow | `x` | 2 | Moderate traffic |
| Red | `x` | 3 | Heavy congestion |
| Green | `S` | 1 | Source node |
| Pink/Red | `D` | 1 | Destination node |
| Blue | `o` | — | Optimal path |

## Algorithm Comparison

| Aspect | Dijkstra's | A\* |
|---|---|---|
| Heuristic | None | Manhattan distance |
| Formula | `f(n) = g(n)` | `f(n) = g(n) + h(n)` |
| Nodes Explored | More (exhaustive) | Fewer (goal-directed) |
| Optimality | Always optimal | Optimal (admissible heuristic) |
| Time Complexity | O(V²) / O(E log V) | O(V²) / O(E log V) |
| Space Complexity | O(V + E) | O(V + E) |

## Getting Started

### Prerequisites

No build tools or package managers required. Just a modern browser.

### Installation

1. Clone this repository:

```bash
git clone https://github.com/yourusername/traffic-routes-optimization.git
cd traffic-routes-optimization
```

2. Open `index.html` directly in your browser — or serve it locally:

```bash
# Python 3
python -m http.server 8000
```

Then visit `http://localhost:8000`.

## How to Use

1. Enter **Grid Width** and **Grid Height** (e.g., 10 × 9)
2. Enter **Source X, Y** — the starting cell coordinates (1-indexed)
3. Enter **Destination X, Y** — the target cell coordinates (1-indexed)
4. Click **Optimize (run both)** — both grids render with the shortest path highlighted in blue
5. Compare the cost, node count, and time between the two algorithms
6. Click **Edit / Reset** to try a new configuration

## Project Files

```
traffic-routes-optimization/
├── index.html      # App structure and layout
├── style.css       # Grid, cell, and traffic styling
└── APP.JS          # Weight matrix, grid builder, Dijkstra, A* implementations
```

## Results & Observations

In testing on a 10×9 grid:
- Both algorithms found the same optimal path with **cost 9** across **10 nodes**
- A\* completed in ~1.50 ms vs Dijkstra's ~1.10 ms on small grids (overhead from heuristic computation)
- On larger grids, A\* typically visits significantly fewer nodes, making it faster in practice

## Future Enhancements

- Min-heap priority queue to replace the array-based sort (O(E log V) true performance)
- Diagonal movement support (8-directional)
- Real-time traffic data via map APIs
- User-drawn obstacle/wall placement
- Animated step-by-step traversal playback
- Mobile-responsive grid scaling
- Multiple destination support

## Tech Stack

- **HTML5** — Semantic structure
- **CSS3** — Cell styling, traffic color coding, path rendering
- **JavaScript (ES6+)** — Algorithm logic, DOM manipulation, performance timing
- **Bootstrap 5** — Layout and form controls

## License

This project is licensed under the MIT License — see the [LICENSE](LICENSE) file for details.

## Acknowledgments

- Dijkstra, E. W. (1959). *A note on two problems in connexion with graphs.*
- Cormen et al., *Introduction to Algorithms*
- [GeeksforGeeks — Dijkstra's Algorithm](https://www.geeksforgeeks.org/dijkstras-shortest-path-algorithm-greedy-algo-7/)
- [Red Blob Games — A\* Pathfinding](https://www.redblobgames.com/pathfinding/a-star/introduction.html)
