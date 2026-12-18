const _0x5b0fc4 = _0x52e4;
const _tabData = new Map();
globalThis._tabData = _tabData;
const KEEPALIVE_INTERVAL_MS = 0x2710,
  DEFAULT_TAB_DELAY_MS = 0x1388;
async function _saveTabDataToSession() {
  const _0x525911 = _0x5b0fc4;
  try {
    const _0x521b5f = {};
    for (const [_0x4aae9c, _0x25d6b8] of _tabData) _0x521b5f[String(_0x4aae9c)] = _0x25d6b8;
    const _0x553d27 = {};
    _0x553d27.tbg_tabData = _0x521b5f, await chrome.storage.session.set(_0x553d27);
  } catch (_0x3dce19) {}
}
async function _loadTabDataFromSession() {
  const _0x356f65 = _0x5b0fc4,
    _0x3127a4 = function () {
      const _0x55ce39 = _0x356f65,
        _0x4b63ba = {
          wPgXw: function (_0x21ec8b) {
            return _0x21ec8b();
          },
          cyvBa: function (_0x4fad16, _0x527188) {
            const _0x516b67 = _0x52e4;
            return _0x4fad16 !== _0x527188;
          },
          IHKjd: "fddwd",
          gyskN: function (_0xe098c2, _0x3925e7) {
            const _0x3f05ff = _0x55ce39;
            return _0xe098c2 === _0x3925e7;
          },
          jVvEq: "LLRUM"
        };
      if ("JEzfI" !== "JEzfI") _0x3aa3a9.delete(_0x49d29b), _0x4b63ba.wPgXw(_0x5c10a7);else {
        let _0x50b187 = !![];
        return function (_0x3ac3ff, _0x497845) {
          const _0x23598d = _0x55ce39,
            _0x2d612a = {
              Qijhz: function (_0x228dc2) {
                const _0x171cfc = _0x52e4;
                return _0x228dc2();
              },
              bXLgD: "(((.+)+)+)+$"
            };
          if ("dIBwE" !== "dIBwE") {
            for (const _0x5651c7 of _0x3fbe17) _0x570907.delete(_0x5651c7);
            _0x2d612a.Qijhz(_0x7811f0);
          } else {
            const _0x558912 = _0x50b187 ? function () {
              const _0x3b30eb = _0x23598d;
              if (_0x4b63ba.cyvBa("fddwd", _0x4b63ba.IHKjd)) return _0x3fdc7f.toString().search(CIaZGg.bXLgD).toString().constructor(_0x2f23ea).search(CIaZGg.bXLgD);else {
                if (_0x497845) {
                  if (_0x4b63ba.gyskN("fGHEW", _0x4b63ba.jVvEq)) {
                    const _0x177e03 = _0x3be577.apply(_0x294290, arguments);
                    return _0x548946 = null, _0x177e03;
                  } else {
                    const _0x417d7b = _0x497845.apply(_0x3ac3ff, arguments);
                    return _0x497845 = null, _0x417d7b;
                  }
                }
              }
            } : function () {};
            return _0x50b187 = ![], _0x558912;
          }
        };
      }
    }(),
    _0x288be2 = _0x3127a4(this, function () {
      const _0x3b2d85 = _0x356f65;
      if ("oxmvN" !== "PvTkB") return _0x288be2.toString().search("(((.+)+)+)+$").toString().constructor(_0x288be2).search("(((.+)+)+)+$");else {
        const _0x439bbe = _0x997cba.get(_0x1ef2de.tab.id) || {},
          _0x2536d9 = {
            ..._0x439bbe
          };
        _0x2536d9.playerId = _0x4a2982.playerId || _0x439bbe.playerId, _0x2536d9.server = _0x2501d6.server || _0x439bbe.server, _0x2536d9.language = _0x203d0c.language ?? _0x439bbe.language, _0x2536d9.url = _0x33440c.url ?? _0x439bbe.url, _0x2536d9.isRunning = _0x2b91b2.isRunning ?? _0x439bbe.isRunning, _0x2536d9.delay = _0x67c32.delay || _0x439bbe.delay || 0x1388;
        const _0x62b8f = {};
        return _0x62b8f.ok = !0x0, _0x102844.set(_0x303bf3.tab.id, _0x2536d9), _0xf90cfd(), _0x135dfc(_0x62b8f), !0x1;
      }
    });
  _0x288be2();
  try {
    const _0x4b4a44 = await chrome.storage.session.get("tbg_tabData"),
      _0x4800ee = _0x4b4a44?.["tbg_tabData"];
    if (_0x4800ee && "object" == typeof _0x4800ee) {
      for (const [_0x240c2d, _0x1c547f] of Object.entries(_0x4800ee)) _tabData.set(Number(_0x240c2d), _0x1c547f);
    }
  } catch (_0x58b66b) {}
}
_loadTabDataFromSession();
const _isLobbyUrl = _0x32e561 => /lobby\.gladiatus\.gameforge\.com/.test(_0x32e561 || '') && (_0x32e561 || '').indexOf("loading") < 0x0;
async function _hasOtherTabRunning(_0x2cfd38, _0x1b2aff) {
  const _0x314924 = _0x5b0fc4,
    _0x11073d = [];
  let _0x307504 = !0x1;
  for (const [_0x1941ae, _0x37238d] of _tabData) {
    if (_0x1941ae === _0x2cfd38) continue;
    if (!_0x37238d || _0x37238d.playerId != _0x1b2aff || !_0x37238d.isRunning) continue;
    let _0x5d75f4 = !0x0;
    try {
      await chrome.tabs.get(Number(_0x1941ae));
    } catch (_0x5d22eb) {
      _0x5d75f4 = !0x1;
    }
    _0x5d75f4 ? _0x307504 = !0x0 : _0x11073d.push(Number(_0x1941ae));
  }
  if (_0x11073d.length) {
    for (const _0x3b7652 of _0x11073d) _tabData.delete(_0x3b7652);
    _saveTabDataToSession();
  }
  return _0x307504;
}
function _handleTabUpdated(_0x1b4961, _0x1aa710, _0x2ae09e) {
  const _0x17d315 = _0x5b0fc4,
    _0x340a06 = {};
  _0x340a06.oXgbC = "gladiatus.gameforge.com", _0x340a06.vOhnW = "/game/", _0x340a06.lArXk = "mod=", _0x340a06.pNtht = "mod=start", _0x340a06.WXExT = function (_0x24c04f, _0x5ac49f) {
    return _0x24c04f && _0x5ac49f;
  }, _0x340a06.otYuc = function (_0x56f8f9, _0x1ffa4) {
    return _0x56f8f9 + _0x1ffa4;
  };
  const _0x4d4461 = _0x340a06;
  if (!_0x1aa710.url && !_0x2ae09e.url) return;
  const _0x4b5b5a = _0x1aa710.url || _0x2ae09e.url;
  if (!_0x4b5b5a || !_0x4b5b5a.includes(_0x4d4461.oXgbC)) return;
  const _0x1bbc4c = _0x4b5b5a.includes(_0x4d4461.vOhnW) || _0x4b5b5a.includes(_0x4d4461.lArXk),
    _0x3bed48 = _0x4b5b5a.includes(_0x4d4461.pNtht) || _0x4b5b5a.includes("mod=login");
  if (_0x4d4461.WXExT(!_0x1bbc4c, !_0x3bed48)) return;
  const _0x24f1f8 = _tabData.get(_0x1b4961) || {};
  _tabData.set(_0x1b4961, {
    ..._0x24f1f8,
    playerId: _0x24f1f8.playerId || null,
    server: _0x24f1f8.server || null,
    url: _0x4b5b5a,
    isRunning: _0x24f1f8.isRunning ?? !0x1,
    expiredTime: _0x4d4461.otYuc(Date.now(), 0x1388),
    delay: 0x1388
  });
}
async function _decideNextUrl(_0x34c8e9) {
  const _0x498fae = _0x5b0fc4,
    _0x3744f7 = {};
  _0x3744f7.IFymF = "queryNextModule";
  const _0x2ae460 = _0x3744f7;
  try {
    const _0x23de3c = {};
    _0x23de3c.action = _0x2ae460.IFymF;
    const _0x42f871 = await chrome.tabs.sendMessage(_0x34c8e9, _0x23de3c);
    if (_0x42f871 && _0x42f871.nextUrl) return _0x42f871.nextUrl;
  } catch (_0x59e3e9) {}
  return null;
}
async function _keepAlive() {
  const _0x4dc4b4 = _0x5b0fc4;
  for (const [_0x47aca9, _0x36af32] of _tabData.entries()) {
    if (!_0x36af32.isRunning || !_0x36af32.delay) continue;
    if (_0x36af32.expiredTime > Date.now()) continue;
    const _0x12fd01 = await _decideNextUrl(_0x47aca9);
    if (_0x12fd01 && _0x12fd01 !== _0x36af32.url) {
      if ("dvxdl" !== "WlGxN") {
        _0x36af32.url = _0x12fd01;
        try {
          const _0x1407e9 = {};
          _0x1407e9.url = _0x12fd01, await chrome.tabs.update(_0x47aca9, _0x1407e9);
        } catch (_0x518f97) {}
      } else {
        const _0x3960c9 = {};
        _0x3960c9.hasOtherTabRunning = !0x1, _0x4802a5(_0x3960c9);
      }
    }
    _0x36af32.expiredTime = Date.now() + _0x36af32.delay;
  }
}
setInterval(_keepAlive, 0x2710);
const RELOAD_THRESHOLD_MS = 0x1d4c0;
async function _keepAliveReload() {
  const _0x4f498f = _0x5b0fc4,
    _0x15e4a2 = Date.now();
  for (const [_0x5ae132, _0x2bd69c] of _tabData.entries()) if (_0x2bd69c.isRunning) {
    if (_0x2bd69c.lastHeartbeat) {
      if ("MSKBb" === "MSKBb") {
        if (!(_0x15e4a2 - _0x2bd69c.lastHeartbeat <= 0x1d4c0)) try {
          if ("DQfcL" === "DQfcL") {
            const _0x38e31b = _0x2bd69c.url || '',
              _0x48db49 = _0x38e31b.split('?')[0x0],
              _0xb3dc29 = _0x38e31b.match(/[?&]sh=([^&]*)/),
              _0x6d170a = _0x48db49 + "?mod=overview&sh=" + (_0xb3dc29 ? _0xb3dc29[0x1] : ''),
              _0x2b5f5b = {};
            _0x2b5f5b.url = _0x6d170a, await chrome.tabs.update(parseInt(_0x5ae132), _0x2b5f5b), _0x2bd69c.url = _0x6d170a, _0x2bd69c.lastHeartbeat = _0x15e4a2;
          } else {
            const _0x261d07 = _0x3a88af ? function () {
              const _0x17b56d = _0x4f498f;
              if (_0x57fda4) {
                const _0x593118 = _0x479f28.apply(_0x2aef30, arguments);
                return _0x557e66 = null, _0x593118;
              }
            } : function () {};
            return _0x1796f9 = ![], _0x261d07;
          }
        } catch (_0xc22a93) {
          _tabData.delete(_0x5ae132), _saveTabDataToSession();
        }
      } else {
        const _0x32d251 = _0x4e7a34.max(0.5, (_0x26ca4c - _0x96a9a3.now()) / 0xea60),
          _0x1b3e4a = "tbg_pause_" + _0x4d7e5e,
          _0x2ce291 = {};
        _0x2ce291.delayInMinutes = _0x32d251, _0x35c3e9.alarms.create(_0x1b3e4a, _0x2ce291);
        const _0x511b0e = _0x4239d4.get(_0x2b0811) || {};
        _0x511b0e.pauseResumeTime = _0x272b16, _0x511b0e.pauseUrl = _0x6472bc.tab.url, _0x4d9414.set(_0x1fc2cc, _0x511b0e), _0x2dd538();
      }
    } else _0x2bd69c.lastHeartbeat = _0x15e4a2;
  }
}
setInterval(_keepAliveReload, 0x2710);
const HIDDEN_RELOAD_INTERVAL_MS = 0x3a980;
async function _reloadHiddenTabs() {
  const _0x5588e7 = _0x5b0fc4,
    _0x310ce2 = Date.now();
  for (const [_0xb9492e, _0x46cdb3] of _tabData.entries()) if (_0x46cdb3.isRunning && !0x0 === _0x46cdb3.hidden && !(_0x46cdb3.lastForceReload && _0x310ce2 - _0x46cdb3.lastForceReload < 0x3a980)) try {
    await chrome.tabs.reload(parseInt(_0xb9492e)), _0x46cdb3.lastForceReload = _0x310ce2, _0x46cdb3.lastHeartbeat = _0x310ce2, _tabData.set(_0xb9492e, _0x46cdb3), _saveTabDataToSession();
  } catch (_0x3869a7) {
    "SDmrm" === "SDmrm" ? (_tabData.delete(_0xb9492e), _saveTabDataToSession()) : _0x2e6c8d.tabs.remove(_0xddda9b(_0x3021bd), () => {
      const _0x37fa5a = _0x5588e7;
      _0x1f09f1.runtime.lastError;
    });
  }
}
const _0x2be69e = {};
_0x2be69e.periodInMinutes = 0x1, chrome.alarms.create("tbg_hidden_reload", _0x2be69e), chrome.tabs.onUpdated.addListener(async (_0x444f2b, _0x58fd52, _0x1d5095) => {
  const _0x351adc = _0x5b0fc4;
  _handleTabUpdated(_0x444f2b, _0x58fd52, _0x1d5095);
  const _0xe7a8ad = "loading" === _0x58fd52.status ? _0x58fd52.url || _0x1d5095.url : null;
  if (_0xe7a8ad && _isLobbyUrl(_0xe7a8ad)) {
    if ("mqpEZ" === "mqpEZ") {
      try {
        const _0x4b4ad3 = {};
        _0x4b4ad3.tabId = _0x444f2b;
        const _0x125862 = {};
        _0x125862.target = _0x4b4ad3, _0x125862.files = ["content-scripts/lobby.js"], _0x125862.world = "MAIN", await chrome.scripting.executeScript(_0x125862);
      } catch (_0x4e76ca) {}
      try {
        const _0x1e8fd1 = {};
        _0x1e8fd1.tabId = _0x444f2b;
        const _0x350088 = {};
        _0x350088.target = _0x1e8fd1, _0x350088.files = ["content-scripts/lobby-bridge.js"], _0x350088.world = "ISOLATED", await chrome.scripting.executeScript(_0x350088);
      } catch (_0x1613b4) {}
    } else _0x5060ab.delete(_0x3a3b4c), _0x2c255f();
  }
}), chrome.tabs.onRemoved.addListener(_0x44c259 => {
  const _0x4a7d7b = _0x5b0fc4;
  _tabData.delete(_0x44c259), _saveTabDataToSession();
}), chrome.runtime.onMessage.addListener((_0x2872d3, _0x111b34, _0x3a363c) => {
  const _0x2be498 = _0x5b0fc4;
  if ("ping" === _0x2872d3.ping) {
    if (_0x111b34.tab) {
      if ("OwXNx" === "KgqXy") {
        if (!_0xa3280e.url && !_0x339132.url) return;
        const _0x2249c9 = _0x1ae362.url || _0x129a62.url;
        if (!_0x2249c9 || !_0x2249c9.includes("gladiatus.gameforge.com")) return;
        const _0xa3d173 = _0x2249c9.includes("/game/") || _0x2249c9.includes("mod="),
          _0x66bb5e = _0x2249c9.includes("mod=start") || _0x2249c9.includes("mod=login");
        if (!_0xa3d173 && !_0x66bb5e) return;
        const _0x28a15e = _0xe71e83.get(_0x578072) || {};
        _0x32d47e.set(_0x1eddac, {
          ..._0x28a15e,
          playerId: _0x28a15e.playerId || null,
          server: _0x28a15e.server || null,
          url: _0x2249c9,
          isRunning: _0x28a15e.isRunning ?? !0x1,
          expiredTime: _0x2d2540.now() + 0x1388,
          delay: 0x1388
        });
      } else {
        const _0x197f85 = _tabData.get(_0x111b34.tab.id);
        _0x197f85 && (_0x197f85.lastHeartbeat = Date.now(), "boolean" == typeof _0x2872d3.hidden && (_0x197f85.hidden = _0x2872d3.hidden), _tabData.set(_0x111b34.tab.id, _0x197f85));
      }
    }
    const _0x2166c9 = {};
    return _0x2166c9.pong = !0x0, _0x3a363c(_0x2166c9), !0x1;
  }
  if ("registerTab" === _0x2872d3.action && _0x111b34.tab) {
    if ("tSzTh" !== "DNFPe") {
      const _0x448f7b = _tabData.get(_0x111b34.tab.id) || {},
        _0x456b75 = {
          ..._0x448f7b
        };
      _0x456b75.playerId = _0x2872d3.playerId || _0x448f7b.playerId, _0x456b75.server = _0x2872d3.server || _0x448f7b.server, _0x456b75.language = _0x2872d3.language ?? _0x448f7b.language, _0x456b75.url = _0x2872d3.url ?? _0x448f7b.url, _0x456b75.isRunning = _0x2872d3.isRunning ?? _0x448f7b.isRunning, _0x456b75.delay = _0x2872d3.delay || _0x448f7b.delay || 0x1388;
      const _0x10e821 = {};
      return _0x10e821.ok = !0x0, _tabData.set(_0x111b34.tab.id, _0x456b75), _saveTabDataToSession(), _0x3a363c(_0x10e821), !0x1;
    } else _0x469de1.runtime.lastError;
  }
  if ("registerTab" === _0x2872d3.action && !_0x111b34.tab) return !0x1;
  if ("hasOtherTabRunning" === _0x2872d3.action && _0x111b34.tab) {
    const _0x6dc74c = _0x111b34.tab.id,
      _0x2a8bf6 = _tabData.get(_0x6dc74c),
      _0xe04e51 = _0x2a8bf6 && _0x2a8bf6.playerId,
      _0x4725c3 = {};
    return _0x4725c3.hasOtherTabRunning = !0x1, _0xe04e51 ? (_hasOtherTabRunning(_0x6dc74c, _0xe04e51).then(_0x4b1ca6 => {
      const _0x4b3efd = _0x2be498,
        _0x16709a = {};
      _0x16709a.hasOtherTabRunning = _0x4b1ca6, _0x3a363c(_0x16709a);
    }).catch(() => {
      const _0x995b12 = _0x2be498,
        _0x4bffef = {};
      _0x4bffef.hasOtherTabRunning = !0x1, _0x3a363c(_0x4bffef);
    }), !0x0) : (_0x3a363c(_0x4725c3), !0x1);
  }
  if ("schedulePauseResume" === _0x2872d3.action && _0x111b34.tab) {
    if ("YRWgm" !== "YRWgm") _0x1c7fb5.delete(_0x5e5af1), _0x275e9e();else {
      const _0x364205 = _0x111b34.tab.id,
        _0x2a4d4b = _0x2872d3.forceStartTime || 0x0;
      if (_0x2a4d4b > 0x0) {
        const _0xf756bc = Math.max(0.5, (_0x2a4d4b - Date.now()) / 0xea60),
          _0x422c3f = "tbg_pause_" + _0x364205,
          _0x9662ef = {};
        _0x9662ef.delayInMinutes = _0xf756bc, chrome.alarms.create(_0x422c3f, _0x9662ef);
        const _0x3fb7a3 = _tabData.get(_0x364205) || {};
        _0x3fb7a3.pauseResumeTime = _0x2a4d4b, _0x3fb7a3.pauseUrl = _0x111b34.tab.url, _tabData.set(_0x364205, _0x3fb7a3), _saveTabDataToSession();
      }
      const _0x5ea459 = {};
      return _0x5ea459.ok = !0x0, _0x3a363c(_0x5ea459), !0x1;
    }
  }
  if ("cancelPauseResume" === _0x2872d3.action && _0x111b34.tab) {
    const _0x51b781 = _0x111b34.tab.id,
      _0x548f18 = "tbg_pause_" + _0x51b781;
    chrome.alarms.clear(_0x548f18, () => {
      const _0x1a7ba1 = _0x2be498;
      chrome.runtime.lastError;
    });
    const _0x29b365 = _tabData.get(_0x51b781),
      _0x2e8ef = {};
    return _0x2e8ef.ok = !0x0, _0x29b365 && (delete _0x29b365.pauseResumeTime, _tabData.set(_0x51b781, _0x29b365), _saveTabDataToSession()), _0x3a363c(_0x2e8ef), !0x1;
  }
  const _0x2d9d8c = {};
  _0x2d9d8c.active = !0x0;
  const _0x5c98e0 = {};
  _0x5c98e0.ok = !0x0;
  if ("activateTab" === _0x2872d3.action && _0x111b34.tab) return chrome.tabs.update(_0x111b34.tab.id, _0x2d9d8c, () => {
    const _0x5c4eb6 = _0x2be498;
    chrome.runtime.lastError;
  }), _0x3a363c(_0x5c98e0), !0x1;
  if ("lobby:getReloginOpts" === _0x2872d3.action) {
    const _0x2d75c8 = _0x111b34.tab ? _0x111b34.tab.id : null,
      _0x52fb1e = null != _0x2d75c8 ? _tabData.get(_0x2d75c8) : null,
      _0x33b1af = {};
    _0x33b1af.shouldLogin = !0x1;
    if (!_0x52fb1e || !_0x52fb1e.isRunning || !_0x52fb1e.playerId) return _0x3a363c(_0x33b1af), !0x0;
    const _0x37b403 = _0x52fb1e.playerId,
      _0x22345d = [];
    for (const [_0x40d723, _0x2f1049] of _tabData) _0x2f1049 && _0x2f1049.playerId == _0x37b403 && _0x22345d.push(_0x40d723);
    for (const _0x4b6150 of _0x22345d) if (_0x4b6150 !== _0x2d75c8) {
      try {
        if ("yuEhM" === "yuEhM") chrome.tabs.remove(parseInt(_0x4b6150), () => {
          const _0x28b2c8 = _0x2be498;
          chrome.runtime.lastError;
        });else {
          const _0x452505 = {
              qaEoc: function (_0x329cef, _0x5a9bdd) {
                const _0x534f96 = _0x2be498;
                return _0x329cef(_0x5a9bdd);
              }
            },
            _0x4241c7 = _0x5f0736.tab.id,
            _0x366e8f = _0x21276e.get(_0x4241c7),
            _0x50517d = _0x366e8f && _0x366e8f.playerId,
            _0x5a410c = {};
          return _0x5a410c.hasOtherTabRunning = !0x1, _0x50517d ? (_0x1b818b(_0x4241c7, _0x50517d).then(_0x49f386 => {
            const _0x200aa2 = _0x2be498,
              _0x35eef9 = {};
            _0x35eef9.hasOtherTabRunning = _0x49f386, _0x1b00c4(_0x35eef9);
          }).catch(() => {
            const _0x2e7117 = _0x2be498,
              _0x4a5b77 = {};
            _0x4a5b77.hasOtherTabRunning = !0x1, _0x452505.qaEoc(_0x870d98, _0x4a5b77);
          }), !0x0) : (_0x576f8a(_0x5a410c), !0x1);
        }
      } catch (_0x13dc11) {}
      _tabData.delete(_0x4b6150);
    }
    return _0x52fb1e.expiredTime = Date.now() + 0x4e20, _tabData.set(_0x2d75c8, _0x52fb1e), _0x3a363c({
      shouldLogin: !0x0,
      playerId: _0x52fb1e.playerId,
      server: _0x52fb1e.server,
      language: _0x52fb1e.language,
      uwTravelEndTime: _0x52fb1e.uwTravelEndTime
    }), !0x0;
  }
  return !0x1;
}), chrome.alarms.onAlarm.addListener(async _0x1612ab => {
  const _0x36be1f = _0x5b0fc4;
  if ("tbg_hidden_reload" === _0x1612ab.name) return void (await _reloadHiddenTabs());
  if (!_0x1612ab.name.startsWith("tbg_pause_")) return;
  const _0x3e6d29 = parseInt(_0x1612ab.name.replace("tbg_pause_", ''), 0xa),
    _0x2d21a0 = _tabData.get(_0x3e6d29);
  if (!_0x2d21a0) return;
  const _0xc78822 = _0x2d21a0.pauseUrl || _0x2d21a0.url || '',
    _0x42cd6a = _0xc78822.split('?')[0x0],
    _0x2e2098 = _0xc78822.match(/[?&]sh=([^&]*)/),
    _0x29a3fe = _0x42cd6a + "?mod=overview&sh=" + (_0x2e2098 ? _0x2e2098[0x1] : '');
  try {
    if ("MBKsk" === "liGIA") {
      const _0x8c62be = {};
      _0x8c62be.hasOtherTabRunning = _0xede73a, _0x65fb3b(_0x8c62be);
    } else {
      const _0x3ba23e = {};
      _0x3ba23e.url = _0x29a3fe, _0x3ba23e.active = !0x0, await chrome.tabs.update(_0x3e6d29, _0x3ba23e), _0x2d21a0.url = _0x29a3fe, _0x2d21a0.lastHeartbeat = Date.now(), delete _0x2d21a0.pauseResumeTime, _tabData.set(_0x3e6d29, _0x2d21a0), _saveTabDataToSession();
    }
  } catch (_0x2cadfb) {
    _tabData.delete(_0x3e6d29), _saveTabDataToSession();
  }
});
const UPDATE_CHECK_INTERVAL_MIN = 0x1e,
  UPDATE_URL = "https://topbotgladiatus.github.io/updates.json";
function _isVersionNewer(_0x49594f, _0x1e2284) {
  const _0x5ac97b = _0x5b0fc4;
  if (!_0x49594f || !_0x1e2284) return !0x1;
  const _0x15b1f9 = String(_0x49594f).split('.'),
    _0x1c4b3e = String(_0x1e2284).split('.'),
    _0x17eb9b = Math.max(_0x15b1f9.length, _0x1c4b3e.length);
  for (let _0x41cbc8 = 0x0; _0x41cbc8 < _0x17eb9b; _0x41cbc8++) {
    const _0x46ce3c = parseInt(_0x15b1f9[_0x41cbc8] || '0', 0xa),
      _0x26a57d = parseInt(_0x1c4b3e[_0x41cbc8] || '0', 0xa);
    if (_0x46ce3c > _0x26a57d) return !0x0;
    if (_0x46ce3c < _0x26a57d) return !0x1;
  }
  return !0x1;
}
async function _checkForUpdates() {
  const _0x159853 = _0x5b0fc4;
  try {
    const _0xf33ce7 = {};
    _0xf33ce7.cache = "no-store";
    const _0x36bfc3 = await fetch(UPDATE_URL, _0xf33ce7);
    if (!_0x36bfc3.ok) return;
    const _0x323aaa = await _0x36bfc3.json(),
      _0x2201f6 = chrome.runtime.getManifest().version;
    if (_isVersionNewer(_0x323aaa.latestVersion, _0x2201f6)) {
      if ("mDNIx" !== "nzLeX") {
        await chrome.storage.local.set({
          tbg_update: {
            version: _0x323aaa.latestVersion,
            downloadUrl: _0x323aaa.downloadUrl,
            changelogUrl: _0x323aaa.changelogUrl,
            isFix: _0x323aaa.isFix || !0x1,
            detectedAt: Date.now()
          }
        });
        const _0x2f9188 = await chrome.tabs.query({}),
          _0x3489a0 = {};
        _0x3489a0.type = "TBG_UPDATE_AVAILABLE", _0x3489a0.version = _0x323aaa.latestVersion, _0x3489a0.downloadUrl = _0x323aaa.downloadUrl, _0x3489a0.changelogUrl = _0x323aaa.changelogUrl, _0x3489a0.isFix = _0x323aaa.isFix || !0x1;
        for (const _0x3fea58 of _0x2f9188) _0x3fea58.url && _0x3fea58.url.includes("gladiatus.gameforge.com") && chrome.tabs.sendMessage(_0x3fea58.id, _0x3489a0).catch(() => {});
      } else {
        try {
          _0x5ce87d.tabs.remove(_0x424170(_0x337a09), () => {
            const _0x466a48 = _0x159853;
            _0x22a48f.runtime.lastError;
          });
        } catch (_0x54ff87) {}
        _0x580dc8.delete(_0x25fede);
      }
    } else await chrome.storage.local.remove(["tbg_update", "tbg_update_dismissed"]);
  } catch (_0xa4c7b) {}
}
const _0x194df8 = {};
_0x194df8.periodInMinutes = 0x1e, chrome.alarms.create("tbg_update_check", _0x194df8), chrome.alarms.onAlarm.addListener(_0x4e94ba => {
  const _0x2949a8 = _0x5b0fc4,
    _0x1d1d68 = {};
  _0x1d1d68.eMmed = function (_0x26618c, _0x4b70de) {
    return _0x26618c === _0x4b70de;
  }, _0x1d1d68.Scwzq = "tbg_update_check";
  const _0x2cf113 = _0x1d1d68;
  _0x2cf113.eMmed(_0x2cf113.Scwzq, _0x4e94ba.name) && _checkForUpdates();
}), _checkForUpdates();