/**
 * MindfulBreak — Emotional Wellness Companion
 * Fully private, local, client-side browser extension.
 */

document.addEventListener('DOMContentLoaded', () => {
  // --- Storage Helper (Chrome / Firefox / Local fallback) ---
  const storage = {
    async get(keys) {
      if (typeof chrome !== 'undefined' && chrome.storage && chrome.storage.local) {
        return new Promise((resolve) => {
          chrome.storage.local.get(keys, (res) => resolve(res || {}));
        });
      } else if (typeof browser !== 'undefined' && browser.storage && browser.storage.local) {
        return browser.storage.local.get(keys);
      } else {
        // Fallback for standalone HTML testing
        const result = {};
        const keyList = Array.isArray(keys) ? keys : [keys];
        for (const k of keyList) {
          try {
            const val = localStorage.getItem('mb_' + k);
            result[k] = val ? JSON.parse(val) : undefined;
          } catch (e) {
            result[k] = undefined;
          }
        }
        return result;
      }
    },
    async set(items) {
      if (typeof chrome !== 'undefined' && chrome.storage && chrome.storage.local) {
        return new Promise((resolve) => {
          chrome.storage.local.set(items, () => resolve());
        });
      } else if (typeof browser !== 'undefined' && browser.storage && browser.storage.local) {
        return browser.storage.local.set(items);
      } else {
        for (const [k, v] of Object.entries(items)) {
          localStorage.setItem('mb_' + k, JSON.stringify(v));
        }
      }
    },
    async remove(keys) {
      if (typeof chrome !== 'undefined' && chrome.storage && chrome.storage.local) {
        return new Promise((resolve) => {
          chrome.storage.local.remove(keys, () => resolve());
        });
      } else if (typeof browser !== 'undefined' && browser.storage && browser.storage.local) {
        return browser.storage.local.remove(keys);
      } else {
        const keyList = Array.isArray(keys) ? keys : [keys];
        for (const k of keyList) {
          localStorage.removeItem('mb_' + k);
        }
      }
    }
  };

  // --- State & DOM References ---
  const navTabs = document.querySelectorAll('.nav-tab');
  const viewPanels = document.querySelectorAll('.view-panel');
  const btnQuickHome = document.getElementById('btn-quick-home');
  const btnOpenSettings = document.getElementById('btn-open-settings');

  // Mood
  const moodBtns = document.querySelectorAll('.mood-btn');
  const moodFeedbackBox = document.getElementById('mood-feedback-box');
  const moodFeedbackText = document.getElementById('mood-feedback-text');
  const moodFeedbackAction = document.getElementById('mood-feedback-action');

  // Reflections
  const reflectionText = document.getElementById('reflection-quote-text');
  const btnNextReflection = document.getElementById('btn-next-reflection');

  // One-Minute Reset (Breathing)
  const breathCircle = document.getElementById('breath-circle');
  const breathPhaseText = document.getElementById('breath-phase-text');
  const breathCountdown = document.getElementById('breath-countdown');
  const breathInstruction = document.getElementById('breath-instruction');
  const breathProgressFill = document.getElementById('breath-progress-fill');
  const btnBreathStart = document.getElementById('btn-breath-start');
  const btnBreathPause = document.getElementById('btn-breath-pause');
  const btnBreathResume = document.getElementById('btn-breath-resume');
  const btnBreathRestart = document.getElementById('btn-breath-restart');
  const btnBreathSkip = document.getElementById('btn-breath-skip');

  // Journal
  const journalForm = document.getElementById('journal-form');
  const journalInput = document.getElementById('journal-input');
  const journalCharCount = document.getElementById('journal-char-count');
  const journalEntriesContainer = document.getElementById('journal-entries-container');

  // Settings & Confirmation Modal
  const btnResetMood = document.getElementById('btn-reset-mood');
  const btnClearJournal = document.getElementById('btn-clear-journal');
  const btnSettingsBackHome = document.getElementById('btn-settings-back-home');
  const confirmModal = document.getElementById('confirm-modal');
  const btnModalCancel = document.getElementById('btn-modal-cancel');
  const btnModalConfirm = document.getElementById('btn-modal-confirm');
  const toastMessage = document.getElementById('toast-message');

  // Reflection bank (stored locally, no network requests)
  const reflectionBank = [
    "What is one small thing I can do for myself today?",
    "What has helped me feel calmer or more grounded recently?",
    "What is one worry or expectation I can gently let go of right now?",
    "Who or what brought a moment of quiet warmth into my day lately?",
    "How can I speak to myself with a little more kindness in this moment?",
    "What does my body need most today — rest, hydration, movement, or quiet?",
    "What is one simple pleasure I can pause to enjoy today?",
    "If today feels heavy, what is the single next kind step I can take?",
    "What is something I did this week that I can quietly appreciate about myself?",
    "Where in my surroundings can I find a feeling of stillness right now?"
  ];
  let currentReflectionIndex = 0;

  // Compassionate mood messages with gentle responses
  const moodResponses = {
    calm: {
      message: "It is wonderful to feel a moment of calm. Notice how your body feels right now and carry this stillness forward.",
      actionText: "Enjoy a 1-minute reset"
    },
    okay: {
      message: "Feeling okay is a steady, balanced place to be. Honouring where you are is a gentle practice in itself.",
      actionText: "Take a gentle pause"
    },
    stressed: {
      message: "Stress is a sign your mind and body are carrying a lot. Give yourself permission to pause and soften right now.",
      actionText: "Try a 1-minute reset"
    },
    overwhelmed: {
      message: "When everything feels like too much, step back into this singular breath. You do not have to solve everything today.",
      actionText: "Take a calming breath"
    },
    tired: {
      message: "Your fatigue is valid. Listen to your body's request for rest, gentle pacing, and reduced expectations.",
      actionText: "Pause and rest your eyes"
    },
    exhausted: {
      message: "Exhaustion is your system asking for deep gentleness. Let go of what can wait and grant yourself true rest.",
      actionText: "Take a gentle pause"
    },
    sad: {
      message: "Sadness deserves gentle companionship, not judgment. Be exceptionally kind and tender with yourself right now.",
      actionText: "Write a thought or breathe"
    },
    anxious: {
      message: "Anxiety can feel loud, but you are safe in this present moment. Drop your shoulders and take slow, deep breaths.",
      actionText: "Try a 1-minute reset"
    },
    grateful: {
      message: "Gratitude softens our perception of the day. Savor this warm appreciation and let it nourish your heart.",
      actionText: "Jot down your gratitude"
    }
  };

  // --- Navigation & View Switching ---
  function switchView(targetViewId) {
    viewPanels.forEach(p => p.classList.remove('active'));
    navTabs.forEach(t => t.classList.remove('active'));

    const activePanel = document.getElementById(targetViewId);
    if (activePanel) {
      activePanel.classList.add('active');
    }

    const matchingTab = document.querySelector(`.nav-tab[data-view="${targetViewId}"]`);
    if (matchingTab) {
      matchingTab.classList.add('active');
    }
  }

  navTabs.forEach(tab => {
    tab.addEventListener('click', () => {
      const viewId = tab.getAttribute('data-view');
      switchView(viewId);
    });
  });

  btnQuickHome.addEventListener('click', () => switchView('view-home'));
  btnOpenSettings.addEventListener('click', () => switchView('view-settings'));
  btnSettingsBackHome.addEventListener('click', () => switchView('view-home'));

  // Toast Helper
  let toastTimer = null;
  function showToast(msg) {
    if (toastTimer) clearTimeout(toastTimer);
    toastMessage.textContent = msg;
    toastMessage.classList.add('show');
    toastTimer = setTimeout(() => {
      toastMessage.classList.remove('show');
    }, 2400);
  }

  // Re-query mood buttons to include all new mood options
  const allMoodBtns = document.querySelectorAll('.mood-btn');

  // --- Feature A: Mood Check-in ---
  async function selectMood(moodKey, persist = true) {
    allMoodBtns.forEach(btn => {
      const isSelected = btn.getAttribute('data-mood') === moodKey;
      btn.classList.toggle('selected', isSelected);
      btn.setAttribute('aria-pressed', isSelected ? 'true' : 'false');
    });

    const config = moodResponses[moodKey];
    if (config) {
      moodFeedbackText.textContent = config.message;
      moodFeedbackAction.textContent = config.actionText;
      moodFeedbackBox.style.display = 'flex';
    } else {
      moodFeedbackBox.style.display = 'none';
    }

    if (persist) {
      await storage.set({ savedMood: moodKey });
    }
  }

  allMoodBtns.forEach(btn => {
    btn.addEventListener('click', () => {
      const mood = btn.getAttribute('data-mood');
      selectMood(mood, true);
    });
  });

  moodFeedbackAction.addEventListener('click', () => {
    switchView('view-reset');
  });

  // --- Feature D: Daily Reflection ---
  function showReflection(index) {
    currentReflectionIndex = index % reflectionBank.length;
    reflectionText.textContent = `“${reflectionBank[currentReflectionIndex]}”`;
  }

  btnNextReflection.addEventListener('click', async () => {
    currentReflectionIndex = (currentReflectionIndex + 1) % reflectionBank.length;
    showReflection(currentReflectionIndex);
    await storage.set({ lastReflectionIndex: currentReflectionIndex });
  });

  // --- Feature B: One-Minute Reset (Guided Breathing) ---
  // Box breathing / Gentle 4-2-4 rhythm:
  // Inhale (4s), Hold (2s), Exhale (4s), Rest (2s) -> 12s cycle, 5 cycles = 60s total
  const TOTAL_DURATION_SEC = 60;
  let resetRemaining = TOTAL_DURATION_SEC;
  let resetTimer = null;
  let resetState = 'idle'; // 'idle' | 'running' | 'paused'
  let phaseTimer = 0;

  function updateBreathVisual(cycleSec) {
    const phasePos = cycleSec % 12; // 0 to 11
    if (phasePos < 4) {
      // Inhale
      breathCircle.className = 'breath-circle-inner inhale';
      breathPhaseText.textContent = 'Inhale';
      breathInstruction.textContent = 'Gently breathe in through your nose...';
    } else if (phasePos < 6) {
      // Hold
      breathCircle.className = 'breath-circle-inner hold';
      breathPhaseText.textContent = 'Hold';
      breathInstruction.textContent = 'Softly hold the breath, relaxing your shoulders...';
    } else if (phasePos < 10) {
      // Exhale
      breathCircle.className = 'breath-circle-inner exhale';
      breathPhaseText.textContent = 'Exhale';
      breathInstruction.textContent = 'Slowly let the air go through your mouth...';
    } else {
      // Rest
      breathCircle.className = 'breath-circle-inner';
      breathPhaseText.textContent = 'Pause';
      breathInstruction.textContent = 'A natural resting pause before the next breath...';
    }
  }

  function renderResetDisplay() {
    const mins = Math.floor(resetRemaining / 60);
    const secs = resetRemaining % 60;
    breathCountdown.textContent = `${mins}:${secs < 10 ? '0' : ''}${secs}`;

    const progressPercent = ((TOTAL_DURATION_SEC - resetRemaining) / TOTAL_DURATION_SEC) * 100;
    breathProgressFill.style.width = `${progressPercent}%`;
  }

  function startResetTimer() {
    if (resetTimer) clearInterval(resetTimer);
    resetState = 'running';

    btnBreathStart.style.display = 'none';
    btnBreathPause.style.display = 'inline-flex';
    btnBreathResume.style.display = 'none';
    btnBreathRestart.style.display = 'inline-flex';
    btnBreathSkip.style.display = 'inline-flex';

    updateBreathVisual(TOTAL_DURATION_SEC - resetRemaining);

    resetTimer = setInterval(() => {
      resetRemaining--;
      renderResetDisplay();
      updateBreathVisual(TOTAL_DURATION_SEC - resetRemaining);

      if (resetRemaining <= 0) {
        completeReset();
      }
    }, 1000);
  }

  function pauseResetTimer() {
    if (resetTimer) clearInterval(resetTimer);
    resetState = 'paused';
    btnBreathPause.style.display = 'none';
    btnBreathResume.style.display = 'inline-flex';
    breathInstruction.textContent = 'Exercise paused. Take your time.';
  }

  function resumeResetTimer() {
    startResetTimer();
  }

  function stopResetTimer(returnToIdle = true) {
    if (resetTimer) clearInterval(resetTimer);
    resetState = 'idle';
    resetRemaining = TOTAL_DURATION_SEC;
    renderResetDisplay();

    breathCircle.className = 'breath-circle-inner';
    breathPhaseText.textContent = 'Ready';
    breathInstruction.textContent = 'Click Start when you are ready to pause for a minute.';

    btnBreathStart.style.display = 'inline-flex';
    btnBreathPause.style.display = 'none';
    btnBreathResume.style.display = 'none';
    btnBreathRestart.style.display = 'none';
    btnBreathSkip.style.display = 'inline-flex';
  }

  function completeReset() {
    if (resetTimer) clearInterval(resetTimer);
    resetState = 'idle';
    resetRemaining = TOTAL_DURATION_SEC;
    renderResetDisplay();

    breathCircle.className = 'breath-circle-inner';
    breathPhaseText.textContent = 'Complete';
    breathInstruction.textContent = 'Well done. Take this moment of calm with you.';
    showToast('Mindful minute completed ✨');

    btnBreathStart.style.display = 'inline-flex';
    btnBreathPause.style.display = 'none';
    btnBreathResume.style.display = 'none';
    btnBreathRestart.style.display = 'none';
  }

  btnBreathStart.addEventListener('click', () => {
    resetRemaining = TOTAL_DURATION_SEC;
    startResetTimer();
  });

  btnBreathPause.addEventListener('click', pauseResetTimer);
  btnBreathResume.addEventListener('click', resumeResetTimer);
  btnBreathRestart.addEventListener('click', () => {
    stopResetTimer();
    startResetTimer();
  });
  btnBreathSkip.addEventListener('click', () => {
    stopResetTimer();
    switchView('view-home');
  });

  // --- Feature C: Private Thought Journal ---
  let journalEntries = [];

  function renderJournalEntries() {
    journalEntriesContainer.innerHTML = '';
    if (!journalEntries || journalEntries.length === 0) {
      journalEntriesContainer.innerHTML = '<div class="empty-state">No saved thoughts yet. Everything stays strictly on your device.</div>';
      return;
    }

    journalEntries.forEach(entry => {
      const card = document.createElement('div');
      card.className = 'journal-entry-card';

      const header = document.createElement('div');
      header.className = 'journal-entry-header';

      const dateSpan = document.createElement('span');
      dateSpan.className = 'journal-entry-date';
      dateSpan.textContent = entry.date;

      const deleteBtn = document.createElement('button');
      deleteBtn.className = 'btn-delete-entry';
      deleteBtn.textContent = 'Delete';
      deleteBtn.setAttribute('title', 'Delete this thought');
      deleteBtn.addEventListener('click', () => deleteSingleEntry(entry.id));

      header.appendChild(dateSpan);
      header.appendChild(deleteBtn);

      const body = document.createElement('div');
      body.className = 'journal-entry-body';
      body.textContent = entry.text;

      card.appendChild(header);
      card.appendChild(body);
      journalEntriesContainer.appendChild(card);
    });
  }

  async function saveJournalEntry(text) {
    const trimmed = text.trim();
    if (!trimmed) return;

    const newEntry = {
      id: 'entry_' + Date.now(),
      text: trimmed,
      date: new Date().toLocaleDateString(undefined, {
        month: 'short',
        day: 'numeric',
        hour: '2-digit',
        minute: '2-digit'
      })
    };

    journalEntries.unshift(newEntry);
    await storage.set({ savedJournal: journalEntries });
    renderJournalEntries();
    journalInput.value = '';
    journalCharCount.textContent = '0 / 500';
    showToast('Thought saved locally ✨');
  }

  async function deleteSingleEntry(id) {
    journalEntries = journalEntries.filter(e => e.id !== id);
    await storage.set({ savedJournal: journalEntries });
    renderJournalEntries();
    showToast('Entry removed');
  }

  journalInput.addEventListener('input', () => {
    journalCharCount.textContent = `${journalInput.value.length} / 500`;
  });

  journalForm.addEventListener('submit', (e) => {
    e.preventDefault();
    saveJournalEntry(journalInput.value);
  });

  // --- Feature F: Settings & Reset Controls ---
  btnResetMood.addEventListener('click', async () => {
    allMoodBtns.forEach(btn => {
      btn.classList.remove('selected');
      btn.setAttribute('aria-pressed', 'false');
    });
    moodFeedbackBox.style.display = 'none';
    await storage.remove('savedMood');
    showToast('Mood selection cleared');
  });

  // Clear Journal Confirmation Modal
  btnClearJournal.addEventListener('click', () => {
    confirmModal.classList.add('active');
  });

  btnModalCancel.addEventListener('click', () => {
    confirmModal.classList.remove('active');
  });

  btnModalConfirm.addEventListener('click', async () => {
    journalEntries = [];
    await storage.remove('savedJournal');
    renderJournalEntries();
    confirmModal.classList.remove('active');
    showToast('All journal thoughts cleared');
  });

  // Close modal on click outside
  confirmModal.addEventListener('click', (e) => {
    if (e.target === confirmModal) {
      confirmModal.classList.remove('active');
    }
  });

  // --- Initial State Load ---
  async function initApp() {
    const data = await storage.get(['savedMood', 'savedJournal', 'lastReflectionIndex']);

    // Restore mood if user selected one previously
    if (data.savedMood) {
      selectMood(data.savedMood, false);
    }

    // Restore reflections
    if (typeof data.lastReflectionIndex === 'number') {
      currentReflectionIndex = data.lastReflectionIndex;
    } else {
      // Pick random reflection initially
      currentReflectionIndex = Math.floor(Math.random() * reflectionBank.length);
    }
    showReflection(currentReflectionIndex);

    // Restore journal entries
    if (Array.isArray(data.savedJournal)) {
      journalEntries = data.savedJournal;
    }
    renderJournalEntries();

    renderResetDisplay();
  }

  initApp();
});
