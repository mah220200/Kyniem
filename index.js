const passwordField = document.getElementById('password');
const loginCard = document.getElementById('loginCard');
const pinCard = document.getElementById('pinCard');
const successCard = document.getElementById('successCard');
const pinDots = document.querySelectorAll('.pin-dot');
const keys = document.querySelectorAll('.key');
const cardClose = document.getElementById('cardClose');
const successClose = document.getElementById('successClose');
let pinCode = '';
const correctCode = '1504';

function updatePins() {
  pinDots.forEach((dot, index) => {
    dot.classList.toggle('active', index < pinCode.length);
  });
}

function showPinCard() {
  loginCard.classList.add('hidden');
  successCard.classList.add('hidden');
  pinCard.classList.remove('hidden');
}

function showLoginCard() {
  pinCard.classList.add('hidden');
  successCard.classList.add('hidden');
  loginCard.classList.remove('hidden');
}

function showSuccessCard() {
  pinCard.classList.add('hidden');
  loginCard.classList.add('hidden');
  successCard.classList.remove('hidden');
  requestAnimationFrame(() => {
    resizeScratchCanvas();
    if (scratchHint) scratchHint.classList.remove('hidden');
  });
}

passwordField.addEventListener('click', showPinCard);

keys.forEach((key) => {
  key.addEventListener('click', () => {
    const action = key.dataset.action;
    if (action === 'clear') {
      pinCode = '';
    } else if (action === 'back') {
      pinCode = pinCode.slice(0, -1);
    } else {
      if (pinCode.length < 4) {
        pinCode += key.textContent.trim();
      }
    }

    updatePins();

    if (pinCode.length === 4) {
      setTimeout(() => {
        if (pinCode === correctCode) {
          showSuccessCard();
        } else {
          pinCode = '';
          updatePins();
          alert('Mã PIN chưa đúng, thử lại nhé.');
        }
      }, 250);
    }
  });
});

const frameViewport = document.getElementById('frameViewport');
const scratchCanvas = document.getElementById('scratchCanvas');
const scratchHint = document.getElementById('scratchHint');
let isDrawing = false;
let lastPoint = { x: 0, y: 0 };

function distance(a, b) {
  return Math.hypot(a.x - b.x, a.y - b.y);
}

function resizeScratchCanvas() {
  if (!scratchCanvas || !frameViewport) return;
  const rect = frameViewport.getBoundingClientRect();
  if (rect.width === 0 || rect.height === 0) return;
  const dpr = window.devicePixelRatio || 1;
  scratchCanvas.width = rect.width * dpr;
  scratchCanvas.height = rect.height * dpr;
  scratchCanvas.style.width = `${rect.width}px`;
  scratchCanvas.style.height = `${rect.height}px`;
  const ctx = scratchCanvas.getContext('2d');
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  ctx.clearRect(0, 0, rect.width, rect.height);
  ctx.fillStyle = 'rgba(6, 10, 22, 0.97)';
  ctx.fillRect(0, 0, rect.width, rect.height);
}

function scratchAt(x, y) {
  if (!scratchCanvas) return;
  const rect = scratchCanvas.getBoundingClientRect();
  const ctx = scratchCanvas.getContext('2d');
  const radius = 36;
  ctx.globalCompositeOperation = 'destination-out';
  ctx.beginPath();
  ctx.arc(x - rect.left, y - rect.top, radius, 0, Math.PI * 2);
  ctx.fill();
  ctx.globalCompositeOperation = 'source-over';
}

function handlePointerDown(event) {
  if (!scratchCanvas) return;
  event.preventDefault();
  isDrawing = true;
  scratchCanvas.classList.add('is-drawing');
  if (scratchHint) scratchHint.classList.add('hidden');
  scratchCanvas.setPointerCapture(event.pointerId);
  lastPoint = { x: event.clientX, y: event.clientY };
  scratchAt(event.clientX, event.clientY);
}

function handlePointerMove(event) {
  if (!isDrawing) return;
  event.preventDefault();
  const currentPoint = { x: event.clientX, y: event.clientY };
  const dist = distance(lastPoint, currentPoint);
  if (dist > 1) {
    scratchAt(currentPoint.x, currentPoint.y);
    lastPoint = currentPoint;
  }
}

function handlePointerUp(event) {
  if (!scratchCanvas) return;
  isDrawing = false;
  scratchCanvas.classList.remove('is-drawing');
  scratchCanvas.releasePointerCapture(event.pointerId);
}

window.addEventListener('resize', resizeScratchCanvas);
window.addEventListener('load', resizeScratchCanvas);
if (scratchCanvas) {
  scratchCanvas.addEventListener('pointerdown', handlePointerDown);
  scratchCanvas.addEventListener('pointermove', handlePointerMove);
  scratchCanvas.addEventListener('pointerup', handlePointerUp);
  scratchCanvas.addEventListener('pointerleave', handlePointerUp);
  scratchCanvas.addEventListener('pointercancel', handlePointerUp);
}

cardClose.addEventListener('click', showLoginCard);
successClose.addEventListener('click', showLoginCard);

document.addEventListener('contextmenu', (event) => {
  event.preventDefault();
});

document.addEventListener('keydown', (event) => {
  const key = event.key.toUpperCase();
  const isF12 = key === 'F12';
  const isInspect = event.ctrlKey && event.shiftKey && ['I', 'C', 'J'].includes(key);
  const isViewSource = event.ctrlKey && key === 'U';
  if (isF12 || isInspect || isViewSource) {
    event.preventDefault();
  }
});
