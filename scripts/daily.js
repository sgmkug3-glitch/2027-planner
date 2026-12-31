(function () {
  const DAILY_STORAGE_KEY = "diary_2027_daily_records";
  const DAILY_ACTIVE_DATE_KEY = "diary_2027_active_date";
  const DAILY_PEN_COLOR_KEY = "diary_2027_pen_color";

  const HIGHLIGHT_COLORS = [
    { id: "sky", label: "하늘", hex: "rgba(126, 200, 227, 0.52)" },
    { id: "yellow", label: "노랑", hex: "rgba(250, 218, 94, 0.58)" },
    { id: "pink", label: "분홍", hex: "rgba(248, 165, 194, 0.54)" },
    { id: "mint", label: "민트", hex: "rgba(130, 219, 184, 0.52)" },
    { id: "lavender", label: "연보라", hex: "rgba(186, 166, 242, 0.52)" },
    { id: "peach", label: "살구", hex: "rgba(252, 184, 136, 0.56)" },
  ];

  // 05:00 -> 04:50 next day (24 hours * 6 ten-minute slots = 144 slots)
  const START_HOUR = 5;
  const TOTAL_HOURS = 24;
  const SLOTS_PER_HOUR = 6;
  const TOTAL_SLOTS = TOTAL_HOURS * SLOTS_PER_HOUR;

  let activeDate = "2027-01-01";
  let dailyRecords = {};
  let activePen = "sky"; // color id or "eraser"
  let openColorPickerIndex = null;
  let isDragging = false;
  let dragMode = "paint"; // "paint" | "erase"

  function getInitialDate() {
    try {
      const saved = localStorage.getItem(DAILY_ACTIVE_DATE_KEY);
      if (saved && saved.startsWith("2027-")) return saved;
    } catch {
      // Ignore
    }
    const now = new Date();
    if (now.getFullYear() === 2027) {
      const mm = String(now.getMonth() + 1).padStart(2, "0");
      const dd = String(now.getDate()).padStart(2, "0");
      return `2027-${mm}-${dd}`;
    }
    return "2027-01-01";
  }

  function loadDailyState() {
    activeDate = getInitialDate();
    try {
      const raw = localStorage.getItem(DAILY_STORAGE_KEY);
      dailyRecords = raw ? JSON.parse(raw) : {};
    } catch {
      dailyRecords = {};
    }
    try {
      const savedPen = localStorage.getItem(DAILY_PEN_COLOR_KEY);
      if (savedPen && (savedPen === "eraser" || HIGHLIGHT_COLORS.some((c) => c.id === savedPen))) {
        activePen = savedPen;
      }
    } catch {
      // Ignore
    }
  }

  function getColorHex(slotVal) {
    if (!slotVal) return "";
    if (slotVal === true) return HIGHLIGHT_COLORS[0].hex;
    const found = HIGHLIGHT_COLORS.find((c) => c.id === slotVal);
    return found ? found.hex : HIGHLIGHT_COLORS[0].hex;
  }

  function renderHighlighterPalette() {
    const paletteEl = document.getElementById("highlighter-palette");
    if (!paletteEl) return;

    paletteEl.innerHTML = `<span class="palette-label">형광펜</span>`;

    HIGHLIGHT_COLORS.forEach((color) => {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = `hl-color-btn${activePen === color.id ? " is-active" : ""}`;
      btn.style.backgroundColor = color.hex;
      btn.title = `${color.label} 형광펜`;
      btn.setAttribute("aria-label", `${color.label} 형광펜`);
      btn.setAttribute("aria-pressed", String(activePen === color.id));
      btn.addEventListener("click", () => {
        activePen = color.id;
        try {
          localStorage.setItem(DAILY_PEN_COLOR_KEY, activePen);
        } catch {
          // Ignore
        }
        renderHighlighterPalette();
      });
      paletteEl.appendChild(btn);
    });

    const eraserBtn = document.createElement("button");
    eraserBtn.type = "button";
    eraserBtn.className = `hl-eraser-btn${activePen === "eraser" ? " is-active" : ""}`;
    eraserBtn.textContent = "지우개";
    eraserBtn.setAttribute("aria-pressed", String(activePen === "eraser"));
    eraserBtn.addEventListener("click", () => {
      activePen = "eraser";
      try {
        localStorage.setItem(DAILY_PEN_COLOR_KEY, activePen);
      } catch {
        // Ignore
      }
      renderHighlighterPalette();
    });
    paletteEl.appendChild(eraserBtn);
  }

  function saveDailyState() {
    try {
      localStorage.setItem(DAILY_STORAGE_KEY, JSON.stringify(dailyRecords));
      localStorage.setItem(DAILY_ACTIVE_DATE_KEY, activeDate);
    } catch {
      // Ignore
    }
  }

  function ensureDayRecord(dateKey) {
    if (!dailyRecords[dateKey]) {
      dailyRecords[dateKey] = {
        dday: "",
        totalHours: "",
        totalMinutes: "",
        comment: "",
        tasks: Array.from({ length: 7 }, () => ({ text: "", done: false })),
        slots: {}, // { "0": "sky", ... }
      };
    }
    if (!Array.isArray(dailyRecords[dateKey].tasks) || dailyRecords[dateKey].tasks.length === 0) {
      dailyRecords[dateKey].tasks = [{ text: "", done: false }];
    }
    if (!dailyRecords[dateKey].slots) {
      dailyRecords[dateKey].slots = {};
    }
    return dailyRecords[dateKey];
  }

  function renderDailyTasks(record) {
    const listEl = document.getElementById("daily-task-list");
    if (!listEl) return;

    listEl.innerHTML = "";
    record.tasks.forEach((task, index) => {
      const row = document.createElement("div");
      row.className = `daily-task-row${task.done ? " is-checked" : ""}`;

      const checkbox = document.createElement("button");
      checkbox.type = "button";
      checkbox.className = `dashed-checkbox${task.done ? " is-checked" : ""}`;
      checkbox.setAttribute("aria-pressed", String(task.done));
      checkbox.setAttribute("aria-label", "할 일 완료 체크");
      checkbox.innerHTML = `<svg viewBox="0 0 16 16"><path d="M3 8.5L6.5 12L13 4.5" stroke-linecap="round" stroke-linejoin="round"/></svg>`;

      checkbox.addEventListener("click", () => {
        record.tasks[index].done = !record.tasks[index].done;
        saveDailyState();
        renderDailyTasks(record);
      });

      // Color dot selector next to task
      const colorWrap = document.createElement("div");
      colorWrap.className = "task-color-wrap";

      const colorDot = document.createElement("button");
      colorDot.type = "button";
      colorDot.className = `task-color-dot${task.color ? " has-color" : ""}`;
      if (task.color) {
        colorDot.style.backgroundColor = getColorHex(task.color);
      }
      colorDot.title = task.color ? "일정 색 변경 (클릭)" : "일정 색 지정";
      colorDot.setAttribute("aria-label", "일정 색깔 선택");

      colorDot.addEventListener("click", (e) => {
        e.stopPropagation();
        if (task.color && openColorPickerIndex !== index) {
          // Sync highlighter pen with this task's color as well
          activePen = task.color;
          try {
            localStorage.setItem(DAILY_PEN_COLOR_KEY, activePen);
          } catch {
            // Ignore
          }
          renderHighlighterPalette();
        }
        openColorPickerIndex = openColorPickerIndex === index ? null : index;
        renderDailyTasks(record);
      });

      colorWrap.appendChild(colorDot);

      if (openColorPickerIndex === index) {
        const popover = document.createElement("div");
        popover.className = "task-color-popover";
        popover.addEventListener("click", (e) => e.stopPropagation());

        HIGHLIGHT_COLORS.forEach((c) => {
          const swatch = document.createElement("button");
          swatch.type = "button";
          swatch.className = "task-pop-swatch";
          swatch.style.backgroundColor = c.hex;
          swatch.title = c.label;
          swatch.setAttribute("aria-label", c.label);
          swatch.addEventListener("click", () => {
            record.tasks[index].color = c.id;
            activePen = c.id;
            openColorPickerIndex = null;
            try {
              localStorage.setItem(DAILY_PEN_COLOR_KEY, activePen);
            } catch {
              // Ignore
            }
            saveDailyState();
            renderHighlighterPalette();
            renderDailyTasks(record);
          });
          popover.appendChild(swatch);
        });

        const noneBtn = document.createElement("button");
        noneBtn.type = "button";
        noneBtn.className = "task-pop-none";
        noneBtn.textContent = "없음";
        noneBtn.addEventListener("click", () => {
          record.tasks[index].color = "";
          openColorPickerIndex = null;
          saveDailyState();
          renderDailyTasks(record);
        });
        popover.appendChild(noneBtn);

        colorWrap.appendChild(popover);
      }

      const input = document.createElement("input");
      input.type = "text";
      input.className = "plan-text-input";
      input.placeholder = "오늘의 할 일";
      input.value = task.text || "";
      input.addEventListener("input", (e) => {
        record.tasks[index].text = e.target.value;
        saveDailyState();
      });

      const removeBtn = document.createElement("button");
      removeBtn.type = "button";
      removeBtn.className = "row-remove-btn";
      removeBtn.textContent = "×";
      removeBtn.title = "항목 삭제";
      removeBtn.addEventListener("click", () => {
        record.tasks.splice(index, 1);
        if (record.tasks.length === 0) {
          record.tasks.push({ text: "", done: false, color: "" });
        }
        openColorPickerIndex = null;
        saveDailyState();
        renderDailyTasks(record);
      });

      row.appendChild(checkbox);
      row.appendChild(colorWrap);
      row.appendChild(input);
      row.appendChild(removeBtn);
      listEl.appendChild(row);
    });
  }

  function applySlotPaint(slotEl, record, slotIndex, fill, colorId) {
    if (fill) {
      record.slots[slotIndex] = colorId;
      slotEl.classList.add("is-filled");
      slotEl.style.setProperty("--slot-color", getColorHex(colorId));
    } else {
      delete record.slots[slotIndex];
      slotEl.classList.remove("is-filled");
      slotEl.style.removeProperty("--slot-color");
    }
  }

  function renderTimetable(record) {
    const gridEl = document.getElementById("timetable-grid");
    if (!gridEl) return;

    gridEl.innerHTML = "";

    for (let hOffset = 0; hOffset < TOTAL_HOURS; hOffset++) {
      const hour = (START_HOUR + hOffset) % 24;
      const row = document.createElement("div");
      row.className = "tt-row";

      const label = document.createElement("div");
      label.className = "tt-hour-label";
      label.textContent = String(hour).padStart(2, "0");
      row.appendChild(label);

      for (let s = 0; s < SLOTS_PER_HOUR; s++) {
        const slotIndex = String(hOffset * SLOTS_PER_HOUR + s);
        const slotEl = document.createElement("div");
        const slotVal = record.slots[slotIndex];
        slotEl.className = `tt-slot${slotVal ? " is-filled" : ""}`;
        if (slotVal) {
          slotEl.style.setProperty("--slot-color", getColorHex(slotVal));
        }
        slotEl.dataset.slotIndex = slotIndex;
        slotEl.title = `${String(hour).padStart(2, "0")}:${String(s * 10).padStart(2, "0")}`;

        slotEl.addEventListener("pointerdown", (e) => {
          e.preventDefault();
          isDragging = true;
          if (activePen === "eraser") {
            dragMode = "erase";
            applySlotPaint(slotEl, record, slotIndex, false);
          } else {
            const currentVal = record.slots[slotIndex];
            const normalizedCurrent = currentVal === true ? "sky" : currentVal;
            dragMode = normalizedCurrent === activePen ? "erase" : "paint";
            applySlotPaint(slotEl, record, slotIndex, dragMode === "paint", activePen);
          }
          saveDailyState();
        });

        row.appendChild(slotEl);
      }

      gridEl.appendChild(row);
    }
  }

  function renderActiveDay() {
    const record = ensureDayRecord(activeDate);

    const dateInput = document.getElementById("daily-date-input");
    const ddayInput = document.getElementById("daily-dday-input");
    const hoursInput = document.getElementById("daily-total-hours-input");
    const minutesInput = document.getElementById("daily-total-minutes-input");
    const commentInput = document.getElementById("daily-comment-input");

    if (dateInput) dateInput.value = activeDate;
    if (ddayInput) {
      const numericDday = String(record.dday || "").replace(/[^0-9]/g, "");
      ddayInput.value = numericDday;
    }
    if (hoursInput) hoursInput.value = record.totalHours ?? "";
    if (minutesInput) minutesInput.value = record.totalMinutes ?? "";
    if (commentInput) commentInput.value = record.comment || "";

    renderDailyTasks(record);
    renderTimetable(record);
  }

  function shiftDate(deltaDays) {
    const [y, m, d] = activeDate.split("-").map(Number);
    const dt = new Date(y, m - 1, d + deltaDays);
    if (dt.getFullYear() !== 2027) return;
    const mm = String(dt.getMonth() + 1).padStart(2, "0");
    const dd = String(dt.getDate()).padStart(2, "0");
    activeDate = `2027-${mm}-${dd}`;
    saveDailyState();
    renderActiveDay();
  }

  function bindDailyEvents() {
    const dateInput = document.getElementById("daily-date-input");
    const prevBtn = document.getElementById("daily-prev-btn");
    const nextBtn = document.getElementById("daily-next-btn");
    const ddayInput = document.getElementById("daily-dday-input");
    const hoursInput = document.getElementById("daily-total-hours-input");
    const minutesInput = document.getElementById("daily-total-minutes-input");
    const commentInput = document.getElementById("daily-comment-input");
    const addTaskBtn = document.getElementById("add-daily-task-btn");
    const clearTtBtn = document.getElementById("timetable-clear-btn");
    const gridEl = document.getElementById("timetable-grid");

    if (dateInput) {
      dateInput.addEventListener("change", (e) => {
        if (!e.target.value) return;
        activeDate = e.target.value;
        saveDailyState();
        renderActiveDay();
      });
    }

    if (prevBtn) prevBtn.addEventListener("click", () => shiftDate(-1));
    if (nextBtn) nextBtn.addEventListener("click", () => shiftDate(1));

    if (ddayInput) {
      ddayInput.addEventListener("input", (e) => {
        const record = ensureDayRecord(activeDate);
        record.dday = e.target.value;
        saveDailyState();
      });
    }

    if (hoursInput) {
      hoursInput.addEventListener("input", (e) => {
        const record = ensureDayRecord(activeDate);
        record.totalHours = e.target.value;
        saveDailyState();
      });
    }

    if (minutesInput) {
      minutesInput.addEventListener("input", (e) => {
        const record = ensureDayRecord(activeDate);
        record.totalMinutes = e.target.value;
        saveDailyState();
      });
    }

    if (commentInput) {
      commentInput.addEventListener("input", (e) => {
        const record = ensureDayRecord(activeDate);
        record.comment = e.target.value;
        saveDailyState();
      });
    }

    if (addTaskBtn) {
      addTaskBtn.addEventListener("click", () => {
        const record = ensureDayRecord(activeDate);
        record.tasks.push({ text: "", done: false });
        saveDailyState();
        renderDailyTasks(record);
      });
    }

    if (clearTtBtn) {
      clearTtBtn.addEventListener("click", () => {
        const record = ensureDayRecord(activeDate);
        record.slots = {};
        saveDailyState();
        renderTimetable(record);
      });
    }

    if (gridEl) {
      gridEl.addEventListener("pointermove", (e) => {
        if (!isDragging) return;
        const target = document.elementFromPoint(e.clientX, e.clientY);
        if (!target || !target.classList.contains("tt-slot")) return;
        const slotIndex = target.dataset.slotIndex;
        if (!slotIndex) return;
        const record = ensureDayRecord(activeDate);
        const shouldFill = dragMode === "paint";
        const currentVal = record.slots[slotIndex];
        const normalizedCurrent = currentVal === true ? "sky" : currentVal;
        if (shouldFill) {
          if (normalizedCurrent !== activePen) {
            applySlotPaint(target, record, slotIndex, true, activePen);
            saveDailyState();
          }
        } else if (currentVal) {
          applySlotPaint(target, record, slotIndex, false);
          saveDailyState();
        }
      });
    }

    window.addEventListener("pointerup", () => {
      isDragging = false;
    });
    window.addEventListener("pointercancel", () => {
      isDragging = false;
    });
    document.addEventListener("click", () => {
      if (openColorPickerIndex !== null) {
        openColorPickerIndex = null;
        renderDailyTasks(ensureDayRecord(activeDate));
      }
    });
  }

  window.DiaryDaily = {
    init() {
      loadDailyState();
      renderHighlighterPalette();
      bindDailyEvents();
      renderActiveDay();
    },
  };
})();
