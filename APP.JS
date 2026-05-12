const inputWidth = document.getElementById('gridLength');
const inputHeight = document.getElementById('gridHeight');
const inputSX = document.getElementById('sourceX');
const inputSY = document.getElementById('sourceY');
const inputDX = document.getElementById('destX');
const inputDY = document.getElementById('destY');

const optimizeBtn = document.getElementById('optimizeBtn');
const editBtn = document.getElementById('editBtn');

const gridDijkstraContainer = document.getElementById('gridDijkstra');
const gridAstarContainer = document.getElementById('gridAstar');
const dijkstraInfo = document.getElementById('dijkstraInfo');
const astarInfo = document.getElementById('astarInfo');

let gridDijkstra = [];
let gridAstar = [];

function createWeightMatrix(w, h, sx, sy, dx, dy) {
  const mat = Array.from({ length: h }, () => Array(w).fill(1));
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      if ((x === sx && y === sy) || (x === dx && y === dy)) {
        mat[y][x] = 1;
        continue;
      }
      const r = Math.random();
      if (r < 0.07) mat[y][x] = 2;
      else if (r < 0.10) mat[y][x] = 3;
      else mat[y][x] = 1;
    }
  }
  return mat;
}

function buildGridFromWeights(container, weights, sx, sy, dx, dy) {
  container.innerHTML = '';
  const h = weights.length;
  const w = weights[0].length;
  const grid = [];
  for (let y = 0; y < h; y++) {
    const rowDiv = document.createElement('div');
    rowDiv.className = 'grid-row d-flex justify-content-center';
    const rowArr = [];
    for (let x = 0; x < w; x++) {
      const cell = document.createElement('div');
      cell.className = 'cell';
      cell.dataset.x = x;
      cell.dataset.y = y;
      const weight = weights[y][x];
      cell.dataset.weight = String(weight);
      if (x === sx && y === sy) {
        cell.classList.add('source');
        cell.textContent = 'S';
      } else if (x === dx && y === dy) {
        cell.classList.add('destination');
        cell.textContent = 'D';
      } else {
        if (weight === 2) {
          cell.classList.add('traffic-yellow');
          cell.textContent = 'x';
        } else if (weight === 3) {
          cell.classList.add('traffic-red');
          cell.textContent = 'x';
        } else {
          cell.textContent = '.';
        }
      }
      rowDiv.appendChild(cell);
      rowArr.push(cell);
    }
    container.appendChild(rowDiv);
    grid.push(rowArr);
  }
  return grid;
}

function setEditing(enabled) {
  [inputWidth, inputHeight, inputSX, inputSY, inputDX, inputDY].forEach(i => i.disabled = !enabled);
  optimizeBtn.disabled = !enabled;
  editBtn.disabled = enabled;
}

function readInputs() {
  const w = parseInt(inputWidth.value, 10);
  const h = parseInt(inputHeight.value, 10);
  const sx = parseInt(inputSX.value, 10)-1;
  const sy = parseInt(inputSY.value, 10)-1;
  const dx = parseInt(inputDX.value, 10)-1;
  const dy = parseInt(inputDY.value, 10)-1;
  if ([w, h, sx, sy, dx, dy].some(v => Number.isNaN(v))) {
    alert('Please enter all values.');
    return null;
  }
  if (w <= 0 || h <= 0) {
    alert('Grid width/height must be positive.');
    return null;
  }
  if (sx < 0 || sy < 0 || dx < 0 || dy < 0 || sx >= w || sy >= h || dx >= w || dy >= h) {
    alert('Source/Destination out of bounds. Indices start at 0 and go to width-1 / height-1.');
    return null;
  }
  return { w, h, sx, sy, dx, dy };
}

function dijkstra(w, h, sx, sy, dx, dy, gridArg) {
  const dist = Array.from({ length: h }, () => Array(w).fill(Infinity));
  const prev = Array.from({ length: h }, () => Array(w).fill(null));
  const visited = Array.from({ length: h }, () => Array(w).fill(false));
  dist[sy][sx] = 0;
  const queue = [[sx, sy]];
  const dirs = [[0,1],[1,0],[-1,0],[0,-1]];
  while (queue.length) {
    queue.sort((a, b) => dist[a[1]][a[0]] - dist[b[1]][b[0]]);
    const [x, y] = queue.shift();
    if (visited[y][x]) continue;
    visited[y][x] = true;
    if (x === dx && y === dy) break;
    for (const [dxDir, dyDir] of dirs) {
      const nx = x + dxDir;
      const ny = y + dyDir;
      if (nx >= 0 && nx < w && ny >= 0 && ny < h && !visited[ny][nx]) {
        const weight = parseInt(gridArg[ny][nx].dataset.weight, 10) || 1;
        const alt = dist[y][x] + weight;
        if (alt < dist[ny][nx]) {
          dist[ny][nx] = alt;
          prev[ny][nx] = [x, y];
          queue.push([nx, ny]);
        }
      }
    }
  }
  if (dist[dy][dx] === Infinity) return { path: [], cost: Infinity };
  const path = [];
  let curr = [dx, dy];
  while (!(curr[0] === sx && curr[1] === sy)) {
    path.push(curr);
    curr = prev[curr[1]][curr[0]];
    if (!curr) return { path: [], cost: Infinity };
  }
  path.push([sx, sy]);
  return { path: path.reverse(), cost: dist[dy][dx] };
}

function aStar(w, h, sx, sy, dx, dy, gridArg) {
  const gScore = Array.from({ length: h }, () => Array(w).fill(Infinity));
  const fScore = Array.from({ length: h }, () => Array(w).fill(Infinity));
  const prev = Array.from({ length: h }, () => Array(w).fill(null));
  const closed = Array.from({ length: h }, () => Array(w).fill(false));
  function manhattan(x1, y1, x2, y2) {
    return Math.abs(x1 - x2) + Math.abs(y1 - y2);
  }
  gScore[sy][sx] = 0;
  fScore[sy][sx] = manhattan(sx, sy, dx, dy);
  const open = [[sx, sy]];
  const dirs = [[0,1],[1,0],[-1,0],[0,-1]];
  while (open.length) {
    open.sort((a, b) => fScore[a[1]][a[0]] - fScore[b[1]][b[0]]);
    const [x, y] = open.shift();
    if (closed[y][x]) continue;
    closed[y][x] = true;
    if (x === dx && y === dy) break;
    for (const [dxDir, dyDir] of dirs) {
      const nx = x + dxDir;
      const ny = y + dyDir;
      if (nx >= 0 && nx < w && ny >= 0 && ny < h && !closed[ny][nx]) {
        const weight = parseInt(gridArg[ny][nx].dataset.weight, 10) || 1;
        const tentativeG = gScore[y][x] + weight;
        if (tentativeG < gScore[ny][nx]) {
          prev[ny][nx] = [x, y];
          gScore[ny][nx] = tentativeG;
          fScore[ny][nx] = tentativeG + manhattan(nx, ny, dx, dy);
          open.push([nx, ny]);
        }
      }
    }
  }
  if (gScore[dy][dx] === Infinity) return { path: [], cost: Infinity };
  const path = [];
  let curr = [dx, dy];
  while (!(curr[0] === sx && curr[1] === sy)) {
    path.push(curr);
    curr = prev[curr[1]][curr[0]];
    if (!curr) return { path: [], cost: Infinity };
  }
  path.push([sx, sy]);
  return { path: path.reverse(), cost: gScore[dy][dx] };
}

function renderPath(path, sx, sy, dx, dy, gridArg) {
  if (!path || path.length === 0) return;
  for (const [x, y] of path) {
    if ((x === sx && y === sy) || (x === dx && y === dy)) continue;
    const cell = gridArg[y][x];
    if (!cell) continue;
    cell.classList.add('path');
    cell.textContent = 'o';
  }
}

optimizeBtn.addEventListener('click', () => {
  const inputs = readInputs();
  if (!inputs) return;
  const { w, h, sx, sy, dx, dy } = inputs;
  const weights = createWeightMatrix(w, h, sx, sy, dx, dy);
  gridDijkstra = buildGridFromWeights(gridDijkstraContainer, weights, sx, sy, dx, dy);
  gridAstar = buildGridFromWeights(gridAstarContainer, weights, sx, sy, dx, dy);
  const t0 = performance.now();
  const dRes = dijkstra(w, h, sx, sy, dx, dy, gridDijkstra);
  const t1 = performance.now();
  const aRes = aStar(w, h, sx, sy, dx, dy, gridAstar);
  const t2 = performance.now();
  if (dRes.path.length) renderPath(dRes.path, sx, sy, dx, dy, gridDijkstra);
  if (aRes.path.length) renderPath(aRes.path, sx, sy, dx, dy, gridAstar);
  dijkstraInfo.textContent = dRes.path.length
    ? `cost ${dRes.cost} · nodes ${dRes.path.length} · time ${(t1 - t0).toFixed(2)} ms`
    : 'No path';
  astarInfo.textContent = aRes.path.length
    ? `cost ${aRes.cost} · nodes ${aRes.path.length} · time ${(t2 - t1).toFixed(2)} ms`
    : 'No path';
  setEditing(false);
});

editBtn.addEventListener('click', () => {
  setEditing(true);
  gridDijkstraContainer.innerHTML = '';
  gridAstarContainer.innerHTML = '';
  dijkstraInfo.textContent = '';
  astarInfo.textContent = '';
});

setEditing(true);
