const numberFormat = new Intl.NumberFormat("de-AT", { maximumFractionDigits: 2 });

const thermalSeries = [
  { key: "outside", label: "Außentemperatur", unit: "°C", color: "#77c9ff" },
  { key: "supply", label: "Vorlauf", unit: "°C", color: "#ffbf66" },
  { key: "thermalPower", label: "Wärmeleistung", unit: "kW", color: "#7de3ca" },
];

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
  .consumption canvas{display:block;width:100%;height:clamp(210px,42vw,340px);touch-action:none}
  .chart-tools,.chart-series{display:flex;flex-wrap:wrap;gap:6px;margin:8px 0}
  .chart-series button{font-size:13px;border-left:4px solid var(--series-color)}
  .chart-series button[aria-pressed=false]{opacity:.55}
  .chart-series button:disabled{opacity:.35}
  .consumption.expanded{position:fixed;inset:0;z-index:10;overflow:auto;margin:0;border-radius:0}
  .consumption.expanded canvas{height:clamp(210px,52vh,650px)}
  .chart-reading{white-space:normal}
  .temperature-chart{border-top:1px solid var(--border);padding-top:16px;margin-top:18px}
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
    this.chartObserver.observe(this.temperatureCanvas);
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
          <div class="chart-tools" aria-label="Diagrammzoom">
            <button type="button" data-zoom="in" aria-label="Hineinzoomen">＋</button>
            <button type="button" data-zoom="out" aria-label="Herauszoomen">−</button>
            <button type="button" data-zoom="reset">Zurücksetzen</button>
            <button type="button" data-zoom="expand" aria-pressed="false">Großansicht</button>
          </div>
          <div class="chart-series" role="group" aria-label="Messreihen"></div>
          <p class="chart-legend"></p>
          <output class="chart-reading"></output>
          <canvas tabindex="0" aria-label="Verlauf. Mit den Pfeiltasten Messpunkte wählen."></canvas>
          <p class="chart-summary" role="status"></p>
          <div class="temperature-chart">
            <h2>Temperaturen</h2>
            <div class="chart-series temperature-series" role="group" aria-label="Temperaturmessreihen"></div>
            <output class="chart-reading temperature-reading"></output>
            <canvas class="temperature-canvas" tabindex="0" aria-label="Temperaturverlauf in Grad Celsius. Mit den Pfeiltasten Messpunkte wählen."></canvas>
          </div>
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
    this.temperatureCanvas = root.querySelector(".temperature-canvas");
    this.temperatureReading = root.querySelector(".temperature-reading");
    this.temperatureSeries = root.querySelector(".temperature-series");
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
    this.chartSeries = root.querySelector(".chart-series");
    this.hiddenSeries = new Set();
    this.chartWindow = { left: 0, span: 1 };
    for (const canvas of [this.chart, this.temperatureCanvas]) {
      const pointers = new Map();
      const fraction = event => Math.max(0, Math.min(1,
        (event.clientX - canvas.getBoundingClientRect().left - 43) / (canvas.clientWidth - 61)));
      canvas.addEventListener("wheel", event => {
        if (!this.chartData) return;
        event.preventDefault();
        this.zoomConsumption(event.deltaY > 0 ? 1.25 : 0.8, fraction(event));
      }, { passive: false });
      canvas.addEventListener("pointerdown", event => {
        canvas.setPointerCapture(event.pointerId);
        pointers.set(event.pointerId, fraction(event));
        if (pointers.size === 1) this.selectConsumptionFraction(fraction(event));
      });
      canvas.addEventListener("pointermove", event => {
        const current = fraction(event);
        const previous = pointers.get(event.pointerId);
        const other = [...pointers].find(([id]) => id !== event.pointerId)?.[1];
        if (previous !== undefined) {
          if (other !== undefined) {
            const distance = Math.abs(current - other);
            const oldDistance = Math.abs(previous - other);
            if (distance > 0.01 && oldDistance > 0.01) {
              this.zoomConsumption(oldDistance / distance, (current + other) / 2);
            }
          } else if (this.chartWindow.span < 1) {
            this.setConsumptionWindow(this.chartWindow.left + (previous - current) * this.chartWindow.span,
              this.chartWindow.span);
          } else this.selectConsumptionFraction(current);
          pointers.set(event.pointerId, current);
        }
      });
      for (const type of ["pointerup", "pointercancel", "lostpointercapture"]) {
        canvas.addEventListener(type, event => pointers.delete(event.pointerId));
      }
      canvas.addEventListener("keydown", event => {
        if (!["ArrowLeft", "ArrowRight"].includes(event.key)) return;
        event.preventDefault();
        this.selectConsumptionPoint(this.chartIndex + (event.key === "ArrowRight" ? 1 : -1));
      });
    }
    const expand = root.querySelector('[data-zoom="expand"]');
    const card = root.querySelector(".consumption");
    const toggleExpanded = () => {
      const expanded = card.classList.toggle("expanded");
      expand.setAttribute("aria-pressed", String(expanded));
      expand.textContent = expanded ? "Großansicht schließen" : "Großansicht";
    };
    root.querySelector('[data-zoom="in"]').onclick = () => this.zoomConsumption(0.5);
    root.querySelector('[data-zoom="out"]').onclick = () => this.zoomConsumption(2);
    root.querySelector('[data-zoom="reset"]').onclick = () => this.setConsumptionWindow(0, 1);
    expand.onclick = toggleExpanded;
    card.addEventListener("keydown", event => {
      if (event.key === "Escape" && card.classList.contains("expanded")) toggleExpanded();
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
    this.outputs = [...root.querySelectorAll("output[data-key]")];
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

    const samePeriod = requestKey === this.consumptionRequestKey;
    if (!samePeriod) {
      this.chartWindow = { left: 0, span: 1 };
      this.chartSelectedTime = undefined;
    }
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
    this.chartLegend.textContent = dayView ? "Leistung · kW" : "Stromverbrauch und mittlere Wärmeleistung";
    this.chartSummary.textContent = "Verbrauchsdaten werden geladen …";
    if (!samePeriod) {
      this.chartReading.textContent = "";
      this.temperatureReading.textContent = "";
    }
    this.chartData = null;
    this.chartSeries.replaceChildren();
    this.temperatureSeries.replaceChildren();
    this.drawConsumption();

    const statistics = async (id, period, type, units, signed = false) => {
      if (!id) return [];
      const result = await this._hass.callWS({
        type: "recorder/statistics_during_period",
        start_time: new Date(start).toISOString(),
        end_time: new Date(Math.min(end, now.getTime())).toISOString(),
        statistic_ids: [id], period, types: [type], units,
      });
      return (result[id] ?? [])
        .filter(row => Number.isFinite(row.start) && row.start >= start &&
          row.start < end && Number.isFinite(row[type]) && (signed || row[type] >= 0))
        .map(row => ({ time: row.start, value: row[type] }))
        .sort((a, b) => a.time - b.time);
    };

    try {
      const energyPeriod = { day: "hour", month: "day", year: "month", all: "year" }[view];
      const energyRequest = statistics(energyId, energyPeriod, "change", { energy: "kWh" });
      const meanSeries = async (id, units, signed) => {
        const period = dayView ? "hour" : energyPeriod;
        if (dayView && now.getTime() - end < 7 * 86400000) {
          const fine = await statistics(id, "5minute", "mean", units, signed).catch(() => []);
          if (fine.length) return { points: fine, gap: 5 * 60000 };
        }
        const gap = { hour: 3600000, day: 86400000, month: 31 * 86400000, year: 366 * 86400000 }[period];
        return { points: await statistics(id, period, "mean", units, signed), gap };
      };
      const [energy, power, ...measurements] = await Promise.allSettled([
        energyRequest,
        dayView ? meanSeries(powerId, { power: "kW" }, false) : Promise.resolve(null),
        ...thermalSeries.map(series => meanSeries(this.entities[series.key], undefined, true)),
      ]);
      if (request !== this.consumptionRequest || !this.isConnected) return;

      const totals = energy.value ?? [];
      this.chartSummary.textContent = totals.length
        ? `${numberFormat.format(totals.reduce((sum, row) => sum + row.value, 0))} kWh im Zeitraum`
        : "Keine Verbrauchssumme für diesen Zeitraum.";
      const primary = {
        key: "electric", label: dayView ? "Elektrische Leistung" : "Stromverbrauch",
        unit: dayView ? "kW" : "kWh", color: "#ff8c82",
        points: dayView ? power.value?.points ?? [] : totals,
        gap: dayView ? power.value?.gap : monthView ? 86400000 : allTime ? 366 * 86400000 : 31 * 86400000,
      };
      const series = [primary, ...thermalSeries.map((item, index) => ({
        ...item, points: [], ...measurements[index].value,
      }))];
      const times = [...new Set(series.flatMap(item => item.points.map(point => point.time)))].sort((a,b) => a-b);
      if (!times.length) {
        const failed = [energy, power, ...measurements].some(result => result.status === "rejected");
        this.chartReading.textContent = failed
          ? "Diagrammdaten konnten nicht geladen werden." : "Keine Diagrammdaten vorhanden.";
        this.temperatureReading.textContent = this.chartReading.textContent;
        return;
      }
      const rangeStart = allTime ? times[0] : start;
      const duration = Math.max(end - rangeStart, 1);
      const label = new Intl.DateTimeFormat("de-AT", {
        timeZone, ...(dayView ? { hour: "2-digit", minute: "2-digit" }
          : monthView ? { day: "2-digit", month: "2-digit" }
          : allTime ? { year: "numeric" } : { month: "short" }),
      });
      this.chartData = { series, times, rangeStart, duration, label };
      for (const item of series) {
        const button = document.createElement("button");
        button.type = "button";
        button.textContent = item.label;
        button.style.setProperty("--series-color", item.color);
        button.disabled = !item.points.length;
        button.setAttribute("aria-pressed", String(!this.hiddenSeries.has(item.key)));
        button.onclick = () => {
          if (!this.hiddenSeries.delete(item.key)) this.hiddenSeries.add(item.key);
          button.setAttribute("aria-pressed", String(!this.hiddenSeries.has(item.key)));
          this.selectConsumptionPoint(this.chartIndex);
        };
        (item.unit === "°C" ? this.temperatureSeries : this.chartSeries).append(button);
      }
      const selectedIndex = times.indexOf(this.chartSelectedTime);
      this.selectConsumptionPoint(selectedIndex < 0 ? times.length - 1 : selectedIndex);
    } catch {
      if (request === this.consumptionRequest) {
        this.chartSummary.textContent = "Die Verbrauchsdaten konnten nicht geladen werden.";
      }
    }
  }

  setConsumptionWindow(left, span) {
    this.chartWindow = { span, left: Math.max(0, Math.min(1 - span, left)) };
    this.drawConsumption();
  }

  zoomConsumption(factor, anchor = 0.5) {
    if (!this.chartData) return;
    const { left, span } = this.chartWindow;
    const next = Math.max(1 / 48, Math.min(1, span * factor));
    this.setConsumptionWindow(left + (span - next) * anchor, next);
  }

  selectConsumptionFraction(fraction) {
    if (!this.chartData) return;
    const { times, rangeStart, duration } = this.chartData;
    const { left, span } = this.chartWindow;
    const target = rangeStart + duration * (left + span * fraction);
    const index = times.reduce((best, time, i) =>
      Math.abs(time - target) < Math.abs(times[best] - target) ? i : best, 0);
    this.selectConsumptionPoint(index);
  }

  selectConsumptionPoint(index) {
    if (!this.chartData) return;
    const { times, series, label } = this.chartData;
    this.chartIndex = Math.max(0, Math.min(times.length - 1, index));
    const time = times[this.chartIndex];
    this.chartSelectedTime = time;
    for (const [reading, temperature] of [[this.chartReading, false], [this.temperatureReading, true]]) {
      const shown = series.filter(item => (item.unit === "°C") === temperature &&
        !this.hiddenSeries.has(item.key) && item.points.length);
      const values = shown.map(item => {
        const point = item.points.find(point => point.time === time);
        return point ? `${item.label} ${numberFormat.format(point.value)} ${item.unit}` : "";
      }).filter(Boolean);
      reading.textContent = shown.length
        ? [label.format(time), ...values].join(" · ")
        : temperature ? "Keine Temperaturkurve sichtbar." : "Keine Leistungskurve sichtbar.";
    }
    this.drawConsumption();
  }

  drawConsumption() {
    this.drawConsumptionCanvas(this.chart, false);
    this.drawConsumptionCanvas(this.temperatureCanvas, true);
  }

  drawConsumptionCanvas(canvas, temperature) {
    const width = canvas.clientWidth;
    const height = canvas.clientHeight;
    if (width < 85 || height < 75) return;
    const scale = window.devicePixelRatio || 1;
    canvas.width = width * scale;
    canvas.height = height * scale;
    const ctx = canvas.getContext("2d");
    ctx.scale(scale, scale);
    if (!this.chartData) return;

    const { series, times, rangeStart, duration, label } = this.chartData;
    const { left, span } = this.chartWindow;
    const x0 = 43, x1 = width - 18, y0 = 26, y1 = height - 31;
    const x = time => x0 + ((time - rangeStart) / duration - left) / span * (x1 - x0);
    const visible = series.filter(item => (item.unit === "°C") === temperature &&
      !this.hiddenSeries.has(item.key) && item.points.length);
    const primaryUnit = visible[0]?.unit;
    const scales = new Map();
    for (const item of visible) {
      const [low, high] = scales.get(item.unit) ?? (temperature ? [Infinity, -Infinity] : [0, 0.1]);
      scales.set(item.unit, item.points.reduce(([min, max], point) =>
        [Math.min(min, point.value), Math.max(max, point.value)], [low, high]));
    }
    if (temperature && scales.has("°C")) {
      const [low, high] = scales.get("°C");
      scales.set("°C", [Math.floor(low - 1), Math.ceil(high + 1)]);
    }
    const [min, max] = scales.get(primaryUnit) ?? [0, 1];
    ctx.font = "12px system-ui";
    ctx.fillStyle = "#b4c6d9";
    ctx.strokeStyle = "#2c4054";
    ctx.fillText(primaryUnit ?? "", 6, 14);
    for (let i = 0; i <= 4; i++) {
      const f = i / 4;
      const xTick = x0 + (x1 - x0) * f;
      const yTick = y1 - (y1 - y0) * f;
      ctx.beginPath();
      ctx.moveTo(x0, yTick);
      ctx.lineTo(x1, yTick);
      ctx.moveTo(xTick, y0);
      ctx.lineTo(xTick, y1);
      ctx.stroke();
      ctx.textAlign = "right";
      if (visible.length) ctx.fillText(numberFormat.format(min + (max - min) * f), x0 - 5, yTick + 4, x0 - 6);
      ctx.textAlign = i === 0 ? "left" : i === 4 ? "right" : "center";
      ctx.fillText(label.format(rangeStart + duration * (left + span * f)), xTick, y1 + 20);
    }

    ctx.save();
    ctx.beginPath();
    ctx.rect(x0, y0, x1 - x0, y1 - y0);
    ctx.clip();
    for (const item of visible) {
      const [low, high] = scales.get(item.unit);
      const y = value => y1 - (value - low) / (high - low) * (y1 - y0);
      const groups = [[]];
      for (const point of item.points) {
        const previous = groups.at(-1).at(-1);
        if (previous && point.time - previous.time > item.gap * 1.15) groups.push([]);
        groups.at(-1).push(point);
      }
      for (const group of groups) {
        ctx.beginPath();
        ctx.moveTo(x(group[0].time), y(group[0].value));
        for (const point of group.slice(1)) ctx.lineTo(x(point.time), y(point.value));
        ctx.strokeStyle = item.color;
        ctx.lineWidth = 2;
        ctx.stroke();
        if (item.key === "electric" && group.length > 1) {
          ctx.lineTo(x(group.at(-1).time), y(0));
          ctx.lineTo(x(group[0].time), y(0));
          ctx.closePath();
          const fill = ctx.createLinearGradient(0, y0, 0, y1);
          fill.addColorStop(0, "#ff8c827d");
          fill.addColorStop(1, "#ff8c820d");
          ctx.fillStyle = fill;
          ctx.fill();
        }
        if (group.length === 1) {
          ctx.beginPath();
          ctx.arc(x(group[0].time), y(group[0].value), 2.5, 0, Math.PI * 2);
          ctx.fillStyle = item.color;
          ctx.fill();
        }
      }
    }
    if (visible.length && times[this.chartIndex] !== undefined) {
      const cursor = x(times[this.chartIndex]);
      ctx.beginPath();
      ctx.moveTo(cursor, y0);
      ctx.lineTo(cursor, y1);
      ctx.strokeStyle = "#90a8bd";
      ctx.lineWidth = 1;
      ctx.stroke();
    }
    ctx.restore();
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
