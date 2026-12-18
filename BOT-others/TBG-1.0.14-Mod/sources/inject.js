const _0x7adc54 = _0x584c;
if ("undefined" != typeof chrome && chrome.runtime && chrome.runtime.id) {
  const e = /lobby\.gladiatus\.gameforge\.com/.test(window.location.hostname),
    t = window.location.pathname.includes("/game/") || window.location.pathname.includes("index.php"),
    r = new URLSearchParams(window.location.search),
    n = r.get('sh'),
    o = !!document.querySelector(".backtothelobby") || "d41d8cd98f00b204e9800998ecf8427e" === n || r.has("language") && !n;
  if (e || !t || o) ;else {
    const a = document.createElement("link");
    a.rel = "stylesheet", a.href = "https://fonts.googleapis.com/css2?family=Material+Symbols+Outlined", document.head.appendChild(a);
    const i = document.createElement("link");
    if (i.rel = "stylesheet", i.href = chrome.runtime.getURL("assets/style.css"), document.head.appendChild(i), !document.getElementById("tbg-burnable-css")) {
      const l = document.createElement("style");
      l.id = "tbg-burnable-css";
      const h = chrome.runtime.getURL("assets/icons/fire.ico");
      l.textContent = "\n            .tbg-burnable {\n                position: absolute;\n                top: 0px;\n                right: -2px;\n                width: 20px;\n                height: 20px;\n                background: url('" + h + "') center/cover no-repeat;\n                border: none !important;\n                box-shadow: none !important;\n                outline: none !important;\n                padding: 0 !important;\n                margin: 0 !important;\n                cursor: pointer;\n                z-index: 10;\n                opacity: 0.45;\n                transition: opacity 0.15s ease;\n            }\n            .tbg-burnable:hover {\n                opacity: 1 !important;\n            }\n            .tbg-burnable.burn-selected {\n                opacity: 1 !important;\n            }\n            .tbg-burnable.burn-locked {\n                cursor: not-allowed;\n            }\n            .tbg-burnable.burn-locked::after {\n                content: \"🔒\";\n                position: absolute;\n                bottom: -6px;\n                right: -6px;\n                font-size: 10px;\n            }\n        ", document.head.appendChild(l);
    }
    const s = document.createElement("script");
    function _isVersionNewer(_0x5dc3ec, _0xbc96b3) {
      const _0x408212 = _0x7adc54;
      if (!_0x5dc3ec || !_0xbc96b3) return !0x1;
      const _0x4d241a = String(_0x5dc3ec).split('.'),
        _0x993644 = String(_0xbc96b3).split('.'),
        _0x2ab6fc = Math.max(_0x4d241a.length, _0x993644.length);
      for (let _0x2456f3 = 0x0; _0x2456f3 < _0x2ab6fc; _0x2456f3++) {
        const _0x40b3e6 = parseInt(_0x4d241a[_0x2456f3] || '0', 0xa),
          _0x9f1aa0 = parseInt(_0x993644[_0x2456f3] || '0', 0xa);
        if (_0x40b3e6 > _0x9f1aa0) return !0x0;
        if (_0x40b3e6 < _0x9f1aa0) return !0x1;
      }
      return !0x1;
    }
    function _maybeForwardUpdate(_0x5394a3) {
      const _0x1f412b = _0x7adc54,
        _0x3545d0 = chrome && chrome.runtime && chrome.runtime.getManifest ? chrome.runtime.getManifest().version : null;
      _isVersionNewer(_0x5394a3.version, _0x3545d0) && (chrome && chrome.storage && chrome.storage.local ? chrome.storage.local.get("tbg_update_dismissed", _0x29480d => {
        const _0x3722de = _0x1f412b,
          _0x28ff29 = {};
        _0x28ff29.rwzlp = ".overlay .overlayContent", _0x28ff29.DZunG = "erro de conex";
        const _0x27a72b = _0x28ff29;
        if ("jSZTG" === "jSZTG") {
          const _0x1226cc = _0x29480d && _0x29480d.tbg_update_dismissed;
          _0x1226cc && _0x1226cc.version === _0x5394a3.version && Date.now() - (_0x1226cc.at || 0x0) < 0x1b7740 || window.postMessage({
            type: "TBG_UPDATE_AVAILABLE",
            version: _0x5394a3.version,
            downloadUrl: _0x5394a3.downloadUrl,
            changelogUrl: _0x5394a3.changelogUrl,
            isFix: _0x5394a3.isFix
          }, location.origin);
        } else {
          const _0x52c726 = _0x15a69b.querySelector(_0x27a72b.rwzlp);
          if (_0x52c726) {
            const _0x2554bf = _0x52c726.textContent || '';
            if (_0x2554bf.includes(_0x27a72b.DZunG) || _0x2554bf.includes("connection error") || _0x2554bf.includes("error de conexi")) return void _0x494149.reload();
          }
        }
      }) : window.postMessage({
        type: "TBG_UPDATE_AVAILABLE",
        version: _0x5394a3.version,
        downloadUrl: _0x5394a3.downloadUrl,
        changelogUrl: _0x5394a3.changelogUrl,
        isFix: _0x5394a3.isFix
      }, location.origin));
    }
    function _checkStoredUpdate() {
      const _0x49e137 = _0x7adc54,
        _0x107b66 = function () {
          const _0x4549be = _0x49e137,
            _0x5d292d = {};
          _0x5d292d.eovBZ = function (_0x50b8f7, _0x383bd5) {
            return _0x50b8f7 === _0x383bd5;
          }, _0x5d292d.LkAps = "QUmcn";
          const _0x5d3938 = _0x5d292d;
          let _0x336d51 = !![];
          return function (_0x670444, _0xec23cc) {
            const _0x2934cd = _0x4549be,
              _0x15d8e0 = {
                AiPmE: function (_0x2712ed, _0x492123) {
                  const _0x380e7a = _0x584c;
                  return _0x5d3938.eovBZ(_0x2712ed, _0x492123);
                },
                qgqZg: _0x5d3938.LkAps,
                ApGIO: "RxIyh"
              },
              _0x4959e4 = _0x336d51 ? function () {
                const _0x58f1f4 = _0x2934cd;
                if (_0x15d8e0.AiPmE(_0x15d8e0.qgqZg, _0x15d8e0.ApGIO)) _0x3647fe.runtime.lastError;else {
                  if (_0xec23cc) {
                    const _0x1b0f3f = _0xec23cc.apply(_0x670444, arguments);
                    return _0xec23cc = null, _0x1b0f3f;
                  }
                }
              } : function () {};
            return _0x336d51 = ![], _0x4959e4;
          };
        }(),
        _0x3ed11c = _0x107b66(this, function () {
          const _0x2bde90 = _0x49e137;
          if ("criwn" !== "criwn") {
            const _0x760179 = {};
            _0x760179.mYnGf = function (_0x2d82c5, _0x4739e2) {
              return _0x2d82c5 - _0x4739e2;
            }, _0x760179.IIyvU = "TBG_UPDATE_AVAILABLE";
            const _0x49fbef = _0x760179,
              _0x5894b5 = _0x307c34 && _0x2be7a8.runtime && _0x2c4191.runtime.getManifest ? _0x2025ca.runtime.getManifest().version : null,
              _0x1e5aae = {};
            _0x1e5aae.type = "TBG_UPDATE_AVAILABLE", _0x1e5aae.version = _0xa97b76.version, _0x1e5aae.downloadUrl = _0x4842d3.downloadUrl, _0x1e5aae.changelogUrl = _0x1de92d.changelogUrl, _0x1e5aae.isFix = _0x51a143.isFix, _0x3552f9(_0x38d29f.version, _0x5894b5) && (_0x11b5d6 && _0x4d7b58.storage && _0x312229.storage.local ? _0x8a5a70.storage.local.get("tbg_update_dismissed", _0x4c1ba4 => {
              const _0x3209ad = _0x2bde90,
                _0xb8693a = _0x4c1ba4 && _0x4c1ba4.tbg_update_dismissed;
              _0xb8693a && _0xb8693a.version === _0x41e5a6.version && _0x49fbef.mYnGf(_0x448c88.now(), _0xb8693a.at || 0x0) < 0x1b7740 || _0x2f6229.postMessage({
                type: _0x49fbef.IIyvU,
                version: _0x579239.version,
                downloadUrl: _0x1f3b4e.downloadUrl,
                changelogUrl: _0xb85b63.changelogUrl,
                isFix: _0x3060ad.isFix
              }, _0x321209.origin);
            }) : _0x4159b8.postMessage(_0x1e5aae, _0x5626f4.origin));
          } else return _0x3ed11c.toString().search("(((.+)+)+)+$").toString().constructor(_0x3ed11c).search("(((.+)+)+)+$");
        });
      _0x3ed11c(), chrome && chrome.storage && chrome.storage.local && chrome.storage.local.get(["tbg_update", "tbg_update_dismissed"], _0x128443 => {
        const _0x4f99fa = _0x49e137;
        if ("PQgCR" !== "NhbBz") {
          const _0x9e50d8 = _0x128443 && _0x128443.tbg_update;
          if (!_0x9e50d8) return;
          const _0x338309 = chrome && chrome.runtime && chrome.runtime.getManifest ? chrome.runtime.getManifest().version : null;
          if (!_isVersionNewer(_0x9e50d8.version, _0x338309)) return void chrome.storage.local.remove("tbg_update");
          const _0x432b33 = _0x128443 && _0x128443.tbg_update_dismissed;
          _0x432b33 && _0x432b33.version === _0x9e50d8.version && Date.now() - (_0x432b33.at || 0x0) < 0x1b7740 || window.postMessage({
            type: "TBG_UPDATE_AVAILABLE",
            version: _0x9e50d8.version,
            downloadUrl: _0x9e50d8.downloadUrl,
            changelogUrl: _0x9e50d8.changelogUrl,
            isFix: _0x9e50d8.isFix
          }, location.origin);
        } else {
          const _0x49fae1 = _0x11802b ? function () {
            const _0x405dfd = _0x4f99fa;
            if (_0xa36a2c) {
              const _0x54554a = _0x183668.apply(_0x268381, arguments);
              return _0x51a9f1 = null, _0x54554a;
            }
          } : function () {};
          return _0x3364a3 = ![], _0x49fae1;
        }
      });
    }
    function _registerTabWithSW() {
      const _0x4cd49e = _0x7adc54;
      try {
        if (!chrome?.["runtime"]?.['id']) return;
        const _0x23aa54 = window.tbg_GameHelper,
          _0x444b96 = window.tbg_UrlParser;
        if (!_0x23aa54 || !_0x444b96) return void setTimeout(_registerTabWithSW, 0x3e8);
        const _0x531dc2 = (_0x23aa54.getServerId() || '').match(/^s?(\d+)/i),
          _0x4bbce3 = _0x531dc2 ? parseInt(_0x531dc2[0x1], 0xa) : null,
          _0xcc71c6 = _0x23aa54.getCharacterId();
        if (!_0xcc71c6 || !_0x4bbce3) return void setTimeout(_registerTabWithSW, 0x3e8);
        let _0x966b2e = '';
        if (_0x444b96 && "function" == typeof _0x444b96.resolveInfo) {
          if ("KfNVn" !== "CYAdV") {
            const _0x2611df = _0x444b96.resolveInfo(location.href);
            _0x966b2e = _0x2611df && _0x2611df.country;
          } else return _0x470e88.toString().search(rplnwh.cadgJ).toString().constructor(_0x256dc4).search(rplnwh.cadgJ);
        } else _0x444b96 && "function" == typeof _0x444b96.resolve && (_0x444b96.resolve(location.href, !0x0), _0x966b2e = _0x444b96.country);
        if (!_0x966b2e) {
          const _0x4df093 = location.href.match(/https?:\/\/s\d+-(\w+)\.gladiatus\.gameforge\.com/i);
          _0x966b2e = _0x4df093 ? _0x4df093[0x1] : 'en';
        }
        chrome.runtime.sendMessage({
          action: "registerTab",
          playerId: String(_0xcc71c6),
          server: _0x4bbce3,
          language: String(_0x966b2e),
          url: location.href
        }, () => {
          const _0x23ae21 = _0x4cd49e;
          chrome.runtime.lastError;
        });
        const _0x177efa = {
          tbg_lastPlayerId: String(_0xcc71c6),
          tbg_lastServer: _0x4bbce3,
          tbg_lastLanguage: String(_0x966b2e)
        };
        chrome && chrome.storage && chrome.storage.local && chrome.storage.local.set(_0x177efa, () => {
          const _0x27eafc = _0x4cd49e,
            _0x5ad443 = {
              pAXsi: function (_0x4b7f06, _0x2ccd68) {
                return _0x4b7f06 || _0x2ccd68;
              },
              yPOvE: function (_0xe8bbec, _0x29916a) {
                const _0x57985f = _0x584c;
                return _0xe8bbec(_0x29916a);
              },
              AzPwH: function (_0x42aff9, _0x25244e) {
                const _0x35bdb5 = _0x584c;
                return _0x42aff9(_0x25244e);
              },
              TPDdy: function (_0x55d57c, _0x3ad144) {
                const _0x285e40 = _0x584c;
                return _0x55d57c < _0x3ad144;
              },
              Kbbsh: function (_0x489922, _0x502a6a, _0xca113e) {
                const _0x270e15 = _0x584c;
                return _0x489922(_0x502a6a, _0xca113e);
              },
              yPtgB: function (_0x16b441, _0x4c2771) {
                const _0xcb6293 = _0x584c;
                return _0x16b441 > _0x4c2771;
              },
              BRnPX: function (_0x4647fd, _0x3fdb82) {
                const _0x1a9717 = _0x584c;
                return _0x4647fd < _0x3fdb82;
              }
            };
          if ("cKHwT" === "Cnajx") {
            if (_0x5ad443.pAXsi(!_0x117774, !_0xd6aa8b)) return !0x1;
            const _0x1f7293 = _0x5ad443.yPOvE(_0x49fca7, _0x471e14).split('.'),
              _0x3622f5 = _0x5ad443.AzPwH(_0x1d2e1b, _0x13a5e9).split('.'),
              _0x26ac55 = _0x52de70.max(_0x1f7293.length, _0x3622f5.length);
            for (let _0xf43912 = 0x0; _0x5ad443.TPDdy(_0xf43912, _0x26ac55); _0xf43912++) {
              const _0x5c315d = _0x5ad443.Kbbsh(_0x45e79b, _0x1f7293[_0xf43912] || '0', 0xa),
                _0x2159f0 = _0x5ad443.Kbbsh(_0x880fed, _0x3622f5[_0xf43912] || '0', 0xa);
              if (_0x5ad443.yPtgB(_0x5c315d, _0x2159f0)) return !0x0;
              if (_0x5ad443.BRnPX(_0x5c315d, _0x2159f0)) return !0x1;
            }
            return !0x1;
          } else chrome.runtime.lastError;
        });
      } catch (_0x4bb0d9) {}
    }
    function _checkConnectionError() {
      const _0x8a7f8e = _0x7adc54,
        _0x54aa15 = {};
      _0x54aa15.yzmwX = function (_0x269800, _0x53460e) {
        return _0x269800 === _0x53460e;
      }, _0x54aa15.NFtey = "tBTun", _0x54aa15.AmRzc = "erro de conex", _0x54aa15.eZgMG = "connection error", _0x54aa15.WRPrO = "error de conexi";
      const _0x37b2de = _0x54aa15,
        _0x1aebdc = document.querySelector(".overlay .overlayContent");
      if (_0x1aebdc) {
        if (_0x37b2de.yzmwX("tBTun", _0x37b2de.NFtey)) {
          const _0x259bbb = _0x1aebdc.textContent || '';
          if (_0x259bbb.includes(_0x37b2de.AmRzc) || _0x259bbb.includes(_0x37b2de.eZgMG) || _0x259bbb.includes(_0x37b2de.WRPrO)) return void location.reload();
        } else _0x780144.runtime.lastError;
      }
    }
    s.src = chrome.runtime.getURL("tbg-main.js"), s.dataset.extensionUrl = chrome.runtime.getURL('/'), s.dataset.version = chrome.runtime.getManifest().version || '0', document.head.appendChild(s), window.addEventListener("message", _0x2e7a49 => {
      const _0x445e49 = _0x7adc54,
        _0x272dd0 = {};
      _0x272dd0.GNhwC = function (_0x37167a, _0x46e143) {
        return _0x37167a !== _0x46e143;
      }, _0x272dd0.ygBMI = "xxrQe", _0x272dd0.zdRuq = "aaVUT", _0x272dd0.XduFk = "TBG_SAVE_ACCOUNT_DATA", _0x272dd0.fBFmU = function (_0x496680, _0x2dd803) {
        return _0x496680 === _0x2dd803;
      }, _0x272dd0.KUjkA = "OkHRr", _0x272dd0.OEtHZ = "registerTab";
      const _0x20edda = _0x272dd0;
      if (_0x2e7a49.data && _0x20edda.XduFk === _0x2e7a49.data.type) {
        if (_0x20edda.fBFmU(_0x20edda.KUjkA, _0x20edda.KUjkA)) {
          const _0x2caf70 = {};
          _0x2caf70.tbg_lastPlayerId = _0x2e7a49.data.playerId, _0x2caf70.tbg_lastServer = _0x2e7a49.data.server, _0x2caf70.tbg_lastLanguage = _0x2e7a49.data.language;
          const _0x3cadd0 = _0x2caf70;
          chrome && chrome.storage && chrome.storage.local && chrome.storage.local.set(_0x3cadd0, () => {
            const _0xdf9d66 = _0x445e49,
              _0x570e53 = {};
            _0x570e53.eAzta = "TBG_CLAIM_TAB_RESPONSE";
            const _0x12dc68 = _0x570e53;
            if (_0x20edda.GNhwC(_0x20edda.ygBMI, _0x20edda.zdRuq)) chrome.runtime.lastError;else {
              const _0x46c9b2 = {};
              _0x46c9b2.type = _0x12dc68.eAzta, _0x46c9b2.claimId = _0x202058.data.claimId, _0x46c9b2.hasOtherTabRunning = !(!_0xe38150 || !_0x4ac9b5.hasOtherTabRunning), _0x19a9ab.runtime.lastError, _0x37dc2e.postMessage(_0x46c9b2, _0x1c6f10.origin);
            }
          }), chrome && chrome.runtime && chrome.runtime.sendMessage && chrome.runtime.sendMessage({
            action: _0x20edda.OEtHZ,
            playerId: _0x2e7a49.data.playerId,
            server: _0x2e7a49.data.server,
            language: _0x2e7a49.data.language,
            url: location.href
          }, () => {
            const _0x426cde = _0x445e49;
            chrome.runtime.lastError;
          });
        } else {
          const _0x3b5001 = _0x105bad.resolveInfo(_0x1bb991.href);
          _0x143026 = _0x3b5001 && _0x3b5001.country;
        }
      }
    }), window.addEventListener("message", _0x14f90f => {
      const _0x39175a = _0x7adc54,
        _0x4236e3 = {};
      _0x4236e3.NzAlk = "TBG_CLAIM_TAB_RESPONSE", _0x4236e3.utnmO = function (_0x46bec8, _0x45a23a) {
        return _0x46bec8 === _0x45a23a;
      }, _0x4236e3.BDlde = "TBG_NOTIFY_RUNNING", _0x4236e3.OAddD = "registerTab", _0x4236e3.VGZQM = function (_0x5bc954, _0x16b5ec) {
        return _0x5bc954 === _0x16b5ec;
      }, _0x4236e3.SwyZf = "hasOtherTabRunning", _0x4236e3.dJZTP = function (_0x521987, _0x2fea0a) {
        return _0x521987 === _0x2fea0a;
      }, _0x4236e3.UtgOb = "TBG_PAUSE_SCHEDULE", _0x4236e3.kibQJ = "schedulePauseResume", _0x4236e3.DwVua = function (_0x6aa10, _0x368a24) {
        return _0x6aa10 === _0x368a24;
      }, _0x4236e3.iDXCS = "TBG_PAUSE_CANCEL", _0x4236e3.uqvwh = "cancelPauseResume", _0x4236e3.UxvWW = function (_0x2aedb4, _0x3ce3cb) {
        return _0x2aedb4 === _0x3ce3cb;
      }, _0x4236e3.JDpNJ = "TBG_ACTIVATE_TAB", _0x4236e3.GEzsc = "activateTab";
      const _0x53de76 = _0x4236e3;
      _0x14f90f.data && _0x53de76.utnmO(_0x53de76.BDlde, _0x14f90f.data.type) && chrome && chrome.runtime && chrome.runtime.sendMessage && chrome.runtime.sendMessage({
        action: _0x53de76.OAddD,
        isRunning: !!_0x14f90f.data.isRunning
      }, () => {
        const _0x37da89 = _0x39175a;
        chrome.runtime.lastError;
      }), _0x14f90f.data && _0x53de76.VGZQM("TBG_CLAIM_TAB", _0x14f90f.data.type) && (chrome && chrome.runtime && chrome.runtime.sendMessage ? chrome.runtime.sendMessage({
        action: _0x53de76.SwyZf
      }, _0x5d3b02 => {
        const _0x4da86e = _0x39175a,
          _0x4eed1a = {};
        _0x4eed1a.type = _0x53de76.NzAlk, _0x4eed1a.claimId = _0x14f90f.data.claimId, _0x4eed1a.hasOtherTabRunning = !(!_0x5d3b02 || !_0x5d3b02.hasOtherTabRunning), chrome.runtime.lastError, window.postMessage(_0x4eed1a, location.origin);
      }) : window.postMessage({
        type: _0x53de76.NzAlk,
        claimId: _0x14f90f.data.claimId,
        hasOtherTabRunning: !0x1
      }, location.origin)), _0x14f90f.data && _0x53de76.dJZTP(_0x53de76.UtgOb, _0x14f90f.data.type) && chrome && chrome.runtime && chrome.runtime.sendMessage && chrome.runtime.sendMessage({
        action: _0x53de76.kibQJ,
        forceStartTime: _0x14f90f.data.forceStartTime
      }, () => {
        const _0x4f8e1f = _0x39175a;
        chrome.runtime.lastError;
      }), _0x14f90f.data && _0x53de76.DwVua(_0x53de76.iDXCS, _0x14f90f.data.type) && chrome && chrome.runtime && chrome.runtime.sendMessage && chrome.runtime.sendMessage({
        action: _0x53de76.uqvwh
      }, () => {
        const _0x3f4503 = _0x39175a;
        chrome.runtime.lastError;
      }), _0x14f90f.data && _0x53de76.UxvWW(_0x53de76.JDpNJ, _0x14f90f.data.type) && chrome && chrome.runtime && chrome.runtime.sendMessage && chrome.runtime.sendMessage({
        action: _0x53de76.GEzsc
      }, () => {
        const _0x1ab83f = _0x39175a;
        chrome.runtime.lastError;
      });
    }), chrome && chrome.runtime && chrome.runtime.onMessage && chrome.runtime.onMessage.addListener((_0x3cda43, _0x17b9e9, _0x1c3b6f) => (_0x3cda43 && "TBG_UPDATE_AVAILABLE" === _0x3cda43.type && _maybeForwardUpdate(_0x3cda43), !0x1)), window.addEventListener("message", _0x33e225 => {
      const _0x3c5283 = _0x7adc54;
      _0x33e225.data && "TBG_DISMISS_UPDATE" === _0x33e225.data.type && chrome && chrome.storage && chrome.storage.local && chrome.storage.local.set({
        tbg_update_dismissed: {
          version: _0x33e225.data.version,
          at: Date.now()
        }
      }, () => {
        const _0x5dcc1c = _0x3c5283;
        chrome.runtime.lastError;
      }), _0x33e225.data && "TBG_REQUEST_UPDATE" === _0x33e225.data.type && _checkStoredUpdate();
    }), _registerTabWithSW(), _checkStoredUpdate();
    let c = 0x0;
    const m = setInterval(() => {
        const _0x8538cd = _0x7adc54;
        c++, c > 0xf ? clearInterval(m) : _checkConnectionError();
      }, 0x7d0),
      d = setInterval(() => {
        const _0x276592 = _0x7adc54;
        try {
          if (!chrome.runtime.id) return void clearInterval(d);
          const _0x291526 = {};
          _0x291526.ping = "ping", _0x291526.hidden = document.hidden, chrome.runtime.sendMessage(_0x291526, () => {
            const _0x5d1b9f = _0x276592;
            if ("kyrVo" !== "kyrVo") {
              const _0x415ed6 = _0x22b502 && _0x504040.tbg_update_dismissed,
                _0x1472f9 = {};
              _0x1472f9.type = "TBG_UPDATE_AVAILABLE", _0x1472f9.version = _0x32924d.version, _0x1472f9.downloadUrl = _0x3869bc.downloadUrl, _0x1472f9.changelogUrl = _0x1f3fbc.changelogUrl, _0x1472f9.isFix = _0x25f5aa.isFix, _0x415ed6 && _0x415ed6.version === _0x3c9c2f.version && _0x51d035.now() - (_0x415ed6.at || 0x0) < 0x1b7740 || _0x2e4679.postMessage(_0x1472f9, _0x215173.origin);
            } else chrome.runtime.lastError;
          });
        } catch (_0x59aacb) {
          if ("aRqZt" === "aRqZt") clearInterval(d);else try {
            if (!_0xaa03c5.runtime.id) return void _0x521aeb(_0x1a951d);
            const _0x34059f = {};
            _0x34059f.ping = "ping", _0x34059f.hidden = _0x281010.hidden, _0x33b1e9.runtime.sendMessage(_0x34059f, () => {
              const _0x4b1346 = _0x276592;
              _0x40d9b7.runtime.lastError;
            });
          } catch (_0x3e3825) {
            _0x539ea1(_0x212a9d);
          }
        }
      }, 0x1388);
  }
}