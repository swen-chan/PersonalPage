(() => {
  "use strict";
  const $ = id => document.getElementById(id);
  const api = window.SWEN_ANALYTICS?.api?.replace(/\/$/, "");
  const local = ["localhost", "127.0.0.1", "[::1]"].includes(location.hostname);
  $("local").hidden = !local;
  const format = value => value.toLocaleString("zh-CN", { maximumFractionDigits: 1 });
  const average = (total, denominator) => denominator ? total / denominator : null;
  function duration(ms) {
    if (ms == null) return "—";
    const seconds = Math.round(ms / 1000);
    if (ms > 0 && seconds < 1) return "< 1 秒";
    if (seconds < 60) return seconds + " 秒";
    return Math.floor(seconds / 60) + " 分 " + String(seconds % 60).padStart(2, "0") + " 秒";
  }
  const percentage = portion => portion == null ? "—" : format(portion * 100) + "%";
  const clock = new Intl.DateTimeFormat("zh-CN", {
    timeZone: "Asia/Shanghai", hour: "2-digit", minute: "2-digit", second: "2-digit", hourCycle: "h23",
  });
  function node(tag, content, className) {
    const element = document.createElement(tag);
    if (content != null) element.textContent = content;
    if (className) element.className = className;
    return element;
  }
  let data, expanded = false, loading = false;
  const metrics = [
    ["访问次数", s => s.visits, format],
    ["浏览量", s => s.views, format],
    ["平均访问时长", s => average(s.activeMs, s.visits), duration],
    ["链接点击", s => s.clicks, format],
  ];
  function renderStats() {
    $("stats").replaceChildren(...metrics.map(([label, read, print]) => {
      const value = read(data.summary), old = read(data.previous);
      const metric = node("dl", null, "stat");
      const meta = node("dd", null, "stat-meta");
      if (old > 0 && value != null) {
        const change = value / old - 1;
        meta.append(node("span", (change > 0 ? "+" : "") + percentage(change),
          change > 0 ? "up" : change < 0 ? "down" : ""), node("span", "较前期"));
      } else {
        meta.append(node("span", "前期 " + print(old)));
      }
      metric.append(node("dt", label), node("dd", print(value), "value"), meta);
      return metric;
    }));
  }

  const timeLabel = row => row.day ? row.day.slice(5).replace("-", "/") : String(row.hour).padStart(2, "0") + ":00";
  function drawChart() {
    if (!data || $("dashboard").hidden) return;
    const plot = $("plot"), width = plot.clientWidth;
    if (!width) return;
    const series = data.series;
    const currentHour = Number(clock.format(data.updated).slice(0, 2));
    const values = data.days === 1 ? series.slice(0, currentHour + 1) : series;
    const peak = Math.max(0, ...values.map(p => Math.max(p.views, p.visits)));
    $("empty").hidden = peak > 0;
    $("tooltip").hidden = true;
    plot.replaceChildren();
    function shape(tag, attrs, parent = plot) {
      const item = document.createElementNS("http://www.w3.org/2000/svg", tag);
      for (const [k, v] of Object.entries(attrs)) item.setAttribute(k, v);
      parent.append(item);
      return item;
    }
    const unit = Math.pow(10, Math.floor(Math.log10(Math.max(1, peak / 4))));
    const step = Math.ceil(Math.max(1, peak) / (4 * unit)) * unit;
    const max = step * 4, left = Math.max(27, String(format(max)).length * 8 + 10);
    const right = width - 8, bottom = 184;
    const x = i => left + i * (right - left) / (series.length - 1);
    const y = v => bottom - v * (bottom - 14) / max;
    for (let i = 0; i <= 4; i++) {
      const rowY = y(i * step);
      shape("line", { x1: left, x2: right, y1: rowY, y2: rowY, stroke: "#e6eae4", "stroke-dasharray": i ? "3 4" : "" });
      if (peak) shape("text", { x: left - 9, y: rowY + 4, "text-anchor": "end" }).textContent = format(i * step);
    }
    const labels = Math.min(series.length, Math.max(3, Math.min(10, Math.floor(width / 66))));
    for (let j = 0; j < labels; j++) {
      const i = Math.round((series.length - 1) * j / (labels - 1));
      shape("text", { x: x(i), y: 209, "text-anchor": j === labels - 1 ? "end" : j === 0 ? "start" : "middle" })
        .textContent = timeLabel(series[i]);
    }
    if (!peak) {
      plot.onpointermove = plot.onpointerdown = null;
      return;
    }
    const gradient = shape("linearGradient", { id: "tint", x1: 0, x2: 0, y1: 0, y2: 1 }, shape("defs", {}));
    for (const [offset, opacity] of [[0, 0.16], [1, 0.01]]) {
      shape("stop", { offset, "stop-color": "#148976", "stop-opacity": opacity }, gradient);
    }
    const strokes = { views: "#0a7065", visits: "#b86526" };
    for (const [key, color] of Object.entries(strokes)) {
      const path = values.map((p, i) => (i ? "L" : "M") + x(i) + " " + y(p[key])).join(" ");
      if (key === "views") shape("path", { d: path + " L" + x(values.length - 1) + " " + bottom + " L" + left + " " + bottom + "Z", fill: "url(#tint)" });
      shape("path", { d: path, stroke: color, fill: "none", "stroke-linejoin": "round", "stroke-width": 2.3,
        "stroke-dasharray": key === "views" ? "" : "6 4" });
      if (values.length <= 10) values.forEach((p, i) => shape("circle", {
        cx: x(i), cy: y(p[key]), r: 3.6, fill: color, stroke: "#fffefa", "stroke-width": 1.3,
      }));
    }
    const cursor = shape("g", { visibility: "hidden" });
    shape("line", { x1: 0, x2: 0, y1: 5, y2: bottom, stroke: "#869d95", "stroke-dasharray": "3 3" }, cursor);
    const dots = Object.values(strokes).map(fill => shape("circle", { r: 4.5, fill, stroke: "white", "stroke-width": 2 }, cursor));
    const tip = $("tooltip");
    plot.onpointerdown = plot.onpointermove = event => {
      const px = event.clientX - plot.getBoundingClientRect().left;
      const i = Math.max(0, Math.min(series.length - 1, Math.round((px - left) / (right - left) * (series.length - 1))));
      if (i >= values.length) return plot.onpointerleave();
      const point = values[i];
      cursor.setAttribute("visibility", "visible");
      cursor.setAttribute("transform", "translate(" + x(i) + " 0)");
      dots[0].setAttribute("cy", y(point.views));
      dots[1].setAttribute("cy", y(point.visits));
      tip.textContent = [point.day || timeLabel(point), "浏览量  " + format(point.views), "访问次数  " + format(point.visits)].join("\n");
      tip.hidden = false;
      tip.style.left = Math.max(0, Math.min(width - 144, x(i) + (x(i) > width / 2 ? -157 : 13))) + "px";
    };
    plot.onpointerleave = () => { cursor.setAttribute("visibility", "hidden"); tip.hidden = true; };
  }
  new ResizeObserver(drawChart).observe($("chart"));

  function projectTable() {
    const columns = [
      ["exposure", "展示次数", format], ["select", "主动选中", format], ["duration", "平均停留", duration],
      ["outbound", "点击外链", format], ["rate", "外链点击率", percentage],
    ];
    const sort = $("sort").value;
    const items = data.projects.map(item => ({
      ...item, duration: average(item.project, item.exposure),
      rate: item.outbound > item.exposure ? null : average(item.outbound, item.exposure),
    })).sort((a, b) => (b[sort] ?? -1) - (a[sort] ?? -1) || b.exposure - a.exposure);
    const table = node("table"), header = table.createTHead().insertRow(), body = table.createTBody();
    header.append(node("th", "项目"), ...columns.map(([, label]) => node("th", label)));
    const marks = { "trader-trainer": "TT", xiangji: "乡", fundesci: "F", puff: "P", "deal-agent": "D" };
    for (const item of items) {
      const row = body.insertRow();
      const name = node("span", null, "project-name"), initial = node("i", marks[item.id]);
      initial.dataset.id = item.id;
      initial.setAttribute("aria-hidden", "true");
      name.append(initial, item.name);
      row.insertCell().append(name);
      for (const [key, label, print] of columns) {
        const cell = row.insertCell();
        cell.textContent = print(item[key]);
        cell.dataset.label = label;
        if (key === sort) cell.className = "active-metric";
      }
    }
    $("project-list").replaceChildren(table);
  }
  function rank(id, rows, byShare = false) {
    const box = $(id);
    box.replaceChildren();
    if (!rows.length) return box.append(node("p", "暂无记录", "empty"));
    const total = rows.reduce((sum, item) => sum + item.count, 0);
    for (const row of rows) {
      const line = node("div", null, "rank"), value = node("strong", format(row.count));
      if (byShare) value.append(node("small", percentage(row.count / total)));
      line.append(node("span", row.name), value);
      const meter = node("progress");
      meter.max = byShare ? total : rows[0].count;
      meter.value = row.count;
      meter.setAttribute("aria-hidden", "true");
      box.append(line, meter);
    }
  }
  function linkRanking() {
    const kind = $("kind").value;
    const rows = data.links.filter(({ id }) => !kind || (kind === "nav"
      ? /^(nav|lang|domain)\./.test(id) : id.startsWith(kind + ".")));
    rank("links", expanded ? rows : rows.slice(0, 6));
    $("more").hidden = rows.length <= 6;
    $("more").textContent = expanded ? "收起" : "查看全部 " + rows.length + " 项";
  }
  function sectionTable() {
    const table = node("table"), header = table.createTHead().insertRow(), body = table.createTBody();
    header.append(node("th", "板块"), node("th", "展示次数"), node("th", "平均停留"));
    const items = data.sections.filter(item => item.page === $("section-page").value)
      .sort((a, b) => (average(b.section, b.seen) ?? -1) - (average(a.section, a.seen) ?? -1));
    for (const item of items) {
      const row = body.insertRow();
      row.insertCell().textContent = item.name;
      row.insertCell().textContent = format(item.seen);
      row.insertCell().textContent = duration(average(item.section, item.seen));
    }
    $("sections").replaceChildren(table);
  }
  function render() {
    $("gate").hidden = true;
    $("dashboard").hidden = $("logout").hidden = false;
    $("warning").hidden = true;
    $("period").textContent = (data.start === data.today ? data.today : data.start + " 至 " + data.today) + " · 北京时间";
    $("updated").textContent = "更新于 " + clock.format(data.updated) + " · 北京时间";
    for (const button of $("ranges").children) button.setAttribute("aria-pressed", Number(button.dataset.days) === data.days);
    renderStats();
    const series = data.days === 1 ? data.series.slice(0, Number(clock.format(data.updated).slice(0, 2)) + 1) : data.series;
    $("series").replaceChildren(...series.map(item => {
      const row = node("tr");
      row.append(node("td", item.day || timeLabel(item)), node("td", format(item.views)), node("td", format(item.visits)));
      return row;
    }));
    drawChart();
    projectTable();
    linkRanking();
    sectionTable();
    for (const id of ["sources", "devices", "languages"]) rank(id, data[id], true);
  }

  function gate(message, mode = "login", error = false) {
    $("dashboard").hidden = $("logout").hidden = true;
    $("gate").hidden = false;
    $("login").hidden = mode !== "login";
    $("retry").hidden = mode !== "retry";
    $("status").textContent = message;
    $("status").classList.toggle("error", error);
  }
  const bearer = window.SWEN_ANALYTICS?.auth === "bearer";
  // The API gateway is cross-site. Never put an admin token in storage or in a URL.
  let session = null;
  const request = (path, init = {}) => {
    const headers = new Headers(init.headers);
    if (bearer && session) headers.set("Authorization", "Bearer " + session);
    return fetch(api + "/" + path, {
      cache: "no-store", credentials: bearer ? "omit" : "include",
      signal: AbortSignal.timeout(15000), ...init, headers,
    });
  };
  async function load(days = data?.days || 7) {
    if (loading) return;
    loading = true;
    $("refresh").disabled = $("logout").disabled = true;
    for (const button of $("ranges").children) button.disabled = true;
    try {
      const response = await request("report?days=" + days);
      if (response.status === 401) {
        const expired = Boolean(data);
        session = null;
        data = null;
        return gate(expired ? "登录已过期，请重新登录。" : local ? "使用启动终端中的管理密码登录。" : "登录后查看站点数据。");
      }
      if (!response.ok) throw new Error();
      data = await response.json();
      expanded = false;
      render();
    } catch {
      if ($("dashboard").hidden) gate("暂时无法连接数据服务。", "retry", true);
      else {
        $("warning").textContent = "刷新失败，仍显示上次获取的数据。";
        $("warning").hidden = false;
      }
    } finally {
      loading = false;
      $("refresh").disabled = $("logout").disabled = false;
      for (const button of $("ranges").children) button.disabled = false;
    }
  }
  $("login").onsubmit = async event => {
    event.preventDefault();
    const button = $("login").querySelector("button");
    button.disabled = true;
    try {
      const token = bearer ? Array.from(crypto.getRandomValues(new Uint8Array(32)),
        byte => byte.toString(16).padStart(2, "0")).join("") : undefined;
      const res = await request("login", { method: "POST", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ password: $("password").value, token }) });
      $("password").value = "";
      if (res.status === 401) return gate("密码不正确，请重试。", "login", true);
      if (res.status === 429) return gate("尝试次数过多，请稍后再试。", "login", true);
      if (res.status !== 204) throw new Error();
      if (bearer) session = token;
      await load();
      if (!data && !$("login").hidden) gate("登录状态未生效，请重新登录。", "login", true);
    } catch { gate("登录失败，请检查数据服务。", "login", true); }
    finally { button.disabled = false; }
  };
  $("logout").onclick = async () => {
    if (loading) return;
    $("logout").disabled = true;
    try {
      const res = await request("logout", { method: "POST" });
      if (!res.ok) throw new Error();
      session = null;
      location.reload();
    } catch {
      $("warning").textContent = "尚未退出，请检查网络后重试。";
      $("warning").hidden = false;
      $("logout").disabled = false;
    }
  };
  $("sort").onchange = projectTable;
  $("section-page").onchange = sectionTable;
  $("kind").onchange = () => { expanded = false; linkRanking(); };
  $("more").onclick = () => { expanded = !expanded; linkRanking(); };
  $("ranges").onclick = event => { if (event.target.dataset.days) load(Number(event.target.dataset.days)); };
  $("retry").onclick = $("refresh").onclick = () => load();
  if (!api) gate(local ? "静态预览未接入数据服务。请使用 npm start 启动本地后台。" : "数据服务尚未连接。", "offline");
  else {
    window.addEventListener("pageshow", event => { if (event.persisted) location.reload(); });
    if (bearer) gate("登录后查看站点数据。刷新网页后需要重新登录。");
    else load();
  }
})();
