const $ = (id) => document.getElementById(id),
  view = $("view"),
  rows = $("rows"),
  space = $("space"),
  H = 26;
const pool = Array.from({ length: 60 }, () => {
  const el = document.createElement("div");
  el.className = "log-row";
  return el;
});
let total = 0,
  logs = [],
  visible = [],
  matches = [],
  keyword = "",
  selected = -1,
  pinned = true,
  paused = false,
  frame = 0,
  priorTop = 0,
  expectedTop = null,
  errors = 0;
const start = Date.now(),
  history = Array(60).fill(0);
function add(row) {
  if ($("level").selectedIndex && $("level").value !== row.level) return;
  if (keyword && row.line.toLowerCase().includes(keyword))
    matches.push(visible.length);
  visible.push(row);
}
for (let i = 0; i < 50000; i++) {
  const r = generate(++total, start - (50000 - i) * 40);
  logs.push(r);
  add(r);
}
function rebuild() {
  visible = [];
  matches = [];
  selected = -1;
  for (const r of logs) add(r);
}
function request() {
  if (!frame) frame = requestAnimationFrame(render);
}
function position(t) {
  view.scrollTop = t;
  expectedTop = priorTop = view.scrollTop;
}
function render() {
  frame = 0;
  const h = view.clientHeight;
  space.style.height = visible.length * H + "px";
  if (pinned) position(Math.max(0, visible.length * H - h));
  const top = view.scrollTop,
    first = Math.max(0, Math.floor(top / H) - 4),
    end = Math.min(visible.length, first + Math.min(60, Math.ceil(h / H) + 9));
  rows.style.transform = "translateY(" + first * H + "px)";
  while (rows.childElementCount > end - first) rows.lastChild.remove();
  for (let i = first; i < end; i++) {
    const item = visible[i],
      node = pool[i - first];
    node.className =
      "log-row " + item.level + (matches[selected] === i ? " selected" : "");
    if (node.line !== item.line || node.term !== keyword) {
      node.line = item.line;
      node.term = keyword;
      node.replaceChildren();
      const lower = item.line.toLowerCase();
      let at = 0,
        p;
      while (keyword && (p = lower.indexOf(keyword, at)) >= 0) {
        const mark = document.createElement("mark");
        mark.textContent = item.line.slice(p, p + keyword.length);
        node.append(item.line.slice(at, p), mark);
        at = p + keyword.length;
      }
      node.append(item.line.slice(at));
    }
    if (!node.parentNode) rows.append(node);
  }
  $("stats").textContent =
    "Total logs " +
    total.toLocaleString() +
    "    ·    Filtered " +
    visible.length.toLocaleString() +
    "    ·    Active DOM nodes " +
    rows.childElementCount +
    " / 60";
  $("matches").textContent = keyword
    ? (selected < 0 ? "" : selected + 1 + " / ") + matches.length + " matches"
    : "";
  $("prev").disabled = $("next").disabled = !matches.length;
  $("latest").hidden = pinned;
  $("empty").hidden = !!visible.length;
  $("state").textContent =
    (paused ? "Paused" : "Live") + (pinned ? " · Following" : " · Inspecting");
}
view.onscroll = () => {
  const top = view.scrollTop;
  if (top !== expectedTop)
    pinned = top >= view.scrollHeight - view.clientHeight - 1;
  expectedTop = null;
  priorTop = top;
  request();
};
view.addEventListener(
  "wheel",
  (e) => {
    if (e.deltaY < 0) {
      pinned = false;
      request();
    }
  },
  { passive: true },
);
$("latest").onclick = () => {
  pinned = true;
  request();
};
$("level").onchange = () => {
  rebuild();
  pinned = true;
  render();
};
$("search").oninput = () => {
  keyword = $("search").value.toLowerCase();
  rebuild();
  request();
};
function jump(d) {
  if (!matches.length) return;
  selected =
    selected < 0
      ? d > 0
        ? 0
        : matches.length - 1
      : (selected + d + matches.length) % matches.length;
  pinned = false;
  position(
    Math.max(
      0,
      matches[selected] * H - Math.floor(view.clientHeight / H / 2) * H,
    ),
  );
  render();
}
$("search").onkeydown = (e) => {
  if (e.key === "Enter") jump(e.shiftKey ? -1 : 1);
};
$("prev").onclick = () => jump(-1);
$("next").onclick = () => jump(1);
$("pause").onclick = () => {
  paused = !paused;
  $("pause").textContent = paused ? "Resume" : "Pause";
  request();
};
function append() {
  if (paused) return;
  const r = generate(++total, Date.now());
  if (r.level === "ERROR") errors++;
  logs.push(r);
  add(r);
  if (logs.length > 150000) {
    const removed = logs.splice(0, 10000);
    let delta = removed.filter(
      (r) => !$("level").selectedIndex || r.level === $("level").value,
    ).length;
    rebuild();
    if (!pinned) position(Math.max(0, view.scrollTop - delta * H));
  }
  request();
}
const ctx = $("spark").getContext("2d");
function spark() {
  if (paused) return;
  history.shift();
  history.push(errors);
  errors = 0;
  ctx.clearRect(0, 0, 270, 70);
  ctx.fillStyle = "#ff8996";
  history.forEach((v, i) => ctx.fillRect(i * 4.5, 70 - 10 * v, 3, 10 * v));
}
window.onresize = request;
render();
setInterval(append, 40);
setInterval(spark, 1000);
