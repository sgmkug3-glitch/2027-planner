(function () {
  const MONTHS = [
    "JAN", "FEB", "MAR", "APR", "MAY", "JUN",
    "JUL", "AUG", "SEP", "OCT", "NOV", "DEC",
  ];

  // Theme-matched built-in SVG stamps (3 per theme)
  const BUILTIN_STAMPS = {
    default: [
      {
        id: "default-check",
        label: "체크",
        svg: `<svg viewBox="0 0 64 64" fill="none" xmlns="http://www.w3.org/2000/svg">
          <circle cx="32" cy="32" r="25" stroke="#4EA8C9" stroke-width="3.2" stroke-dasharray="4 2" fill="#E6F6FC"/>
          <path d="M20 33L28.5 41.5L45 24" stroke="#2A87AD" stroke-width="4.5" stroke-linecap="round" stroke-linejoin="round"/>
        </svg>`,
      },
      {
        id: "default-heart",
        label: "하트",
        svg: `<svg viewBox="0 0 64 64" fill="none" xmlns="http://www.w3.org/2000/svg">
          <path d="M32 52C32 52 11 39.5 11 23.8C11 16.8 16.4 12 22.8 12C27 12 30.3 14.2 32 17.3C33.7 14.2 37 12 41.2 12C47.6 12 53 16.8 53 23.8C53 39.5 32 52 32 52Z" fill="#9AD9EE" stroke="#3D9EC4" stroke-width="3" stroke-linejoin="round"/>
        </svg>`,
      },
      {
        id: "default-star",
        label: "별",
        svg: `<svg viewBox="0 0 64 64" fill="none" xmlns="http://www.w3.org/2000/svg">
          <path d="M32 9L38.6 22.4L53.4 24.5L42.7 34.9L45.2 49.6L32 42.6L18.8 49.6L21.3 34.9L10.6 24.5L25.4 22.4L32 9Z" fill="#BCE8F7" stroke="#3D9EC4" stroke-width="3" stroke-linejoin="round"/>
        </svg>`,
      },
    ],
    tweety: [
      {
        id: "tweety-main",
        label: "트위티",
        src: "./assets/stamps/tweety-main.png",
      },
      {
        id: "tweety-feather",
        label: "깃털",
        svg: `<svg viewBox="0 0 64 64" fill="none" xmlns="http://www.w3.org/2000/svg">
          <path d="M49 14C34 15 21 27 17 45C27 44 41 37 49 14Z" fill="#CBEAF9" stroke="#4D9CC4" stroke-width="2.8" stroke-linejoin="round"/>
          <path d="M13 51L43 20" stroke="#4D9CC4" stroke-width="2.8" stroke-linecap="round"/>
        </svg>`,
      },
      {
        id: "tweety-ribbon",
        label: "리본",
        svg: `<svg viewBox="0 0 64 64" fill="none" xmlns="http://www.w3.org/2000/svg">
          <path d="M32 32L14 21V43L32 32Z" fill="#FFE05D" stroke="#D49B12" stroke-width="2.8" stroke-linejoin="round"/>
          <path d="M32 32L50 21V43L32 32Z" fill="#FFE05D" stroke="#D49B12" stroke-width="2.8" stroke-linejoin="round"/>
          <circle cx="32" cy="32" r="5.5" fill="#7CC6EB" stroke="#2B83B0" stroke-width="2.5"/>
        </svg>`,
      },
    ],
    miffy: [
      {
        id: "miffy-bunny",
        label: "토끼",
        svg: `<svg viewBox="0 0 64 64" fill="none" xmlns="http://www.w3.org/2000/svg">
          <ellipse cx="24" cy="18" rx="4.5" ry="12" fill="#FFFFFF" stroke="#1E3A8A" stroke-width="2.6"/>
          <ellipse cx="40" cy="18" rx="4.5" ry="12" fill="#FFFFFF" stroke="#1E3A8A" stroke-width="2.6"/>
          <ellipse cx="32" cy="38" rx="18" ry="15" fill="#FFFFFF" stroke="#1E3A8A" stroke-width="2.6"/>
          <circle cx="25" cy="37" r="2.2" fill="#1E3A8A"/>
          <circle cx="39" cy="37" r="2.2" fill="#1E3A8A"/>
          <path d="M29.5 42L34.5 45M34.5 42L29.5 45" stroke="#1E3A8A" stroke-width="2" stroke-linecap="round"/>
        </svg>`,
      },
      {
        id: "miffy-flower",
        label: "꽃",
        svg: `<svg viewBox="0 0 64 64" fill="none" xmlns="http://www.w3.org/2000/svg">
          <circle cx="32" cy="17" r="7.5" fill="#F2B705" stroke="#1E3A8A" stroke-width="2.4"/>
          <circle cx="46" cy="28" r="7.5" fill="#F2B705" stroke="#1E3A8A" stroke-width="2.4"/>
          <circle cx="41" cy="44" r="7.5" fill="#F2B705" stroke="#1E3A8A" stroke-width="2.4"/>
          <circle cx="23" cy="44" r="7.5" fill="#F2B705" stroke="#1E3A8A" stroke-width="2.4"/>
          <circle cx="18" cy="28" r="7.5" fill="#F2B705" stroke="#1E3A8A" stroke-width="2.4"/>
          <circle cx="32" cy="32" r="7" fill="#E86A24" stroke="#1E3A8A" stroke-width="2.4"/>
        </svg>`,
      },
      {
        id: "miffy-carrot",
        label: "당근",
        svg: `<svg viewBox="0 0 64 64" fill="none" xmlns="http://www.w3.org/2000/svg">
          <path d="M40 16C42 11 47 10 49 12C51 14 50 19 45 21" stroke="#2F855A" stroke-width="2.8" stroke-linecap="round"/>
          <path d="M43 18C48 16 53 18 52 21C51 24 46 24 42 22" stroke="#2F855A" stroke-width="2.8" stroke-linecap="round"/>
          <path d="M41 20C45 24 45 30 39 36L19 50C16 52 13 49 15 46L29 26C35 20 38 19 41 20Z" fill="#E86A24" stroke="#1E3A8A" stroke-width="2.5" stroke-linejoin="round"/>
        </svg>`,
      },
    ],
    shinchan: [
      {
        id: "shinchan-chocobi",
        label: "초코비 별",
        svg: `<svg viewBox="0 0 64 64" fill="none" xmlns="http://www.w3.org/2000/svg">
          <path d="M32 10L38.4 23L52.8 25L42.4 35.1L44.8 49.4L32 42.6L19.2 49.4L21.6 35.1L11.2 25L25.6 23L32 10Z" fill="#F6C90E" stroke="#D62839" stroke-width="3" stroke-linejoin="round"/>
          <circle cx="32" cy="31" r="4" fill="#D62839"/>
        </svg>`,
      },
      {
        id: "shinchan-paw",
        label: "발바닥",
        svg: `<svg viewBox="0 0 64 64" fill="none" xmlns="http://www.w3.org/2000/svg">
          <ellipse cx="32" cy="40" rx="13" ry="11" fill="#FDE8EA" stroke="#E63946" stroke-width="2.8"/>
          <circle cx="18" cy="24" r="4.5" fill="#F6C90E" stroke="#E63946" stroke-width="2.4"/>
          <circle cx="28" cy="18" r="4.5" fill="#F6C90E" stroke="#E63946" stroke-width="2.4"/>
          <circle cx="38" cy="18" r="4.5" fill="#F6C90E" stroke="#E63946" stroke-width="2.4"/>
          <circle cx="47" cy="25" r="4.5" fill="#F6C90E" stroke="#E63946" stroke-width="2.4"/>
        </svg>`,
      },
      {
        id: "shinchan-action",
        label: "액션",
        svg: `<svg viewBox="0 0 64 64" fill="none" xmlns="http://www.w3.org/2000/svg">
          <path d="M32 9L37 21L50 15L43 27L55 33L42 38L47 51L35 44L30 56L26 43L13 48L20 36L9 29L22 25L18 12L29 20L32 9Z" fill="#E63946" stroke="#2F2626" stroke-width="2.4" stroke-linejoin="round"/>
          <path d="M27 32L31 36L38 27" stroke="#F6C90E" stroke-width="3.4" stroke-linecap="round" stroke-linejoin="round"/>
        </svg>`,
      },
    ],
  };

  const HABIT_STORAGE_KEY = "diary_2027_habit_records";
  const CUSTOM_STAMPS_KEY = "diary_2027_custom_stamps";
  const SELECTED_STAMP_KEY = "diary_2027_selected_stamp";

  let currentTheme = "default";
  let activeMonth = 0;
  let habitData = {}; // { "2027-01": { title: "...", days: { "1": { stampId, angle } } } }
  let customStamps = []; // [{ id, label, dataUrl }]
  let selectedStampId = "";
  let lastAnimatedDay = null;

  function getMonthKey(monthIdx) {
    return `2027-${String(monthIdx + 1).padStart(2, "0")}`;
  }

  function loadState() {
    currentTheme = document.documentElement.getAttribute("data-theme") || "default";

    try {
      const rawHabit = localStorage.getItem(HABIT_STORAGE_KEY);
      habitData = rawHabit ? JSON.parse(rawHabit) : {};
    } catch {
      habitData = {};
    }

    try {
      const rawCustom = localStorage.getItem(CUSTOM_STAMPS_KEY);
      customStamps = rawCustom ? JSON.parse(rawCustom) : [];
    } catch {
      customStamps = [];
    }

    try {
      selectedStampId = localStorage.getItem(SELECTED_STAMP_KEY) || "";
    } catch {
      selectedStampId = "";
    }

    const now = new Date();
    activeMonth = now.getFullYear() === 2027 ? now.getMonth() : 0;

    ensureValidSelectedStamp();
  }

  function getAllAvailableStamps() {
    const builtins = BUILTIN_STAMPS[currentTheme] || BUILTIN_STAMPS.default;
    return [...builtins, ...customStamps];
  }

  function findStampById(stampId) {
    for (const themeKey of Object.keys(BUILTIN_STAMPS)) {
      const found = BUILTIN_STAMPS[themeKey].find((s) => s.id === stampId);
      if (found) return found;
    }
    return customStamps.find((s) => s.id === stampId) || null;
  }

  function ensureValidSelectedStamp() {
    const available = getAllAvailableStamps();
    if (!available.some((s) => s.id === selectedStampId)) {
      selectedStampId = available[0]?.id || "";
      try {
        localStorage.setItem(SELECTED_STAMP_KEY, selectedStampId);
      } catch {
        // Ignore
      }
    }
  }

  function saveHabitData() {
    try {
      localStorage.setItem(HABIT_STORAGE_KEY, JSON.stringify(habitData));
    } catch {
      // Ignore
    }
  }

  function saveCustomStamps() {
    try {
      localStorage.setItem(CUSTOM_STAMPS_KEY, JSON.stringify(customStamps));
    } catch {
      // Ignore
    }
  }

  function renderStampBox() {
    const listEl = document.getElementById("stamp-list");
    if (!listEl) return;

    listEl.innerHTML = "";
    const available = getAllAvailableStamps();

    available.forEach((stamp) => {
      const item = document.createElement("button");
      item.type = "button";
      item.className = `stamp-item${stamp.id === selectedStampId ? " is-selected" : ""}`;
      item.setAttribute("aria-pressed", String(stamp.id === selectedStampId));

      const preview = document.createElement("div");
      preview.className = "stamp-item-preview";
      if (stamp.svg) {
        preview.innerHTML = stamp.svg;
      } else if (stamp.src || stamp.dataUrl) {
        const img = document.createElement("img");
        img.src = stamp.src || stamp.dataUrl;
        img.alt = stamp.label;
        preview.appendChild(img);
      }

      const label = document.createElement("span");
      label.className = "stamp-item-label";
      label.textContent = stamp.label;

      item.appendChild(preview);
      item.appendChild(label);

      if (stamp.dataUrl) {
        const delBtn = document.createElement("span");
        delBtn.className = "stamp-delete-btn";
        delBtn.textContent = "×";
        delBtn.title = "업로드 도장 삭제";
        delBtn.addEventListener("click", (e) => {
          e.stopPropagation();
          customStamps = customStamps.filter((s) => s.id !== stamp.id);
          saveCustomStamps();
          ensureValidSelectedStamp();
          renderStampBox();
          renderHabitGrid();
        });
        item.appendChild(delBtn);
      }

      item.addEventListener("click", () => {
        selectedStampId = stamp.id;
        try {
          localStorage.setItem(SELECTED_STAMP_KEY, selectedStampId);
        } catch {
          // Ignore
        }
        renderStampBox();
      });

      listEl.appendChild(item);
    });
  }

  function renderStampMarkup(stamp) {
    if (!stamp) return "";
    if (stamp.svg) return stamp.svg;
    if (stamp.src || stamp.dataUrl) {
      return `<img src="${stamp.src || stamp.dataUrl}" alt="${stamp.label}" />`;
    }
    return "";
  }

  function randomRubberAngle() {
    const sign = Math.random() < 0.5 ? -1 : 1;
    const deg = 3 + Math.random() * 3; // ±3° ~ ±6°
    return `${(sign * deg).toFixed(2)}deg`;
  }

  function renderHabitGrid() {
    const gridEl = document.getElementById("habit-grid");
    const progressEl = document.getElementById("habit-progress-pill");
    const titleInput = document.getElementById("habit-title-input");
    if (!gridEl) return;

    const monthKey = getMonthKey(activeMonth);
    if (!habitData[monthKey]) {
      habitData[monthKey] = { title: "", days: {} };
    }
    const monthRecord = habitData[monthKey];

    if (titleInput) {
      titleInput.value = monthRecord.title || "";
    }

    gridEl.innerHTML = "";
    let stampedCount = 0;

    for (let day = 1; day <= 31; day++) {
      const cell = document.createElement("div");
      cell.className = "habit-day-cell";
      cell.setAttribute("role", "button");
      cell.setAttribute("tabindex", "0");
      cell.setAttribute("aria-label", `${day}일 습관 도장`);

      const num = document.createElement("span");
      num.className = "habit-day-num";
      num.textContent = String(day).padStart(2, "0");

      const slot = document.createElement("div");
      slot.className = "habit-stamp-slot";

      const record = monthRecord.days[String(day)];
      if (record) {
        const stampObj = findStampById(record.stampId);
        if (stampObj) {
          stampedCount++;
          const mark = document.createElement("div");
          mark.className = "habit-stamped-mark";
          if (lastAnimatedDay === day) {
            mark.classList.add("is-animating");
          }
          mark.style.setProperty("--stamp-angle", record.angle || "0deg");
          mark.innerHTML = renderStampMarkup(stampObj);
          slot.appendChild(mark);
        }
      }

      const toggleStamp = () => {
        if (monthRecord.days[String(day)]) {
          delete monthRecord.days[String(day)];
          lastAnimatedDay = null;
        } else {
          monthRecord.days[String(day)] = {
            stampId: selectedStampId,
            angle: randomRubberAngle(),
          };
          lastAnimatedDay = day;
        }
        saveHabitData();
        renderHabitGrid();
      };

      cell.addEventListener("click", toggleStamp);
      cell.addEventListener("keydown", (e) => {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          toggleStamp();
        }
      });

      cell.appendChild(num);
      cell.appendChild(slot);
      gridEl.appendChild(cell);
    }

    lastAnimatedDay = null;

    // 32nd cell: Monthly achievement summary
    const summaryCell = document.createElement("div");
    summaryCell.className = "habit-summary-cell";
    summaryCell.innerHTML = `
      <span class="habit-summary-label">TOTAL</span>
      <span class="habit-summary-value">${stampedCount} / 31</span>
    `;
    gridEl.appendChild(summaryCell);

    if (progressEl) {
      progressEl.textContent = `${stampedCount} / 31 Days`;
    }
  }

  function resizeImageToDataUrl(file, maxSize = 160) {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => {
        const img = new Image();
        img.onload = () => {
          const scale = Math.min(1, maxSize / Math.max(img.width, img.height));
          const w = Math.max(1, Math.round(img.width * scale));
          const h = Math.max(1, Math.round(img.height * scale));
          const canvas = document.createElement("canvas");
          canvas.width = w;
          canvas.height = h;
          const ctx = canvas.getContext("2d");
          ctx.drawImage(img, 0, 0, w, h);
          resolve(canvas.toDataURL("image/png"));
        };
        img.onerror = reject;
        img.src = reader.result;
      };
      reader.onerror = reject;
      reader.readAsDataURL(file);
    });
  }

  function bindEvents() {
    const monthSelect = document.getElementById("habit-month-select");
    if (monthSelect) {
      monthSelect.innerHTML = MONTHS.map(
        (m, idx) => `<option value="${idx}"${idx === activeMonth ? " selected" : ""}>2027 ${m}</option>`
      ).join("");
      monthSelect.addEventListener("change", (e) => {
        activeMonth = Number(e.target.value);
        renderHabitGrid();
      });
    }

    const titleInput = document.getElementById("habit-title-input");
    if (titleInput) {
      titleInput.addEventListener("input", (e) => {
        const monthKey = getMonthKey(activeMonth);
        if (!habitData[monthKey]) {
          habitData[monthKey] = { title: "", days: {} };
        }
        habitData[monthKey].title = e.target.value;
        saveHabitData();
      });
    }

    const uploadInput = document.getElementById("stamp-upload-input");
    if (uploadInput) {
      uploadInput.addEventListener("change", async (e) => {
        const file = e.target.files?.[0];
        if (!file) return;

        try {
          const dataUrl = await resizeImageToDataUrl(file);
          const cleanName = file.name.replace(/\.[^/.]+$/, "").slice(0, 10) || "내 도장";
          const newStamp = {
            id: `custom-${Date.now()}`,
            label: cleanName,
            dataUrl,
          };
          customStamps.push(newStamp);
          selectedStampId = newStamp.id;
          saveCustomStamps();
          localStorage.setItem(SELECTED_STAMP_KEY, selectedStampId);
          renderStampBox();
        } catch {
          // Ignore invalid image file
        } finally {
          uploadInput.value = "";
        }
      });
    }
  }

  window.DiaryHabit = {
    init() {
      loadState();
      bindEvents();
      renderStampBox();
      renderHabitGrid();
    },
    onThemeChange(themeKey) {
      currentTheme = BUILTIN_STAMPS[themeKey] ? themeKey : "default";
      ensureValidSelectedStamp();
      renderStampBox();
    },
  };
})();
