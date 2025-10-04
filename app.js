(function () {
  const STORAGE_KEY = "todo-student-v1";
  const form = document.getElementById("todo-form");
  const input = document.getElementById("todo-input");
  const list = document.getElementById("todo-list");
  const counter = document.getElementById("counter");
  const clearDoneBtn = document.getElementById("clear-done");
  const filterBtns = Array.from(document.querySelectorAll(".filter"));
  const tpl = document.getElementById("item-template");
  let items = load();
  let filter = "all";

  function save() {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
  }
  function load() {
    try {
      return JSON.parse(localStorage.getItem(STORAGE_KEY)) || [];
    } catch {
      return [];
    }
  }
  const uid = () =>
    Math.random().toString(36).slice(2) + Date.now().toString(36).slice(-3);
  function pluralPL(n) {
    const m10 = n % 10,
      m100 = n % 100;
    if (n === 1) return "zadanie";
    if (m10 >= 2 && m10 <= 4 && !(m100 >= 12 && m100 <= 14)) return "zadania";
    return "zadań";
  }
  function updateCounter() {
    const total = items.length,
      done = items.filter((i) => i.done).length;
    counter.textContent = `${total} ${pluralPL(total)} • ${done} ukończone`;
  }
  function addItem(text) {
    const t = text.trim();
    if (!t) return;
    items.push({ id: uid(), text: t, done: false, createdAt: Date.now() });
    save();
    render();
  }
  function toggleItem(id) {
    const it = items.find((x) => x.id === id);
    if (!it) return;
    it.done = !it.done;
    save();
    render();
  }
  function deleteItem(id) {
    items = items.filter((x) => x.id !== id);
    save();
    render();
  }
  function clearDone() {
    items = items.filter((x) => !x.done);
    save();
    render();
  }
  function getVisible() {
    if (filter === "active") return items.filter((i) => !i.done);
    if (filter === "done") return items.filter((i) => i.done);
    return items;
  }
  function render() {
    list.innerHTML = "";
    const arr = getVisible();
    if (arr.length === 0) {
      const li = document.createElement("li");
      li.className = "item";
      li.innerHTML =
        '<span style="color:var(--muted)">Brak zadań w tym widoku</span>';
      list.appendChild(li);
    } else {
      arr.forEach((item) => {
        const node = tpl.content.firstElementChild.cloneNode(true);
        const checkbox = node.querySelector(".toggle");
        const text = node.querySelector(".text");
        const del = node.querySelector(".delete");
        text.textContent = item.text;
        text.classList.toggle("done", item.done);
        checkbox.checked = item.done;
        checkbox.addEventListener("change", () => toggleItem(item.id));
        del.addEventListener("click", () => deleteItem(item.id));
        list.appendChild(node);
      });
    }
    updateCounter();
  }
  form.addEventListener("submit", (e) => {
    e.preventDefault();
    addItem(input.value);
    input.value = "";
    input.focus();
  });
  clearDoneBtn.addEventListener("click", clearDone);
  filterBtns.forEach((btn) =>
    btn.addEventListener("click", () => {
      filterBtns.forEach((b) => b.classList.remove("is-active"));
      btn.classList.add("is-active");
      filter = btn.dataset.filter;
      render();
    })
  );
  render();
})();
