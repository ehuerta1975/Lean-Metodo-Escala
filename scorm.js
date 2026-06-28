/* ============================================================
   scorm.js — Wrapper SCORM 1.2 para LMS (Moodle y compatibles)
   Expone: window.SCORM = { setValue, getValue, finish, close, initialized }
   - Busca el API recorriendo window.parent (hasta 10 niveles) + window.opener
   - finish(): reporta score/status pendientes + LMSCommit("")
   - close():  LMSFinish("")
   ============================================================ */
(function (w) {
  "use strict";

  var API = null;
  var initialized = false;

  function findAPIin(win) {
    var n = 0;
    while (win && n < 10) {
      if (win.API) return win.API;
      if (win.parent && win.parent !== win) { win = win.parent; n++; }
      else break;
    }
    return null;
  }

  function locateAPI() {
    var found = findAPIin(w);
    if (!found && w.opener) found = findAPIin(w.opener);
    if (!found && w.top && w.top.opener) found = findAPIin(w.top.opener);
    return found;
  }

  function init() {
    if (initialized) return true;
    API = locateAPI();
    if (!API) { log("API SCORM no encontrada — modo standalone."); return false; }
    var ok = API.LMSInitialize("");
    initialized = (ok === "true" || ok === true);
    if (initialized) {
      // arranque limpio
      var st = API.LMSGetValue("cmi.core.lesson_status");
      if (!st || st === "not attempted" || st === "") {
        API.LMSSetValue("cmi.core.lesson_status", "incomplete");
      }
      API.LMSSetValue("cmi.core.score.min", "0");
      API.LMSSetValue("cmi.core.score.max", "100");
      API.LMSCommit("");
    }
    return initialized;
  }

  function setValue(key, val) {
    if (!API || !initialized) return false;
    var r = API.LMSSetValue(key, String(val));
    return r === "true" || r === true;
  }

  function getValue(key) {
    if (!API || !initialized) return "";
    return API.LMSGetValue(key);
  }

  // Reporta los valores pendientes (score/status ya seteados con setValue) y confirma.
  function finish() {
    if (!API || !initialized) return false;
    return API.LMSCommit("") === "true";
  }

  // Termina la sesión con el LMS.
  function close() {
    if (!API || !initialized) return false;
    var r = API.LMSFinish("");
    initialized = false;
    return r === "true" || r === true;
  }

  function log(m) { try { if (w.console) w.console.log("[SCORM] " + m); } catch (e) {} }

  // Cierre por descarga de la ventana, por si el usuario sale sin finalizar.
  w.addEventListener("beforeunload", function () {
    if (initialized) { try { API.LMSCommit(""); API.LMSFinish(""); } catch (e) {} }
  });

  init();

  w.SCORM = {
    setValue: setValue,
    getValue: getValue,
    finish: finish,
    close: close,
    get initialized() { return initialized; }
  };
})(window);
