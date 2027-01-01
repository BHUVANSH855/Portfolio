// Bug demo: tabs and a before/after switch
const demo = document.getElementById("demo");
const tabs = [...demo.querySelectorAll('[role="tab"]')];
const fix = document.getElementById("fix");

demo.classList.add("js");
fix.hidden = false;

function setFixed(on) {
  demo.classList.toggle("fixed", on);
  fix.setAttribute("aria-pressed", String(on));
  fix.textContent = on ? "Show the bug again" : "Apply my fix";
}

function select(tab) {
  tabs.forEach((t) => {
    const active = t === tab;
    t.setAttribute("aria-selected", String(active));
    t.tabIndex = active ? 0 : -1;
    document.getElementById(t.getAttribute("aria-controls")).hidden = !active;
  });
  setFixed(false);
}

tabs.forEach((tab, i) => {
  tab.addEventListener("click", () => select(tab));
  tab.addEventListener("keydown", (e) => {
    const step = { ArrowRight: 1, ArrowLeft: -1 }[e.key];
    if (!step) return;
    const next = tabs[(i + step + tabs.length) % tabs.length];
    select(next);
    next.focus();
  });
});
fix.addEventListener("click", () => setFixed(!demo.classList.contains("fixed")));
select(tabs[0]);

// Copy buttons, shown only where the clipboard is available
if (navigator.clipboard) {
  document.querySelectorAll("button[data-copy]").forEach((button) => {
    const label = button.textContent;
    button.hidden = false;
    button.addEventListener("click", async () => {
      try {
        await navigator.clipboard.writeText(button.dataset.copy);
        button.textContent = "Copied";
      } catch {
        button.textContent = "Copy failed, select the text instead";
      }
      setTimeout(() => (button.textContent = label), 2000);
    });
  });
}
