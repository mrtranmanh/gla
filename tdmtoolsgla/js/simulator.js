(function () {
    'use strict';

    const BOSSES = [
        {
            id: 'boss-178',
            name: 'Taximagulus (Boss) — Level 178 (Kent)',
            level: 178, hp: 11147,
            str: 356, dex: 1557, agi: 1993, con: 1139, cha: 2492, int: 1495,
            armour: 30070, armMin: 407, armMax: 500,
            dmgMin: 1096, dmgMax: 1345,
            crit: 0.05, blk: 0.22, avoidCrit: 0.00
        },
        {
            id: 'boss-190',
            name: 'Togodumnus (Boss) — Level 190 (The Ford)',
            level: 190, hp: 12535,
            str: 418, dex: 1900, agi: 2394, con: 1368, cha: 2660, int: 1786,
            armour: 33576, armMin: 455, armMax: 558,
            dmgMin: 1316, dmgMax: 1615,
            crit: 0.05, blk: 0.26, avoidCrit: 0.00
        },
        {
            id: 'boss-197',
            name: 'Caratacus (Boss) — Level 197 (Camulodunum)',
            level: 197, hp: 13694,
            str: 512, dex: 2019, agi: 2758, con: 1576, cha: 3378, int: 2048,
            armour: 38791, armMin: 525, armMax: 645,
            dmgMin: 1274, dmgMax: 1563,
            crit: 0.05, blk: 0.33, avoidCrit: 0.00
        },
        {
            id: 'boss-209',
            name: 'Ordovices (Boss) — Level 209 (Cambria)',
            level: 209, hp: 13798,
            str: 627, dex: 2403, agi: 2852, con: 1839, cha: 3950, int: 2424,
            armour: 49630, armMin: 671, armMax: 826,
            dmgMin: 1416, dmgMax: 2291,
            crit: 0.05, blk: 0.41, avoidCrit: 0.00
        },
        {
            id: 'boss-216',
            name: 'Antenociticus (Boss) — Level 216 (Mona Isle)',
            level: 216, hp: 14182,
            str: 734, dex: 2268, agi: 2494, con: 2116, cha: 3405, int: 2592,
            armour: 55114, armMin: 745, armMax: 918,
            dmgMin: 1596, dmgMax: 1959,
            crit: 0.05, blk: 0.49, avoidCrit: 0.00
        }
    ];

    const SLOTS = [
        { id: 'Chest', label: 'Chest', file: 'Armour.json', defaultBase: 'Leather armour', enchantType: 'arm', defaultEnchant: 535 },
        { id: 'Helmet', label: 'Helmet', file: 'Helmets.json', defaultBase: 'Iron cap', enchantType: 'arm', defaultEnchant: 450 },
        { id: 'Gloves', label: 'Gloves', file: 'Gloves.json', defaultBase: 'Leather gloves', enchantType: 'arm', defaultEnchant: 453 },
        { id: 'Weapon', label: 'Weapon', file: 'Weapons.json', defaultBase: 'Short dagger', enchantType: 'dmg', defaultEnchant: 52 },
        { id: 'Shield', label: 'Shield', file: 'Shields.json', defaultBase: 'Titanium Shield', enchantType: 'arm', defaultEnchant: 550 },
        { id: 'Shoes', label: 'Shoes', file: 'Shoes.json', defaultBase: 'Plate boots', enchantType: 'arm', defaultEnchant: 550 },
        { id: 'Amulet', label: 'Amulet', file: 'Amulets.json', defaultBase: 'Gold symbol', enchantType: 'none', defaultEnchant: 0 },
        { id: 'Ring1', label: 'Ring 1', file: 'Rings.json', defaultBase: 'Golden ring', enchantType: 'none', defaultEnchant: 0 },
        { id: 'Ring2', label: 'Ring 2', file: 'Rings.json', defaultBase: 'Golden ring', enchantType: 'none', defaultEnchant: 0 }
    ];

    let prefixes = [];
    let suffixes = [];
    let equipByFile = {};
    let currentGameOverride = null;

    async function loadJson(relPath) {
        const url = typeof chrome !== 'undefined' && chrome.runtime && chrome.runtime.getURL
            ? chrome.runtime.getURL(relPath)
            : relPath;
        const res = await fetch(url);
        return res.json();
    }

    function getBaseArmourWhite(item) {
        const redPlus = (item.variants || []).find(v => v.quality === 'Red+');
        if (redPlus && typeof redPlus.armour === 'number') return redPlus.armour / 2;
        const common = (item.variants || []).find(v => v.quality === 'Common');
        return common && typeof common.armour === 'number' ? common.armour : 0;
    }

    function getBaseLevel(item) {
        const v = (item.variants || [])[0];
        return v && typeof v.level === 'number' ? v.level : 1;
    }

    function calcItemArmour(slotId, baseObj, pre, suf, enchant) {
        const qualMult = 2.0; // Red+ 100% Cond
        const L = baseObj.level + pre.level + suf.level;
        const affixArm = (pre.arm + suf.arm) * qualMult;
        let baseArm = 0;
        const slotScale = { Chest: 1.0, Shield: 1.0, Shoes: 0.60, Helmet: 0.50, Gloves: 0.30 };
        if (slotScale[slotId]) {
            const base0 = baseObj.armWhite || 0;
            const whiteScaled = base0 + (10 * (L - 1) + 0.05 * L * (L - 1)) * slotScale[slotId];
            baseArm = Math.round(whiteScaled * qualMult);
        }
        return baseArm + affixArm + (slotId !== 'Weapon' ? enchant : 0);
    }

    function calcWeaponDmg(L, baseName, enchant) {
        // Calibrated from char.html (Short dagger L181 = 492-608 base) & test-char.html (L216 = 584-720 base)
        const minBase = Math.round(L * 2.63 + 16);
        const maxBase = Math.round(L * 3.20 + 29);
        const swordAdj = baseName === 'Broad sword' ? -6 : 0;
        return [minBase + swordAdj + enchant, maxBase + swordAdj + enchant];
    }

    function buildSlotRows() {
        const tbody = document.getElementById('gearBody');
        tbody.innerHTML = '';
        SLOTS.forEach(slot => {
            const tr = document.createElement('tr');
            tr.dataset.slot = slot.id;

            const tdSlot = document.createElement('td');
            tdSlot.className = 'slot-name';
            tdSlot.textContent = slot.label;

            const tdBase = document.createElement('td');
            const selBase = document.createElement('select');
            selBase.className = 'base';
            const list = slot.bases || equipByFile[slot.file] || [];
            list.forEach(b => {
                const opt = document.createElement('option');
                opt.value = b.name;
                opt.textContent = `${b.name} (L${b.level})`;
                if (b.name === slot.defaultBase) opt.selected = true;
                selBase.appendChild(opt);
            });
            tdBase.appendChild(selBase);

            const tdPre = document.createElement('td');
            const selPre = document.createElement('input');
            selPre.type = 'text';
            selPre.className = 'affix pre';
            selPre.setAttribute('list', 'prefixDatalist');
            selPre.placeholder = 'Gõ tìm Prefix...';
            selPre.addEventListener('focus', () => selPre.select());
            tdPre.appendChild(selPre);

            const tdSuf = document.createElement('td');
            const selSuf = document.createElement('input');
            selSuf.type = 'text';
            selSuf.className = 'affix suf';
            selSuf.setAttribute('list', 'suffixDatalist');
            selSuf.placeholder = 'Gõ tìm Suffix...';
            selSuf.addEventListener('focus', () => selSuf.select());
            tdSuf.appendChild(selSuf);

            const tdLvl = document.createElement('td');
            tdLvl.className = 'ilvl';
            tdLvl.textContent = '1';

            const tdEnc = document.createElement('td');
            if (slot.enchantType !== 'none') {
                const inp = document.createElement('input');
                inp.type = 'number';
                inp.className = 'enchant';
                inp.value = slot.defaultEnchant;
                tdEnc.appendChild(inp);
                inp.addEventListener('input', recalcAll);
            } else {
                tdEnc.textContent = '—';
                tdEnc.className = 'muted';
            }

            [selBase, selPre, selSuf].forEach(el => el.addEventListener('change', () => {
                currentGameOverride = null;
                recalcAll();
            }));

            tr.append(tdSlot, tdBase, tdPre, tdSuf, tdLvl, tdEnc);
            tbody.appendChild(tr);
        });
    }

    function applyPreset(level, baseMap, gearSpec) {
        currentGameOverride = null;
        document.getElementById('charLevel').value = level;
        document.getElementById('baseStr').value = baseMap.str;
        document.getElementById('baseDex').value = baseMap.dex;
        document.getElementById('baseAgi').value = baseMap.agi;
        document.getElementById('baseCon').value = baseMap.con;
        document.getElementById('baseCha').value = baseMap.cha;
        document.getElementById('baseInt').value = baseMap.int;

        SLOTS.forEach(slot => {
            const spec = gearSpec[slot.id];
            if (!spec) return;
            const tr = document.querySelector(`tr[data-slot="${slot.id}"]`);
            tr.querySelector('.base').value = spec.base;
            tr.querySelector('.pre').value = spec.pre;
            tr.querySelector('.suf').value = spec.suf;
            const enc = tr.querySelector('.enchant');
            if (enc && typeof spec.enc === 'number') enc.value = spec.enc;
        });
        recalcAll();
    }

    function computeCharacterStats() {
        const level = parseInt(document.getElementById('charLevel').value, 10) || 180;
        const maxItemLvl = level + 16;
        document.getElementById('maxItemBadge').textContent = `Max Item Level: ${maxItemLvl}`;

        const bStr = parseInt(document.getElementById('baseStr').value, 10) || 0;
        const bDex = parseInt(document.getElementById('baseDex').value, 10) || 0;
        const bAgi = parseInt(document.getElementById('baseAgi').value, 10) || 0;
        const bCon = parseInt(document.getElementById('baseCon').value, 10) || 0;
        const bCha = parseInt(document.getElementById('baseCha').value, 10) || 0;
        const bInt = parseInt(document.getElementById('baseInt').value, 10) || 0;

        const buffDex = parseInt(document.getElementById('buffDex').value, 10) || 0;
        const buffAgi = parseInt(document.getElementById('buffAgi').value, 10) || 0;
        const buffDmg = parseInt(document.getElementById('buffDmg').value, 10) || 0;
        const buffArm = parseInt(document.getElementById('buffArm').value, 10) || 0;
        const pactHp = parseInt(document.getElementById('pactHp').value, 10) || 0;

        if (currentGameOverride) {
            const g = currentGameOverride;
            const dmgMin = (g.dmgMin || 1000) + buffDmg;
            const dmgMax = (g.dmgMax || 1100) + buffDmg;
            const arm = (g.armour || 40000) + buffArm;
            return {
                level, hp: (g.hp || 44000),
                dmgMin, dmgMax, armour: arm,
                armMin: Math.floor(arm * 0.0135), armMax: Math.floor(arm * 0.01667),
                str: g.str || bStr, dex: (g.dex || bDex) + buffDex,
                agi: (g.agi || bAgi) + buffAgi, con: g.con || bCon,
                cha: g.cha || bCha, int: g.int || bInt,
                critPct: 0.50, blkPct: 0.50, avoidCritPct: 0.25,
                critVal: 0, critReq: 1, blkVal: 0, blkReq: 1, hardVal: 0, hardReq: 1,
                fromGame: true
            };
        }

        const preMap = Object.fromEntries(prefixes.map(p => [p.name, p]));
        const sufMap = Object.fromEntries(suffixes.map(s => [s.name, s]));

        const tot = {
            dmg: 0, arm: 0, hp: 0, crit: 0, block: 0, hard: 0,
            str: 0, strP: 0, dex: 0, dexP: 0, agi: 0, agiP: 0,
            con: 0, conP: 0, cha: 0, chaP: 0, int: 0, intP: 0
        };
        let weapDmg = [500, 620];

        SLOTS.forEach(slot => {
            const tr = document.querySelector(`tr[data-slot="${slot.id}"]`);
            const baseName = tr.querySelector('.base').value;
            const pre = preMap[tr.querySelector('.pre').value] || prefixes[0];
            const suf = sufMap[tr.querySelector('.suf').value] || suffixes[0];
            const encEl = tr.querySelector('.enchant');
            const enc = encEl ? (parseInt(encEl.value, 10) || 0) : 0;

            const baseList = slot.bases || equipByFile[slot.file] || [];
            const baseObj = baseList.find(b => b.name === baseName) || { level: 1, armWhite: 0 };
            const ilvl = baseObj.level + pre.level + suf.level;

            const tdLvl = tr.querySelector('.ilvl');
            tdLvl.textContent = ilvl;
            tdLvl.classList.toggle('over', ilvl > maxItemLvl);

            const q = 2.0; // Red+
            tot.dmg += q * (pre.dmg + suf.dmg);
            tot.hp += q * (pre.hp + suf.hp);
            tot.crit += q * (pre.crit + suf.crit);
            tot.block += q * (pre.block + suf.block);
            tot.hard += q * (pre.hard + suf.hard);

            tot.str += q * (pre.str + suf.str);
            tot.dex += q * (pre.dex + suf.dex);
            tot.agi += q * (pre.agi + suf.agi);
            tot.con += q * (pre.con + suf.con);
            tot.cha += q * (pre.cha + suf.cha);
            tot.int += q * (pre.int + suf.int);

            // Apply note.txt slot restrictions
            if (slot.id !== 'Ring1' && slot.id !== 'Ring2' && slot.id !== 'Amulet') tot.strP += q * (pre.strP + suf.strP);
            if (slot.id !== 'Shoes') tot.dexP += q * (pre.dexP + suf.dexP);
            if (slot.id !== 'Chest') tot.agiP += q * (pre.agiP + suf.agiP);
            tot.conP += q * (pre.conP + suf.conP);
            if (slot.id !== 'Shield') tot.chaP += q * (pre.chaP + suf.chaP);
            tot.intP += q * (pre.intP + suf.intP);

            tot.arm += calcItemArmour(slot.id, baseObj, pre, suf, enc);
            if (slot.id === 'Weapon') {
                weapDmg = calcWeaponDmg(ilvl, baseName, enc);
            }
        });

        const capFor = (base) => {
            const trainCap = 5 * level;
            return Math.min(base + Math.floor(trainCap * 0.7), Math.floor(base * 1.77));
        };
        const statVal = (base, flat, pct) => {
            const raw = base + flat + Math.floor(base * pct / 100);
            const hardCap = base + Math.floor(5 * level * 0.7);
            return Math.max(1, Math.min(raw, hardCap));
        };

        const str = statVal(bStr, tot.str, tot.strP);
        const dex = statVal(bDex, tot.dex, tot.dexP) + buffDex;
        const agi = statVal(bAgi, tot.agi, tot.agiP) + buffAgi;
        const con = statVal(bCon, tot.con, tot.conP);
        const cha = statVal(bCha, tot.cha, tot.chaP);
        const inte = statVal(bInt, tot.int, tot.intP);

        const dmgMin = weapDmg[0] + Math.floor(str / 10) + tot.dmg + buffDmg;
        const dmgMax = weapDmg[1] + Math.floor(str / 10) + tot.dmg + buffDmg;
        const armour = tot.arm + buffArm;
        const armMin = Math.floor(armour * 0.0135);
        const armMax = Math.floor(armour * 0.01667);
        const hp = level * 25 + con * 25 - 25 + tot.hp + pactHp;

        const critReq = Math.round(level * 4.76 - 38);
        const blkReq = Math.round(level * 5.33 + 23);
        const hardReq = Math.round(level * 1.80 + 1);

        const critVal = tot.crit + Math.floor(dex / 10);
        const blkVal = tot.block + Math.floor(str / 10);
        const hardVal = tot.hard + Math.floor(agi / 10);

        const critPct = Math.min(0.50, critVal / (critReq * 2));
        const blkPct = Math.min(0.50, blkVal / (blkReq * 2));
        const avoidCritPct = Math.min(0.25, hardVal / (hardReq * 4));

        return {
            level, hp, dmgMin, dmgMax, armour, armMin, armMax,
            str, dex, agi, con, cha, int: inte,
            critVal, critReq, critPct,
            blkVal, blkReq, blkPct,
            hardVal, hardReq, avoidCritPct,
            cap: 5 * level + Math.floor(5 * level * 0.7)
        };
    }

    function recalcAll() {
        const s = computeCharacterStats();
        const box = document.getElementById('summaryStats');
        const pct = (v) => `${Math.round(v * 100)}%`;
        const cls = (v, target) => v >= target ? 'ok' : (v >= target * 0.9 ? 'warn' : 'bad');

        box.innerHTML = `
            <div class="stat-box"><div class="k">Life Points</div><div class="v">${s.hp.toLocaleString()}</div></div>
            <div class="stat-box"><div class="k">Damage</div><div class="v">${s.dmgMin} – ${s.dmgMax}</div></div>
            <div class="stat-box"><div class="k">Armour</div><div class="v">${s.armour.toLocaleString()} <span class="muted">(${s.armMin}-${s.armMax})</span></div></div>
            <div class="stat-box"><div class="k">Crit %</div><div class="v ${cls(s.critPct, 0.50)}">${pct(s.critPct)} <span class="muted">${s.fromGame ? '' : `(${s.critVal}/${s.critReq})`}</span></div></div>
            <div class="stat-box"><div class="k">Block %</div><div class="v ${cls(s.blkPct, 0.50)}">${pct(s.blkPct)} <span class="muted">${s.fromGame ? '' : `(${s.blkVal}/${s.blkReq})`}</span></div></div>
            <div class="stat-box"><div class="k">Avoid Crit %</div><div class="v ${cls(s.avoidCritPct, 0.25)}">${pct(s.avoidCritPct)} <span class="muted">${s.fromGame ? '' : `(${s.hardVal}/${s.hardReq})`}</span></div></div>
            <div class="stat-box"><div class="k">Str / Cha</div><div class="v">${s.str} / ${s.cha}</div></div>
            <div class="stat-box"><div class="k">Dex / Agi</div><div class="v">${s.dex} / ${s.agi}</div></div>
            <div class="stat-box"><div class="k">Con / Int</div><div class="v">${s.con} / ${s.int}</div></div>
        `;
        updateBossInfo(s);
    }

    function updateBossInfo(s) {
        const boss = BOSSES.find(b => b.id === document.getElementById('bossSelect').value) || BOSSES[0];
        const pHit = s.dex / (s.dex + boss.agi);
        const pDbl = Math.min(1, (s.cha * s.dex) / (boss.int * boss.agi) * 0.1);
        const bHit = boss.dex / (boss.dex + s.agi);
        const bDbl = Math.min(1, (boss.cha * boss.dex) / (s.int * s.agi) * 0.1);
        document.getElementById('bossInfo').textContent =
            `Boss HP: ${boss.hp.toLocaleString()} | Dmg: ${boss.dmgMin}-${boss.dmgMax} | Arm: ${boss.armour.toLocaleString()} (${boss.armMin}-${boss.armMax}) | ` +
            `Ta Hit: ${(pHit * 100).toFixed(1)}% (Dbl ${(pDbl * 100).toFixed(1)}%) | Boss Hit: ${(bHit * 100).toFixed(1)}% (Dbl ${(bDbl * 100).toFixed(1)}%)`;
    }

    function runSimulation() {
        const s = computeCharacterStats();
        const boss = BOSSES.find(b => b.id === document.getElementById('bossSelect').value) || BOSSES[0];
        const n = parseInt(document.getElementById('sampleSelect').value, 10) || 10000;

        const pHit = s.dex / (s.dex + boss.agi);
        const pDbl = Math.min(1, (s.cha * s.dex) / (boss.int * boss.agi) * 0.1);
        const bHit = boss.dex / (boss.dex + s.agi);
        const bDbl = Math.min(1, (boss.cha * boss.dex) / (s.int * s.agi) * 0.1);

        let wins = 0, losses = 0, draws = 0, totalRounds = 0, winHpLeft = 0;

        const randInt = (min, max) => min + Math.floor(Math.random() * (max - min + 1));

        for (let i = 0; i < n; i++) {
            let pHp = s.hp;
            let bHp = boss.hp;
            let rnd = 0;

            for (rnd = 1; rnd <= 20; rnd++) {
                // Boss acts
                const bHits = 1 + (Math.random() < bDbl ? 1 : 0);
                for (let h = 0; h < bHits; h++) {
                    if (pHp <= 0 || bHp <= 0) break;
                    if (Math.random() < bHit) {
                        let dmg = randInt(boss.dmgMin, boss.dmgMax);
                        if (Math.random() < boss.crit * (1 - s.avoidCritPct)) dmg *= 2;
                        if (Math.random() < s.blkPct) dmg = Math.floor(dmg * 0.5);
                        const arm = randInt(s.armMin, s.armMax);
                        pHp -= Math.max(0, dmg - arm);
                    }
                }
                if (pHp <= 0) break;

                // Player acts
                const pHits = 1 + (Math.random() < pDbl ? 1 : 0);
                for (let h = 0; h < pHits; h++) {
                    if (pHp <= 0 || bHp <= 0) break;
                    if (Math.random() < pHit) {
                        let dmg = randInt(s.dmgMin, s.dmgMax);
                        if (Math.random() < s.critPct * (1 - boss.avoidCrit)) dmg *= 2;
                        if (Math.random() < boss.blk) dmg = Math.floor(dmg * 0.5);
                        const arm = randInt(boss.armMin, boss.armMax);
                        bHp -= Math.max(0, dmg - arm);
                    }
                }
                if (bHp <= 0) break;
            }

            totalRounds += Math.min(20, rnd);
            if (bHp <= 0) {
                wins++;
                winHpLeft += Math.max(0, pHp);
            } else if (pHp <= 0) {
                losses++;
            } else {
                const pDealt = boss.hp - bHp;
                const bDealt = s.hp - pHp;
                if (pDealt > bDealt) {
                    wins++;
                    winHpLeft += pHp;
                } else if (bDealt > pDealt) {
                    losses++;
                } else {
                    draws++;
                }
            }
        }

        document.getElementById('winPct').textContent = `${(wins / n * 100).toFixed(1)}%`;
        document.getElementById('lossPct').textContent = `${(losses / n * 100).toFixed(1)}%`;
        document.getElementById('drawPct').textContent = `${(draws / n * 100).toFixed(1)}%`;
        document.getElementById('simDetails').innerHTML =
            `Trung bình <b>${(totalRounds / n).toFixed(1)}</b> hiệp/trận | Máu còn trung bình khi thắng: <b>${wins ? Math.round(winHpLeft / wins).toLocaleString() : 0}</b> HP.<br>` +
            `<i>Chuẩn 20 hiệp theo game thật (thường khắt khe hơn Fansite Simulator khoảng ~4–6%).</i>`;
    }

    async function init() {
        const [pre, suf, arm, helm, glv, shd, sho, wpn, amu, rng] = await Promise.all([
            loadJson('data/scroll/Item-Prefixes.json'),
            loadJson('data/scroll/Item-Suffixes.json'),
            loadJson('data/equipment/Armour.json'),
            loadJson('data/equipment/Helmets.json'),
            loadJson('data/equipment/Gloves.json'),
            loadJson('data/equipment/Shields.json'),
            loadJson('data/equipment/Shoes.json'),
            loadJson('data/equipment/Weapons.json'),
            loadJson('data/equipment/Amulets.json'),
            loadJson('data/equipment/Rings.json')
        ]);

        const makeNone = (sample) => {
            const obj = { ...sample, name: 'None', level: 0 };
            for (const k of Object.keys(obj)) {
                if (typeof obj[k] === 'number') obj[k] = 0;
            }
            return obj;
        };
        prefixes = [makeNone(pre[0]), ...pre.slice().sort((a, b) => b.level - a.level)];
        suffixes = [makeNone(suf[0]), ...suf.slice().sort((a, b) => b.level - a.level)];

        const makeDatalist = (id, list) => {
            let dl = document.getElementById(id);
            if (!dl) {
                dl = document.createElement('datalist');
                dl.id = id;
                document.body.appendChild(dl);
            }
            dl.innerHTML = '';
            list.forEach(item => {
                const opt = document.createElement('option');
                opt.value = item.name;
                opt.textContent = `${item.name} (${item.level})`;
                dl.appendChild(opt);
            });
        };
        makeDatalist('prefixDatalist', prefixes);
        makeDatalist('suffixDatalist', suffixes);
        const mapEquip = (arr) => arr.map(x => ({ name: x.name, level: getBaseLevel(x), armWhite: getBaseArmourWhite(x) }));
        equipByFile = {
            'Armour.json': mapEquip(arm),
            'Helmets.json': mapEquip(helm),
            'Gloves.json': mapEquip(glv),
            'Shields.json': mapEquip(shd),
            'Shoes.json': mapEquip(sho),
            'Weapons.json': mapEquip(wpn),
            'Amulets.json': mapEquip(amu),
            'Rings.json': mapEquip(rng)
        };

        const bossSel = document.getElementById('bossSelect');
        BOSSES.forEach(b => {
            const opt = document.createElement('option');
            opt.value = b.id;
            opt.textContent = b.name;
            bossSel.appendChild(opt);
        });

        buildSlotRows();

        document.getElementById('capBaseBtn').addEventListener('click', () => {
            const lv = parseInt(document.getElementById('charLevel').value, 10) || 180;
            const cap = lv * 5;
            ['baseDex', 'baseAgi', 'baseCon', 'baseInt'].forEach(id => {
                document.getElementById(id).value = cap;
            });
            currentGameOverride = null;
            recalcAll();
        });

        document.getElementById('clearBuffBtn').addEventListener('click', () => {
            ['buffDex', 'buffAgi', 'buffDmg', 'buffArm'].forEach(id => {
                document.getElementById(id).value = 0;
            });
            if (currentGameOverride) {
                const lv = parseInt(document.getElementById('charLevel').value, 10) || currentGameOverride.level || 180;
                const addCap = Math.floor(5 * lv * 0.7);
                const capStat = (val, base) => Math.min(val, (base || lv * 5) + addCap);
                currentGameOverride.dex = capStat(currentGameOverride.dex, currentGameOverride.basicDex || lv * 5);
                currentGameOverride.agi = capStat(currentGameOverride.agi, currentGameOverride.basicAgi || lv * 5);
                currentGameOverride.con = capStat(currentGameOverride.con, currentGameOverride.basicCon || lv * 5);
                currentGameOverride.int = capStat(currentGameOverride.int, currentGameOverride.basicInt || lv * 5);
            }
            recalcAll();
            runSimulation();
        });

        ['charLevel', 'baseStr', 'baseDex', 'baseAgi', 'baseCon', 'baseCha', 'baseInt',
            'buffDex', 'buffAgi', 'buffDmg', 'buffArm', 'pactHp'].forEach(id => {
            document.getElementById(id).addEventListener('input', () => {
                if (!id.startsWith('buff')) currentGameOverride = null;
                recalcAll();
            });
        });

        bossSel.addEventListener('change', () => updateBossInfo(computeCharacterStats()));
        document.getElementById('simulateBtn').addEventListener('click', runSimulation);

        document.getElementById('preset178Btn').addEventListener('click', () => {
            applyPreset(167, { str: 740, dex: 835, agi: 835, con: 835, cha: 720, int: 835 }, {
                Chest: { base: 'Leather armour', pre: 'Lucius', suf: 'of Fortune', enc: 535 },
                Helmet: { base: 'Iron cap', pre: 'Lucius', suf: 'of Fortune', enc: 450 },
                Gloves: { base: 'Leather gloves', pre: 'Lucius', suf: 'of Fortune', enc: 453 },
                Weapon: { base: 'Short dagger', pre: 'Nicodemus`', suf: 'of Assassination', enc: 52 },
                Shield: { base: 'Planks', pre: 'Aulus`', suf: 'of the Inferno', enc: 426 },
                Shoes: { base: 'Sandals', pre: 'Aulus`', suf: 'of the Inferno', enc: 413 },
                Amulet: { base: 'Gold symbol', pre: 'Sebastianus`', suf: 'of Delicacy' },
                Ring1: { base: 'Golden ring', pre: 'Sebastianus`', suf: 'of Delicacy' },
                Ring2: { base: 'Golden ring', pre: 'Lucius', suf: 'of Fortune' }
            });
        });

        document.getElementById('preset190Btn').addEventListener('click', () => {
            applyPreset(195, { str: 740, dex: 975, agi: 975, con: 975, cha: 740, int: 975 }, {
                Chest: { base: 'Leather armour', pre: 'Lucius', suf: 'of Fortune', enc: 535 },
                Helmet: { base: 'Iron cap', pre: 'Lucius', suf: 'of Fortune', enc: 450 },
                Gloves: { base: 'Leather gloves', pre: 'Lucius', suf: 'of Fortune', enc: 453 },
                Weapon: { base: 'Gut graze', pre: 'Sebastianus`', suf: 'of Threat', enc: 52 },
                Shield: { base: 'Titanium Shield', pre: 'Lucius', suf: 'of Ramparts', enc: 550 },
                Shoes: { base: 'Sandals', pre: 'Timotius`', suf: 'of Solitude', enc: 550 },
                Amulet: { base: 'Gold symbol', pre: 'Sebastianus`', suf: 'of Fortune' },
                Ring1: { base: 'Golden ring', pre: 'Sebastianus`', suf: 'of Threat' },
                Ring2: { base: 'Golden ring', pre: 'Lucius', suf: 'of Fortune' }
            });
        });

        document.getElementById('preset190Pa2Btn').addEventListener('click', () => {
            applyPreset(201, { str: 740, dex: 1005, agi: 1005, con: 1005, cha: 740, int: 1005 }, {
                Chest: { base: 'Hard leather armour', pre: 'Lucius', suf: 'of Fortune', enc: 550 },
                Helmet: { base: 'Brass centurio', pre: 'Lucius', suf: 'of Fortune', enc: 550 },
                Gloves: { base: 'Plate gauntlets', pre: 'Lucius', suf: 'of Fortune', enc: 550 },
                Weapon: { base: 'Short dagger', pre: 'Sebastianus`', suf: 'of Ramparts', enc: 52 },
                Shield: { base: 'Titanium Shield', pre: 'Sebastianus`', suf: 'of Fortune', enc: 550 },
                Shoes: { base: 'Plate boots', pre: 'Sebastianus`', suf: 'of Fortune', enc: 550 },
                Amulet: { base: 'Gold symbol', pre: 'Timotius`', suf: 'of Solitude' },
                Ring1: { base: 'Golden ring', pre: 'Gratius`', suf: 'of the Eclipse' },
                Ring2: { base: 'Golden ring', pre: 'Sebastianus`', suf: 'of Fortune' }
            });
        });

        document.getElementById('preset190Pa3Btn').addEventListener('click', () => {
            applyPreset(200, { str: 740, dex: 1000, agi: 1000, con: 1000, cha: 740, int: 1000 }, {
                Chest: { base: 'Leather armour', pre: 'Lucius', suf: 'of Fortune', enc: 535 },
                Helmet: { base: 'Iron cap', pre: 'Lucius', suf: 'of Fortune', enc: 450 },
                Gloves: { base: 'Leather gloves', pre: 'Lucius', suf: 'of Fortune', enc: 453 },
                Weapon: { base: 'Short dagger', pre: 'Sebastianus`', suf: 'of Ramparts', enc: 52 },
                Shield: { base: 'Titanium Shield', pre: 'Sebastianus`', suf: 'of Fortune', enc: 550 },
                Shoes: { base: 'Plate boots', pre: 'Sebastianus`', suf: 'of Fortune', enc: 550 },
                Amulet: { base: 'Gold symbol', pre: 'Timotius`', suf: 'of Solitude' },
                Ring1: { base: 'Golden ring', pre: 'Gratius`', suf: 'of the Eclipse' },
                Ring2: { base: 'Golden ring', pre: 'Lucius', suf: 'of Fortune' }
            });
        });

        document.getElementById('preset197Btn').addEventListener('click', () => {
            applyPreset(215, { str: 740, dex: 1075, agi: 1075, con: 1075, cha: 740, int: 1075 }, {
                Chest: { base: 'Full plate', pre: 'Valcarus`', suf: 'of Virtuousness', enc: 550 },
                Helmet: { base: 'Brass centurio', pre: 'Baurus`', suf: 'of Dominance', enc: 550 },
                Gloves: { base: 'Plate gauntlets', pre: 'Valcarus`', suf: 'of Assassination', enc: 550 },
                Weapon: { base: 'Broad sword', pre: 'Valcarus`', suf: 'of Inspiration', enc: 52 },
                Shield: { base: 'Wooden shield', pre: 'Valcarus`', suf: 'of Inspiration', enc: 550 },
                Shoes: { base: 'Copper bandages', pre: 'Varus`', suf: 'of Wings', enc: 550 },
                Amulet: { base: 'Gold symbol', pre: 'Varus`', suf: 'of Wings' },
                Ring1: { base: 'Golden ring', pre: 'Lucius', suf: 'of Resolve' },
                Ring2: { base: 'Golden ring', pre: 'Lucius', suf: 'of Threat' }
            });
        });

        document.getElementById('syncProfileBtn').addEventListener('click', async () => {
            const url = prompt('Nhập link Profile Gladiatus (vd: https://s312-en.gladiatus.gameforge.com/game/index.php?mod=player&p=444602):');
            if (!url || !url.includes('gladiatus.gameforge.com')) return;
            try {
                const res = await fetch(url.trim(), { credentials: 'include' });
                if (!res.ok) throw new Error('HTTP ' + res.status);
                const html = await res.text();
                const safeHtml = html.replace(/<script[\s\S]*?<\/script>/gi, '').replace(/\son\w+\s*=\s*(?:"[^"]*"|'[^']*'|[^\s>]+)/gi, '');
                const doc = new DOMParser().parseFromString(safeHtml, 'text/html');

                const lvEl = doc.querySelector('#char_level, .charstats_value22');
                const level = parseInt((lvEl ? lvEl.textContent : '0').replace(/\D/g, ''), 10) || 174;

                const getBasic = (id, fallback) => {
                    const el = doc.getElementById(id);
                    if (!el) return fallback;
                    const tip = el.closest('[data-tooltip]')?.getAttribute('data-tooltip') || '';
                    const m = tip.match(/Basic[^0-9]*(\d+)/i);
                    return m ? parseInt(m[1], 10) : (parseInt(el.textContent.replace(/\D/g, ''), 10) || fallback);
                };
                const baseMap = {
                    str: getBasic('char_f0', 740),
                    dex: getBasic('char_f1', level * 5),
                    agi: getBasic('char_f2', level * 5),
                    con: getBasic('char_f3', level * 5),
                    cha: getBasic('char_f4', 740),
                    int: getBasic('char_f5', level * 5)
                };

                const containerMap = {
                    '5': 'Chest', '2': 'Helmet', '9': 'Gloves',
                    '3': 'Weapon', '4': 'Shield', '10': 'Shoes',
                    '11': 'Amulet', '6': 'Ring1', '7': 'Ring2'
                };
                const titleMap = {
                    'Chest Armour': 'Chest', 'Helmet': 'Helmet', 'Gloves': 'Gloves',
                    'Main Hand': 'Weapon', 'Off Hand': 'Shield', 'Shoes': 'Shoes',
                    'Amulet': 'Amulet', 'Ring 1': 'Ring1', 'Ring 2': 'Ring2'
                };
                const gearSpec = {};
                const preList = prefixes.map(p => p.name).sort((a, b) => b.length - a.length);
                const sufList = suffixes.map(s => s.name).sort((a, b) => b.length - a.length);

                const norm = (s) => s.replace(/['’`]/g, '`');
                const parseItem = (slotId, fullName, rawText) => {
                    if (!fullName || gearSpec[slotId]) return;
                    const fullNorm = norm(fullName);
                    let pre = preList.find(p => fullNorm.startsWith(norm(p) + ' ')) || '';
                    let rest = pre ? fullName.slice(pre.length + 1) : fullName;
                    let suf = sufList.find(s => rest.endsWith(' ' + s)) || '';
                    let base = suf ? rest.slice(0, rest.length - suf.length - 1).trim() : rest.trim();
                    let enc = 0;
                    const encMatch = rawText.match(/\+(\d+)\s*(?:Armour|Damage)/i);
                    if (encMatch) enc = parseInt(encMatch[1], 10) || 0;
                    gearSpec[slotId] = { base, pre: pre || prefixes[0].name, suf: suf || suffixes[0].name, enc };
                };

                for (const [cNum, slotId] of Object.entries(containerMap)) {
                    const el = doc.querySelector(`[data-container-number="${cNum}"][data-tooltip]`);
                    if (!el) continue;
                    const tip = el.getAttribute('data-tooltip') || '';
                    try {
                        const arr = JSON.parse(tip);
                        const fullName = arr?.[0]?.[0]?.[0] || '';
                        parseItem(slotId, fullName.trim(), tip);
                    } catch (e) {}
                }

                for (const [title, slotId] of Object.entries(titleMap)) {
                    if (gearSpec[slotId]) continue;
                    const box = doc.querySelector(`[title="${title}"]`);
                    if (!box) continue;
                    const tip = box.querySelector('[data-tooltip]')?.getAttribute('data-tooltip') || '';
                    const itemEl = box.querySelector('.title_pjyT');
                    let fullName = itemEl ? itemEl.textContent.trim() : '';
                    if (!fullName && tip) {
                        try { fullName = JSON.parse(tip)[0][0][0]; } catch (e) {}
                    }
                    parseItem(slotId, fullName, box.textContent + ' ' + tip);
                }

                applyPreset(level, baseMap, gearSpec);
            } catch (err) {
                alert('Không tải được Profile (hãy chắc chắn bạn đang đăng nhập Gladiatus trên trình duyệt): ' + err.message);
            }
        });

        document.getElementById('syncGameBtn').addEventListener('click', () => {
            if (typeof chrome === 'undefined' || !chrome.tabs) {
                alert('Chỉ dùng được khi mở trong Chrome Extension.');
                return;
            }
            chrome.tabs.query({ url: 'https://*.gladiatus.gameforge.com/*' }, async (tabs) => {
                if (!tabs || !tabs.length) {
                    alert('Không tìm thấy tab Gladiatus đang mở (hãy mở trang Overview/Tổng quan nhân vật).');
                    return;
                }
                let found = null;
                for (const tab of tabs) {
                    const resp = await new Promise((resolve) => {
                        chrome.tabs.sendMessage(tab.id, { type: 'TDM_GET_CHAR_STATS' }, (r) => {
                            if (chrome.runtime.lastError) return resolve(null);
                            resolve(r);
                        });
                    });
                    if (resp && resp.ok && resp.stats && resp.stats.str) {
                        found = resp.stats;
                        break;
                    }
                }
                if (!found) {
                    alert('Không đọc được chỉ số từ tab Gladiatus. Hãy mở trang Overview (Tổng quan nhân vật) rồi thử lại (và nhớ Reload tab game sau khi cập nhật extension).');
                    return;
                }
                if (found.level) document.getElementById('charLevel').value = found.level;
                if (found.basicStr) document.getElementById('baseStr').value = found.basicStr;
                if (found.basicDex) document.getElementById('baseDex').value = found.basicDex;
                if (found.basicAgi) document.getElementById('baseAgi').value = found.basicAgi;
                if (found.basicCon) document.getElementById('baseCon').value = found.basicCon;
                if (found.basicCha) document.getElementById('baseCha').value = found.basicCha;
                if (found.basicInt) document.getElementById('baseInt').value = found.basicInt;
                currentGameOverride = found;
                recalcAll();
                runSimulation();
            });
        });

        // Load default preset
        document.getElementById('preset190Btn').click();
    }

    init();
})();
