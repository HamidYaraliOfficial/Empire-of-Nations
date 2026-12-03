/* ES5 boot: polyfills + visible load status (for old Android System WebView). Loaded BEFORE the bundle. */
(function () {
  var w = window, st = {stage: 'boot', err: null, t0: new Date().getTime(), done: false}; w.__boot = st;
  function def(o, n, f) { try { if (!o[n]) Object.defineProperty(o, n, {value: f, writable: true, configurable: true}); } catch (e) {} }
  if (typeof w.globalThis === 'undefined') w.globalThis = w;
  def(w, 'WeakRef', function WeakRef(t) { this.t = t; }); if (w.WeakRef && !w.WeakRef.prototype.deref) w.WeakRef.prototype.deref = function () { return this.t; };
  def(w, 'FinalizationRegistry', function FinalizationRegistry() {}); if (w.FinalizationRegistry && !w.FinalizationRegistry.prototype.register) { w.FinalizationRegistry.prototype.register = function () {}; w.FinalizationRegistry.prototype.unregister = function () {}; }
  def(Element.prototype, 'replaceChildren', function () { while (this.firstChild) this.removeChild(this.firstChild); for (var i = 0; i < arguments.length; i++) { var a = arguments[i]; this.appendChild(typeof a === 'string' ? document.createTextNode(a) : a); } });
  def(Array.prototype, 'flat', function (d) { d = d === undefined ? 1 : d; var r = []; (function f(a, k) { for (var i = 0; i < a.length; i++) { if (Array.isArray(a[i]) && k > 0) f(a[i], k - 1); else r.push(a[i]); } })(this, d); return r; });
  def(Array.prototype, 'flatMap', function (fn, th) { return Array.prototype.map.call(this, fn, th).flat(1); });
  def(Array.prototype, 'at', function (i) { i = Math.trunc(i) || 0; if (i < 0) i += this.length; return this[i]; });
  def(Object, 'fromEntries', function (it) { var o = {}; var a = Array.from(it); for (var i = 0; i < a.length; i++) o[a[i][0]] = a[i][1]; return o; });
  def(String.prototype, 'replaceAll', function (s, r) { return this.split(s).join(r); });
  def(Promise, 'allSettled', function (ps) { return Promise.all(Array.from(ps).map(function (p) { return Promise.resolve(p).then(function (v) { return {status: 'fulfilled', value: v}; }, function (e) { return {status: 'rejected', reason: e}; }); })); });
  function info() { var m = /Chrome\/([\d.]+)/.exec(navigator.userAgent); var gl = 'n/a'; try { var c = document.createElement('canvas'); gl = c.getContext('webgl2') ? 'yes' : (c.getContext('webgl') ? 'webgl1' : 'no'); } catch (e) {}
    return 'stage: ' + st.stage + '\nerror: ' + (st.err || '-') + '\nChrome/WebView: ' + (m ? m[1] : 'unknown') + '\nWebGL2: ' + gl + '\nscreen: ' + w.innerWidth + 'x' + w.innerHeight + ' @' + (w.devicePixelRatio || 1) + '\nUA: ' + navigator.userAgent; }
  w.__bootInfo = info;
  function show() { var d = document.getElementById('bd'); if (d) d.textContent = info(); }
  w.addEventListener('error', function (e) { st.err = (e.message || 'error') + ' @' + (e.filename || '').split('/').pop() + ':' + (e.lineno || 0); if (!st.done) show(); });
  w.addEventListener('unhandledrejection', function (e) { st.err = 'promise: ' + (e.reason && e.reason.message || e.reason); if (!st.done) show(); });
  w.__stage = function (s, txt) { st.stage = s; var t = document.getElementById('bt'); if (t && txt) t.textContent = txt; };
  w.__bootDone = function () { st.done = true; var b = document.getElementById('boot'); if (b) b.style.display = 'none'; };
  setTimeout(function () { if (!st.done) show(); }, 12000);
})();
