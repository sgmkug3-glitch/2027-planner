(function () {
  const GOALS_STORAGE_KEY = "diary_2027_goals";

  let goalsState = {
    mainGoal: "",
    memo: "",
    plans: [],
  };

  function createDefaultPlans() {
    return Array.from({ length: 8 }, () => ({ text: "", done: false }));
  }

  function loadGoalsState() {
    try {
      const raw = localStorage.getItem(GOALS_STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        goalsState = {
          mainGoal: parsed.mainGoal || "",
          memo: parsed.memo || "",
          plans: Array.isArray(parsed.plans) && parsed.plans.length > 0
            ? parsed.plans
            : createDefaultPlans(),
        };
        return;
      }
    } catch {
      // Ignore parse error
    }
    goalsState.plans = createDefaultPlans();
  }

  function saveGoalsState() {
    try {
      localStorage.setItem(GOALS_STORAGE_KEY, JSON.stringify(goalsState));
    } catch {
      // Ignore storage error
    }
  }

  function renderPlanList() {
    const listEl = document.getElementById("plan-list");
    if (!listEl) return;

    listEl.innerHTML = "";
    goalsState.plans.forEach((plan, index) => {
      const row = document.createElement("div");
      row.className = `plan-row${plan.done ? " is-checked" : ""}`;

      const checkbox = document.createElement("button");
      checkbox.type = "button";
      checkbox.className = `dashed-checkbox${plan.done ? " is-checked" : ""}`;
      checkbox.setAttribute("aria-pressed", String(plan.done));
      checkbox.setAttribute("aria-label", "세부 계획 완료 체크");
      checkbox.innerHTML = `<svg viewBox="0 0 16 16"><path d="M3 8.5L6.5 12L13 4.5" stroke-linecap="round" stroke-linejoin="round"/></svg>`;

      checkbox.addEventListener("click", () => {
        goalsState.plans[index].done = !goalsState.plans[index].done;
        saveGoalsState();
        renderPlanList();
      });

      const input = document.createElement("input");
      input.type = "text";
      input.className = "plan-text-input";
      input.placeholder = "세부 실행 계획을 적어보세요";
      input.value = plan.text || "";
      input.addEventListener("input", (e) => {
        goalsState.plans[index].text = e.target.value;
        saveGoalsState();
      });

      const removeBtn = document.createElement("button");
      removeBtn.type = "button";
      removeBtn.className = "row-remove-btn";
      removeBtn.textContent = "×";
      removeBtn.title = "항목 삭제";
      removeBtn.addEventListener("click", () => {
        goalsState.plans.splice(index, 1);
        if (goalsState.plans.length === 0) {
          goalsState.plans.push({ text: "", done: false });
        }
        saveGoalsState();
        renderPlanList();
      });

      row.appendChild(checkbox);
      row.appendChild(input);
      row.appendChild(removeBtn);
      listEl.appendChild(row);
    });
  }

  function bindGoalInputs() {
    const mainGoalInput = document.getElementById("goal-main-input");
    const memoInput = document.getElementById("goal-memo-input");
    const addPlanBtn = document.getElementById("add-plan-btn");

    if (mainGoalInput) {
      mainGoalInput.value = goalsState.mainGoal;
      mainGoalInput.addEventListener("input", (e) => {
        goalsState.mainGoal = e.target.value;
        saveGoalsState();
      });
    }

    if (memoInput) {
      memoInput.value = goalsState.memo;
      memoInput.addEventListener("input", (e) => {
        goalsState.memo = e.target.value;
        saveGoalsState();
      });
    }

    if (addPlanBtn) {
      addPlanBtn.addEventListener("click", () => {
        goalsState.plans.push({ text: "", done: false });
        saveGoalsState();
        renderPlanList();
      });
    }
  }

  window.DiaryGoals = {
    init() {
      loadGoalsState();
      bindGoalInputs();
      renderPlanList();
    },
  };
})();
