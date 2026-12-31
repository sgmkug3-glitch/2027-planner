const THEME_META = {
  default: {
    label: "기본 하늘",
    stampsHint: "체크·하트·별",
  },
  tweety: {
    label: "트위티",
    stampsHint: "병아리·깃털·리본",
  },
  miffy: {
    label: "미피",
    stampsHint: "토끼·꽃·당근",
  },
  shinchan: {
    label: "짱구",
    stampsHint: "초코비 별·발바닥·액션",
  },
};

const TAB_META = {
  monthly: {
    title: "MONTHLY CALENDAR",
    subtitle: "2027년 월간 일정",
  },
  goals: {
    title: "GOALS & DETAILED PLAN",
    subtitle: "목표와 세부 실행 계획",
  },
  habit: {
    title: "TIME RECORD OF YOUR 31 DAYS",
    subtitle: "습관 트래커 & 나만의 도장함",
  },
  daily: {
    title: "DAILY STUDY PLANNER",
    subtitle: "오늘의 공부 기록 & 일기",
  },
};

const STORAGE_KEYS = {
  title: "diary_2027_title",
  theme: "diary_2027_theme",
  activeTab: "diary_2027_active_tab",
};

function applyTheme(themeKey) {
  const safeTheme = THEME_META[themeKey] ? themeKey : "default";
  document.documentElement.setAttribute("data-theme", safeTheme);

  document.querySelectorAll("[data-theme-target]").forEach((btn) => {
    const isActive = btn.dataset.themeTarget === safeTheme;
    btn.classList.toggle("is-active", isActive);
    btn.setAttribute("aria-pressed", String(isActive));
  });

  const badge = document.getElementById("active-theme-badge");
  if (badge) {
    const meta = THEME_META[safeTheme];
    badge.textContent = `테마: ${meta.label} · ${meta.stampsHint}`;
  }

  try {
    localStorage.setItem(STORAGE_KEYS.theme, safeTheme);
  } catch {
    // Ignore storage errors in restricted environments
  }

  if (window.DiaryHabit) {
    window.DiaryHabit.onThemeChange(safeTheme);
  }
}

function switchTab(tabKey) {
  const safeTab = TAB_META[tabKey] ? tabKey : "monthly";

  document.querySelectorAll("[data-tab-target]").forEach((tab) => {
    const isActive = tab.dataset.tabTarget === safeTab;
    tab.classList.toggle("is-active", isActive);
    tab.setAttribute("aria-selected", String(isActive));
  });

  document.querySelectorAll(".tab-panel").forEach((panel) => {
    const isActive = panel.id === `panel-${safeTab}`;
    panel.classList.toggle("is-active", isActive);
  });

  const titleEl = document.getElementById("paper-page-title");
  const subtitleEl = document.getElementById("paper-page-subtitle");
  if (titleEl && subtitleEl) {
    titleEl.textContent = TAB_META[safeTab].title;
    subtitleEl.textContent = TAB_META[safeTab].subtitle;
  }

  try {
    localStorage.setItem(STORAGE_KEYS.activeTab, safeTab);
  } catch {
    // Ignore storage errors in restricted environments
  }
}

function renderAllSections() {
  let savedTitle = "나만의 아날로그 다이어리";
  let savedTheme = "default";
  let savedTab = "monthly";
  try {
    savedTitle = localStorage.getItem(STORAGE_KEYS.title) || "나만의 아날로그 다이어리";
    savedTheme = localStorage.getItem(STORAGE_KEYS.theme) || "default";
    savedTab = localStorage.getItem(STORAGE_KEYS.activeTab) || "monthly";
  } catch {
    // Fallback to defaults
  }

  const titleInput = document.getElementById("brand-title-input");
  if (titleInput) {
    titleInput.value = savedTitle;
  }

  applyTheme(savedTheme);
  switchTab(savedTab);
  if (window.DiaryMonthly) window.DiaryMonthly.init();
  if (window.DiaryHabit) window.DiaryHabit.init();
  if (window.DiaryGoals) window.DiaryGoals.init();
  if (window.DiaryDaily) window.DiaryDaily.init();
}

function initDiaryShell() {
  document.querySelectorAll("[data-theme-target]").forEach((btn) => {
    btn.addEventListener("click", () => applyTheme(btn.dataset.themeTarget));
  });

  document.querySelectorAll("[data-tab-target]").forEach((tab) => {
    tab.addEventListener("click", () => switchTab(tab.dataset.tabTarget));
  });

  const titleInput = document.getElementById("brand-title-input");
  if (titleInput) {
    titleInput.addEventListener("input", (e) => {
      try {
        localStorage.setItem(STORAGE_KEYS.title, e.target.value);
      } catch {
        // Ignore
      }
    });
  }

  renderAllSections();

  window.DiaryApp = {
    refreshAll: renderAllSections,
  };

  if (window.DiaryLocalBackup) {
    window.DiaryLocalBackup.init();
  }

  const resetBtn = document.getElementById("reset-diary-btn");
  if (resetBtn) {
    resetBtn.addEventListener("click", async () => {
      const ok = window.confirm(
        "지금까지 입력한 모든 다이어리 내용(일정, 도장, 목표, 데일리 기록)을 초기화할까요?\n초기화 후에는 되돌릴 수 없습니다."
      );
      if (!ok) return;

      if (window.DiaryLocalBackup && window.DiaryLocalBackup.clearAll) {
        await window.DiaryLocalBackup.clearAll();
      } else {
        try {
          localStorage.clear();
        } catch {
          // Ignore
        }
        renderAllSections();
      }
    });
  }
}

initDiaryShell();
