const numberFormat = new Intl.NumberFormat("de-AT", { maximumFractionDigits: 2 });

const styles = `
  :host{display:block;height:100%;overflow:auto;background:#0b1420;color:#e8f0f9;
    font:15px system-ui,sans-serif;color-scheme:dark;--border:#2c4054}
  *{box-sizing:border-box}
  header{display:flex;align-items:center;gap:12px;padding:12px 18px;border-bottom:1px solid var(--border)}
  header strong{font-size:17px}
  .version{margin-inline-start:8px;font-size:12px;font-weight:400;opacity:.75}
  main{max-width:1120px;margin:auto;padding:clamp(16px,4vw,36px)}
  h1{font-size:clamp(28px,5vw,39px);margin:0 0 7px;letter-spacing:-.03em}
  h2{font-size:20px;margin:0 0 14px}
  h3{margin:0 0 13px;font-size:16px}
  p{color:#b4c6d9;margin:0 0 18px}
  .scheme{padding:clamp(14px,3vw,26px);border:1px solid var(--border);border-radius:20px;
    background:radial-gradient(ellipse at 50% 0%,#1b3851,#101e2d 66%);margin:20px 0}
  .chain{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:26px;
    position:relative;margin:12px 0 8px;isolation:isolate}
  .chain::before,.chain::after{content:"";position:absolute;z-index:-1;left:8%;right:8%;
    height:38%;border:3px solid transparent;border-radius:20px}
  .chain::before{top:14%;border-top-color:#ffa75d;border-right-color:#ff8171}
  .chain::after{bottom:14%;border-bottom-color:#b990fa;border-left-color:#71bdf0}
  article,.box{background:#122133;border:1px solid var(--border);border-radius:14px;padding:15px;min-width:0}
  article{border-top:3px solid var(--accent)}
  article ha-icon{color:var(--accent);--mdc-icon-size:30px}
  .air{--accent:#71bdf0}.compressor{--accent:#ffa75d}.water{--accent:#7de3ca}
  .row{display:flex;align-items:baseline;justify-content:space-between;gap:12px;padding:7px 0}
  .row span{color:#bccedf;overflow-wrap:anywhere}
  output{font-weight:650;white-space:nowrap;font-variant-numeric:tabular-nums}
  article output{color:var(--accent)}
  .consumption{margin-bottom:16px}
  .consumption .controls{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:4px;padding:4px;background:#0e1a29;border-radius:10px}
  .consumption .controls button{padding-inline:2px}
  .chart-nav{display:grid;grid-template-columns:44px 1fr 44px;align-items:center;text-align:center;gap:8px;margin:12px 0}
  .chart-nav button{padding:0;font-size:23px}
  .chart-legend{display:flex;align-items:center;gap:8px;margin:14px 0 4px;color:#e8f0f9}
  .chart-legend::before{content:"";width:10px;height:10px;border-radius:50%;background:#ff8c82}
  .chart-reading{display:block;color:#b4c6d9;min-height:1.4em;font-size:13px}
  .consumption canvas{display:block;width:100%;height:clamp(210px,42vw,340px);touch-action:pan-y}
  .chart-summary{margin:8px 0 0;padding:12px;background:#0e1a29;border-radius:8px;color:#e8f0f9}
  .efficiency{margin-bottom:16px}
  .efficiency-data{display:grid;grid-template-columns:repeat(auto-fit,minmax(170px,1fr));gap:4px 24px}
  .efficiency-data .row{display:grid;gap:4px}
  .efficiency-data output{font-size:23px;color:#7de3ca}
  .controls{display:flex;flex-wrap:wrap;gap:10px;margin-bottom:12px}
  button{font:inherit;border:1px solid #45617c;background:#1a3047;color:#fff;
    border-radius:8px;min-height:44px;padding:8px 12px}
  button{cursor:pointer} button:disabled{opacity:.55;cursor:default}
  button[aria-pressed=true]{background:#244f50;border-color:#76d5c2}
  :focus-visible{outline:2px solid #8ad5ff;outline-offset:3px}
  .heat-form{display:flex;flex-wrap:wrap;align-items:center;gap:8px;margin:8px 0}
  .heat-form input{width:4rem;min-height:44px;box-sizing:border-box;font:inherit;
    color:inherit;background:#1a3047;border:1px solid #45617c;border-radius:8px;padding:4px;
    text-align:center;appearance:textfield}
  .heat-form input::-webkit-inner-spin-button,.heat-form input::-webkit-outer-spin-button{
    appearance:none;margin:0}
  .message{margin:12px 0 0;min-height:1.4em}
  details{margin-top:16px} summary{cursor:pointer;font-weight:650;padding:4px 0}
  .note{font-size:13px;margin:12px 0 0}
  @media(max-width:750px){
    .chain{grid-template-columns:1fr}.chain{gap:14px;margin-left:10px}
    .chain::before,.chain::after{left:-10px;right:auto;width:24px;height:53%;border-left-color:#71bdf0}
    .chain::before{top:7%}.chain::after{bottom:7%;border-left-color:#b990fa}
  }
`;

function row(key, label, unit = "") {
  return `<div class="row"><span>${label}</span><output data-key="${key}" data-unit="${unit}">—</output></div>`;
}

class HofmanAvarmaPanel extends HTMLElement {
  set hass(hass) {
    this._hass = hass;
    this.refresh();
    this.loadEntityBindings();
    this.loadConsumption();
  }

  set narrow(narrow) {
    this._narrow = narrow;
    this.refresh();
  }

  set panel(panel) {
    this.panelEntities = panel?.config?.entities ?? {};
    this.version = panel?.config?.version ?? "";
    this.refresh();
  }

  connectedCallback() {
    for (const property of ["hass", "panel", "narrow"]) {
      if (Object.hasOwn(this, property)) {
        const value = this[property];
        delete this[property];
        this[property] = value;
      }
    }
    if (!this.shadowRoot) this.render();
    this.chartObserver ??= new ResizeObserver(() => this.drawConsumption());
    this.chartObserver.observe(this.chart);
    this.refresh();
    this.loadEntityBindings();
    this.loadConsumption();
  }

  disconnectedCallback() {
    this.chartObserver?.disconnect();
  }

  get entities() {
    return this.registryEntities ?? this.panelEntities ?? {};
  }

  async loadEntityBindings() {
    if (!this.isConnected || !this._hass?.callWS || this.loadingBindings ||
        this.loadedBindings || Date.now() < (this.retryBindingsAt ?? 0)) return;
    this.loadingBindings = true;
    try {
      this.registryEntities = await this._hass.callWS({ type: "hofman_avarma/entities" });
      this.loadedBindings = true;
    } catch (error) {
      this.retryBindingsAt = Date.now() + 15000;
      this.bindingError = error?.message ?? "Zuordnung konnte nicht geladen werden.";
    } finally {
      this.loadingBindings = false;
      this.refresh();
      this.loadConsumption();
    }
  }

  render() {
    const root = this.attachShadow({ mode: "open" });
    root.innerHTML = `
      <style>${styles}</style>
      <header><ha-menu-button></ha-menu-button><strong>Hofman Avarma<span class="version"></span></strong></header>
      <main>
        <h1>Arbeitsstatus</h1>
        <p>Wärmepumpe · Livewerte</p>
        <p class="data-status" role="status" hidden></p>
        <section class="box">
          <h2>Bedienung</h2>
          <div class="controls">
            <button type="button" data-switch="power">Wärmepumpe</button>
            <button type="button" data-switch="auto">Auto-Frequenz</button>
          </div>
          ${row("setHeat", "Heizsollwert laut Wärmepumpe", "°C")}
          <form class="heat-form">
            <input type="number" inputmode="numeric" aria-label="Heizsollwert in Grad Celsius" required>
            <span>°C</span>
            <button type="button" data-heat-step="down" aria-label="Heizsollwert senken">▼</button>
            <button type="button" data-heat-step="up" aria-label="Heizsollwert erhöhen">▲</button>
            <button type="submit">Übernehmen</button>
            <button type="button" class="heat-control">Verlauf</button>
          </form>
          <p class="message" role="status"></p>
        </section>
        <section class="scheme" aria-label="Anlagenschema">
          <div class="chain">
            <article class="air">
              <ha-icon icon="mdi:fan"></ha-icon><h3>Außenluft</h3>
              ${row("outside", "Außentemperatur", "°C")}
              ${row("fan", "Lüfterdrehzahl", "U/min")}
            </article>
            <article class="compressor">
              <ha-icon icon="mdi:engine-outline"></ha-icon><h3>Kompressor</h3>
              ${row("hz", "Istfrequenz", "Hz")}
              ${row("targetHz", "Zielfrequenz", "Hz")}
              ${row("amps", "Strom", "A")}
            </article>
            <article class="water">
              <ha-icon icon="mdi:heating-coil"></ha-icon><h3>Heizkreis</h3>
              ${row("supply", "Vorlauf", "°C")}
              ${row("return", "Rücklauf", "°C")}
              ${row("delta", "Spreizung", "K")}
              ${row("flow", "Durchfluss", "l/min")}
              ${row("pump", "Pumpendrehzahl", "%")}
            </article>
          </div>
        </section>

        <section class="box efficiency">
          <h2>Effizienz</h2>
          <div class="efficiency-data">
            ${row("cop", "COP aktuell")}
            ${row("jaz", "JAZ laufendes Kalenderjahr")}
            ${row("thermalPower", "Wärmeleistung", "kW")}
            ${row("meterPower", "Elektrische Leistung", "kW")}
            ${row("meterEnergy", "Gesamtstromverbrauch", "kWh")}
          </div>
          <details>
            <summary>Energie im laufenden Kalenderjahr</summary>
            ${row("heatYear", "Wärme", "kWh")}
            ${row("electricYear", "Strom", "kWh")}
          </details>
          <p class="note">Wärmeleistung aus Durchfluss und Spreizung geschätzt. Die Jahresbilanz beginnt mit der Aufzeichnung.</p>
        </section>

        <section class="box consumption" aria-labelledby="consumption-title">
          <h2 id="consumption-title">Stromverbrauch</h2>
          <div class="controls" role="group" aria-label="Zeitraum">
            <button type="button" data-consumption="day" aria-pressed="true">Tag</button>
            <button type="button" data-consumption="month" aria-pressed="false">Monat</button>
            <button type="button" data-consumption="year" aria-pressed="false">Jahr</button>
            <button type="button" data-consumption="all" aria-pressed="false">Gesamt</button>
          </div>
          <div class="chart-nav">
            <button type="button" class="chart-previous" aria-label="Vorheriger Zeitraum">‹</button>
            <strong class="chart-date"></strong>
            <button type="button" class="chart-next" aria-label="Nächster Zeitraum" disabled>›</button>
          </div>
          <p class="chart-legend"></p>
          <output class="chart-reading"></output>
          <canvas tabindex="0" aria-label="Verlauf. Mit den Pfeiltasten Messpunkte wählen."></canvas>
          <p class="chart-summary" role="status"></p>
        </section>
        <section class="box">
          <h2>Betriebsdaten</h2>
          ${row("status", "Wärmepumpenstatus")}
          ${row("mode", "Modusvorgabe")}
          ${row("activeMode", "Aktiver Modus")}
          ${row("pumpStatus", "Pumpen und Komponenten")}
          <p class="note">Status und Modi werden als Registerwerte angezeigt.</p>
          <details>
            <summary>Weitere Messwerte und Einstellungen</summary>
            ${row("dhw", "Brauchwassertemperatur am Gerät", "°C")}
            ${row("hysteresis", "Heizhysterese", "°C")}
            ${row("minPump", "Min. Pumpendrehzahl", "%")}
            ${row("minHz", "Min. Kompressorfrequenz", "Hz")}
            ${row("maxHz", "Max. Kompressorfrequenz", "Hz")}
            ${row("setHz", "Frequenzvorgabe", "Hz")}
          </details>
        </section>
      </main>`;
    this.chart = root.querySelector("canvas");
    this.chartDate = root.querySelector(".chart-date");
    this.chartLegend = root.querySelector(".chart-legend");
    this.chartReading = root.querySelector(".chart-reading");
    this.chartPrevious = root.querySelector(".chart-previous");
    this.chartNext = root.querySelector(".chart-next");
    for (const [button, step] of [[this.chartPrevious, -1], [this.chartNext, 1]]) {
      button.addEventListener("click", () => {
        this.consumptionOffset = Math.min(0, (this.consumptionOffset ?? 0) + step);
        this.loadConsumption(true);
      });
    }
    this.chart.addEventListener("pointermove", event => {
      if (!this.chartData) return;
      const { points, position } = this.chartData;
      const target = (event.offsetX - 43) / (this.chart.clientWidth - 61);
      let closest = 0;
      for (let i = 1; i < points.length; i++) {
        if (Math.abs(position(points[i].time) - target) <
            Math.abs(position(points[closest].time) - target)) closest = i;
      }
      this.selectConsumptionPoint(closest);
    });
    this.chart.addEventListener("keydown", event => {
      if (!["ArrowLeft", "ArrowRight"].includes(event.key)) return;
      event.preventDefault();
      this.selectConsumptionPoint(this.chartIndex + (event.key === "ArrowRight" ? 1 : -1));
    });
    this.chartSummary = root.querySelector(".chart-summary");
    this.periodButtons = [...root.querySelectorAll("[data-consumption]")];
    for (const button of this.periodButtons) {
      button.addEventListener("click", () => {
        this.consumptionView = button.dataset.consumption;
        this.consumptionOffset = 0;
        for (const choice of this.periodButtons) {
          choice.setAttribute("aria-pressed", String(choice === button));
        }
        this.loadConsumption(true);
      });
    }
    this.outputs = [...root.querySelectorAll("output")];
    this.switches = [...root.querySelectorAll("[data-switch]")];
    this.heatForm = root.querySelector(".heat-form");
    this.heatInput = this.heatForm.querySelector("input");
    this.heatSubmit = this.heatForm.querySelector('[type="submit"]');
    this.heatArrows = [...this.heatForm.querySelectorAll("[data-heat-step]")];
    this.heatButton = root.querySelector(".heat-control");
    this.message = root.querySelector(".message");
    this.switches.forEach(button => button.addEventListener("click", () => this.toggle(button.dataset.switch)));
    this.heatInput.addEventListener("input", () => { this.heatDraft = true; });
    for (const button of this.heatArrows) {
      button.addEventListener("click", () => {
        if (button.dataset.heatStep === "up") this.heatInput.stepUp();
        else this.heatInput.stepDown();
        this.heatDraft = true;
      });
    }
    this.heatForm.addEventListener("submit", async event => {
      event.preventDefault();
      if (!this.heatInput.reportValidity()) return;
      const value = this.heatInput.valueAsNumber;
      if (await this.call("heatControl", "number", "set_value", { value })) {
        this.heatDraft = false;
        this.refresh();
      }
    });
    this.heatButton.addEventListener("click", () => this.openHeatControl());
  }

  async loadConsumption(force = false) {
    const energyId = this.entities.meterEnergy;
    if (!this.isConnected || !this.chart || !this._hass?.callWS || !energyId) return;

    const view = this.consumptionView ?? "day";
    const timeZone = this._hass.config.time_zone;
    const now = new Date();
    const calendar = new Intl.DateTimeFormat("sv-SE", {
      timeZone, year: "numeric", month: "2-digit", day: "2-digit",
    });
    const [year, month, day] = calendar.format(now).split("-").map(Number);
    const offset = this.consumptionOffset ?? 0;
    const dayView = view === "day";
    const monthView = view === "month";
    const allTime = view === "all";
    const calendarStart = new Date(dayView ? Date.UTC(year, month - 1, day + offset)
      : monthView ? Date.UTC(year, month - 1 + offset, 1) : Date.UTC(year + offset, 0, 1));
    const calendarEnd = new Date(calendarStart);
    if (dayView) calendarEnd.setUTCDate(calendarEnd.getUTCDate() + 1);
    else if (monthView) calendarEnd.setUTCMonth(calendarEnd.getUTCMonth() + 1);
    else calendarEnd.setUTCFullYear(calendarEnd.getUTCFullYear() + 1);

    // Find the local date boundary in UTC, including on daylight-saving transition days.
    const midnight = date => {
      const key = date.toISOString().slice(0, 10);
      let low = date.getTime() - 86400000;
      let high = date.getTime() + 86400000;
      while (high - low > 1) {
        const middle = Math.floor((low + high) / 2);
        if (calendar.format(middle) < key) low = middle;
        else high = middle;
      }
      return high;
    };
    const start = allTime ? 0 : midnight(calendarStart);
    const end = allTime ? now.getTime() : midnight(calendarEnd);
    const powerId = this.entities.meterPower;
    const requestKey = [energyId, powerId, view, start].join("/");
    if (!force && requestKey === this.consumptionRequestKey &&
        now.getTime() < this.nextConsumptionRefresh) return;

    const request = Symbol();
    this.consumptionRequest = request;
    this.consumptionRequestKey = requestKey;
    this.nextConsumptionRefresh = now.getTime() + 300000;
    this.chartPrevious.disabled = allTime;
    this.chartNext.disabled = allTime || offset >= 0;
    this.chartDate.textContent = allTime ? "Gesamter Zeitraum" : new Intl.DateTimeFormat("de-AT", {
      timeZone: "UTC", year: "numeric", ...(view !== "year" && { month: "long" }),
      ...(dayView && { day: "numeric" }),
    }).format(calendarStart);
    this.chartLegend.textContent = dayView ? "Elektrische Leistung · kW" : "Stromverbrauch · kWh";
    this.chartSummary.textContent = "Verbrauchsdaten werden geladen …";
    this.chartReading.textContent = "";
    this.chartData = null;
    this.drawConsumption();

    const statistics = async (id, period, type, units) => {
      if (!id) return [];
      const result = await this._hass.callWS({
        type: "recorder/statistics_during_period",
        start_time: new Date(start).toISOString(),
        end_time: new Date(Math.min(end, now.getTime())).toISOString(),
        statistic_ids: [id], period, types: [type], units,
      });
      return (result[id] ?? [])
        .filter(row => Number.isFinite(row.start) && row.start >= start &&
          row.start < end && Number.isFinite(row[type]) && row[type] >= 0)
        .map(row => ({ time: row.start, value: row[type] }))
        .sort((a, b) => a.time - b.time);
    };

    try {
      const energyPeriod = { day: "hour", month: "day", year: "month", all: "year" }[view];
      const energyRequest = statistics(energyId, energyPeriod, "change", { energy: "kWh" });
      const powerRequest = async () => {
        const recent = now.getTime() - end < 7 * 86400000;
        const units = { power: "kW" };
        const fine = recent ? await statistics(powerId, "5minute", "mean", units) : [];
        return fine.length ? { points: fine, gap: 5 * 60000 }
          : { points: await statistics(powerId, "hour", "mean", units), gap: 3600000 };
      };
      const [energy, power] = await Promise.allSettled([
        energyRequest, dayView ? powerRequest() : Promise.resolve(null),
      ]);
      if (request !== this.consumptionRequest || !this.isConnected) return;

      const totals = energy.value ?? [];
      this.chartSummary.textContent = totals.length
        ? `${numberFormat.format(totals.reduce((sum, row) => sum + row.value, 0))} kWh im Zeitraum`
        : "Keine Verbrauchssumme für diesen Zeitraum.";
      const points = dayView ? power.value?.points ?? [] : totals;
      if (!points.length) {
        this.chartReading.textContent = (dayView ? power : energy).status === "rejected"
          ? "Diagrammdaten konnten nicht geladen werden." : "Keine Diagrammdaten vorhanden.";
        return;
      }

      const unit = dayView ? "kW" : "kWh";
      const label = new Intl.DateTimeFormat("de-AT", {
        timeZone, ...(dayView ? { hour: "2-digit", minute: "2-digit" }
          : monthView ? { day: "2-digit", month: "2-digit" }
          : allTime ? { year: "numeric" } : { month: "short" }),
      });
      const yearOf = time => Number(calendar.format(time).slice(0, 4));
      const firstYear = yearOf(points[0].time);
      const monthLength = new Date(Date.UTC(year, month + offset, 0)).getUTCDate();
      const position = time => {
        if (dayView) return (time - start) / (end - start);
        if (allTime) return (yearOf(time) - firstYear + 0.5) / (year - firstYear + 1);
        const [, m, d] = calendar.format(time).split("-").map(Number);
        return monthView ? (d - 0.5) / monthLength : (m - 0.5) / 12;
      };
      const gap = dayView ? power.value.gap : monthView ? 86400000 : allTime ? 366 * 86400000 : 31 * 86400000;
      const ticks = Array.from({ length: 5 }, (_, i) => {
        const fraction = i / 4;
        if (dayView) return i === 4 ? "24:00" : label.format(start + (end - start) * fraction);
        if (monthView) return String(1 + Math.round((monthLength - 1) * fraction));
        if (allTime) return String(firstYear + Math.round((year - firstYear) * fraction));
        return new Intl.DateTimeFormat("de-AT", { month: "short", timeZone: "UTC" })
          .format(Date.UTC(2026, Math.round(11 * fraction), 1));
      });
      this.chartData = { points, position, label, unit, gap, ticks };
      this.selectConsumptionPoint(points.length - 1);
    } catch {
      if (request === this.consumptionRequest) {
        this.chartSummary.textContent = "Die Verbrauchsdaten konnten nicht geladen werden.";
      }
    }
  }

  selectConsumptionPoint(index) {
    if (!this.chartData) return;
    const { points, label, unit } = this.chartData;
    this.chartIndex = Math.max(0, Math.min(points.length - 1, index));
    const { time, value } = points[this.chartIndex];
    this.chartReading.textContent = `${label.format(time)} · ${numberFormat.format(value)} ${unit}`;
    this.drawConsumption();
  }

  drawConsumption() {
    const canvas = this.chart;
    const width = canvas.clientWidth;
    const height = canvas.clientHeight;
    if (!width || !height) return;
    const scale = window.devicePixelRatio || 1;
    canvas.width = width * scale;
    canvas.height = height * scale;
    const ctx = canvas.getContext("2d");
    ctx.scale(scale, scale);
    if (!this.chartData) return;

    const { points, position, unit, gap, ticks } = this.chartData;
    const left = 43;
    const right = width - 18;
    const top = 29;
    const bottom = height - 31;
    const maximum = Math.max(...points.map(point => point.value), 0.1);
    const x = point => left + position(point.time) * (right - left);
    const y = point => bottom - point.value / maximum * (bottom - top);
    ctx.font = "12px system-ui";
    ctx.fillStyle = "#b4c6d9";
    ctx.strokeStyle = "#2c4054";
    ctx.fillText(unit, 6, 14);
    for (let i = 0; i <= 4; i++) {
      const gridY = bottom - (bottom - top) * i / 4;
      const gridX = left + (right - left) * i / 4;
      ctx.beginPath();
      ctx.moveTo(left, gridY);
      ctx.lineTo(right, gridY);
      ctx.moveTo(gridX, top);
      ctx.lineTo(gridX, bottom);
      ctx.stroke();
      ctx.textAlign = "right";
      ctx.fillText(numberFormat.format(maximum * i / 4), left - 5, gridY + 4, left - 6);
      ctx.textAlign = "center";
      ctx.fillText(ticks[i], gridX, bottom + 20);
    }

    const fill = ctx.createLinearGradient(0, top, 0, bottom);
    fill.addColorStop(0, "#ff8c827d");
    fill.addColorStop(1, "#ff8c820d");
    const groups = [[]];
    for (const point of points) {
      const last = groups.at(-1).at(-1);
      if (last && point.time - last.time > gap * 1.12) groups.push([]);
      groups.at(-1).push(point);
    }
    for (const group of groups) {
      ctx.beginPath();
      ctx.moveTo(x(group[0]), y(group[0]));
      for (const point of group.slice(1)) ctx.lineTo(x(point), y(point));
      ctx.strokeStyle = "#ff8c82";
      ctx.lineWidth = 2;
      ctx.stroke();
      ctx.lineTo(x(group.at(-1)), bottom);
      ctx.lineTo(x(group[0]), bottom);
      ctx.closePath();
      ctx.fillStyle = fill;
      ctx.fill();
    }

    const selected = points[this.chartIndex] ?? points.at(-1);
    ctx.beginPath();
    ctx.moveTo(x(selected), top);
    ctx.lineTo(x(selected), bottom);
    ctx.strokeStyle = "#90a8bd";
    ctx.lineWidth = 1;
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(x(selected), y(selected), 4, 0, Math.PI * 2);
    ctx.fillStyle = "#ff8c82";
    ctx.fill();
  }

  openHeatControl() {
    const entityId = this.entities.heatControl;
    if (!entityId?.startsWith("number.") || !this.available("heatControl")) return;
    this.dispatchEvent(new CustomEvent("hass-more-info", {
      detail: { entityId },
      bubbles: true,
      composed: true,
    }));
  }

  state(key) {
    return this._hass?.states?.[this.entities?.[key]]?.state;
  }

  available(key) {
    const value = this.state(key);
    return value != null && value !== "unavailable" && value !== "unknown";
  }

  numeric(key) {
    const value = this.state(key);
    if (!this.available(key) || !String(value).trim()) return null;
    const number = Number(value);
    return Number.isFinite(number) ? number : null;
  }

  refresh() {
    if (!this.shadowRoot) return;
    this.shadowRoot.querySelector(".version").textContent = this.version ? `v${this.version}` : "";
    if (!this._hass) return;
    const menu = this.shadowRoot.querySelector("ha-menu-button");
    menu.hass = this._hass;
    menu.narrow = Boolean(this._narrow);
    const dataStatus = this.shadowRoot.querySelector(".data-status");
    const configured = ["outside", "supply", "return", "flow"].some(key => this.entities[key]);
    const receiving = ["outside", "supply", "return", "flow"].some(key => this.available(key));
    dataStatus.hidden = receiving;
    dataStatus.textContent = configured
      ? "Die zugeordneten Modbus-Entitäten liefern derzeit keine verfügbaren Messwerte."
      : this.bindingError ?? "Entitäten werden geladen …";
    const supply = this.numeric("supply");
    const returnTemp = this.numeric("return");
    for (const output of this.outputs) {
      const { key, unit } = output.dataset;
      let number = key === "delta"
        ? (supply === null || returnTemp === null ? null : supply - returnTemp)
        : this.numeric(key);
      if (key === "meterPower") {
        const inputUnit = this._hass.states?.[this.entities?.[key]]?.attributes?.unit_of_measurement;
        if (inputUnit === "W" && number !== null) number /= 1000;
        if (!["W", "kW"].includes(inputUnit)) {
          output.textContent = "—";
          continue;
        }
      }
      if (key === "meterEnergy") {
        const inputUnit = this._hass.states?.[this.entities[key]]?.attributes?.unit_of_measurement;
        const toKwh = { Wh: 0.001, kWh: 1, MWh: 1000 };
        if (number === null || !Object.hasOwn(toKwh, inputUnit)) {
          output.textContent = "—";
          continue;
        }
        number *= toKwh[inputUnit];
      }
      const value = number !== null
        ? numberFormat.format(number)
        : this.available(key) ? this.state(key) : "—";
      output.textContent = unit && value !== "—" ? `${value} ${unit}` : value;
    }
    for (const button of this.switches) {
      const key = button.dataset.switch;
      const value = this.state(key);
      const label = key === "power" ? "Wärmepumpe" : "Auto-Frequenz";
      button.disabled = Boolean(this.pending) || !["on", "off"].includes(value);
      button.setAttribute("aria-pressed", String(value === "on"));
      button.textContent = `${label} · ${value === "on" ? "Ein" : value === "off" ? "Aus" : "—"}`;
    }
    const heatEntity = this._hass.states[this.entities.heatControl];
    const heatDisabled = !this.available("heatControl") || Boolean(this.pending);
    this.heatInput.disabled = heatDisabled;
    this.heatSubmit.disabled = heatDisabled;
    this.heatButton.disabled = heatDisabled;
    for (const button of this.heatArrows) button.disabled = heatDisabled;
    if (heatEntity) {
      const { min, max, step } = heatEntity.attributes;
      this.heatInput.min = min;
      this.heatInput.max = max;
      this.heatInput.step = step;
    }
    if (!this.heatDraft) {
      this.heatInput.value = this.available("heatControl") ? heatEntity.state : "";
    }
    if (!this.available("heatControl") && !this.message.textContent) {
      this.message.textContent = "Sollwertsteuerung derzeit nicht verfügbar.";
    } else if (this.available("heatControl") &&
               this.message.textContent === "Sollwertsteuerung derzeit nicht verfügbar.") {
      this.message.textContent = "";
    }
  }

  toggle(key) {
    const value = this.state(key);
    if (!["on", "off"].includes(value)) return;
    const enable = value === "off";
    const label = key === "power" ? "Wärmepumpe" : "Auto-Frequenz";
    if (window.confirm(`${label} ${enable ? "einschalten" : "ausschalten"}?`)) {
      this.call(key, "switch", enable ? "turn_on" : "turn_off");
    }
  }

  async call(key, domain, service, fields = {}) {
    if (this.pending || !this.available(key)) return;
    this.pending = true;
    this.message.textContent = "Befehl wird gesendet …";
    this.refresh();
    try {
      await this._hass.callService(domain, service, { entity_id: this.entities[key], ...fields });
      this.message.textContent = "Befehl gesendet. Den Gerätezustand zeigen die Livewerte.";
      return true;
    } catch (error) {
      this.message.textContent = `Befehl fehlgeschlagen: ${error?.message || "Home Assistant meldet einen Fehler."}`;
    } finally {
      this.pending = false;
      this.refresh();
    }
  }
}

customElements.define("hofman-avarma-panel", HofmanAvarmaPanel);
