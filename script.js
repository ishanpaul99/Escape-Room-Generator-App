const roomNameEl = document.getElementById('roomName');
const roomDifficultyEl = document.getElementById('roomDifficulty');
const roomCodeEl = document.getElementById('roomCode');
const hiddenObjectEl = document.getElementById('hiddenObject');
const roomStatusEl = document.getElementById('roomStatus');
const progressFillEl = document.getElementById('progressFill');
const clueButtons = document.querySelectorAll('.clue-btn');
const clue1Text = document.getElementById('clue1Text');
const clue2Text = document.getElementById('clue2Text');
const clue3Text = document.getElementById('clue3Text');
const codeInput = document.getElementById('codeInput');
const unlockBtn = document.getElementById('unlockBtn');
const unlockFeedback = document.getElementById('unlockFeedback');
const inventoryList = document.getElementById('inventoryList');
const escapeBtn = document.getElementById('escapeBtn');
const roomsGeneratedEl = document.getElementById('roomsGenerated');
const roomsEscapedEl = document.getElementById('roomsEscaped');
const successRateEl = document.getElementById('successRate');
const activeDifficultyEl = document.getElementById('activeDifficulty');
const historyList = document.getElementById('historyList');
const hintButton = document.getElementById('hintButton');
const hintBox = document.getElementById('hintBox');
const enterRoomBtn = document.getElementById('enterRoomBtn');
const objective1 = document.getElementById('objective1');
const objective2 = document.getElementById('objective2');
const objective3 = document.getElementById('objective3');
const currentYearEl = document.getElementById('currentYear');

const roomThemes = [
  {
    name: 'Forgotten Library',
    difficulty: 'Medium',
    clues: [
      'The code is hidden among the books.',
      'The second digit is larger than the first.',
      'The key lies where shadows gather.'
    ],
    hiddenObject: 'Silver Key',
    hint: 'Look for the pattern in the book stacks and the shadows nearby.'
  },
  {
    name: 'Secret Laboratory',
    difficulty: 'Hard',
    clues: [
      'A chemical label hides a number.',
      'Two digits are balanced by the test tubes.',
      'The final lock hums with the lab’s secret.'
    ],
    hiddenObject: 'Ancient Note',
    hint: 'Think about the lab equipment and the order of the labels.'
  },
  {
    name: 'Ancient Temple',
    difficulty: 'Hard',
    clues: [
      'The stone altar reflects the first symbol.',
      'The middle pair remains mirrored.',
      'A candle marks the final digit.'
    ],
    hiddenObject: 'Crystal Fragment',
    hint: 'Use the temple’s symbols and shadows instead of raw numbers.'
  },
  {
    name: 'Pirate Cabin',
    difficulty: 'Medium',
    clues: [
      'The map holds the first number beneath the X.',
      'The compass points to a larger second digit.',
      'A bottle glows at the final place.'
    ],
    hiddenObject: 'Rusty Gear',
    hint: 'Follow the treasure map logic and the compass direction.'
  },
  {
    name: 'Abandoned Office',
    difficulty: 'Easy',
    clues: [
      'A desk drawer hides the first clue.',
      'The calendar shows a larger second digit.',
      'The light switch points to the last number.'
    ],
    hiddenObject: 'Copper Token',
    hint: 'Think of the office items as a sequence of clues.'
  }
];

let currentRoom = null;
let revealedClues = [false, false, false];
let hiddenObjectFound = false;
let roomUnlocked = false;
let stats = {
  roomsGenerated: 0,
  roomsEscaped: 0,
  history: []
};

function getRandomNumber(min, max) {
  return Math.floor(Math.random() * (max - min + 1)) + min;
}

function getRandomRoomTheme() {
  return roomThemes[Math.floor(Math.random() * roomThemes.length)];
}

function generateCode(difficulty) {
  const base = difficulty === 'Easy' ? 3 : difficulty === 'Hard' ? 4 : 4;
  let code = '';
  while (code.length < base) {
    code += getRandomNumber(0, 9);
  }
  return code;
}

function updateProgress() {
  const clueProgress = revealedClues.filter(Boolean).length;
  const itemProgress = hiddenObjectFound ? 1 : 0;
  const unlockProgress = roomUnlocked ? 1 : 0;
  const percentage = Math.round(((clueProgress + itemProgress + unlockProgress) / 5) * 100);
  progressFillEl.style.width = `${percentage}%`;
  roomStatusEl.textContent = percentage === 100 ? 'Ready to escape' : 'Investigating...';
}

function updateObjectives() {
  objective1.classList.toggle('completed', revealedClues.every(Boolean));
  objective2.classList.toggle('completed', hiddenObjectFound);
  objective3.classList.toggle('completed', roomUnlocked);
}

function showHint() {
  if (!currentRoom) {
    hintBox.textContent = 'Generate a room first to receive a subtle hint.';
    hintBox.classList.remove('hidden');
    return;
  }
  hintBox.textContent = currentRoom.hint;
  hintBox.classList.remove('hidden');
}

function refreshInventory() {
  inventoryList.innerHTML = '';
  const items = JSON.parse(localStorage.getItem('escapeInventory') || '[]');
  if (!items.length) {
    const empty = document.createElement('li');
    empty.classList.add('inventory-empty');
    empty.textContent = 'No items yet. Solve the room to collect artifacts.';
    inventoryList.appendChild(empty);
    return;
  }

  items.forEach(item => {
    const li = document.createElement('li');
    li.textContent = item;
    li.addEventListener('click', () => {
      li.classList.toggle('selected');
    });
    inventoryList.appendChild(li);
  });
}

function saveInventory(item) {
  const items = JSON.parse(localStorage.getItem('escapeInventory') || '[]');
  if (!items.includes(item)) {
    items.push(item);
    localStorage.setItem('escapeInventory', JSON.stringify(items));
  }
  refreshInventory();
}

function updateStatsPanel() {
  roomsGeneratedEl.textContent = stats.roomsGenerated;
  roomsEscapedEl.textContent = stats.roomsEscaped;
  const rate = stats.roomsGenerated ? Math.round((stats.roomsEscaped / stats.roomsGenerated) * 100) : 0;
  successRateEl.textContent = `${rate}%`;
  activeDifficultyEl.textContent = currentRoom ? currentRoom.difficulty : 'None';
}

function storeHistoryEntry(entry) {
  stats.history.unshift(entry);
  if (stats.history.length > 6) stats.history.pop();
  localStorage.setItem('escapeHistory', JSON.stringify(stats.history));
  renderHistory();
}

function renderHistory() {
  historyList.innerHTML = '';
  if (!stats.history.length) {
    const empty = document.createElement('div');
    empty.className = 'history-item';
    empty.innerHTML = '<h4>No completed rooms yet</h4><p>Escape your first room and your history will appear here.</p>';
    historyList.appendChild(empty);
    return;
  }

  stats.history.forEach(entry => {
    const item = document.createElement('div');
    item.className = 'history-item';
    item.innerHTML = `
      <h4>${entry.name}</h4>
      <p>Difficulty: ${entry.difficulty} · Completed: ${entry.date}</p>
    `;
    historyList.appendChild(item);
  });
}

function loadStatsFromStorage() {
  const storedStats = JSON.parse(localStorage.getItem('escapeStats') || '{}');
  const storedHistory = JSON.parse(localStorage.getItem('escapeHistory') || '[]');
  stats = {
    roomsGenerated: storedStats.roomsGenerated || 0,
    roomsEscaped: storedStats.roomsEscaped || 0,
    history: storedHistory || []
  };
  renderHistory();
}

function saveStatsToStorage() {
  localStorage.setItem('escapeStats', JSON.stringify({
    roomsGenerated: stats.roomsGenerated,
    roomsEscaped: stats.roomsEscaped
  }));
}

function buildRoom(roomTheme) {
  currentRoom = {
    name: roomTheme.name,
    difficulty: roomTheme.difficulty,
    clues: roomTheme.clues,
    code: generateCode(roomTheme.difficulty),
    hiddenObject: roomTheme.hiddenObject,
    hint: roomTheme.hint
  };
  roomNameEl.textContent = currentRoom.name;
  roomDifficultyEl.textContent = currentRoom.difficulty;
  roomCodeEl.textContent = currentRoom.code;
  hiddenObjectEl.textContent = currentRoom.hiddenObject;
  roomStatusEl.textContent = 'New room ready';
  revealedClues = [false, false, false];
  hiddenObjectFound = false;
  roomUnlocked = false;
  clue1Text.textContent = currentRoom.clues[0];
  clue2Text.textContent = currentRoom.clues[1];
  clue3Text.textContent = currentRoom.clues[2];
  [clue1Text, clue2Text, clue3Text].forEach(textEl => {
    textEl.classList.remove('visible');
    textEl.classList.add('hidden');
  });
  clueButtons.forEach(button => {
    button.disabled = false;
  });
  unlockFeedback.textContent = 'Ready when you are.';
  codeInput.value = '';
  hintBox.classList.add('hidden');
  inventoryList.querySelectorAll('.selected').forEach(element => element.classList.remove('selected'));
  updateProgress();
  updateObjectives();
  stats.roomsGenerated += 1;
  saveStatsToStorage();
  updateStatsPanel();
  activeDifficultyEl.textContent = currentRoom.difficulty;
}

function revealClue(index) {
  if (!currentRoom) return;
  if (revealedClues[index - 1]) return;
  revealedClues[index - 1] = true;
  const clueText = index === 1 ? clue1Text : index === 2 ? clue2Text : clue3Text;
  clueText.classList.remove('hidden');
  clueText.classList.add('visible');
  clueButtons[index - 1].disabled = true;
  unlockFeedback.textContent = 'A clue has been revealed.';
  updateProgress();
  updateObjectives();
}

function unlockRoom() {
  if (!currentRoom) return;
  const guess = codeInput.value.trim();
  if (guess.length !== 4 || !/^[0-9]{4}$/.test(guess)) {
    unlockFeedback.textContent = 'Enter a valid 4-digit code to proceed.';
    return;
  }
  if (guess === currentRoom.code) {
    roomUnlocked = true;
    hiddenObjectFound = true;
    unlockFeedback.textContent = 'Box Opened! The hidden item is yours.';
    saveInventory(currentRoom.hiddenObject);
    hiddenObjectEl.textContent = currentRoom.hiddenObject;
    roomStatusEl.textContent = 'The final door awaits.';
    updateProgress();
    updateObjectives();
  } else {
    unlockFeedback.textContent = 'The lock remains sealed. Try a new combination.';
  }
}

function completeEscape() {
  if (!currentRoom) return;
  if (!revealedClues.every(Boolean)) {
    unlockFeedback.textContent = 'Reveal all clues before escaping.';
    return;
  }
  if (!hiddenObjectFound || !roomUnlocked) {
    unlockFeedback.textContent = 'You must unlock the box and find the object first.';
    return;
  }
  stats.roomsEscaped += 1;
  saveStatsToStorage();
  updateStatsPanel();
  roomStatusEl.textContent = 'ESCAPED!';
  unlockFeedback.textContent = 'Victory. The room is solved.';
  const completedEntry = {
    name: currentRoom.name,
    difficulty: currentRoom.difficulty,
    date: new Date().toLocaleDateString()
  };
  storeHistoryEntry(completedEntry);
}

function restoreState() {
  loadStatsFromStorage();
  const savedInventory = JSON.parse(localStorage.getItem('escapeInventory') || '[]');
  if (savedInventory.length) {
    refreshInventory();
  }
  const initialRoom = getRandomRoomTheme();
  buildRoom(initialRoom);
  updateStatsPanel();
}

hintButton.addEventListener('click', showHint);
enterRoomBtn.addEventListener('click', () => {
  document.getElementById('room').scrollIntoView({ behavior: 'smooth' });
});

document.getElementById('generateRoomBtn').addEventListener('click', () => {
  const theme = getRandomRoomTheme();
  buildRoom(theme);
});

clueButtons.forEach(button => {
  button.addEventListener('click', () => {
    revealClue(Number(button.dataset.clue));
  });
});

unlockBtn.addEventListener('click', unlockRoom);
escapeBtn.addEventListener('click', completeEscape);

window.addEventListener('load', () => {
  currentYearEl.textContent = new Date().getFullYear();
  restoreState();
});
