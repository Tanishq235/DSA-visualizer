/* === DSA Visualizer — Vanilla JS === */

// --- State ---
const state = {
  array: [],
  size: 50,
  speed: 5,
  isSorting: false,
  isPaused: false,
  comparisons: 0,
  swaps: 0,
};

const COMPLEXITY = {
  bubble: 'O(n²)',
  insertion: 'O(n²)',
  selection: 'O(n²)',
  merge: 'O(n log n)',
  quick: 'O(n log n) avg',
  heap: 'O(n log n)',
};

// --- DOM ---
const $ = (id) => document.getElementById(id);
const els = {
  bars: $('bars'),
  algorithm: $('algorithm'),
  size: $('size'),
  sizeValue: $('sizeValue'),
  speed: $('speed'),
  speedValue: $('speedValue'),
  generateBtn: $('generateBtn'),
  customInput: $('customInput'),
  applyCustomBtn: $('applyCustomBtn'),
  customError: $('customError'),
  startBtn: $('startBtn'),
  pauseBtn: $('pauseBtn'),
  resetBtn: $('resetBtn'),
  complexity: $('complexity'),
  comparisons: $('comparisons'),
  swaps: $('swaps'),
  status: $('status'),
};

// --- Helpers ---
const sleep = (ms) => new Promise((res) => setTimeout(res, ms));

// Speed slider 1..10 -> delay in ms (higher = faster)
const getDelay = () => {
  const s = Number(els.speed.value);
  return Math.max(1, 220 - s * 22);
};

// Wait while paused
async function waitIfPaused() {
  while (state.isPaused) await sleep(50);
}

async function delay() {
  await waitIfPaused();
  await sleep(getDelay());
}

function setStatus(text) { els.status.textContent = text; }
function updateStats() {
  els.comparisons.textContent = state.comparisons;
  els.swaps.textContent = state.swaps;
}

// --- Array generation & rendering ---
function generateArray() {
  state.size = Number(els.size.value);
  state.array = Array.from({ length: state.size }, () =>
    Math.floor(Math.random() * 95) + 5
  );
  state.comparisons = 0;
  state.swaps = 0;
  updateStats();
  renderBars();
  setStatus('Idle');
}

function renderBars() {
  els.bars.innerHTML = '';
  const frag = document.createDocumentFragment();
  state.array.forEach((val) => {
    const bar = document.createElement('div');
    bar.className = 'bar';
    bar.style.height = `${val}%`;
    const label = document.createElement('span');
    label.className = 'bar-value';
    label.textContent = val;
    bar.appendChild(label);
    frag.appendChild(bar);
  });
  els.bars.appendChild(frag);
}

function getBars() { return els.bars.children; }

function setBarClass(index, cls) {
  const bar = getBars()[index];
  if (bar) bar.className = `bar ${cls || ''}`.trim();
}

function setBarHeight(index, val) {
  const bar = getBars()[index];
  if (bar) {
    bar.style.height = `${val}%`;
    const label = bar.querySelector('.bar-value');
    if (label) label.textContent = val;
  }
  state.array[index] = val;
}

async function swap(i, j) {
  state.swaps++;
  updateStats();
  setBarClass(i, 'swap');
  setBarClass(j, 'swap');
  const tmp = state.array[i];
  setBarHeight(i, state.array[j]);
  setBarHeight(j, tmp);
  await delay();
}

// --- Sorting Algorithms ---

// Bubble Sort
async function bubbleSort() {
  const n = state.array.length;
  for (let i = 0; i < n - 1; i++) {
    for (let j = 0; j < n - i - 1; j++) {
      if (!state.isSorting) return;
      state.comparisons++;
      updateStats();
      setStatus(`Comparing ${j} & ${j + 1}`);
      setBarClass(j, 'compare');
      setBarClass(j + 1, 'compare');
      await delay();
      if (state.array[j] > state.array[j + 1]) {
        setStatus('Swapping');
        await swap(j, j + 1);
      }
      setBarClass(j, '');
      setBarClass(j + 1, '');
    }
    setBarClass(n - 1 - i, 'sorted');
  }
  setBarClass(0, 'sorted');
}

// Merge Sort
async function mergeSort(l = 0, r = state.array.length - 1) {
  if (l >= r || !state.isSorting) return;
  const m = Math.floor((l + r) / 2);
  await mergeSort(l, m);
  await mergeSort(m + 1, r);
  await merge(l, m, r);
  if (l === 0 && r === state.array.length - 1) {
    for (let i = 0; i < state.array.length; i++) setBarClass(i, 'sorted');
  }
}

async function merge(l, m, r) {
  const left = state.array.slice(l, m + 1);
  const right = state.array.slice(m + 1, r + 1);
  let i = 0, j = 0, k = l;

  while (i < left.length && j < right.length) {
    if (!state.isSorting) return;
    state.comparisons++;
    updateStats();
    setStatus(`Merging [${l}..${r}]`);
    setBarClass(k, 'compare');
    await delay();

    if (left[i] <= right[j]) {
      setBarHeight(k, left[i]);
      i++;
    } else {
      setBarHeight(k, right[j]);
      j++;
      state.swaps++;
      updateStats();
    }
    setBarClass(k, '');
    k++;
  }
  while (i < left.length) {
    if (!state.isSorting) return;
    setBarHeight(k, left[i]); i++; k++;
    await delay();
  }
  while (j < right.length) {
    if (!state.isSorting) return;
    setBarHeight(k, right[j]); j++; k++;
    await delay();
  }
}

// Insertion Sort
async function insertionSort() {
  const n = state.array.length;
  setBarClass(0, 'sorted');
  for (let i = 1; i < n; i++) {
    if (!state.isSorting) return;
    const key = state.array[i];
    let j = i - 1;
    setBarClass(i, 'pivot');
    setStatus(`Inserting element ${i}`);
    await delay();
    while (j >= 0 && state.array[j] > key) {
      if (!state.isSorting) return;
      state.comparisons++;
      updateStats();
      setBarClass(j, 'compare');
      await delay();
      setBarHeight(j + 1, state.array[j]);
      state.swaps++;
      updateStats();
      setBarClass(j + 1, 'sorted');
      setBarClass(j, '');
      j--;
    }
    setBarHeight(j + 1, key);
    for (let k = 0; k <= i; k++) setBarClass(k, 'sorted');
  }
}

// Selection Sort
async function selectionSort() {
  const n = state.array.length;
  for (let i = 0; i < n; i++) {
    if (!state.isSorting) return;
    let minIdx = i;
    setBarClass(minIdx, 'pivot');
    for (let j = i + 1; j < n; j++) {
      if (!state.isSorting) return;
      state.comparisons++;
      updateStats();
      setStatus(`Finding min from ${i}`);
      setBarClass(j, 'compare');
      await delay();
      if (state.array[j] < state.array[minIdx]) {
        setBarClass(minIdx, '');
        minIdx = j;
        setBarClass(minIdx, 'pivot');
      } else {
        setBarClass(j, '');
      }
    }
    if (minIdx !== i) {
      setStatus('Swapping min into place');
      await swap(i, minIdx);
    }
    setBarClass(minIdx, '');
    setBarClass(i, 'sorted');
  }
}

// Heap Sort
async function heapSort() {
  const n = state.array.length;
  for (let i = Math.floor(n / 2) - 1; i >= 0; i--) {
    if (!state.isSorting) return;
    await heapify(n, i);
  }
  for (let i = n - 1; i > 0; i--) {
    if (!state.isSorting) return;
    setStatus('Moving root to end');
    await swap(0, i);
    setBarClass(i, 'sorted');
    await heapify(i, 0);
  }
  setBarClass(0, 'sorted');
}

async function heapify(n, i) {
  let largest = i;
  const l = 2 * i + 1;
  const r = 2 * i + 2;
  setBarClass(i, 'pivot');
  setStatus(`Heapifying at ${i}`);
  await delay();
  if (l < n) {
    state.comparisons++;
    updateStats();
    setBarClass(l, 'compare');
    await delay();
    if (state.array[l] > state.array[largest]) largest = l;
    setBarClass(l, '');
  }
  if (r < n) {
    state.comparisons++;
    updateStats();
    setBarClass(r, 'compare');
    await delay();
    if (state.array[r] > state.array[largest]) largest = r;
    setBarClass(r, '');
  }
  setBarClass(i, '');
  if (largest !== i) {
    await swap(i, largest);
    await heapify(n, largest);
  }
}

// Quick Sort
async function quickSort(low = 0, high = state.array.length - 1) {
  if (low < high && state.isSorting) {
    const p = await partition(low, high);
    await quickSort(low, p - 1);
    await quickSort(p + 1, high);
  }
  if (low === 0 && high === state.array.length - 1) {
    for (let i = 0; i < state.array.length; i++) setBarClass(i, 'sorted');
  }
}

async function partition(low, high) {
  const pivot = state.array[high];
  setBarClass(high, 'pivot');
  setStatus(`Pivot at ${high}`);
  let i = low - 1;
  for (let j = low; j < high; j++) {
    if (!state.isSorting) return i + 1;
    state.comparisons++;
    updateStats();
    setBarClass(j, 'compare');
    await delay();
    if (state.array[j] < pivot) {
      i++;
      if (i !== j) await swap(i, j);
    }
    setBarClass(j, '');
  }
  setBarClass(high, '');
  await swap(i + 1, high);
  setBarClass(i + 1, 'sorted');
  return i + 1;
}

// --- Controls ---
function setControlsDisabled(disabled) {
  els.algorithm.disabled = disabled;
  els.size.disabled = disabled;
  els.generateBtn.disabled = disabled;
  els.startBtn.disabled = disabled;
  els.resetBtn.disabled = disabled;
  els.pauseBtn.disabled = !disabled;
}

async function startSort() {
  if (state.isSorting) return;
  state.isSorting = true;
  state.isPaused = false;
  state.comparisons = 0;
  state.swaps = 0;
  updateStats();
  setControlsDisabled(true);
  els.pauseBtn.textContent = 'Pause';

  const algo = els.algorithm.value;
  setStatus(`Running ${algo} sort...`);

  try {
    if (algo === 'bubble') await bubbleSort();
    else if (algo === 'insertion') await insertionSort();
    else if (algo === 'selection') await selectionSort();
    else if (algo === 'merge') await mergeSort();
    else if (algo === 'quick') await quickSort();
    else if (algo === 'heap') await heapSort();
    setStatus(state.isSorting ? 'Done ✓' : 'Stopped');
  } finally {
    state.isSorting = false;
    state.isPaused = false;
    setControlsDisabled(false);
  }
}

function resetAll() {
  state.isSorting = false;
  state.isPaused = false;
  setControlsDisabled(false);
  els.pauseBtn.textContent = 'Pause';
  generateArray();
}

function togglePause() {
  if (!state.isSorting) return;
  state.isPaused = !state.isPaused;
  els.pauseBtn.textContent = state.isPaused ? 'Resume' : 'Pause';
  if (state.isPaused) setStatus('Paused');
}

// --- Event listeners ---
els.size.addEventListener('input', () => {
  els.sizeValue.textContent = els.size.value;
  if (!state.isSorting) generateArray();
});
els.speed.addEventListener('input', () => {
  els.speedValue.textContent = els.speed.value;
});
els.algorithm.addEventListener('change', () => {
  els.complexity.textContent = COMPLEXITY[els.algorithm.value];
});
els.generateBtn.addEventListener('click', () => { if (!state.isSorting) generateArray(); });

function applyCustomArray() {
  if (state.isSorting) return;
  const raw = els.customInput.value.trim();
  els.customError.textContent = '';
  if (!raw) { els.customError.textContent = 'Please enter at least one number.'; return; }
  const parts = raw.split(/[,\s]+/).filter(Boolean);
  const nums = [];
  for (const p of parts) {
    const n = Number(p);
    if (!Number.isFinite(n)) { els.customError.textContent = `Invalid number: "${p}"`; return; }
    const v = Math.round(n);
    if (v < 1 || v > 100) { els.customError.textContent = 'Values must be between 1 and 100.'; return; }
    nums.push(v);
  }
  if (nums.length < 2 || nums.length > 100) {
    els.customError.textContent = 'Enter between 2 and 100 values.';
    return;
  }
  state.array = nums;
  state.size = nums.length;
  els.size.value = Math.min(100, Math.max(10, nums.length));
  els.sizeValue.textContent = nums.length;
  state.comparisons = 0;
  state.swaps = 0;
  updateStats();
  renderBars();
  setStatus('Custom array loaded');
}
els.applyCustomBtn.addEventListener('click', applyCustomArray);
els.customInput.addEventListener('keydown', (e) => {
  if (e.key === 'Enter') applyCustomArray();
});
els.startBtn.addEventListener('click', startSort);
els.resetBtn.addEventListener('click', resetAll);
els.pauseBtn.addEventListener('click', togglePause);

// --- Init ---
els.complexity.textContent = COMPLEXITY[els.algorithm.value];
generateArray();

// --- Tab switching ---
document.querySelectorAll('.tab-btn').forEach((btn) => {
  btn.addEventListener('click', () => {
    const target = btn.dataset.tab;
    document.querySelectorAll('.tab-btn').forEach((b) => b.classList.toggle('active', b === btn));
    document.querySelectorAll('.tab-panel').forEach((p) => {
      p.classList.toggle('active', p.id === `tab-${target}`);
    });
  });
});
