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
  .efficiency{margin-bottom:16px}
  .efficiency-data{display:grid;grid-template-columns:repeat(auto-fit,minmax(170px,1fr));gap:4px 24px}
  .efficiency-data .row{display:grid;gap:4px}
  .efficiency-data output{font-size:23px;color:#7de3ca}
  .sections{display:grid;grid-template-columns:1fr 1fr;gap:16px}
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
    .chain,.sections{grid-template-columns:1fr}.chain{gap:14px;margin-left:10px}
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
    this.refresh();
    this.loadEntityBindings();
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

        <div class="sections">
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
        </div>
      </main>`;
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
