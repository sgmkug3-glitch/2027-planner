(function () {
  const DB_NAME = "Diary2027BackupDB";
  const STORE_NAME = "snapshots";
  const RECORD_KEY = "latest";

  const DIARY_KEYS = [
    "diary_2027_title",
    "diary_2027_theme",
    "diary_2027_active_tab",
    "diary_2027_monthly_memos",
    "diary_2027_active_month",
    "diary_2027_habit_records",
    "diary_2027_custom_stamps",
    "diary_2027_selected_stamp",
    "diary_2027_goals",
    "diary_2027_daily_records",
    "diary_2027_active_date",
    "diary_2027_pen_color",
  ];

  let saveTimer = null;
  let statusResetTimer = null;
  let isRestoring = false;

  function openDB() {
    return new Promise((resolve, reject) => {
      if (!window.indexedDB) {
        reject(new Error("IndexedDB not supported"));
        return;
      }
      const req = window.indexedDB.open(DB_NAME, 1);
      req.onupgradeneeded = () => {
        const db = req.result;
        if (!db.objectStoreNames.contains(STORE_NAME)) {
          db.createObjectStore(STORE_NAME);
        }
      };
      req.onsuccess = () => resolve(req.result);
      req.onerror = () => reject(req.error);
    });
  }

  function collectSnapshot() {
    const snapshot = {};
    DIARY_KEYS.forEach((key) => {
      try {
        const val = localStorage.getItem(key);
        if (val !== null) snapshot[key] = val;
      } catch {
        // Ignore
      }
    });
    return snapshot;
  }

  function hasAnyLocalData() {
    return DIARY_KEYS.some((key) => {
      if (key === "diary_2027_theme" || key === "diary_2027_active_tab") return false;
      try {
        return localStorage.getItem(key) !== null;
      } catch {
        return false;
      }
    });
  }

  function setStatus(state) {
    const pill = document.getElementById("autosave-pill");
    const text = document.getElementById("autosave-text");
    if (!pill || !text) return;

    pill.classList.remove("is-saving", "is-saved");
    if (state === "saving") {
      pill.classList.add("is-saving");
      text.textContent = "자동 저장 중...";
    } else {
      pill.classList.add("is-saved");
      text.textContent = "이 기기에 자동 저장됨";
    }
  }

  async function saveToIndexedDB() {
    try {
      const db = await openDB();
      const tx = db.transaction(STORE_NAME, "readwrite");
      tx.objectStore(STORE_NAME).put(
        {
          snapshot: collectSnapshot(),
          updatedAt: Date.now(),
        },
        RECORD_KEY
      );
      tx.oncomplete = () => {
        db.close();
        clearTimeout(statusResetTimer);
        statusResetTimer = setTimeout(() => setStatus("saved"), 250);
      };
    } catch {
      setStatus("saved");
    }
  }

  async function restoreFromIndexedDBIfNeeded() {
    if (hasAnyLocalData()) {
      // Ensure IndexedDB has current localStorage snapshot
      saveToIndexedDB();
      return;
    }

    try {
      const db = await openDB();
      const tx = db.transaction(STORE_NAME, "readonly");
      const req = tx.objectStore(STORE_NAME).get(RECORD_KEY);
      req.onsuccess = () => {
        const record = req.result;
        db.close();
        if (!record || !record.snapshot) return;

        isRestoring = true;
        try {
          DIARY_KEYS.forEach((key) => {
            if (typeof record.snapshot[key] === "string") {
              localStorage.setItem(key, record.snapshot[key]);
            }
          });
        } finally {
          isRestoring = false;
        }

        if (window.DiaryApp && window.DiaryApp.refreshAll) {
          window.DiaryApp.refreshAll();
        }
        setStatus("saved");
      };
    } catch {
      // Ignore IndexedDB read errors
    }
  }

  function scheduleBackup() {
    if (isRestoring) return;
    setStatus("saving");
    clearTimeout(saveTimer);
    saveTimer = setTimeout(() => {
      saveToIndexedDB();
    }, 300);
  }

  function hookLocalStorage() {
    const origSetItem = Storage.prototype.setItem;
    const origRemoveItem = Storage.prototype.removeItem;

    Storage.prototype.setItem = function (key, value) {
      origSetItem.apply(this, arguments);
      if (this === window.localStorage && !isRestoring && String(key).startsWith("diary_2027_")) {
        scheduleBackup();
      }
    };

    Storage.prototype.removeItem = function (key) {
      origRemoveItem.apply(this, arguments);
      if (this === window.localStorage && !isRestoring && String(key).startsWith("diary_2027_")) {
        scheduleBackup();
      }
    };
  }

  async function clearAllData() {
    isRestoring = true;
    try {
      DIARY_KEYS.forEach((key) => {
        try {
          localStorage.removeItem(key);
        } catch {
          // Ignore
        }
      });

      const db = await openDB();
      await new Promise((resolve) => {
        const tx = db.transaction(STORE_NAME, "readwrite");
        tx.objectStore(STORE_NAME).delete(RECORD_KEY);
        tx.oncomplete = () => {
          db.close();
          resolve();
        };
        tx.onerror = () => {
          db.close();
          resolve();
        };
      });
    } catch {
      // Ignore DB clear error
    } finally {
      isRestoring = false;
    }

    if (window.DiaryApp && window.DiaryApp.refreshAll) {
      window.DiaryApp.refreshAll();
    }
    setStatus("saved");
  }

  window.DiaryLocalBackup = {
    init() {
      hookLocalStorage();
      setStatus("saved");
      restoreFromIndexedDBIfNeeded();
    },
    clearAll: clearAllData,
  };
})();
