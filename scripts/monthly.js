(function () {
  const MONTHS = [
    { short: "JAN", full: "JANUARY" },
    { short: "FEB", full: "FEBRUARY" },
    { short: "MAR", full: "MARCH" },
    { short: "APR", full: "APRIL" },
    { short: "MAY", full: "MAY" },
    { short: "JUN", full: "JUNE" },
    { short: "JUL", full: "JULY" },
    { short: "AUG", full: "AUGUST" },
    { short: "SEP", full: "SEPTEMBER" },
    { short: "OCT", full: "OCTOBER" },
    { short: "NOV", full: "NOVEMBER" },
    { short: "DEC", full: "DECEMBER" },
  ];

  const WEEKDAYS = ["SUN", "MON", "TUE", "WED", "THU", "FRI", "SAT"];

  const MONTHLY_STORAGE_KEY = "diary_2027_monthly_memos";
  const MONTHLY_ACTIVE_MONTH_KEY = "diary_2027_active_month";

  let activeMonthIndex = 0;
  let monthlyMemos = {};
  let saveHintTimer = null;

  function loadMonthlyState() {
    try {
      const rawMemos = localStorage.getItem(MONTHLY_STORAGE_KEY);
      monthlyMemos = rawMemos ? JSON.parse(rawMemos) : {};
    } catch {
      monthlyMemos = {};
    }

    try {
      const savedMonth = localStorage.getItem(MONTHLY_ACTIVE_MONTH_KEY);
      if (savedMonth !== null) {
        const parsed = Number(savedMonth);
        if (Number.isInteger(parsed) && parsed >= 0 && parsed <= 11) {
          activeMonthIndex = parsed;
          return;
        }
      }
    } catch {
      // Ignore storage read error
    }

    const now = new Date();
    activeMonthIndex = now.getFullYear() === 2027 ? now.getMonth() : 0;
  }

  function saveMonthlyMemos() {
    try {
      localStorage.setItem(MONTHLY_STORAGE_KEY, JSON.stringify(monthlyMemos));
    } catch {
      // Ignore storage write error
    }

    const hintEl = document.getElementById("monthly-save-hint");
    if (!hintEl) return;

    hintEl.textContent = "자동 저장됨";
    hintEl.classList.add("is-saved");
    clearTimeout(saveHintTimer);
    saveHintTimer = setTimeout(() => {
      hintEl.textContent = "날짜 칸을 클릭해 일정을 입력하세요";
      hintEl.classList.remove("is-saved");
    }, 1500);
  }

  function formatDateKey(monthIndex, day) {
    const mm = String(monthIndex + 1).padStart(2, "0");
    const dd = String(day).padStart(2, "0");
    return `2027-${mm}-${dd}`;
  }

  function renderMonthTabs() {
    const container = document.getElementById("month-tabs");
    if (!container) return;

    container.innerHTML = "";
    MONTHS.forEach((m, idx) => {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = `month-tab${idx === activeMonthIndex ? " is-active" : ""}`;
      btn.textContent = m.short;
      btn.setAttribute("aria-pressed", String(idx === activeMonthIndex));
      btn.addEventListener("click", () => {
        activeMonthIndex = idx;
        try {
          localStorage.setItem(MONTHLY_ACTIVE_MONTH_KEY, String(idx));
        } catch {
          // Ignore
        }
        renderMonthTabs();
        renderCalendarGrid();
      });
      container.appendChild(btn);
    });
  }

  function renderCalendarGrid() {
    const grid = document.getElementById("calendar-grid");
    const numEl = document.getElementById("monthly-num");
    const nameEl = document.getElementById("monthly-name");
    if (!grid || !numEl || !nameEl) return;

    const monthMeta = MONTHS[activeMonthIndex];
    numEl.textContent = String(activeMonthIndex + 1).padStart(2, "0");
    nameEl.textContent = monthMeta.full;

    grid.innerHTML = "";

    // Weekday headers (SUN ~ SAT)
    WEEKDAYS.forEach((dayName, dayIndex) => {
      const header = document.createElement("div");
      header.className = "cal-weekday";
      if (dayIndex === 0) header.classList.add("is-sun");
      if (dayIndex === 6) header.classList.add("is-sat");
      header.textContent = dayName;
      grid.appendChild(header);
    });

    // 2027 calendar calculation
    const firstDayOfWeek = new Date(2027, activeMonthIndex, 1).getDay();
    const daysInMonth = new Date(2027, activeMonthIndex + 1, 0).getDate();
    const totalCells = Math.ceil((firstDayOfWeek + daysInMonth) / 7) * 7;

    const today = new Date();
    const isCurrent2027Month =
      today.getFullYear() === 2027 && today.getMonth() === activeMonthIndex;

    for (let cellIdx = 0; cellIdx < totalCells; cellIdx++) {
      const cell = document.createElement("div");
      cell.className = "cal-cell";

      const dayNumber = cellIdx - firstDayOfWeek + 1;
      if (dayNumber < 1 || dayNumber > daysInMonth) {
        cell.classList.add("is-empty");
        grid.appendChild(cell);
        continue;
      }

      const colIndex = cellIdx % 7;
      if (colIndex === 0) cell.classList.add("is-sun");
      if (colIndex === 6) cell.classList.add("is-sat");
      if (isCurrent2027Month && today.getDate() === dayNumber) {
        cell.classList.add("is-today");
      }

      const head = document.createElement("div");
      head.className = "cal-cell-head";

      const dateSpan = document.createElement("span");
      dateSpan.className = "cal-date";
      dateSpan.textContent = String(dayNumber);
      head.appendChild(dateSpan);

      const dateKey = formatDateKey(activeMonthIndex, dayNumber);
      const textarea = document.createElement("textarea");
      textarea.className = "cal-memo-input";
      textarea.placeholder = "일정 입력";
      textarea.setAttribute("aria-label", `2027년 ${activeMonthIndex + 1}월 ${dayNumber}일 일정`);
      textarea.value = monthlyMemos[dateKey] || "";

      textarea.addEventListener("input", (e) => {
        const value = e.target.value;
        if (value === "") {
          delete monthlyMemos[dateKey];
        } else {
          monthlyMemos[dateKey] = value;
        }
        saveMonthlyMemos();
      });

      cell.addEventListener("click", (e) => {
        if (e.target !== textarea) {
          textarea.focus();
        }
      });

      cell.appendChild(head);
      cell.appendChild(textarea);
      grid.appendChild(cell);
    }
  }

  window.DiaryMonthly = {
    init() {
      loadMonthlyState();
      renderMonthTabs();
      renderCalendarGrid();
    },
  };
})();
