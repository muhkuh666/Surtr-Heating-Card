/*!
 * Surtr Heating Card – Advanced Heating Card for Wolf boilers
 * flame, flow, cycles & consumption
 * https://github.com/muhkuh666/Surtr-Heating-Card
 * MIT © muhkuh666
 */
const SURTR_VERSION = '0.3.1';

/* ------------------------------------------------------------------ *
 * Entity roles – auto detected from ISM7MQTT entity ids
 * pattern: <domain>.<prefix>_<id>_<name>   e.g. sensor.wolf_cgb2_0x3_180005_kesseltemperatur
 * ------------------------------------------------------------------ */
const SURTR_ROLES = {
  kessel:         { d: ['sensor'], n: 'kesseltemperatur', l: 'Kesseltemperatur (Vorlauf)' },
  kesselsoll:     { d: ['sensor', 'number'], n: 'kesselsolltemperatur', l: 'Kesselsolltemperatur' },
  ruecklauf:      { d: ['sensor'], n: 'ruecklauftemperatur', l: 'Rücklauftemperatur' },
  abgas:          { d: ['sensor'], n: 'abgastemperatur', l: 'Abgastemperatur' },
  aussen:         { d: ['sensor'], n: 'aussentemperatur', l: 'Außentemperatur' },
  modulation:     { d: ['sensor'], n: 'modulationsgrad', l: 'Modulationsgrad' },
  brenner:        { d: ['binary_sensor', 'sensor'], n: 'brenner', l: 'Brenner' },
  brennerstatus:  { d: ['sensor', 'binary_sensor'], n: 'brennerstatus', l: 'Brennerstatus' },
  pumpe:          { d: ['binary_sensor', 'sensor'], n: 'heizkreispumpe', l: 'Heizkreispumpe' },
  pumpe_drehzahl: { d: ['sensor'], n: 'drehzahl_heizkreispumpe', l: 'Drehzahl Heizkreispumpe' },
  ventil:         { d: ['sensor'], n: '3wegeventil', l: '3-Wege-Ventil' },
  druck:          { d: ['sensor'], n: 'anlagendruck', l: 'Anlagendruck' },
  betriebsart:    { d: ['sensor'], n: 'betriebsart', l: 'Betriebsart' },
  stb:            { d: ['sensor', 'binary_sensor'], n: 'sicherheitstemperaturbegrenzer', l: 'Sicherheitstemperaturbegrenzer' },
  ww:             { d: ['sensor'], n: 'warmwassertemperatur', l: 'Warmwassertemperatur' },
  wwsoll:         { d: ['sensor', 'number'], n: 'warmwassersolltemperatur', l: 'Warmwassersolltemperatur' },
  ww_status:      { d: ['sensor', 'binary_sensor'], n: 'warmwasser_status', l: 'Warmwasser-Status (BM-2)' },
  starts:         { d: ['sensor'], n: 'anzahl_brennerstarts', l: 'Anzahl Brennerstarts' },
  brennerstunden: { d: ['sensor'], n: 'brennerbetriebsstunden', l: 'Brennerbetriebsstunden' },
  netzstunden:    { d: ['sensor'], n: 'netzbetriebsstunden', l: 'Netzbetriebsstunden' },
  netzstarts:     { d: ['sensor'], n: 'anzahl_netzstarts', l: 'Anzahl Netz-Starts' },
  firmware:       { d: ['sensor'], n: 'firmware', l: 'Firmware' },
  gasart:         { d: ['sensor'], n: 'gasart', l: 'Gasart' },
  io:             { d: ['sensor'], n: 'ioistwert', l: 'IO-Istwert' },
  // parameters (number/select) used for analysis
  taktsperre:     { d: ['number', 'sensor'], n: 'brennertaktsperre_heizbetrieb', l: 'Brennertaktsperre Heizbetrieb' },
  schaltdiff:     { d: ['number', 'sensor'], n: 'schaltdifferenz_brenner', l: 'Schaltdifferenz Brenner' },
  hyst_laufzeit:  { d: ['number', 'sensor'], n: 'laufzeit_brennerhysterese', l: 'Laufzeit Brennerhysterese' },
  leistung_hz:    { d: ['number', 'sensor'], n: 'obere_brennerleistung_heizung', l: 'Obere Brennerleistung Heizung' },
  leistung_ww:    { d: ['number', 'sensor'], n: 'obere_brennerleistung_warmwasser', l: 'Obere Brennerleistung Warmwasser' },
  leistung_min:   { d: ['number', 'sensor'], n: 'untere_brennerleistung', l: 'Untere Brennerleistung' },
  soll_spreizung: { d: ['number', 'sensor'], n: 'sollspreizung_dt_pumpenregelung', l: 'Soll-Spreizung dT' },
  pumpe_min:      { d: ['number', 'sensor'], n: 'pumpenleistung_hk_minimal', l: 'Pumpenleistung HK minimal' },
  pumpe_max:      { d: ['number', 'sensor'], n: 'pumpenleistung_hk_maximal', l: 'Pumpenleistung HK maximal' },
  pumpen_typ:     { d: ['select', 'sensor'], n: 'typ_pumpenregelung', l: 'Typ Pumpenregelung' },
  tvmax:          { d: ['number', 'sensor'], n: 'kesselmaximaltemperatur_hz_tvmax', l: 'Kesselmaximaltemperatur TV-max' },
};

// Wolf HG parameter codes (Fachmann → Heizgerät), matched by entity-id suffix
const SURTR_HG = {
  schaltdifferenz_brenner: '01', untere_brennerleistung: '02', obere_brennerleistung_warmwasser: '03', obere_brennerleistung_heizung: '04',
  nachlaufzeit_kesselkreispumpen: '07', kesselmaximaltemperatur_hz_tvmax: '08', brennertaktsperre_heizbetrieb: '09', ebusadresse: '10',
  gasart: '12', funktion_eingang_e1: '13', funktion_ausgang_a1: '14', speicherhysterese: '15', pumpenleistung_hk_minimal: '16',
  pumpenleistung_hk_maximal: '17', nachlaufzeit_speicherladepumpe: '19', max_speicherladezeit: '20', kesselminimaltemperatur_tkmin: '21',
  kesselmaximaltemperatur_tkmax: '22', kesseluebertemperatur_bei_speicherladung: '25', laufzeit_brennerhysterese: '33', ebus_einspeisung: '34',
  typ_pumpenregelung: '37', sollspreizung_dt_pumpenregelung: '38', zeit_softstart: '39', anlagenkonfiguration: '40', drehzahl_zhp_ww: '41',
  hysterese_sammler: '42', kesseluebertemperatur_sammler: '46', funktion_eingang_e3: '56', funktion_eingang_e4: '57', funktion_ausgang_a3: '58',
  funktion_ausgang_a4: '59', minimale_schalthysterese_brenner: '60', ww_regelung: '61',
};
function surtrHG(id) {
  if (!id) return '';
  for (const [k, v] of Object.entries(SURTR_HG)) if (id.endsWith('_' + k)) return 'HG' + v;
  return '';
}

const SURTR_UNKNOWN = ['unknown', 'unavailable', 'unbekannt', 'none', ''];
const SURTR_ON = ['on', 'ein', 'an', 'true', '1', 'aktiv', 'heizbetrieb'];

const SURTR_DEFAULTS = {
  title: 'Surtr',
  subtitle: '',
  prefix: '',
  default_tab: 'live',
  show_live: true,
  show_ww: true,
  show_takt: true,
  show_gas: true,
  show_expert: true,
  show_eff: true,
  optimizer_entity: 'sensor.surtr_optimizer_efficiency_score',
  eff_days: 30,
  show_header_chips: true,
  show_logo: true,
  show_hints: true,
  show_chart: true,
  animations: true,
  theme: 'ember',
  history_hours: 24,
  pressure_min: 1.0,
  pressure_opt: 1.3,
  pressure_max: 2.5,
  pressure_scale: 3.0,
  takt_good_min: 15,
  takt_bad_min: 8,
  starts_day_warn: 40,
  ww_legionella_temp: 65,
  ww_legionella_days: 7,
  abgas_warn: 80,
  spreizung_tolerance: 4,
  gas_unit_kwh_factor: 10.3,
  gas_price: 0,
  currency: '€',
  expert_edit: false,
  expert_confirm: true,
  hide_unknown: true,
};

const SURTR_THEMES = {
  ember:   { a: '#ff5a1f', b: '#ffb020', c: '#e53935', bg1: '#2a0f06', bg2: '#120604' },
  inferno: { a: '#ff2d55', b: '#ff9f0a', c: '#bf1d2d', bg1: '#2b0610', bg2: '#100206' },
  muspel:  { a: '#ff7a00', b: '#ffd60a', c: '#ff3b00', bg1: '#1f1405', bg2: '#0b0702' },
  glacier: { a: '#4fc3f7', b: '#b3e5fc', c: '#0288d1', bg1: '#06192a', bg2: '#020a12' },
  gold:    { a: '#ffb938', b: '#ff7a2f', c: '#e53935', bg1: '#3a2410', bg2: '#120d09', fg: '#fff4dc' },
  aurora:  { a: '#3ee6b0', b: '#3a8dff', c: '#ff6b6b', bg1: '#0d3433', bg2: '#070d14', fg: '#e6fff8' },
  midnight:{ a: '#f5c542', b: '#e0a92a', c: '#ff6b6b', bg1: '#1a1c22', bg2: '#121418', fg: '#e8eaf0' },
  frost:   { a: '#2f9bff', b: '#6a5cff', c: '#d93b2b', bg1: '#f4f8fc', bg2: '#e3edf6', fg: '#1b2a38' },
  dark:    { a: '#ff5a1f', b: '#ffb020', c: '#e53935', bg1: '#22272e', bg2: '#16191e', fg: '#e6e8eb' },
  light:   { a: '#ff5a1f', b: '#f08c00', c: '#d93b2b', bg1: '#ffffff', bg2: '#f2f4f7', fg: '#1d2229' },
  ha:      { a: 'var(--accent-color, #ff9800)', b: 'var(--primary-color, #03a9f4)', c: 'var(--error-color, #db4437)', bg1: 'var(--ha-card-background, var(--card-background-color, #1c1c1c))', bg2: 'var(--ha-card-background, var(--card-background-color, #1c1c1c))', fg: 'var(--primary-text-color)' },
};

/* ------------------------------------------------------------------ */
function surtrDetectPrefix(ids) {
  for (const id of ids) {
    const m = id.match(/^sensor\.(wolf_[a-z0-9]+_0x[0-9a-f]+)_\d+_kesseltemperatur$/);
    if (m) return m[1];
  }
  for (const id of ids) {
    const m = id.match(/^sensor\.(.+?)_\d+_kesseltemperatur$/);
    if (m) return m[1];
  }
  return '';
}

function surtrResolve(states, config) {
  const ids = Object.keys(states);
  const prefix = (config.prefix || '').trim() || surtrDetectPrefix(ids);
  const map = {};
  for (const [key, r] of Object.entries(SURTR_ROLES)) {
    const ov = config['entity_' + key];
    if (ov) { map[key] = ov; continue; }
    const re = new RegExp(`^(${r.d.join('|')})\\.(.+)_${r.n}$`);
    let best = null;
    for (const id of ids) {
      const m = id.match(re);
      if (!m) continue;
      const rest = m[2];
      let score = 0;
      if (prefix && rest.startsWith(prefix + '_') && /^\d+$/.test(rest.slice(prefix.length + 1))) score = 3;
      else if (prefix && rest.startsWith(prefix)) score = 2;
      else if (rest.startsWith('wolf_')) score = 1;
      if (!score) continue;
      const di = r.d.indexOf(m[1]);
      if (!best || score > best.s || (score === best.s && di < best.di)) best = { id, s: score, di };
    }
    if (best) map[key] = best.id;
  }
  const params = prefix
    ? ids.filter((id) => /^(number|select)\./.test(id) && id.split('.')[1].startsWith(prefix + '_')).sort()
    : [];
  return { prefix, map, params };
}

function surtrParamGroup(id) {
  const n = id.split('.')[1];
  if (/brenner|taktsperre|softstart/.test(n)) return 'Brenner';
  if (/speicher|warmwasser/.test(n)) return 'Warmwasser';
  if (/pumpe|spreizung|nachlauf|zhp/.test(n)) return 'Pumpen';
  if (/temperatur|tkmin|tkmax|tvmax|sammler/.test(n)) return 'Kessel';
  return 'System';
}

/* ------------------------------------------------------------------ */
class SurtrHeatingCard extends HTMLElement {
  static getStubConfig() { return { title: 'Surtr' }; }

  static getConfigForm() {
    const tabOpts = [
      { value: 'live', label: 'Live' }, { value: 'ww', label: 'Warmwasser' },
      { value: 'takt', label: 'Takt-Analyse' }, { value: 'gas', label: 'Verbrauch' }, { value: 'eff', label: 'Effizienz' }, { value: 'expert', label: 'Experte' },
    ];
    const ent = (k, domain) => ({ name: 'entity_' + k, selector: { entity: domain ? { domain } : {} } });
    const num = (name, min, max, step, unit) => ({ name, selector: { number: { min, max, step, mode: 'box', unit_of_measurement: unit } } });
    const bool = (name) => ({ name, selector: { boolean: {} } });
    return {
      schema: [
        { type: 'grid', name: '', schema: [
          { name: 'title', selector: { text: {} } },
          { name: 'subtitle', selector: { text: {} } },
        ] },
        { type: 'grid', name: '', schema: [
          { name: 'default_tab', selector: { select: { mode: 'dropdown', options: tabOpts } } },
          { name: 'theme', selector: { select: { mode: 'dropdown', options: [
            { value: 'ember', label: 'Ember (Glut)' }, { value: 'inferno', label: 'Inferno' },
            { value: 'muspel', label: 'Muspelheim' },
            { value: 'gold', label: 'Gold' }, { value: 'aurora', label: 'Nordlicht' }, { value: 'frost', label: 'Frost (hell)' },
            { value: 'glacier', label: 'Frost (blau)' }, { value: 'midnight', label: 'Midnight (schlicht)' },
            { value: 'ha', label: 'Automatisch (HA-Theme)' }, { value: 'light', label: 'Hell' }, { value: 'dark', label: 'Dunkel' } ] } } },
        ] },
        { type: 'expandable', name: '', title: 'Reiter & Anzeige', flatten: true, schema: [
          { type: 'grid', name: '', schema: [
            bool('show_live'), bool('show_ww'), bool('show_takt'), bool('show_gas'), bool('show_eff'), bool('show_expert'),
            bool('show_logo'), bool('show_header_chips'), bool('show_hints'), bool('show_chart'), bool('animations'), bool('hide_unknown'),
          ] },
          num('history_hours', 1, 168, 1, 'h'),
        ] },
        { type: 'expandable', name: '', title: 'Auto-Erkennung', flatten: true, schema: [
          { name: 'prefix', selector: { text: {} } },
        ] },
        { type: 'expandable', name: '', title: 'Entitäten Live (optional, überschreibt Auto-Erkennung)', flatten: true, schema: [
          ent('kessel', 'sensor'), ent('kesselsoll'), ent('ruecklauf', 'sensor'), ent('abgas', 'sensor'), ent('aussen', 'sensor'),
          ent('modulation', 'sensor'), ent('brenner'), ent('pumpe'), ent('pumpe_drehzahl', 'sensor'), ent('ventil', 'sensor'),
          ent('druck', 'sensor'), ent('betriebsart', 'sensor'), ent('stb'), ent('brennerstatus'),
        ] },
        { type: 'expandable', name: '', title: 'Warmwasser', flatten: true, schema: [
          ent('ww', 'sensor'), ent('wwsoll'), ent('ww_status'),
          { name: 'ww_legionella_entity', selector: { entity: {} } },
          { type: 'grid', name: '', schema: [ num('ww_legionella_temp', 50, 80, 1, '°C'), num('ww_legionella_days', 1, 30, 1, 'd') ] },
        ] },
        { type: 'expandable', name: '', title: 'Takt-Analyse', flatten: true, schema: [
          ent('starts', 'sensor'), ent('brennerstunden', 'sensor'), ent('netzstunden', 'sensor'), ent('netzstarts', 'sensor'),
          { name: 'starts_today_entity', selector: { entity: {} } },
          { type: 'grid', name: '', schema: [
            num('takt_good_min', 1, 60, 1, 'min'), num('takt_bad_min', 1, 60, 1, 'min'), num('starts_day_warn', 5, 200, 1, '/Tag'),
          ] },
          ent('taktsperre'), ent('schaltdiff'), ent('hyst_laufzeit'), ent('leistung_hz'), ent('leistung_ww'), ent('leistung_min'),
        ] },
        { type: 'expandable', name: '', title: 'Verbrauch', flatten: true, schema: [
          { name: 'gas_today', selector: { entity: {} } },
          { name: 'gas_week', selector: { entity: {} } },
          { name: 'gas_month', selector: { entity: {} } },
          { name: 'gas_year', selector: { entity: {} } },
          { name: 'gas_last', selector: { entity: {} } },
          { type: 'grid', name: '', schema: [
            num('gas_unit_kwh_factor', 1, 15, 0.01, 'kWh/m³'), num('gas_price', 0, 1, 0.0001, '/kWh'),
            { name: 'currency', selector: { text: {} } },
          ] },
        ] },
        { type: 'expandable', name: '', title: 'Effizienz (Surtr Optimizer)', flatten: true, schema: [
          { name: 'optimizer_entity', selector: { entity: { domain: 'sensor' } } },
          num('eff_days', 7, 60, 1, 'Tage'),
        ] },
        { type: 'expandable', name: '', title: 'Grenzwerte', flatten: true, schema: [
          { type: 'grid', name: '', schema: [
            num('pressure_min', 0, 3, 0.05, 'bar'), num('pressure_opt', 0, 3, 0.05, 'bar'), num('pressure_max', 0.5, 4, 0.05, 'bar'), num('pressure_scale', 1, 6, 0.5, 'bar'),
            num('abgas_warn', 40, 200, 1, '°C'), num('spreizung_tolerance', 0, 20, 0.5, 'K'),
          ] },
          ent('soll_spreizung'), ent('tvmax'),
        ] },
        { type: 'expandable', name: '', title: 'Experte (Parameter ändern)', flatten: true, schema: [
          bool('expert_edit'), bool('expert_confirm'),
        ] },
      ],
      computeLabel: (s) => SURTR_LABELS[s.name] || (s.name.startsWith('entity_') ? (SURTR_ROLES[s.name.slice(7)] || {}).l : s.name),
      computeHelper: (s) => SURTR_HELP[s.name],
    };
  }

  setConfig(config) {
    if (!config) throw new Error('Ungültige Konfiguration');
    this._config = { ...SURTR_DEFAULTS, ...config };
    this._tab = this._tab && this._tabs().includes(this._tab) ? this._tab : (this._tabs().includes(this._config.default_tab) ? this._config.default_tab : this._tabs()[0]);
    this._resolved = null;
    this._histTs = 0;
    this._sig = null;
    if (!this.shadowRoot) this.attachShadow({ mode: 'open' });
    if (this._hass) this._update(true);
  }

  set hass(hass) {
    this._hass = hass;
    if (!this._config) return;
    const n = Object.keys(hass.states).length;
    if (!this._resolved || this._resolvedN !== n) {
      this._resolved = surtrResolve(hass.states, this._config);
      this._resolvedN = n;
    }
    this._loadHistory();
    this._update(false);
  }

  getCardSize() { return 8; }
  getGridOptions() { return { columns: 12, min_columns: 6, rows: 'auto' }; }

  /* ---------------- helpers ---------------- */
  _tabs() {
    const c = this._config;
    const t = [];
    if (c.show_live) t.push('live');
    if (c.show_ww) t.push('ww');
    if (c.show_takt) t.push('takt');
    if (c.show_gas) t.push('gas');
    if (c.show_eff) t.push('eff');
    if (c.show_expert) t.push('expert');
    return t.length ? t : ['live'];
  }
  _id(k) { return this._resolved && this._resolved.map[k]; }
  _st(k) {
    const id = this._id(k);
    const s = id && this._hass.states[id];
    if (!s) return null;
    if (SURTR_UNKNOWN.includes(String(s.state).toLowerCase())) return null;
    return s.state;
  }
  _stId(id) {
    const s = id && this._hass.states[id];
    if (!s || SURTR_UNKNOWN.includes(String(s.state).toLowerCase())) return null;
    return s.state;
  }
  _num(k) { const v = parseFloat(this._st(k)); return isNaN(v) ? null : v; }
  _numId(id) { const v = parseFloat(this._stId(id)); return isNaN(v) ? null : v; }
  _unit(k) { const id = this._id(k); const s = id && this._hass.states[id]; return (s && s.attributes.unit_of_measurement) || ''; }
  _on(k) { const v = this._st(k); return v != null && SURTR_ON.includes(String(v).toLowerCase()); }
  _fmt(v, d = 1) { return v == null || isNaN(v) ? '–' : Number(v).toLocaleString('de-DE', { minimumFractionDigits: d, maximumFractionDigits: d }); }
  _esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c])); }
  _more(id) {
    if (!id) return;
    const ev = new Event('hass-more-info', { bubbles: true, composed: true });
    ev.detail = { entityId: id };
    this.dispatchEvent(ev);
  }

  /* ---------------- history ---------------- */
  async _loadHistory() {
    const now = Date.now();
    if (this._histLoading || (this._histTs && now - this._histTs < 5 * 60 * 1000)) return;
    if (!this._resolved) return;
    this._histLoading = true;
    try {
      const hours = Number(this._config.history_hours) || 24;
      const end = encodeURIComponent(new Date(now).toISOString());
      const lineIds = ['kessel', 'ruecklauf', 'modulation', 'ww', 'aussen'].map((k) => this._id(k)).filter(Boolean);
      const ctrIds = ['starts', 'brennerstunden'].map((k) => this._id(k)).filter(Boolean);
      const q = (ids, start) => this._hass.callApi('GET',
        `history/period/${encodeURIComponent(new Date(start).toISOString())}?filter_entity_id=${ids.join(',')}&end_time=${end}&minimal_response&no_attributes`);
      const [a, b] = await Promise.all([
        lineIds.length ? q(lineIds, now - hours * 3600e3) : [],
        ctrIds.length ? q(ctrIds, now - 7 * 24 * 3600e3) : [],
      ]);
      const parse = (arr, out) => {
        for (const s of arr || []) {
          if (!s || !s.length) continue;
          const id = s[0].entity_id;
          out[id] = s.map((p) => ({ t: new Date(p.last_changed || p.last_updated).getTime(), v: parseFloat(p.state) }))
            .filter((p) => !isNaN(p.v) && !isNaN(p.t));
        }
        return out;
      };
      this._hist = parse(b, parse(a, {}));
      this._histTs = now;
    } catch (e) {
      this._histTs = now; // retry later
      console.warn('Surtr: history load failed', e);
    } finally {
      this._histLoading = false;
      this._update(true);
    }
  }
  _series(k) { const id = this._id(k); return (this._hist && id && this._hist[id]) || []; }
  _valueAt(series, t) {
    if (!series.length) return null;
    let v = series[0].v;
    for (const p of series) { if (p.t <= t) v = p.v; else break; }
    return v;
  }

  /* ---------------- analysis ---------------- */
  _analysis() {
    const c = this._config;
    const starts = this._num('starts');
    const bh = this._num('brennerstunden');
    const nh = this._num('netzstunden');
    const res = { starts, bh, nh };
    if (starts && bh) {
      res.perHour = starts / bh;
      res.avgRun = (bh * 60) / starts;
    }
    if (bh && nh) res.duty = (bh / nh) * 100;
    if (starts && nh) { res.perDay = starts / (nh / 24); res.years = nh / 8760; }
    const now = Date.now();
    const ss = this._series('starts');
    const hs = this._series('brennerstunden');
    if (ss.length && starts != null) {
      const s24 = this._valueAt(ss, now - 24 * 3600e3);
      const s7 = this._valueAt(ss, now - 7 * 24 * 3600e3);
      res.starts24 = s24 != null ? starts - s24 : null;
      res.starts7 = s7 != null ? starts - s7 : null;
      const spanDays = Math.max(1 / 24, (now - Math.max(ss[0].t, now - 7 * 24 * 3600e3)) / 86400e3);
      if (res.starts7 != null) res.perDay7 = res.starts7 / spanDays;
      if (hs.length && bh != null && res.starts7) {
        const h7 = this._valueAt(hs, now - 7 * 24 * 3600e3);
        if (h7 != null) { res.hours7 = bh - h7; res.avgRun7 = res.hours7 > 0 ? (res.hours7 * 60) / res.starts7 : null; }
      }
      const buckets = [];
      for (let i = 23; i >= 0; i--) {
        const t1 = now - i * 3600e3, t0 = t1 - 3600e3;
        const v1 = i === 0 ? starts : this._valueAt(ss, t1);
        const v0 = this._valueAt(ss, t0);
        buckets.push({ t: t0, v: v1 != null && v0 != null ? Math.max(0, v1 - v0) : 0 });
      }
      res.buckets = buckets;
    }
    const run = res.avgRun7 != null ? res.avgRun7 : res.avgRun;
    res.run = run;
    res.level = run == null ? 'na' : run >= c.takt_good_min ? 'ok' : run >= c.takt_bad_min ? 'warn' : 'bad';
    return res;
  }

  _hints(an) {
    const c = this._config;
    const h = [];
    const p = this._num('druck');
    if (p != null && p < c.pressure_min) h.push(['bad', `Anlagendruck zu niedrig (${this._fmt(p, 2)} bar) – Heizwasser nachfüllen, sonst droht Störung 107 „Druck HK“`]);
    else if (p != null && p < c.pressure_opt) h.push(['warn', `Anlagendruck ${this._fmt(p, 2)} bar liegt unter dem Sollbereich ${this._fmt(c.pressure_opt, 1)}–${this._fmt(c.pressure_max, 1)} bar`]);
    if (p != null && p > c.pressure_max) h.push(['warn', `Anlagendruck hoch (${this._fmt(p, 2)} bar)`]);
    const stb = this._st('stb');
    if (stb && !/i\.?\s*o|ok|off|aus|normal/i.test(stb)) h.push(['bad', `Sicherheitstemperaturbegrenzer: ${stb}`]);
    const ab = this._num('abgas');
    if (ab != null && ab > c.abgas_warn) h.push(['warn', `Abgastemperatur hoch (${this._fmt(ab, 0)} °C)`]);
    const vl = this._num('kessel'), rl = this._num('ruecklauf'), sp = this._num('soll_spreizung');
    if (vl != null && rl != null && sp != null && this._on('pumpe') && vl - rl > sp + c.spreizung_tolerance)
      h.push(['info', `Spreizung ${this._fmt(vl - rl, 1)} K liegt über Soll ${this._fmt(sp, 0)} K – Pumpe/Durchfluss prüfen`]);
    const ws = this._num('wwsoll');
    if (ws != null && ws <= 15) h.push(['info', `Warmwasser-Soll nur ${this._fmt(ws, 0)} °C – Warmwasser aus oder Frostschutz?`]);
    if (an.level === 'bad') h.push(['bad', `Brenner taktet stark: Ø ${this._fmt(an.run, 1)} min pro Start`]);
    else if (an.level === 'warn') h.push(['warn', `Brenner taktet: Ø ${this._fmt(an.run, 1)} min pro Start`]);
    if (an.perDay7 != null && an.perDay7 > c.starts_day_warn) h.push(['warn', `${this._fmt(an.perDay7, 0)} Brennerstarts pro Tag (7-Tage-Schnitt)`]);
    return h;
  }

  /* ---------------- render ---------------- */
  _signature() {
    const ids = [...Object.values(this._resolved ? this._resolved.map : {}), ...(this._resolved ? this._resolved.params : []),
      this._config.ww_legionella_entity, this._config.starts_today_entity,
      this._config.gas_today, this._config.optimizer_entity, this._config.gas_week, this._config.gas_month, this._config.gas_year, this._config.gas_last];
    return this._tab + '|' + this._histTs + '|' + ids.map((id) => (id && this._hass.states[id] ? this._hass.states[id].state : '')).join('|');
  }

  _update(force) {
    if (!this._hass || !this._config || !this.shadowRoot) return;
    const sig = this._signature();
    if (!force && sig === this._sig) return;
    const ae = this.shadowRoot.activeElement;
    if (ae && /INPUT|SELECT/.test(ae.tagName)) return; // don't disturb editing
    this._sig = sig;
    this._render();
  }

  _render() {
    const c = this._config;
    const th = SURTR_THEMES[c.theme === 'auto' ? 'ha' : c.theme] || SURTR_THEMES.ember;
    const an = this._analysis();
    const tabs = this._tabs();
    if (!tabs.includes(this._tab)) this._tab = tabs[0];
    const labels = { live: 'Live', ww: 'Warmwasser', takt: 'Takt', gas: 'Verbrauch', eff: 'Effizienz', expert: 'Experte' };
    const icons = { live: 'mdi:fire', ww: 'mdi:water-boiler', takt: 'mdi:sine-wave', gas: 'mdi:meter-gas', eff: 'mdi:leaf', expert: 'mdi:tune-vertical' };
    const burner = this._on('brenner');
    const found = this._resolved && Object.keys(this._resolved.map).length;
    let body;
    if (!found) {
      body = `<div class="empty"><ha-icon icon="mdi:fire-alert"></ha-icon><div>Keine Wolf-Entitäten gefunden.<br>Bitte im Editor ein Präfix (z. B. <code>wolf_cgb2_0x3</code>) oder die Entitäten angeben.</div></div>`;
    } else {
      body = { live: () => this._rLive(an), ww: () => this._rWW(), takt: () => this._rTakt(an), gas: () => this._rGas(), eff: () => this._rEff(), expert: () => this._rExpert() }[this._tab]();
    }
    const fw = this._st('firmware');
    const sub = c.subtitle || ['Wolf CGB-2', fw ? 'FW ' + fw : ''].filter(Boolean).join(' · ');
    const mode = this._st('betriebsart');
    const p = this._num('druck');
    const pLvl = p == null ? '' : p < c.pressure_min ? 'bad' : (p < c.pressure_opt || p > c.pressure_max) ? 'warn' : 'ok';
    const hints = c.show_hints && found ? this._hints(an) : [];
    const anim = c.animations ? '' : 'noanim';

    this.shadowRoot.innerHTML = `
      <style>${this._css(th)}</style>
      <ha-card class="${anim} ${burner ? 'burning' : ''}">
        <div class="glow"></div>
        <div class="head">
          ${c.show_logo ? `<div class="logo ${burner ? 'on' : 'off'}" data-more="${this._id('brenner') || ''}">${this._logoSvg()}</div>` : ''}
          <div class="ttl"><div class="t">${this._esc(c.title)}</div><div class="s">${this._esc(sub)}</div></div>
          ${c.show_header_chips && found ? `<div class="chips">
            <span class="chip ${burner ? 'hot' : ''}" data-more="${this._id('brenner') || ''}"><ha-icon icon="${burner ? 'mdi:fire' : 'mdi:fire-off'}"></ha-icon>${burner ? this._fmt(this._num('modulation'), 0) + ' %' : 'Aus'}</span>
            ${mode ? `<span class="chip" data-more="${this._id('betriebsart')}"><ha-icon icon="mdi:radiator"></ha-icon>${this._esc(mode)}</span>` : ''}
            ${p != null ? `<span class="chip ${pLvl}" data-more="${this._id('druck')}"><ha-icon icon="mdi:gauge"></ha-icon>${this._fmt(p, 2)} bar</span>` : ''}
          </div>` : ''}
        </div>
        ${tabs.length > 1 ? `<div class="tabs">${tabs.map((t) => `<button class="tab ${t === this._tab ? 'on' : ''}" data-tab="${t}"><ha-icon icon="${icons[t]}"></ha-icon><span>${labels[t]}</span></button>`).join('')}</div>` : ''}
        ${hints.length && this._tab === 'live' ? `<div class="hints">${hints.map(([l, t]) => `<div class="hint ${l}"><ha-icon icon="${l === 'bad' ? 'mdi:alert-octagon' : l === 'warn' ? 'mdi:alert' : 'mdi:information-outline'}"></ha-icon>${this._esc(t)}</div>`).join('')}</div>` : ''}
        <div class="body">${body}</div>
      </ha-card>`;
    this._bind();
  }

  _bind() {
    const r = this.shadowRoot;
    r.querySelectorAll('[data-tab]').forEach((b) => b.addEventListener('click', () => { this._tab = b.dataset.tab; this._update(true); }));
    r.querySelectorAll('[data-more]').forEach((b) => { if (b.dataset.more) b.addEventListener('click', () => this._more(b.dataset.more)); });
    r.querySelectorAll('[data-set]').forEach((b) => b.addEventListener('click', () => this._setParam(b.dataset.set)));
  }

  async _setParam(id) {
    const el = this.shadowRoot.querySelector(`[data-input="${CSS.escape(id)}"]`);
    if (!el) return;
    const s = this._hass.states[id];
    const name = this._paramName(s);
    const val = el.value;
    if (this._config.expert_confirm && !window.confirm(`${name} auf „${val}${s.attributes.unit_of_measurement ? ' ' + s.attributes.unit_of_measurement : ''}“ setzen?\n\nDer Wert wird direkt in die Therme geschrieben.`)) return;
    try {
      if (id.startsWith('number.')) await this._hass.callService('number', 'set_value', { entity_id: id, value: Number(val) });
      else await this._hass.callService('select', 'select_option', { entity_id: id, option: val });
    } catch (e) { window.alert('Fehler: ' + (e.message || e)); }
    el.blur();
    this._update(true);
  }

  _paramName(s) {
    if (!s) return '';
    let n = s.attributes.friendly_name || s.entity_id;
    return n.replace(/^Wolf\s+CGB-?2\s+/i, '');
  }

  /* ---------------- tab: live ---------------- */
  _rLive(an) {
    const c = this._config;
    const vl = this._num('kessel'), soll = this._num('kesselsoll'), rl = this._num('ruecklauf');
    const mod = this._num('modulation'), pd = this._num('pumpe_drehzahl'), ab = this._num('abgas'), at = this._num('aussen');
    const sp = vl != null && rl != null ? vl - rl : null;
    const spSoll = this._num('soll_spreizung');
    const tile = (icon, label, val, unit, sub, key, cls = '') => `
      <div class="tile ${cls}" data-more="${key ? this._id(key) || '' : ''}">
        <div class="tl"><ha-icon icon="${icon}"></ha-icon>${label}</div>
        <div class="tv">${val}<small>${unit}</small></div>
        ${sub ? `<div class="ts">${sub}</div>` : ''}
      </div>`;
    const tiles = [
      tile('mdi:thermometer-chevron-up', 'Vorlauf', this._fmt(vl), '°C', soll != null ? `Soll ${this._fmt(soll, 0)} °C` : '', 'kessel', 'hot'),
      tile('mdi:thermometer-chevron-down', 'Rücklauf', this._fmt(rl), '°C', '', 'ruecklauf', 'cold'),
      tile('mdi:arrow-expand-vertical', 'Spreizung', this._fmt(sp), 'K', spSoll != null ? `Soll ${this._fmt(spSoll, 0)} K` : '', null),
      tile('mdi:fire', 'Modulation', this._fmt(mod, 0), '%', this._bar(mod, 100), 'modulation'),
      tile('mdi:pump', 'Pumpe', this._on('pumpe') ? this._fmt(pd, 0) : 'Aus', this._on('pumpe') ? '%' : '', this._bar(this._on('pumpe') ? pd : 0, 100), 'pumpe_drehzahl'),
      tile('mdi:smoke', 'Abgas', this._fmt(ab, 0), '°C', '', 'abgas', ab != null && ab > c.abgas_warn ? 'warnv' : ''),
      at != null ? tile('mdi:home-thermometer-outline', 'Außen', this._fmt(at), '°C', '', 'aussen') : '',
    ].join('');
    return `
      <div class="live">
        <div class="scene">${this._boilerSvg()}</div>
        <div class="tiles">${tiles}</div>
      </div>
      ${this._pressureBar()}
      ${c.show_chart ? this._chartBlock() : ''}`;
  }

  _bar(v, max) {
    const pct = v == null ? 0 : Math.max(0, Math.min(100, (v / max) * 100));
    return `<div class="bar"><i style="width:${pct}%"></i></div>`;
  }

  _pressureBar() {
    const c = this._config;
    const p = this._num('druck');
    if (p == null) return '';
    const sc = Number(c.pressure_scale) || 3;
    const x = (v) => Math.max(0, Math.min(100, (v / sc) * 100));
    const lvl = p < c.pressure_min ? 'bad' : (p < c.pressure_opt || p > c.pressure_max) ? 'warn' : 'ok';
    return `<div class="pressure" data-more="${this._id('druck')}">
      <div class="pl"><ha-icon icon="mdi:gauge"></ha-icon>Anlagendruck<b class="${lvl}">${this._fmt(p, 2)} bar</b></div>
      <div class="pt"><span class="pz w" style="left:${x(c.pressure_min)}%;width:${x(c.pressure_opt) - x(c.pressure_min)}%"></span><span class="pz" style="left:${x(c.pressure_opt)}%;width:${x(c.pressure_max) - x(c.pressure_opt)}%"></span><span class="pn ${lvl}" style="left:${x(p)}%"></span></div>
      <div class="ps">${[0, c.pressure_min, c.pressure_opt, c.pressure_max, sc].map((v) => `<span style="left:${x(v)}%">${this._fmt(v, 1)}</span>`).join('')}</div>
    </div>`;
  }

  _logoSvg() {
    return `<svg viewBox="0 0 256 256">
      <defs>
        <radialGradient id="lgbg" cx="50%" cy="80%" r="85%"><stop offset="0" stop-color="#5a1a06"/><stop offset=".55" stop-color="#1f0904"/><stop offset="1" stop-color="#0c0503"/></radialGradient>
        <linearGradient id="lgfo" x1="0" y1="1" x2="0" y2="0"><stop offset="0" stop-color="#ff3b00"/><stop offset=".5" stop-color="#ff7a1a"/><stop offset="1" stop-color="#e53935"/></linearGradient>
        <linearGradient id="lgfm" x1="0" y1="1" x2="0" y2="0"><stop offset="0" stop-color="#ffb020"/><stop offset="1" stop-color="#ff5a1f"/></linearGradient>
        <linearGradient id="lgfi" x1="0" y1="1" x2="0" y2="0"><stop offset="0" stop-color="#fffbe6"/><stop offset=".6" stop-color="#ffe08a"/><stop offset="1" stop-color="#ffb020"/></linearGradient>
        <linearGradient id="lgbl" x1="0" x2="1"><stop offset="0" stop-color="#fff3d6"/><stop offset=".5" stop-color="#fff"/><stop offset="1" stop-color="#ffd27a"/></linearGradient>
        <filter id="lggl" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="9"/></filter>
      </defs>
      <rect width="256" height="256" rx="56" fill="url(#lgbg)"/>
      <rect x="3" y="3" width="250" height="250" rx="53" fill="none" stroke="#ff7a1a33" stroke-width="2"/>
      <ellipse class="lg-glow" cx="128" cy="200" rx="70" ry="22" fill="#ff5a1f" opacity=".45" filter="url(#lggl)"/>
      <g class="lg-fl">
        <path fill="url(#lgfo)" d="M128 218 C78 218 58 182 70 146 C78 122 96 112 98 86 C112 100 116 116 114 130 C124 110 126 78 140 40 C152 74 176 96 186 128 C196 160 182 218 128 218 Z"/>
        <path class="lg-fl2" fill="url(#lgfm)" d="M128 214 C96 214 84 188 92 162 C98 144 110 138 112 120 C120 130 122 140 120 150 C130 132 134 110 142 86 C152 112 166 130 170 152 C176 186 160 214 128 214 Z"/>
        <path class="lg-fl3" fill="url(#lgfi)" d="M128 210 C110 210 102 194 108 178 C112 168 120 162 122 150 C128 158 130 166 128 174 C136 164 140 152 142 138 C150 156 156 170 154 184 C152 200 142 210 128 210 Z"/>
      </g>
      <g class="lg-sg" filter="url(#lggl)" opacity=".8"><path d="M128 30 L136 52 L136 178 L120 178 L120 52 Z" fill="#ffd27a"/></g>
      <path d="M128 28 L135 50 L135 176 L121 176 L121 50 Z" fill="url(#lgbl)"/>
      <path d="M128 36 L128 172" stroke="#ff9a3c" stroke-width="2" opacity=".7"/>
      <rect x="98" y="176" width="60" height="10" rx="4" fill="#2a1208" stroke="#ffb020" stroke-width="2.5"/>
      <rect x="122" y="186" width="12" height="24" rx="3" fill="#2a1208" stroke="#ffb020" stroke-width="2"/>
      <circle cx="128" cy="216" r="7" fill="#ffb020"/>
    </svg>`;
  }

  _flameSvg(mod, cls = '') {
    const s = mod > 0 ? 0.35 + 0.65 * Math.min(100, mod) / 100 : 0;
    return `<svg class="flame ${cls}" viewBox="-30 -60 60 64">
      <defs>
        <radialGradient id="fo${cls}" cx="50%" cy="85%" r="80%"><stop offset="0" stop-color="var(--s-b)"/><stop offset=".55" stop-color="var(--s-a)"/><stop offset="1" stop-color="var(--s-c)"/></radialGradient>
        <radialGradient id="fi${cls}" cx="50%" cy="90%" r="70%"><stop offset="0" stop-color="#fff"/><stop offset=".4" stop-color="#fff3b0"/><stop offset="1" stop-color="var(--s-b)"/></radialGradient>
      </defs>
      ${s ? `<g transform="scale(${s.toFixed(3)})"><g class="flk">
        <path fill="url(#fo${cls})" d="M0,0 C-18,0 -22,-18 -12,-32 C-8,-38 -6,-44 -2,-56 C2,-44 10,-38 14,-28 C20,-14 16,0 0,0 Z"/>
        <path class="flk2" fill="url(#fi${cls})" d="M0,0 C-9,0 -11,-10 -6,-18 C-3,-23 -1,-27 0,-34 C3,-26 8,-21 8,-12 C9,-4 6,0 0,0 Z"/>
      </g></g>` : `<g opacity=".45"><path fill="none" stroke="currentColor" stroke-width="2" d="M0,0 C-12,0 -14,-12 -8,-21 C-5,-25 -3,-29 -1,-36 C2,-29 7,-25 9,-18 C13,-9 10,0 0,0 Z"/></g>`}
    </svg>`;
  }

  _boilerSvg() {
    const burner = this._on('brenner');
    const pump = this._on('pumpe');
    const mod = burner ? (this._num('modulation') || 20) : 0;
    const ventil = (this._st('ventil') || '').toLowerCase();
    const wwMode = /warm|ww|speicher/.test(ventil);
    const vl = this._num('kessel'), rl = this._num('ruecklauf'), ww = this._num('ww');
    const s = mod > 0 ? 0.35 + 0.6 * Math.min(100, mod) / 100 : 0;
    const flow = pump || burner ? 'flow' : '';
    return `<svg viewBox="0 0 260 210" class="boiler">
      <defs>
        <linearGradient id="bod" x1="0" x2="1"><stop offset="0" stop-color="#3a3f47"/><stop offset=".5" stop-color="#5b616b"/><stop offset="1" stop-color="#2c3036"/></linearGradient>
        <radialGradient id="win" cx="50%" cy="75%" r="65%"><stop offset="0" stop-color="${burner ? 'var(--s-a)' : '#222'}" stop-opacity="${burner ? 0.55 : 1}"/><stop offset="1" stop-color="#0b0b0d"/></radialGradient>
        <radialGradient id="bfo" cx="50%" cy="85%" r="80%"><stop offset="0" stop-color="var(--s-b)"/><stop offset=".55" stop-color="var(--s-a)"/><stop offset="1" stop-color="var(--s-c)"/></radialGradient>
        <radialGradient id="bfi" cx="50%" cy="90%" r="70%"><stop offset="0" stop-color="#fff"/><stop offset=".4" stop-color="#fff3b0"/><stop offset="1" stop-color="var(--s-b)"/></radialGradient>
        <filter id="blur"><feGaussianBlur stdDeviation="6"/></filter>
      </defs>
      <!-- pipes -->
      <path d="M118 46 H250" class="pipe hot ${flow} ${wwMode ? 'dim' : ''}"/>
      <path d="M150 46 V18 H250" class="pipe hot ${flow} ${wwMode ? '' : 'dim'}"/>
      <path d="M250 168 H118" class="pipe cold ${flow}"/>
      <!-- 3-way valve -->
      <g transform="translate(150 46)" data-more="${this._id('ventil') || ''}" class="click">
        <rect x="-9" y="-9" width="18" height="18" rx="3" transform="rotate(45)" fill="#2c3036" stroke="var(--s-a)" stroke-width="2"/>
        <circle r="3.5" fill="${wwMode ? '#4fc3f7' : 'var(--s-a)'}"/>
      </g>
      <text x="252" y="40" class="lbl" text-anchor="end">Heizung</text>
      <text x="252" y="12" class="lbl" text-anchor="end">Warmwasser</text>
      <!-- pump -->
      <g transform="translate(205 168)" data-more="${this._id('pumpe') || ''}" class="click">
        <circle r="13" fill="#2c3036" stroke="${pump ? '#4fc3f7' : '#666'}" stroke-width="2.5"/>
        <g class="${pump ? 'spin' : ''}"><path d="M0 -8 L3 0 L0 8 L-3 0 Z M-8 0 L0 -3 L8 0 L0 3 Z" fill="${pump ? '#4fc3f7' : '#777'}"/></g>
      </g>
      <!-- boiler -->
      <rect x="20" y="16" width="100" height="178" rx="12" fill="url(#bod)" stroke="#1d2024" stroke-width="2"/>
      <rect x="30" y="26" width="80" height="26" rx="5" fill="#101215" stroke="#000" />
      <text x="70" y="44" class="lcd" text-anchor="middle">${this._fmt(vl, 1)}°</text>
      ${burner ? `<circle cx="70" cy="118" r="40" fill="var(--s-a)" opacity="${0.15 + mod / 250}" filter="url(#blur)" class="pulse"/>` : ''}
      <circle cx="70" cy="118" r="32" fill="url(#win)" stroke="#15171a" stroke-width="4"/>
      ${s ? `<g transform="translate(70 144) scale(${s.toFixed(3)})"><g class="flk">
        <path fill="url(#bfo)" d="M0,0 C-18,0 -22,-18 -12,-32 C-8,-38 -6,-44 -2,-56 C2,-44 10,-38 14,-28 C20,-14 16,0 0,0 Z"/>
        <path class="flk2" fill="url(#bfi)" d="M0,0 C-9,0 -11,-10 -6,-18 C-3,-23 -1,-27 0,-34 C3,-26 8,-21 8,-12 C9,-4 6,0 0,0 Z"/>
      </g></g>` : ''}
      <rect x="44" y="146" width="52" height="4" rx="2" fill="#777"/>
      <text x="70" y="180" class="brand" text-anchor="middle">${burner ? this._fmt(mod, 0) + ' %' : 'Standby'}</text>
      <!-- temps on pipes -->
      <text x="200" y="${wwMode ? 62 : 62}" class="tval hot" text-anchor="middle">${this._fmt(vl, 1)} °C</text>
      <text x="160" y="188" class="tval cold" text-anchor="middle">${this._fmt(rl, 1)} °C</text>
      ${ww != null ? `<text x="200" y="32" class="tval ww" text-anchor="middle">WW ${this._fmt(ww, 0)} °C</text>` : ''}
    </svg>`;
  }

  /* ---------------- chart ---------------- */
  _chartBlock() {
    const hours = Number(this._config.history_hours) || 24;
    const lines = [
      { k: 'kessel', color: 'var(--s-a)', label: 'Vorlauf' },
      { k: 'ruecklauf', color: '#4fc3f7', label: 'Rücklauf' },
      { k: 'ww', color: '#b39ddb', label: 'Warmwasser' },
    ].map((l) => ({ ...l, pts: this._series(l.k) })).filter((l) => l.pts.length);
    const mod = this._series('modulation');
    if (!lines.length && !mod.length) return this._hist ? '' : '<div class="chart loading">Verlauf wird geladen …</div>';
    return `<div class="chart">
      <div class="legend">${lines.map((l) => `<span><i style="background:${l.color}"></i>${l.label}</span>`).join('')}${mod.length ? '<span><i class="modl"></i>Modulation</span>' : ''}<em>${hours} h</em></div>
      ${this._lineChart(lines, mod, hours)}
    </div>`;
  }

  _lineChart(lines, mod, hours, H = 110) {
    const W = 600, now = Date.now(), t0 = now - hours * 3600e3;
    let min = Infinity, max = -Infinity;
    lines.forEach((l) => l.pts.forEach((p) => { if (p.t >= t0 - 3600e3) { min = Math.min(min, p.v); max = Math.max(max, p.v); } }));
    if (!isFinite(min)) { min = 0; max = 1; }
    const pad = Math.max(2, (max - min) * 0.1); min = Math.floor(min - pad); max = Math.ceil(max + pad);
    const x = (t) => ((Math.max(t, t0) - t0) / (now - t0)) * W;
    const y = (v) => H - ((v - min) / (max - min)) * H;
    const step = (pts, fy) => {
      if (!pts.length) return '';
      let d = '', last = null;
      for (const p of pts) {
        const px = x(p.t).toFixed(1), py = fy(p.v).toFixed(1);
        d += d ? ` H${px} V${py}` : `M${px} ${py}`;
        last = py;
      }
      return d + ` H${W}`;
    };
    const ym = (v) => H - (Math.min(100, v) / 100) * H * 0.6;
    const modPath = mod.length ? step(mod, ym) + ` V${H} H0 V${ym(this._valueAt(mod, t0) || 0).toFixed(1)} Z` : '';
    const grid = [0.25, 0.5, 0.75].map((f) => `<line x1="0" x2="${W}" y1="${H * f}" y2="${H * f}" class="grid"/>`).join('');
    return `<div class="lc"><svg viewBox="0 0 ${W} ${H}" preserveAspectRatio="none">
        ${grid}
        ${modPath ? `<path d="${modPath}" class="moda"/>` : ''}
        ${lines.map((l) => `<path d="${step(l.pts, y)}" fill="none" stroke="${l.color}" stroke-width="2" vector-effect="non-scaling-stroke" stroke-linejoin="round"/>`).join('')}
      </svg><span class="ymax">${max}°</span><span class="ymin">${min}°</span></div>`;
  }

  /* ---------------- tab: warm water ---------------- */
  _rWW() {
    const c = this._config;
    const ww = this._num('ww'), soll = this._num('wwsoll');
    const status = this._st('ww_status');
    const ventil = this._st('ventil');
    const charging = /warm|ww|speicher/i.test(ventil || '');
    const legId = c.ww_legionella_entity;
    let leg = '';
    if (legId && this._hass.states[legId]) {
      const st = this._hass.states[legId];
      let t = Date.parse(st.state);
      if (isNaN(t) && st.attributes.timestamp) t = st.attributes.timestamp * 1000;
      if (isNaN(t)) t = Date.parse(st.last_changed);
      const days = (Date.now() - t) / 86400e3;
      const ok = days <= c.ww_legionella_days;
      const d0 = new Date(); d0.setHours(0, 0, 0, 0);
      const dt = new Date(t); dt.setHours(0, 0, 0, 0);
      const cal = Math.round((d0 - dt) / 86400e3);
      const ago = isNaN(cal) ? ['–', ''] : cal <= 0 ? ['heute', ''] : cal === 1 ? ['gestern', ''] : ['vor ' + cal, 'Tagen'];
      leg = `<div class="tile ${ok ? 'okv' : 'warnv'}" data-more="${legId}">
        <div class="tl"><ha-icon icon="mdi:bacteria-outline"></ha-icon>≥ ${c.ww_legionella_temp} °C (Legionellen)</div>
        <div class="tv">${ago[0]}<small>${ago[1]}</small></div>
        <div class="ts">${isNaN(t) ? '' : new Date(t).toLocaleString('de-DE', { dateStyle: 'medium', timeStyle: 'short' })}</div></div>`;
    }
    const max = Math.max(70, (soll || 0) + 10, (ww || 0) + 5);
    const pct = ww == null ? 0 : Math.min(1, ww / max);
    const sp = soll == null ? null : Math.min(1, soll / max);
    // tank
    const tank = `<svg viewBox="-36 0 192 190" class="tank" data-more="${this._id('ww') || ''}">
      <defs><linearGradient id="wwg" x1="0" y1="1" x2="0" y2="0"><stop offset="0" stop-color="#1e88e5"/><stop offset=".6" stop-color="#ab47bc"/><stop offset="1" stop-color="var(--s-a)"/></linearGradient>
      <clipPath id="tc"><rect x="22" y="14" width="76" height="162" rx="30"/></clipPath></defs>
      <rect x="22" y="14" width="76" height="162" rx="30" fill="#14171b" stroke="#3a3f47" stroke-width="4"/>
      <g clip-path="url(#tc)"><rect x="22" y="${14 + 162 * (1 - pct)}" width="76" height="${162 * pct}" fill="url(#wwg)" class="${charging ? 'pulse' : ''}"/>
      ${charging ? '<g class="bubbles"><circle cx="45" cy="160" r="3"/><circle cx="70" cy="170" r="2"/><circle cx="85" cy="150" r="2.5"/></g>' : ''}</g>
      ${sp != null ? `<line x1="16" x2="108" y1="${14 + 162 * (1 - sp)}" y2="${14 + 162 * (1 - sp)}" stroke="var(--s-b)" stroke-width="1.5" stroke-dasharray="4 3"/><text x="112" y="${18 + 162 * (1 - sp)}" class="slbl">Soll ${this._fmt(soll, 0)}°</text>` : ''}
      <text x="60" y="100" class="big" text-anchor="middle">${this._fmt(ww, 0)}°</text>
    </svg>`;
    const lines = [{ k: 'ww', color: '#b39ddb', label: 'Warmwasser', pts: this._series('ww') }].filter((l) => l.pts.length);
    return `<div class="ww">
        <div class="tankwrap">${tank}</div>
        <div class="tiles">
          <div class="tile" data-more="${this._id('ww') || ''}"><div class="tl"><ha-icon icon="mdi:thermometer-water"></ha-icon>Ist</div><div class="tv">${this._fmt(ww, 1)}<small>°C</small></div></div>
          <div class="tile" data-more="${this._id('wwsoll') || ''}"><div class="tl"><ha-icon icon="mdi:target"></ha-icon>Soll</div><div class="tv">${this._fmt(soll, 0)}<small>°C</small></div>${soll != null && soll <= 15 ? '<div class="ts">Warmwasser aus / Frostschutz?</div>' : ''}</div>
          <div class="tile ${charging ? 'hot' : ''}" data-more="${this._id('ventil') || ''}"><div class="tl"><ha-icon icon="mdi:valve"></ha-icon>3-Wege-Ventil</div><div class="tv sm">${this._esc(ventil || '–')}</div><div class="ts">${charging ? 'Speicherladung aktiv' : ''}</div></div>
          ${status != null ? `<div class="tile" data-more="${this._id('ww_status')}"><div class="tl"><ha-icon icon="mdi:information-outline"></ha-icon>Status BM-2</div><div class="tv sm">${this._esc(status)}</div></div>` : ''}
          ${leg}
        </div>
      </div>
      ${c.show_chart && lines.length ? `<div class="chart"><div class="legend"><span><i style="background:#b39ddb"></i>Warmwasser</span><em>${c.history_hours} h</em></div>${this._lineChart(lines, [], Number(c.history_hours) || 24, 90)}</div>` : ''}`;
  }

  /* ---------------- tab: cycles ---------------- */
  _rTakt(an) {
    const c = this._config;
    const lvlTxt = { ok: 'Ruhiger Lauf', warn: 'Taktet', bad: 'Taktet stark', na: 'Keine Daten' }[an.level];
    const runPct = an.run == null ? 0 : Math.min(1, an.run / (c.takt_good_min * 2));
    const R = 52, C = 2 * Math.PI * R;
    const gauge = `<svg viewBox="0 0 140 140" class="gauge ${an.level}">
      <circle cx="70" cy="70" r="${R}" class="gbg"/>
      <circle cx="70" cy="70" r="${R}" class="gfg" stroke-dasharray="${(C * 0.75 * runPct).toFixed(1)} ${C.toFixed(1)}" transform="rotate(135 70 70)"/>
      <text x="70" y="68" class="big" text-anchor="middle">${this._fmt(an.run, 1)}</text>
      <text x="70" y="86" class="lbl" text-anchor="middle">min / Start</text>
      <text x="70" y="118" class="lvl" text-anchor="middle">${lvlTxt}</text>
    </svg>`;
    const t = (icon, label, val, unit, sub, key) => `<div class="tile" data-more="${key ? this._id(key) || '' : ''}"><div class="tl"><ha-icon icon="${icon}"></ha-icon>${label}</div><div class="tv">${val}<small>${unit}</small></div>${sub ? `<div class="ts">${sub}</div>` : ''}</div>`;
    const todayId = c.starts_today_entity;
    const today = todayId ? this._numId(todayId) : null;
    const tiles = [
      todayId ? t('mdi:counter', 'Starts heute', this._fmt(today, 0), '', '', null) : '',
      t('mdi:clock-fast', 'Starts 24 h', this._fmt(an.starts24, 0), '', '', 'starts'),
      t('mdi:calendar-week', 'Starts 7 Tage', this._fmt(an.starts7, 0), '', an.perDay7 != null ? `Ø ${this._fmt(an.perDay7, 0)} / Tag` : '', 'starts'),
      t('mdi:timer-outline', 'Ø Laufzeit 7 Tage', this._fmt(an.avgRun7, 1), 'min', an.hours7 != null ? `${this._fmt(an.hours7, 1)} h Brenner` : '', 'brennerstunden'),
      t('mdi:fire-circle', 'Brennerstarts gesamt', this._fmt(an.starts, 0), '', an.perHour != null ? `${this._fmt(an.perHour, 1)} pro Brennerstunde` : '', 'starts'),
      t('mdi:timer-sand', 'Ø Laufzeit gesamt', this._fmt(an.avgRun, 1), 'min', an.perDay != null ? `Ø ${this._fmt(an.perDay, 0)} Starts / Tag` : '', 'brennerstunden'),
      t('mdi:chart-donut', 'Brenneranteil', this._fmt(an.duty, 0), '%', an.bh != null ? `${this._fmt(an.bh, 0)} h von ${this._fmt(an.nh, 0)} h` : '', 'netzstunden'),
      an.years != null ? t('mdi:calendar-clock', 'Betriebsjahre', this._fmt(an.years, 1), 'J', this._num('netzstarts') != null ? `${this._fmt(this._num('netzstarts'), 0)} Netz-Starts` : '', 'netzstunden') : '',
    ].join('');
    let bars = '';
    if (an.buckets) {
      const mx = Math.max(1, ...an.buckets.map((b) => b.v));
      bars = `<div class="chart"><div class="legend"><span><i style="background:var(--s-a)"></i>Brennerstarts je Stunde</span><em>24 h</em></div>
        <div class="bars">${an.buckets.map((b) => `<div class="b" title="${new Date(b.t).getHours()}:00 – ${b.v} Starts"><i style="height:${(b.v / mx) * 100}%" class="${b.v >= 4 ? 'bad' : b.v >= 2 ? 'warn' : ''}"></i><span>${b.v || ''}</span></div>`).join('')}</div>
        <div class="bx"><span>-24 h</span><span>-12 h</span><span>jetzt</span></div></div>`;
    }
    const pr = ['taktsperre', 'hyst_laufzeit', 'schaltdiff', 'leistung_hz', 'leistung_min', 'leistung_ww', 'pumpen_typ', 'pumpe_min', 'pumpe_max', 'soll_spreizung']
      .filter((k) => this._st(k) != null)
      .map((k) => { const v = this._num(k); const hg = surtrHG(this._id(k));
        return `<div class="prow" data-more="${this._id(k)}"><span>${hg ? `<em class="hg">${hg}</em>` : ''}${SURTR_ROLES[k].l}</span><b>${v == null ? this._esc(this._st(k)) : this._fmt(v, 0) + ' ' + this._esc(this._unit(k))}</b></div>`; }).join('');
    return `<div class="takt"><div class="gwrap">${gauge}</div><div class="tiles">${tiles}</div></div>
      ${bars}
      ${pr ? `<div class="params"><div class="ph"><ha-icon icon="mdi:tune"></ha-icon>Takt-relevante Parameter</div>${pr}
        <div class="tip">Kurze Läufe entstehen meist, wenn der Brenner schon mit kleinster Leistung (HG02) mehr Wärme liefert, als das Haus abnimmt, oder wenn zu wenig Wasser fließt (HG16/HG37, geschlossene Thermostatventile). Immer nur einen Wert ändern und einige Tage im Reiter Effizienz vergleichen.</div></div>` : ''}`;
  }

  /* ---------------- tab: gas ---------------- */
  _rGas() {
    const c = this._config;
    const slots = [['gas_today', 'Heute', 'mdi:calendar-today'], ['gas_last', 'Letzte Periode', 'mdi:history'], ['gas_week', 'Woche', 'mdi:calendar-week'],
      ['gas_month', 'Monat', 'mdi:calendar-month'], ['gas_year', 'Jahr', 'mdi:calendar']].filter(([k]) => c[k]);
    if (!slots.length) {
      return `<div class="empty"><ha-icon icon="mdi:meter-gas-outline"></ha-icon><div>Noch keine Verbrauchs-Entitäten konfiguriert.<br>Im Editor unter <b>Verbrauch</b> z. B. deinen Gaszähler-Helfer (Tagesdifferenz) eintragen.</div></div>`;
    }
    const tiles = slots.map(([k, label, icon]) => {
      const st = this._hass.states[c[k]];
      const v = this._numId(c[k]);
      const unit = (st && st.attributes.unit_of_measurement) || '';
      let kwh = null;
      if (v != null) kwh = /kwh/i.test(unit) ? v : /m³|m3/i.test(unit) ? v * c.gas_unit_kwh_factor : null;
      const cost = kwh != null && c.gas_price ? kwh * c.gas_price : null;
      return `<div class="tile" data-more="${c[k]}"><div class="tl"><ha-icon icon="${icon}"></ha-icon>${label}</div>
        <div class="tv">${this._fmt(v, 2)}<small>${this._esc(unit)}</small></div>
        <div class="ts">${kwh != null && !/kwh/i.test(unit) ? `≈ ${this._fmt(kwh, 0)} kWh` : ''}${cost != null ? ` · ${this._fmt(cost, 2)} ${this._esc(c.currency)}` : ''}</div></div>`;
    }).join('');
    // efficiency: gas per burner hour today if possible
    const at = this._num('aussen');
    return `<div class="tiles gas">${tiles}</div>
      ${at != null ? `<div class="tip">Außentemperatur aktuell ${this._fmt(at, 1)} °C – je kälter, desto höher der Tagesverbrauch.</div>` : ''}`;
  }

  /* ---------------- tab: efficiency ---------------- */
  _rEff() {
    const c = this._config;
    const st = this._hass.states[c.optimizer_entity];
    if (!st) {
      return `<div class="empty"><ha-icon icon="mdi:leaf-off"></ha-icon><div><b>Surtr Optimizer</b> ist nicht installiert.<br>
        Die Integration misst Takt, Brennwertanteil und Verbrauch pro Gradtag:
        <a href="https://github.com/muhkuh666/Surtr-Optimizer" target="_blank">github.com/muhkuh666/Surtr-Optimizer</a></div></div>`;
    }
    const a = st.attributes || {};
    const r7 = a.rolling_7d || {}, r30 = a.rolling_30d || {}, td = a.today || {};
    const hist = (a.history || []).slice(-(Number(c.eff_days) || 30));
    const score = parseFloat(st.state);
    const lvl = isNaN(score) ? 'na' : score >= 75 ? 'ok' : score >= 50 ? 'warn' : 'bad';
    const R = 52, C = 2 * Math.PI * R;
    const gauge = `<svg viewBox="0 0 140 140" class="gauge ${lvl}" data-more="${c.optimizer_entity}">
      <circle cx="70" cy="70" r="${R}" class="gbg"/>
      <circle cx="70" cy="70" r="${R}" class="gfg" stroke-dasharray="${(C * 0.75 * (isNaN(score) ? 0 : score / 100)).toFixed(1)} ${C.toFixed(1)}" transform="rotate(135 70 70)"/>
      <text x="70" y="72" class="big" text-anchor="middle">${isNaN(score) ? '–' : Math.round(score)}</text>
      <text x="70" y="88" class="lbl" text-anchor="middle">Effizienz-Score</text>
      <text x="70" y="118" class="lvl" text-anchor="middle">${{ ok: 'Effizient', warn: 'Luft nach oben', bad: 'Ineffizient', na: 'Sammelt Daten' }[lvl]}</text></svg>`;
    // trend vs 30 days: lower is better for kwh/dd & starts, higher for run & cond
    const trend = (v7, v30, better) => {
      if (v7 == null || v30 == null || !r30.days || r30.days <= (r7.days || 0)) return '';
      const d = v30 ? (v7 - v30) / Math.abs(v30) * 100 : 0;
      if (Math.abs(d) < 3) return '<span class="tr flat">→</span>';
      const good = better === 'up' ? d > 0 : d < 0;
      return `<span class="tr ${good ? 'up' : 'down'}">${d > 0 ? '▲' : '▼'} ${this._fmt(Math.abs(d), 0)} %</span>`;
    };
    const t = (icon, label, val, unit, sub) => `<div class="tile"><div class="tl"><ha-icon icon="${icon}"></ha-icon>${label}</div><div class="tv">${val}<small>${unit}</small></div>${sub ? `<div class="ts">${sub}</div>` : ''}</div>`;
    const tiles = [
      t('mdi:chart-bell-curve', 'kWh pro Gradtag', this._fmt(r7.kwh_per_dd, 2), 'kWh/Kd', `7 Tage ${trend(r7.kwh_per_dd, r30.kwh_per_dd, 'down')}`),
      t('mdi:timer-outline', 'Ø Laufzeit', this._fmt(r7.avg_run_min, 1), 'min', `7 Tage ${trend(r7.avg_run_min, r30.avg_run_min, 'up')}`),
      t('mdi:counter', 'Starts / Tag', this._fmt(r7.starts_per_day, 0), '', `7 Tage ${trend(r7.starts_per_day, r30.starts_per_day, 'down')}`),
      t('mdi:water-percent', 'Brennwertanteil', this._fmt(r7.cond_share, 0), '%', `7 Tage ${trend(r7.cond_share, r30.cond_share, 'up')}`),
      t('mdi:meter-gas', 'Energie', this._fmt(r7.kwh, 0), 'kWh', `7 Tage · ${this._fmt(r7.degree_days, 0)} Kd`),
      t('mdi:water-boiler', 'Warmwasser-Starts', this._fmt(r7.ww_start_share, 0), '%', `heute ${td.starts_ww ?? '–'} WW / ${td.starts_hz ?? '–'} HZ`),
    ].join('');
    const barRow = (key, label, unit, color, dec, better) => {
      const vals = hist.map((h) => h[key]).filter((v) => v != null);
      if (!vals.length) return '';
      const mx = Math.max(...vals) || 1;
      const avg = vals.reduce((x, y) => x + y, 0) / vals.length;
      return `<div class="chart"><div class="legend"><span><i style="background:${color}"></i>${label}</span><em>Ø ${this._fmt(avg, dec)} ${unit}</em></div>
        <div class="bars">${hist.map((h) => {
          const v = h[key];
          const cls = v == null ? '' : (better === 'down' ? v > avg * 1.15 : v < avg * 0.85) ? 'bad' : '';
          return `<div class="b" title="${h.day}: ${v == null ? '–' : this._fmt(v, dec) + ' ' + unit}${h.ta_mean != null ? ' · Ø ' + this._fmt(h.ta_mean, 1) + ' °C' : ''}"><i class="${cls}" style="height:${v == null ? 0 : (v / mx) * 100}%;${cls ? '' : `background:${color}`}"></i></div>`;
        }).join('')}</div>
        <div class="bx"><span>${hist[0] ? hist[0].day.slice(5) : ''}</span><span>${hist.length} Tage</span><span>${hist.length ? hist[hist.length - 1].day.slice(5) : ''}</span></div></div>`;
    };
    const charts = hist.length
      ? barRow('kwh_per_dd', 'kWh pro Gradtag', 'kWh/Kd', 'linear-gradient(0deg,#2e7d32,#9ccc65)', 2, 'down') +
        barRow('avg_run_min', 'Ø Laufzeit pro Start', 'min', 'linear-gradient(0deg,var(--s-c),var(--s-a))', 1, 'up') +
        barRow('cond_share', 'Brennwertanteil', '%', 'linear-gradient(0deg,#0277bd,#4fc3f7)', 0, 'up')
      : `<div class="tip"><ha-icon icon="mdi:progress-clock"></ha-icon> Der Verlauf erscheint nach dem ersten vollständigen Tag. Aussagekräftig wird er nach etwa 7 Tagen.</div>`;
    return `<div class="takt"><div class="gwrap">${gauge}</div><div class="tiles">${tiles}</div></div>${charts}`;
  }

  /* ---------------- tab: expert ---------------- */
  _rExpert() {
    const c = this._config;
    const params = this._resolved ? this._resolved.params : [];
    const info = ['firmware', 'gasart', 'io', 'brennerstatus', 'stb', 'netzstarts']
      .map((k) => [k, this._st(k)]).filter(([k, v]) => v != null || !c.hide_unknown)
      .map(([k, v]) => `<div class="prow" data-more="${this._id(k) || ''}"><span>${SURTR_ROLES[k].l}</span><b>${this._esc(v == null ? 'Unbekannt' : v)}</b></div>`).join('');
    if (!params.length) return `<div class="empty"><ha-icon icon="mdi:tune-vertical"></ha-icon><div>Keine Parameter (number/select) gefunden.</div></div>`;
    const groups = {};
    for (const id of params) {
      const s = this._hass.states[id];
      if (!s) continue;
      if (c.hide_unknown && SURTR_UNKNOWN.includes(String(s.state).toLowerCase())) continue;
      (groups[surtrParamGroup(id)] = groups[surtrParamGroup(id)] || []).push(s);
    }
    const hgn = (s) => parseInt((surtrHG(s.entity_id) || 'HG99').slice(2), 10);
    Object.values(groups).forEach((g) => g.sort((a, b) => hgn(a) - hgn(b)));
    const order = ['Brenner', 'Kessel', 'Pumpen', 'Warmwasser', 'System'];
    const row = (s) => {
      const id = s.entity_id;
      const hg = surtrHG(id);
      const name = (hg ? `<em class="hg">${hg}</em>` : '') + this._esc(this._paramName(s));
      const unit = this._esc(s.attributes.unit_of_measurement || '');
      if (!c.expert_edit) return `<div class="prow" data-more="${id}"><span>${name}</span><b>${this._esc(s.state)} ${unit}</b></div>`;
      let input;
      if (id.startsWith('select.')) {
        input = `<select data-input="${id}">${(s.attributes.options || []).map((o) => `<option ${o === s.state ? 'selected' : ''}>${this._esc(o)}</option>`).join('')}</select>`;
      } else {
        const a = s.attributes;
        input = `<input type="number" data-input="${id}" value="${this._esc(s.state)}" min="${a.min ?? ''}" max="${a.max ?? ''}" step="${a.step ?? 1}"><em>${unit}</em>`;
      }
      return `<div class="prow edit"><span>${name}</span><div class="ctl">${input}<button data-set="${id}" title="Setzen"><ha-icon icon="mdi:check"></ha-icon></button></div></div>`;
    };
    return `${!c.expert_edit ? '<div class="tip"><ha-icon icon="mdi:lock-outline"></ha-icon> Nur Anzeige. Bearbeiten im Karten-Editor unter „Experte“ freischalten.</div>' : '<div class="tip warnv"><ha-icon icon="mdi:alert"></ha-icon> Änderungen werden direkt in die Therme geschrieben. Nur mit Fachkenntnis ändern!</div>'}
      <div class="pgrid">${order.filter((g) => groups[g]).map((g) => `<div class="params"><div class="ph">${g}</div>${groups[g].map(row).join('')}</div>`).join('')}
      ${info ? `<div class="params"><div class="ph">Gerät</div>${info}<div class="prow"><span>Präfix</span><b>${this._esc(this._resolved.prefix)}</b></div></div>` : ''}</div>`;
  }

  /* ---------------- css ---------------- */
  _css(th) {
    return `
    :host { --s-a:${th.a}; --s-b:${th.b}; --s-c:${th.c}; --s-bg1:${th.bg1}; --s-bg2:${th.bg2};
      ${th.fg && !th.fg.includes('var(') ? `--primary-text-color:${th.fg}; --secondary-text-color:color-mix(in srgb, ${th.fg} 65%, transparent);` : ''}
      --s-surf:color-mix(in srgb, currentColor 6%, transparent); --s-surf2:color-mix(in srgb, currentColor 10%, transparent); --s-line:color-mix(in srgb, currentColor 12%, transparent);
      --s-ok:#43a047; --s-warn:#f9a825; --s-bad:#e53935; --s-cold:#4fc3f7; }
    ha-card { display:block; border-radius:var(--ha-card-border-radius, 12px); position:relative; overflow:hidden; padding:14px 14px 12px; color:var(--primary-text-color);
      background: radial-gradient(120% 80% at 15% 0%, color-mix(in srgb, var(--s-bg1) 85%, transparent), transparent 60%),
                  linear-gradient(160deg, var(--s-bg1), var(--s-bg2)); color:${th.fg || '#f3ece6'}; container-type:inline-size; }
    ha-card.noanim * { animation:none !important; }
    .glow { position:absolute; inset:auto -20% -40% -20%; height:60%; background:radial-gradient(closest-side, var(--s-a), transparent);
      opacity:.0; transition:opacity 1s; pointer-events:none; }
    ha-card.burning .glow { opacity:.22; animation:breathe 4s ease-in-out infinite; }
    .head { position:relative; display:flex; align-items:center; gap:10px; flex-wrap:wrap; }
    .logo { width:46px; height:46px; flex:none; cursor:pointer; border-radius:12px; transition:filter .6s, box-shadow .6s; }
    .logo svg { width:100%; height:100%; display:block; }
    .logo.on { box-shadow:0 0 18px -4px var(--s-a); }
    .logo.off { filter:grayscale(.85) brightness(.75); }
    .logo .lg-fl, .logo .lg-fl2, .logo .lg-fl3 { transform-box:fill-box; transform-origin:50% 100%; }
    .logo.on .lg-fl { animation:flicker 1.8s ease-in-out infinite; }
    .logo.on .lg-fl2 { animation:flicker 1.2s ease-in-out infinite reverse; }
    .logo.on .lg-fl3 { animation:flicker .8s ease-in-out infinite; }
    .logo.on .lg-sg, .logo.on .lg-glow { animation:breathe 2.2s ease-in-out infinite; }
    .ttl { flex:1; min-width:120px; }
    .ttl .t { font-size:1.35em; font-weight:700; letter-spacing:.06em; text-transform:uppercase;
      background:linear-gradient(90deg, var(--s-b), var(--s-a), var(--s-c)); -webkit-background-clip:text; background-clip:text; color:transparent; }
    .ttl .s { font-size:.8em; opacity:.65; }
    .chips { display:flex; gap:6px; flex-wrap:wrap; }
    .chip { display:inline-flex; align-items:center; gap:4px; padding:4px 10px; border-radius:999px; font-size:.8em; cursor:pointer;
      background:var(--s-surf2); border:1px solid var(--s-line); }
    .chip ha-icon { --mdc-icon-size:16px; }
    .chip.hot { background:color-mix(in srgb, var(--s-a) 30%, transparent); border-color:var(--s-a); box-shadow:0 0 12px -2px var(--s-a); }
    .chip.ok ha-icon { color:var(--s-ok); } .chip.warn { border-color:var(--s-warn); } .chip.bad { border-color:var(--s-bad); background:rgba(229,57,53,.2); }
    .tabs { position:relative; display:flex; gap:4px; margin:12px 0 10px; padding:0 0 6px; background:transparent; border-bottom:1px solid var(--s-line); }
    .tab { flex:1 1 auto; min-width:0; display:flex; align-items:center; justify-content:center; gap:6px; border:0; background:transparent; color:inherit; opacity:.6;
      padding:7px 8px; border-radius:9px; cursor:pointer; font:inherit; font-size:.85em; white-space:nowrap; transition:all .2s; }
    .tab ha-icon { --mdc-icon-size:18px; }
    .tab.on { opacity:1; background:linear-gradient(135deg, color-mix(in srgb, var(--s-a) 45%, transparent), color-mix(in srgb, var(--s-c) 30%, transparent));
      box-shadow:inset 0 0 0 1px color-mix(in srgb, var(--s-a) 60%, transparent); }
    .tab span { overflow:hidden; text-overflow:ellipsis; }
    .tab:hover { opacity:.9; background:var(--s-surf); }
    @container (max-width: 640px) { .tab:not(.on) span { display:none; } .tab:not(.on) { flex:0 0 auto; padding:7px 10px; } .tab.on { flex:1 1 auto; } }
    .body { position:relative; container-type:inline-size; }
    .hints { position:relative; display:flex; flex-direction:column; gap:4px; margin-bottom:8px; }
    .hint { display:flex; align-items:center; gap:8px; font-size:.82em; padding:6px 10px; border-radius:8px; background:var(--s-surf); border-left:3px solid #888; }
    .hint ha-icon { --mdc-icon-size:18px; }
    .hint.bad { border-color:var(--s-bad); } .hint.bad ha-icon { color:var(--s-bad); }
    .hint.warn { border-color:var(--s-warn); } .hint.warn ha-icon { color:var(--s-warn); }
    .hint.info { border-color:var(--s-cold); } .hint.info ha-icon { color:var(--s-cold); }
    .live, .ww, .takt { display:grid; grid-template-columns: minmax(180px, 1.1fr) 1fr; gap:12px; align-items:center; }
    @container (max-width: 480px) { .live, .ww, .takt { grid-template-columns:1fr; } }
    .scene svg { width:100%; height:auto; display:block; }
    .tiles { display:grid; grid-template-columns:repeat(auto-fill, minmax(118px, 1fr)); gap:8px; }
    .tile { padding:8px 10px; border-radius:12px; background:var(--s-surf); border:1px solid var(--s-surf2); cursor:pointer;
      transition:transform .15s, background .2s; backdrop-filter: blur(4px); }
    .tile:hover { transform:translateY(-1px); background:var(--s-surf2); }
    .tl { display:flex; align-items:center; gap:5px; font-size:.75em; opacity:.7; }
    .tl ha-icon { --mdc-icon-size:15px; }
    .tv { font-size:1.4em; font-weight:600; margin-top:2px; font-variant-numeric:tabular-nums; }
    .tv.sm { font-size:1.05em; }
    .tv small { font-size:.55em; opacity:.7; margin-left:3px; font-weight:400; }
    .ts { font-size:.72em; opacity:.6; margin-top:2px; }
    .tile.hot { border-color:color-mix(in srgb, var(--s-a) 50%, transparent); } .tile.hot .tv { color:var(--s-b); }
    .tile.cold .tv { color:var(--s-cold); }
    .tile.warnv, .tip.warnv { border-color:var(--s-warn); } .tile.warnv .tv { color:var(--s-warn); }
    .tile.okv .tv { color:var(--s-ok); }
    .bar { height:5px; border-radius:3px; background:var(--s-line); margin-top:5px; overflow:hidden; }
    .bar i { display:block; height:100%; border-radius:3px; background:linear-gradient(90deg, var(--s-c), var(--s-a), var(--s-b)); transition:width .8s; }
    /* boiler svg */
    .pipe { fill:none; stroke-width:7; stroke-linecap:round; }
    .pipe.hot { stroke:var(--s-a); } .pipe.cold { stroke:var(--s-cold); }
    .pipe.dim { opacity:.18; }
    .pipe.flow { stroke-dasharray:10 8; animation:flow 1.2s linear infinite; }
    .pipe.cold.flow { animation-direction:normal; }
    .lbl { font-size:9px; fill:currentColor; opacity:.55; }
    .tval { font-size:11px; font-weight:600; }
    .tval.hot { fill:var(--s-b); } .tval.cold { fill:var(--s-cold); } .tval.ww { fill:#b39ddb; }
    .lcd { font-family: 'DSEG7 Classic', ui-monospace, monospace; font-size:15px; fill:var(--s-b); }
    .brand { font-size:10px; fill:#cfd3d8; letter-spacing:.1em; text-transform:uppercase; }
    .click { cursor:pointer; }
    .flk { transform-box:fill-box; transform-origin:50% 100%; animation:flicker 1.6s ease-in-out infinite; }
    .flk2 { transform-box:fill-box; transform-origin:50% 100%; animation:flicker 0.9s ease-in-out infinite reverse; }
    .spin { animation:spin 1s linear infinite; }
    .pulse { animation:breathe 2.5s ease-in-out infinite; }
    .flame.mini { overflow:visible; }
    /* pressure */
    .pressure { margin-top:12px; padding:8px 10px; border-radius:12px; background:var(--s-surf); cursor:pointer; }
    .pl { display:flex; align-items:center; gap:6px; font-size:.8em; opacity:.85; }
    .pl ha-icon { --mdc-icon-size:16px; } .pl b { margin-left:auto; font-size:1.1em; }
    .pl b.ok { color:var(--s-ok); } .pl b.warn { color:var(--s-warn); } .pl b.bad { color:var(--s-bad); }
    .pt { position:relative; height:8px; margin:8px 0 4px; border-radius:4px; background:linear-gradient(90deg, var(--s-bad), var(--s-warn) 25%, #555 40%, #555 70%, var(--s-warn) 85%, var(--s-bad)); opacity:.9; }
    .pz { position:absolute; top:0; bottom:0; background:var(--s-ok); border-radius:4px; }
    .pz.w { background:var(--s-warn); border-radius:4px 0 0 4px; }
    .pn { position:absolute; top:-4px; width:4px; height:16px; margin-left:-2px; border-radius:2px; background:#fff; box-shadow:0 0 8px #fff; transition:left .8s; }
    .ps { position:relative; height:1.2em; font-size:.68em; opacity:.55; }
    .ps span { position:absolute; transform:translateX(-50%); }
    .ps span:first-child { transform:none; } .ps span:last-child { transform:translateX(-100%); }
    /* chart */
    .chart { margin-top:12px; padding:8px 10px 10px; border-radius:12px; background:var(--s-surf); }
    .chart.loading { font-size:.8em; opacity:.6; text-align:center; }
    .legend { display:flex; gap:12px; flex-wrap:wrap; font-size:.72em; opacity:.8; margin-bottom:6px; }
    .legend i { display:inline-block; width:10px; height:3px; border-radius:2px; margin-right:4px; vertical-align:middle; }
    .legend i.modl { height:8px; background:color-mix(in srgb, var(--s-a) 35%, transparent); }
    .legend em { margin-left:auto; font-style:normal; opacity:.6; }
    .lc { position:relative; }
    .lc svg { width:100%; height:110px; display:block; }
    .lc .grid { stroke:var(--s-surf2); stroke-width:1; vector-effect:non-scaling-stroke; }
    .lc .moda { fill:color-mix(in srgb, var(--s-a) 22%, transparent); }
    .ymax, .ymin { position:absolute; left:2px; font-size:.65em; opacity:.5; }
    .ymax { top:0; } .ymin { bottom:0; }
    .bars { display:flex; align-items:flex-end; gap:2px; height:80px; }
    .bars .b { flex:1; height:100%; display:flex; flex-direction:column; justify-content:flex-end; align-items:center; position:relative; }
    .bars .b i { width:100%; border-radius:3px 3px 0 0; background:linear-gradient(0deg, var(--s-c), var(--s-a)); min-height:1px; }
    .bars .b i.warn { background:linear-gradient(0deg, var(--s-a), var(--s-warn)); }
    .bars .b i.bad { background:linear-gradient(0deg, var(--s-c), var(--s-bad)); box-shadow:0 0 6px var(--s-bad); }
    .bars .b span { position:absolute; top:-1px; font-size:.55em; opacity:.6; }
    .bx { display:flex; justify-content:space-between; font-size:.65em; opacity:.5; margin-top:3px; }
    /* ww */
    .tankwrap { display:flex; justify-content:center; }
    .tank .slbl { font-size:11px; font-weight:600; fill:var(--s-b); }
    .tank { width:min(220px, 100%); height:auto; cursor:pointer; }
    .tank .big { font-size:26px; font-weight:700; fill:#fff; }
    .gauge .big { font-size:26px; font-weight:700; fill:currentColor; }
    .bubbles circle { fill:rgba(255,255,255,.5); animation:bubble 2.4s ease-in infinite; }
    .bubbles circle:nth-child(2) { animation-delay:.8s; } .bubbles circle:nth-child(3) { animation-delay:1.5s; }
    /* takt */
    .gwrap { display:flex; justify-content:center; }
    .gauge { width:min(200px, 100%); }
    .gauge .gbg { fill:none; stroke:var(--s-surf2); stroke-width:12; stroke-dasharray:${(2 * Math.PI * 52 * 0.75).toFixed(1)} 999; transform:rotate(135deg); transform-origin:70px 70px; stroke-linecap:round; }
    .gauge .gfg { fill:none; stroke-width:12; stroke-linecap:round; transition:stroke-dasharray 1s; }
    .gauge.ok .gfg { stroke:var(--s-ok); } .gauge.warn .gfg { stroke:var(--s-warn); } .gauge.bad .gfg { stroke:var(--s-bad); filter:drop-shadow(0 0 4px var(--s-bad)); }
    .gauge.na .gfg { stroke:#666; }
    .tr { margin-left:4px; font-weight:600; } .tr.up { color:var(--s-ok); } .tr.down { color:var(--s-bad); } .tr.flat { opacity:.6; }
    .empty a { color:var(--s-b); }
    .gauge .lbl { font-size:9px; } .gauge .lvl { font-size:11px; font-weight:600; fill:currentColor; }
    .gauge.ok .lvl { fill:var(--s-ok); } .gauge.warn .lvl { fill:var(--s-warn); } .gauge.bad .lvl { fill:var(--s-bad); }
    /* params */
    .pgrid { display:grid; grid-template-columns:repeat(auto-fill, minmax(260px, 1fr)); gap:10px; }
    .params { margin-top:12px; padding:8px 10px; border-radius:12px; background:var(--s-surf); }
    .pgrid .params { margin-top:0; }
    .ph { display:flex; align-items:center; gap:6px; font-size:.78em; font-weight:600; text-transform:uppercase; letter-spacing:.08em; color:var(--s-b); margin-bottom:4px; }
    .ph ha-icon { --mdc-icon-size:16px; }
    .prow { display:flex; align-items:center; justify-content:space-between; gap:8px; padding:5px 0; font-size:.82em; border-bottom:1px solid var(--s-surf); cursor:pointer; }
    .prow:last-child { border-bottom:0; }
    .prow span { opacity:.75; }
    .prow .hg { display:inline-block; font-style:normal; font-size:.78em; font-weight:700; font-variant-numeric:tabular-nums; padding:1px 5px; margin-right:6px; border-radius:5px; color:var(--s-b); background:color-mix(in srgb, var(--s-a) 16%, transparent); border:1px solid color-mix(in srgb, var(--s-a) 35%, transparent); } .prow b { font-weight:600; white-space:nowrap; }
    .prow.edit { cursor:default; }
    .ctl { display:flex; align-items:center; gap:4px; }
    .ctl input, .ctl select { width:70px; background:var(--s-surf2); color:inherit; border:1px solid var(--s-line); border-radius:6px; padding:4px 6px; font:inherit; }
    .ctl select { width:auto; max-width:140px; }
    .ctl em { font-style:normal; opacity:.6; font-size:.9em; min-width:18px; }
    .ctl button { display:flex; border:0; border-radius:6px; padding:3px; cursor:pointer; background:var(--s-a); color:#fff; }
    .ctl button ha-icon { --mdc-icon-size:16px; }
    .tip { display:flex; align-items:center; gap:6px; margin:8px 0; padding:8px 10px; font-size:.75em; opacity:.8; border-radius:8px; background:var(--s-surf); border:1px solid transparent; }
    .tip ha-icon { --mdc-icon-size:16px; }
    .params .tip { margin:8px 0 2px; }
    .empty { display:flex; align-items:center; gap:12px; padding:18px; font-size:.85em; opacity:.8; }
    .empty ha-icon { --mdc-icon-size:36px; color:var(--s-a); }
    code { background:rgba(0,0,0,.3); padding:1px 4px; border-radius:4px; }
    @keyframes flicker { 0%,100% { transform:scale(1,1) skewX(0deg); } 25% { transform:scale(.96,1.05) skewX(1.5deg); } 50% { transform:scale(1.03,.95) skewX(-1deg); } 75% { transform:scale(.98,1.03) skewX(.8deg); } }
    @keyframes flow { to { stroke-dashoffset:-36; } }
    @keyframes spin { to { transform:rotate(360deg); } }
    @keyframes breathe { 0%,100% { opacity:.7; } 50% { opacity:1; } }
    @keyframes bubble { 0% { transform:translateY(0); opacity:0; } 20% { opacity:.8; } 100% { transform:translateY(-120px); opacity:0; } }
    `;
  }
}

const SURTR_LABELS = {
  title: 'Titel', subtitle: 'Untertitel (leer = automatisch)', default_tab: 'Start-Reiter', theme: 'Farbschema',
  show_live: 'Reiter Live', show_ww: 'Reiter Warmwasser', show_takt: 'Reiter Takt-Analyse', show_gas: 'Reiter Verbrauch', show_eff: 'Reiter Effizienz', optimizer_entity: 'Surtr-Optimizer-Score-Sensor', eff_days: 'Verlauf Effizienz', show_expert: 'Reiter Experte',
  show_logo: 'Surtr-Logo im Kopf', show_header_chips: 'Status-Chips im Kopf', show_hints: 'Hinweise/Warnungen', show_chart: 'Verlaufsdiagramme', animations: 'Animationen',
  hide_unknown: '„Unbekannt“-Werte ausblenden', history_hours: 'Verlauf (Stunden)',
  prefix: 'Entitäts-Präfix (leer = automatisch, z. B. wolf_cgb2_0x3)',
  ww_legionella_entity: 'Zeitpunkt letzte Aufheizung ≥ 65 °C (input_datetime/sensor)', ww_legionella_temp: 'Legionellen-Temperatur', ww_legionella_days: 'Warnung nach',
  starts_today_entity: 'Brennerstarts heute (Zähler/Helfer)', takt_good_min: 'Gut ab Ø Laufzeit', takt_bad_min: 'Schlecht unter Ø Laufzeit', starts_day_warn: 'Warnung ab Starts/Tag',
  gas_today: 'Gas heute', gas_week: 'Gas Woche', gas_month: 'Gas Monat', gas_year: 'Gas Jahr', gas_last: 'Gas letzte Periode (Start→Ende)',
  gas_unit_kwh_factor: 'Umrechnung m³ → kWh', gas_price: 'Gaspreis pro kWh', currency: 'Währung',
  pressure_min: 'Druck Minimum (rot darunter)', pressure_opt: 'Druck optimal ab (kalt, je nach Gebäudehöhe)',  pressure_max: 'Druck max', pressure_scale: 'Druck Skala bis', abgas_warn: 'Abgas-Warnung ab', spreizung_tolerance: 'Spreizungs-Toleranz',
  expert_edit: 'Parameter bearbeiten erlauben', expert_confirm: 'Vor dem Schreiben nachfragen',
};
const SURTR_HELP = {
  prefix: 'Wird aus der Kesseltemperatur-Entität erkannt. Nur nötig, wenn mehrere Thermen vorhanden sind.',
  gas_unit_kwh_factor: 'Brennwert × Zustandszahl laut Gasrechnung (typisch 10–11,5).',
  expert_edit: 'Schreibt Werte direkt per ISM7 in die Therme – Vorsicht!',
  takt_good_min: 'Ø Minuten Brennerlaufzeit pro Start, ab der die Ampel grün ist.',
};

if (!customElements.get('surtr-heating-card')) customElements.define('surtr-heating-card', SurtrHeatingCard);
window.customCards = window.customCards || [];
if (!window.customCards.some((c) => c.type === 'surtr-heating-card')) {
  window.customCards.push({
    type: 'surtr-heating-card',
    name: 'Surtr Heating Card',
    description: 'Advanced Heating Card for Wolf boilers – flame, flow, cycles & consumption',
    preview: true,
    documentationURL: 'https://github.com/muhkuh666/Surtr-Heating-Card',
  });
}
console.info(`%c🔥 SURTR-HEATING-CARD %c v${SURTR_VERSION} `, 'color:#fff;background:linear-gradient(90deg,#e53935,#ff5a1f,#ffb020);font-weight:700;padding:2px 6px;border-radius:4px 0 0 4px', 'color:#ff5a1f;background:#1c1c1c;padding:2px 6px;border-radius:0 4px 4px 0');
