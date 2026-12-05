var __async = (__this, __arguments, generator) => {
  return new Promise((resolve, reject) => {
    var fulfilled = (value) => {
      try {
        step(generator.next(value));
      } catch (e) {
        reject(e);
      }
    };
    var rejected = (value) => {
      try {
        step(generator.throw(value));
      } catch (e) {
        reject(e);
      }
    };
    var step = (x) => x.done ? resolve(x.value) : Promise.resolve(x.value).then(fulfilled, rejected);
    step((generator = generator.apply(__this, __arguments)).next());
  });
};
function widgetBridge() {
  try {
    return window.Capacitor && window.Capacitor.Plugins && window.Capacitor.Plugins.HabitWidget || null;
  } catch (e) {
    return null;
  }
}
function widgetTodayItems() {
  const today = todayStr();
  return state.reminders.filter((r) => r.enabled !== false).slice().sort((a, b) => (a.time || "").localeCompare(b.time || "")).slice(0, 4).map((r) => {
    const cat = catOf(r.categoryId);
    return {
      id: r.id,
      title: (r.title || cat.name || "").slice(0, 40),
      time: fmtTime12(r.time),
      icon: cat.icon || "✅",
      done: !!(r.done && r.done[today])
    };
  });
}
function widgetSync() {
  return __async(this, null, function* () {
    const P = widgetBridge();
    if (!P || !P.update) return;
    try {
      const items = widgetTodayItems();
      const done = items.filter((i) => i.done).length;
      yield P.update({
        items: JSON.stringify(items),
        header: items.length ? done + " من " + items.length + " النهاردة" : "أضف أول عادة من التطبيق"
      });
    } catch (e) {
    }
  });
}
function handleWidgetCheck(url) {
  if (!url || url.indexOf("habitsapp://check") !== 0) return false;
  try {
    const q = new URLSearchParams(url.split("?")[1] || "");
    const id = q.get("id");
    if (id) {
      const r = state.reminders.find((x) => x.id === id);
      if (r) {
        toggleReminderDone(id);
        toast("تم تعليم «" + (r.title || catOf(r.categoryId).name) + "» من الودجت ✓", "success");
      }
    }
  } catch (e) {
  }
  setTimeout(() => {
    try {
      widgetSync();
    } catch (e) {
    }
  }, 300);
  return true;
}
