/* =========================================================
   Alphabet Cards — app.js
   ========================================================= */

const ALPHABET_DATA = [
  { letter: 'A', word: 'Apple' },
  { letter: 'B', word: 'Ball' },
  { letter: 'C', word: 'Cat' },
  { letter: 'D', word: 'Dog' },
  { letter: 'E', word: 'Egg' },
  { letter: 'F', word: 'Fish' },
  { letter: 'G', word: 'Grapes' },
  { letter: 'H', word: 'House' },
  { letter: 'I', word: 'Ice Cream' },
  { letter: 'J', word: 'Jug' },
  { letter: 'K', word: 'Kite' },
  { letter: 'L', word: 'Leaf' },
  { letter: 'M', word: 'Mango' },
  { letter: 'N', word: 'Nest' },
  { letter: 'O', word: 'Orange' },
  { letter: 'P', word: 'Pencil' },
  { letter: 'Q', word: 'Quill' },
  { letter: 'R', word: 'Rabbit' },
  { letter: 'S', word: 'Sun' },
  { letter: 'T', word: 'Tree' },
  { letter: 'U', word: 'Umbrella' },
  { letter: 'V', word: 'Violin' },
  { letter: 'W', word: 'Watermelon' },
  { letter: 'X', word: 'Xylophone' },
  { letter: 'Y', word: 'Yoyo' },
  { letter: 'Z', word: 'Zebra' },
];

/* ─── DOM refs ─────────────────────────────────────────── */
const carousel     = document.getElementById('carousel');
const progressEl   = document.getElementById('progress');
const currentLabel = document.getElementById('currentLabel');
const letterHint   = document.getElementById('letterHint');
const prevBtn      = document.getElementById('prevBtn');
const nextBtn      = document.getElementById('nextBtn');
const speakBtn     = document.getElementById('speakBtn');
const swipeHint    = document.getElementById('swipeHint');
const progressBar  = document.querySelector('.progress-bar');

let currentIndex = 0;
let scrollTimer  = null;

/* ─── Speech ────────────────────────────────────────────── */
const speak = (letter, word) => {
  if (!('speechSynthesis' in window)) return;
  window.speechSynthesis.cancel();

  const say = (text, onDone) => {
    const u = new SpeechSynthesisUtterance(text);
    u.rate  = 0.82;
    u.pitch = 1.1;
    u.lang  = 'en-US';
    if (onDone) u.onend = onDone;
    window.speechSynthesis.speak(u);
  };

  say(letter, () => setTimeout(() => say(word), 180));

  // Show speaking indicator on active card
  const activeContainer = document.querySelectorAll('.card-container')[currentIndex];
  if (activeContainer) {
    activeContainer.classList.add('speaking');
    setTimeout(() => activeContainer.classList.remove('speaking'), 2200);
  }
};

/* ─── Ripple effect ─────────────────────────────────────── */
const createRipple = (card, event) => {
  const rect   = card.getBoundingClientRect();
  const size   = Math.max(rect.width, rect.height);
  const x      = (event.clientX - rect.left) - size / 2;
  const y      = (event.clientY - rect.top)  - size / 2;
  const ripple = document.createElement('span');
  ripple.className = 'ripple';
  ripple.style.cssText = `width:${size}px;height:${size}px;left:${x}px;top:${y}px`;
  card.appendChild(ripple);
  setTimeout(() => ripple.remove(), 600);
};

/* ─── Render Cards ──────────────────────────────────────── */
const renderCards = () => {
  carousel.innerHTML = '';

  ALPHABET_DATA.forEach((item, index) => {
    const container = document.createElement('div');
    container.className = 'card-container';
    container.id = `card-${item.letter}`;

    const card = document.createElement('div');
    card.className = 'card';

    const img = document.createElement('img');
    img.className = 'letter-image';
    img.src   = `assets/alphabet/${item.letter}.png`;
    img.alt   = `${item.letter} for ${item.word}`;
    img.draggable = false;
    img.onerror = () => {
      img.src = `https://placehold.co/800x800/e0e7ff/6366f1?text=${encodeURIComponent(item.letter)}%0A${encodeURIComponent(item.word)}&font=outfit`;
    };

    const indicator = document.createElement('div');
    indicator.className = 'speak-indicator';
    indicator.setAttribute('aria-hidden', 'true');
    indicator.textContent = 'Speaking…';

    card.appendChild(img);
    card.appendChild(indicator);
    container.appendChild(card);
    carousel.appendChild(container);

    // Tap / click
    card.addEventListener('click', (e) => {
      speak(item.letter, item.word);
      createRipple(card, e);
    });
  });
};

/* ─── Update UI state ───────────────────────────────────── */
const updateState = (fromScroll = false) => {
  const newIndex = Math.round(carousel.scrollLeft / window.innerWidth);
  const changed  = newIndex !== currentIndex;

  currentIndex = Math.max(0, Math.min(newIndex, ALPHABET_DATA.length - 1));
  const item    = ALPHABET_DATA[currentIndex];

  // Progress bar
  const pct = ((currentIndex + 1) / ALPHABET_DATA.length) * 100;
  progressEl.style.width = `${pct}%`;
  if (progressBar) {
    progressBar.setAttribute('aria-valuenow', currentIndex + 1);
  }

  // Label & letter hint
  currentLabel.textContent = `${currentIndex + 1} / ${ALPHABET_DATA.length}`;
  if (letterHint) letterHint.textContent = item.letter;

  // Active class
  document.querySelectorAll('.card-container').forEach((el, idx) => {
    el.classList.toggle('active', idx === currentIndex);
  });

  // Speak on scroll navigation
  if (changed && fromScroll) speak(item.letter, item.word);

  // Buttons
  prevBtn.disabled = currentIndex === 0;
  nextBtn.disabled = currentIndex === ALPHABET_DATA.length - 1;
};

/* ─── Scroll handler (debounced) ────────────────────────── */
carousel.addEventListener('scroll', () => {
  clearTimeout(scrollTimer);
  scrollTimer = setTimeout(() => updateState(true), 80);
}, { passive: true });

/* ─── Navigation helpers ────────────────────────────────── */
const goTo = (index, shouldSpeak = false) => {
  const target = Math.max(0, Math.min(index, ALPHABET_DATA.length - 1));
  carousel.scrollTo({ left: target * window.innerWidth, behavior: 'smooth' });
  // Force update after animation
  setTimeout(() => {
    currentIndex = target;
    updateState(false);
    if (shouldSpeak) speak(ALPHABET_DATA[target].letter, ALPHABET_DATA[target].word);
  }, 350);
};

prevBtn.addEventListener('click', () => goTo(currentIndex - 1));
nextBtn.addEventListener('click', () => goTo(currentIndex + 1));
speakBtn.addEventListener('click', () => {
  const item = ALPHABET_DATA[currentIndex];
  speak(item.letter, item.word);
});

/* ─── Keyboard navigation ───────────────────────────────── */
document.addEventListener('keydown', (e) => {
  switch (e.key) {
    case 'ArrowLeft':
      e.preventDefault();
      goTo(currentIndex - 1);
      break;
    case 'ArrowRight':
      e.preventDefault();
      goTo(currentIndex + 1);
      break;
    case ' ':
    case 'Space':
      e.preventDefault();
      speakBtn.click();
      break;
  }
});

/* ─── Resize: re-snap to current card ───────────────────── */
let resizeTimer = null;
window.addEventListener('resize', () => {
  clearTimeout(resizeTimer);
  resizeTimer = setTimeout(() => {
    carousel.scrollTo({ left: currentIndex * window.innerWidth, behavior: 'instant' });
  }, 120);
});

/* ─── Swipe hint (shows briefly on first load) ──────────── */
const showSwipeHint = () => {
  const shown = sessionStorage.getItem('swipeHintShown');
  if (shown || !swipeHint) return;
  setTimeout(() => {
    swipeHint.classList.add('show');
    setTimeout(() => swipeHint.classList.remove('show'), 3000);
    sessionStorage.setItem('swipeHintShown', '1');
  }, 1200);
};

/* ─── Init ──────────────────────────────────────────────── */
window.addEventListener('load', () => {
  renderCards();
  // Allow layout to settle before setting initial state
  requestAnimationFrame(() => {
    requestAnimationFrame(() => {
      updateState(false);
      const first = ALPHABET_DATA[0];
      setTimeout(() => speak(first.letter, first.word), 600);
      showSwipeHint();
    });
  });
});
