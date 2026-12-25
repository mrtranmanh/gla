(function () {
    'use strict';

    if (window.tdmScheduler && !window.tdmScheduler.isTopFrame()) {
        return;
    }

    const INVENTORY_SIZE = { width: 8, height: 5 };
    const FALLBACK_INVENTORY_BAGS = [512, 513, 514, 515];
    const PACKAGE_PAGE_LIMIT = 15;
    const NEXT_TRY_KEY = 'tdmSmelterNextTryAt';
    const LAST_ACTION_KEY = 'tdmSmelterLastActionAt';
    const DEFAULT_QUALITIES = ['-1', '0', '1'];
    const SMELTABLE_ITEM_TYPES = new Set(['1', '2', '3', '4', '5', '6', '8', '9', '15']);

    let isRunning = false;

    function delay(ms) {
        return new Promise(function (resolve) {
            setTimeout(resolve, ms);
        });
    }

    function isAutoGoActive() {
        return sessionStorage.getItem('autoGoActive') === 'true';
    }

    function isSmelterEnabled() {
        if (!isAutoGoActive()) {
            return false;
        }
        return localStorage.getItem('smelterEnabled') === 'true';
    }

    function isStoreHorreumEnabled() {
        const raw = localStorage.getItem('tdmSmelterStoreHorreum');
        return raw === null ? true : raw === 'true';
    }

    function getConfiguredBagNumbers() {
        const raw = localStorage.getItem('tdmSmelterBags') || '';
        const nums = raw
            .split(/[,\s]+/)
            .map(function (part) { return parseInt(part.trim(), 10); })
            .filter(function (num) { return !Number.isNaN(num) && num >= 1 && num <= 8; });

        if (!nums.length) {
            return [];
        }

        const nav = document.querySelector('#inventory_nav');
        const navBags = nav ? Array.from(nav.querySelectorAll('[data-bag-number]')) : [];
        return nums.map(function (num) {
            const node = navBags[num - 1];
            return node ? parseInt(node.getAttribute('data-bag-number'), 10) : (511 + num);
        }).filter(Boolean);
    }

    function getAllowedQualities() {
        try {
            const saved = JSON.parse(localStorage.getItem('tdmSmelterQualities'));
            if (Array.isArray(saved)) {
                return new Set(saved.map(String));
            }
        } catch (error) {
            return new Set(DEFAULT_QUALITIES);
        }
        return new Set(DEFAULT_QUALITIES);
    }

    function getQuery() {
        return new URLSearchParams(window.location.search);
    }

    function isSmelteryPage() {
        const params = getQuery();
        return params.get('mod') === 'forge' && params.get('submod') === 'smeltery';
    }

    function getSecureHash() {
        const queryHash = getQuery().get('sh');
        if (queryHash) {
            return queryHash;
        }

        if (typeof secureHash !== 'undefined' && secureHash) {
            return secureHash;
        }

        const inputHash = document.querySelector('input[name="sh"], input[name="secureHash"]');
        if (inputHash && inputHash.value) {
            return inputHash.value;
        }

        const hashSource = document.querySelector('a[href*="sh="], form[action*="sh="]');
        const source = hashSource && (hashSource.getAttribute('href') || hashSource.getAttribute('action'));
        const hashMatch = source && source.match(/[?&]sh=([^&]+)/);
        return hashMatch ? hashMatch[1] : '';
    }

    function getCsrfToken() {
        const meta = document.querySelector('meta[name="csrf-token"]');
        if (meta && meta.getAttribute('content')) {
            return meta.getAttribute('content');
        }
        const input = document.querySelector('input[name="csrf_token"]');
        return (input && input.value) || '';
    }

    function buildGameUrl(file, params) {
        const sh = getSecureHash();
        const next = new URLSearchParams();

        Object.keys(params).forEach(function (key) {
            if (params[key] !== undefined && params[key] !== null) {
                next.set(key, params[key]);
            }
        });

        if (sh && !next.has('sh')) {
            next.set('sh', sh);
        }

        return file + '?' + next.toString();
    }

    async function gameRequest(file, params, method) {
        const isPost = method === 'POST';
        const url = buildGameUrl(file, isPost ? { a: params.a || Date.now() } : params);
        const csrfToken = getCsrfToken();
        const headers = {
            'X-Requested-With': 'XMLHttpRequest',
        };

        const options = {
            method: isPost ? 'POST' : 'GET',
            credentials: 'same-origin',
            headers,
        };

        if (isPost) {
            const body = new URLSearchParams();
            Object.keys(params).forEach(function (key) {
                if (params[key] !== undefined && params[key] !== null) {
                    body.set(key, String(params[key]));
                }
            });
            if (csrfToken && !body.has('csrf_token')) {
                body.set('csrf_token', csrfToken);
            }
            headers['Content-Type'] = 'application/x-www-form-urlencoded;charset=UTF-8';
            if (csrfToken) {
                headers['x-csrf-token'] = csrfToken;
            }
            options.body = body;
        }

        const response = await fetch(url, options);
        const text = await response.text();
        if (!response.ok) {
            throw new Error('HTTP ' + response.status + ': ' + text.slice(0, 120));
        }

        try {
            return JSON.parse(text);
        } catch (error) {
            return text;
        }
    }

    function parseHtml(html) {
        return new DOMParser().parseFromString(html, 'text/html');
    }

    function parseSlotsFromHtml(html) {
        if (!html || typeof html !== 'string') {
            return [];
        }

        const match = html.match(/var\s+slotsData\s*=\s*(\[[\s\S]*?\]);/) || html.match(/slotsData\s*=\s*(\[[\s\S]*?\])\s*[;,]/);
        if (match) {
            try {
                return JSON.parse(match[1]);
            } catch (error) {
                // fall through to DOM parse
            }
        }

        const doc = parseHtml(html);
        const forgeNav = doc.querySelector('#forge_nav');
        const nodes = forgeNav ? Array.from(forgeNav.children) : Array.from(doc.querySelectorAll('[class*="forge_"]'));
        return nodes.map(function (node, idx) {
            const cls = node.className || '';
            const numMatch = cls.match(/\b(\d+)\b/);
            const index = numMatch ? parseInt(numMatch[1], 10) : idx;
            let state = 'closed';
            if (cls.includes('forge_finished')) {
                state = 'finished';
            } else if (cls.includes('forge_crafting')) {
                state = 'crafting';
            }
            return {
                'forge_slots.state': state,
                'forge_slots.finishedIn': parseInt(node.getAttribute('data-finished-in') || '0', 10) || 0,
                'forge_slots.index': index,
            };
        });
    }

    async function getSlotsData() {
        const html = await gameRequest('index.php', {
            mod: 'forge',
            submod: 'smeltery',
        }, 'GET');
        return parseSlotsFromHtml(html);
    }

    async function sendSlotsToPackage(finishedSlots) {
        for (const slot of finishedSlots) {
            await gameRequest('ajax.php', {
                mod: 'forge',
                submod: 'lootbox',
                mode: 'smelting',
                slot: slot.index,
                a: Date.now(),
            }, 'POST');
            await delay(200);
        }
    }

    async function storeResourcesToHorreum() {
        await gameRequest('ajax.php', {
            mod: 'forge',
            submod: 'storageIn',
            inventory: '0',
            packages: '1',
            sell: '1',
            a: Date.now(),
        }, 'POST');
    }

    function getAvailableInventoryBags() {
        const navBags = Array.from(document.querySelectorAll('#inventory_nav [data-bag-number][data-available="true"]'))
            .map(function (node) { return parseInt(node.getAttribute('data-bag-number'), 10); })
            .filter(function (num) { return !Number.isNaN(num) && num > 0; });
        return navBags.length ? navBags : FALLBACK_INVENTORY_BAGS;
    }

    function createGrid(width, height, items) {
        const grid = Array.from({ length: height }, function () {
            return Array(width).fill(false);
        });
        items.forEach(function (item) {
            markGrid(grid, item.x, item.y, item.width, item.height, true);
        });
        return grid;
    }

    function markGrid(grid, startX, startY, width, height, value) {
        for (let y = startY; y < startY + height; y++) {
            for (let x = startX; x < startX + width; x++) {
                if (grid[y] && x < grid[y].length) {
                    grid[y][x] = value;
                }
            }
        }
    }

    function findGridSpot(width, height, grid) {
        const gridHeight = grid.length;
        const gridWidth = gridHeight ? grid[0].length : 0;
        for (let x = 0; x <= gridWidth - width; x++) {
            for (let y = 0; y <= gridHeight - height; y++) {
                let fits = true;
                for (let dy = 0; dy < height && fits; dy++) {
                    for (let dx = 0; dx < width; dx++) {
                        if (grid[y + dy][x + dx]) {
                            fits = false;
                            break;
                        }
                    }
                }
                if (fits) {
                    return { x, y };
                }
            }
        }
        return null;
    }

    function parseBagItems(doc) {
        return Array.from(doc.querySelectorAll('[data-item-id]')).map(function (el) {
            const x = parseInt(el.dataset.positionX || '1', 10) - 1;
            const y = parseInt(el.dataset.positionY || '1', 10) - 1;
            const width = parseInt(el.dataset.measurementX || '1', 10) || 1;
            const height = parseInt(el.dataset.measurementY || '1', 10) || 1;
            return {
                element: el,
                x: Math.max(0, x),
                y: Math.max(0, y),
                width,
                height,
            };
        });
    }

    async function loadInventoryBag(bagId, bagGridCache) {
        if (bagGridCache && bagGridCache.has(bagId)) {
            return bagGridCache.get(bagId);
        }
        const html = await gameRequest('ajax.php', {
            mod: 'inventory',
            submod: 'loadBag',
            bag: bagId,
            shopType: '0',
            a: Date.now(),
        }, 'GET');
        const doc = parseHtml(typeof html === 'string' ? html : '');
        const items = parseBagItems(doc);
        const state = {
            bagId,
            items,
            grid: createGrid(INVENTORY_SIZE.width, INVENTORY_SIZE.height, items),
        };
        if (bagGridCache) {
            bagGridCache.set(bagId, state);
        }
        return state;
    }

    async function findEmptySpotInInventory(width, height, bagGridCache) {
        const bags = getAvailableInventoryBags();
        for (const bagId of bags) {
            const bagState = await loadInventoryBag(bagId, bagGridCache);
            const spot = findGridSpot(width, height, bagState.grid);
            if (spot) {
                return { bagId, spot, bagState };
            }
        }
        return null;
    }

    function isSmeltableElement(el, allowedQualities) {
        if (!el) {
            return false;
        }
        const basis = el.dataset.basis || '';
        const itemType = basis ? basis.split('-')[0] : '';
        if (!SMELTABLE_ITEM_TYPES.has(itemType)) {
            return false;
        }
        let quality = el.dataset.quality !== undefined ? String(el.dataset.quality).trim() : '';
        if (!quality) {
            if (el.classList.contains('item-i-red')) quality = '4';
            else if (el.classList.contains('item-i-orange')) quality = '3';
            else if (el.classList.contains('item-i-purple')) quality = '2';
            else if (el.classList.contains('item-i-blue')) quality = '1';
            else if (el.classList.contains('item-i-green')) quality = '0';
            else {
                const tt = (el.getAttribute('data-tooltip') || '').toLowerCase();
                if (tt.includes('red') || tt.includes('#ff0000')) quality = '4';
                else if (tt.includes('orange') || tt.includes('#ff6a00')) quality = '3';
                else if (tt.includes('purple') || tt.includes('#e303e0')) quality = '2';
                else if (tt.includes('blue') || tt.includes('#5159f7')) quality = '1';
                else if (tt.includes('lime') || tt.includes('green')) quality = '0';
                else quality = '-1';
            }
        }
        if (allowedQualities.size > 0 && !allowedQualities.has(quality)) {
            return false;
        }
        return true;
    }

    async function findCandidates(allowedQualities, bagGridCache) {
        const configuredBags = getConfiguredBagNumbers();
        const candidates = [];

        if (configuredBags.length > 0) {
            for (const bagId of configuredBags) {
                const bagState = await loadInventoryBag(bagId, bagGridCache);
                bagState.items.forEach(function (entry) {
                    if (isSmeltableElement(entry.element, allowedQualities)) {
                        candidates.push({
                            source: 'inventory',
                            itemId: entry.element.dataset.itemId,
                            width: entry.width,
                            height: entry.height,
                        });
                    }
                });
            }
            return candidates;
        }

        const firstHtml = await gameRequest('index.php', {
            mod: 'packages',
            f: '0',
            fq: '-1',
            qry: '',
            page: '1',
        }, 'GET');
        const firstDoc = parseHtml(typeof firstHtml === 'string' ? firstHtml : '');
        let maxPage = 1;
        Array.from(firstDoc.querySelectorAll('a[href*="page="]')).forEach(function (link) {
            const match = (link.getAttribute('href') || '').match(/page=(\d+)/);
            if (match) {
                maxPage = Math.max(maxPage, parseInt(match[1], 10) || 1);
            }
        });

        const pagesToScan = Math.min(maxPage, PACKAGE_PAGE_LIMIT);
        for (let page = 1; page <= pagesToScan; page++) {
            const doc = page === 1
                ? firstDoc
                : parseHtml(await gameRequest('index.php', {
                    mod: 'packages',
                    f: '0',
                    fq: '-1',
                    qry: '',
                    page: String(page),
                }, 'GET'));

            const pkgItems = Array.from(doc.querySelectorAll('#packages .packageItem'));
            for (const pkg of pkgItems) {
                const el = pkg.querySelector('[data-content-type]');
                const input = pkg.querySelector('input[value]');
                const containerId = (input && input.value) || (el && el.dataset.containerNumber) || pkg.dataset.containerNumber;
                if (!el || !containerId) {
                    continue;
                }
                if (isSmeltableElement(el, allowedQualities)) {
                    candidates.push({
                        source: 'package',
                        containerId: String(containerId).replace(/^-/, ''),
                        width: parseInt(el.dataset.measurementX || '1', 10) || 1,
                        height: parseInt(el.dataset.measurementY || '1', 10) || 1,
                    });
                }
            }
            if (candidates.length >= 12) {
                break;
            }
            if (page < pagesToScan) {
                await delay(150);
            }
        }

        return candidates;
    }

    async function movePackageToInventory(candidate, bagGridCache) {
        const target = await findEmptySpotInInventory(candidate.width, candidate.height, bagGridCache);
        if (!target) {
            return null;
        }
        const moved = await gameRequest('ajax.php', {
            mod: 'inventory',
            submod: 'move',
            from: '-' + candidate.containerId,
            fromX: '1',
            fromY: '1',
            to: String(target.bagId),
            toX: String(target.spot.x + 1),
            toY: String(target.spot.y + 1),
            amount: '1',
            a: Date.now(),
        }, 'GET');

        if (!moved || moved.error) {
            return null;
        }

        markGrid(target.bagState.grid, target.spot.x, target.spot.y, candidate.width, candidate.height, true);
        if (moved.to && moved.to.data && moved.to.data.itemId) {
            return String(moved.to.data.itemId);
        }

        bagGridCache.delete(target.bagId);
        const refreshed = await loadInventoryBag(target.bagId, bagGridCache);
        const found = refreshed.items.find(function (entry) {
            return entry.x === target.spot.x && entry.y === target.spot.y;
        });
        return found ? String(found.element.dataset.itemId || '') : null;
    }

    async function startSmeltingSlot(slotIndex, candidate, bagGridCache) {
        let itemId = candidate.itemId || '';
        if (candidate.source === 'package') {
            itemId = await movePackageToInventory(candidate, bagGridCache);
            if (!itemId) {
                return { ok: false, insufficientGold: false };
            }
            await delay(300);
        }

        const preview = await gameRequest('ajax.php', {
            mod: 'forge',
            submod: 'getSmeltingPreview',
            mode: 'smelting',
            slot: String(slotIndex),
            iid: itemId,
            amount: '1',
            a: Date.now(),
        }, 'GET');

        const currentGold = preview && preview.header && preview.header.gold
            ? (parseInt(preview.header.gold.value, 10) || 0)
            : null;
        const slotInfo = preview && preview.slots ? preview.slots[slotIndex] : null;
        const rentCost = slotInfo && slotInfo.formula && Array.isArray(slotInfo.formula.rent)
            ? (parseInt(slotInfo.formula.rent[2], 10) || 0)
            : null;

        if (currentGold !== null && rentCost !== null && currentGold < rentCost) {
            return { ok: false, insufficientGold: true };
        }

        const rentResult = await gameRequest('ajax.php', {
            mod: 'forge',
            submod: 'rent',
            mode: 'smelting',
            slot: String(slotIndex),
            rent: '2',
            item: itemId,
            a: Date.now(),
        }, 'POST');

        const ok = Boolean(rentResult) && !String(JSON.stringify(rentResult)).includes('"error"');
        return { ok, insufficientGold: false };
    }

    function setNextTry(msFromNow) {
        sessionStorage.setItem(NEXT_TRY_KEY, String(Date.now() + msFromNow));
    }

    function shouldSkipBySchedule() {
        const nextTryAt = Number(sessionStorage.getItem(NEXT_TRY_KEY) || '0');
        if (nextTryAt > Date.now()) {
            return true;
        }
        const lastActionAt = Number(sessionStorage.getItem(LAST_ACTION_KEY) || '0');
        return lastActionAt > 0 && Date.now() - lastActionAt < 5000;
    }

    async function runSmelter() {
        if (isRunning || !isSmelterEnabled()) {
            return;
        }
        if (shouldSkipBySchedule()) {
            const nextTry = Number(sessionStorage.getItem(NEXT_TRY_KEY) || '0');
            const remain = Math.max(1, Math.ceil((nextTry - Date.now()) / 1000));
            console.log('[TDM Smelter] Dang tam nghi, con ' + remain + 's.');
            return;
        }
        console.log('[TDM Smelter] Dang kiem tra lo...');
        if (window.tdmScheduler && !window.tdmScheduler.acquire('smelter', 90000)) {
            return;
        }

        isRunning = true;
        sessionStorage.setItem(LAST_ACTION_KEY, String(Date.now()));

        try {
            const slots = await getSlotsData();
            if (!slots.length) {
                setNextTry(60000);
                return;
            }

            const finishedSlots = [];
            const openSlots = [];
            const craftingSeconds = [];

            slots.forEach(function (slot, idx) {
                const state = String(slot['forge_slots.state'] || '');
                const index = slot['forge_slots.index'] !== undefined
                    ? slot['forge_slots.index']
                    : (slot['forge_slots.slot'] !== undefined ? slot['forge_slots.slot'] : idx);
                const finishedIn = parseInt(slot['forge_slots.finishedIn'] || '0', 10) || 0;

                if (state.includes('finished')) {
                    finishedSlots.push({ index });
                } else if (state === 'closed' || state === 'empty') {
                    openSlots.push({ index });
                } else if (state === 'crafting' && finishedIn > 0) {
                    craftingSeconds.push(finishedIn);
                }
            });

            let didWork = false;

            if (finishedSlots.length > 0) {
                console.log('[TDM Smelter] Thu hoach ' + finishedSlots.length + ' lo da nau xong.');
                await sendSlotsToPackage(finishedSlots);
                didWork = true;
            }

            if (openSlots.length > 0) {
                const allowedQualities = getAllowedQualities();
                const bagGridCache = new Map();
                const candidates = await findCandidates(allowedQualities, bagGridCache);

                if (!candidates.length) {
                    const retrySec = Math.max(15, parseInt(localStorage.getItem('tdmSmelterRetrySeconds') || '180', 10) || 180);
                    const bagsDbg = getConfiguredBagNumbers().join(',') || 'Packages';
                    const qualDbg = Array.from(allowedQualities).join(',');
                    let dbgItems = 0;
                    let firstDbg = '';
                    bagGridCache.forEach(function (st) {
                        if (st && st.items) {
                            dbgItems += st.items.length;
                            if (!firstDbg && st.items[0] && st.items[0].element) {
                                const el = st.items[0].element;
                                firstDbg = `basis=${el.dataset.basis || ''},q=${el.dataset.quality},cls=${el.className}`;
                            }
                        }
                    });
                    console.log('[TDM Smelter] Khong tim thay do phu hop de nau (bags=' + bagsDbg + ', bagItems=' + dbgItems + ', qualities=' + qualDbg + ', first=' + firstDbg + '), tam nghi ' + retrySec + 's.');
                    setNextTry(retrySec * 1000);
                } else {
                    let candidateIdx = 0;
                    for (const slot of openSlots) {
                        if (candidateIdx >= candidates.length) {
                            break;
                        }
                        const result = await startSmeltingSlot(slot.index, candidates[candidateIdx], bagGridCache);
                        candidateIdx += 1;
                        if (result.ok) {
                            didWork = true;
                            console.log('[TDM Smelter] Da bat dau nau o slot ' + slot.index + '.');
                        } else if (result.insufficientGold) {
                            console.log('[TDM Smelter] Khong du gold thue lo, tam nghi 5 phut.');
                            setNextTry(300000);
                            break;
                        }
                        await delay(400);
                    }
                }
            } else if (finishedSlots.length === 0 && craftingSeconds.length > 0) {
                const minWaitMs = Math.max(15000, Math.min.apply(null, craftingSeconds) * 1000);
                setNextTry(minWaitMs);
            }

            if (didWork && isStoreHorreumEnabled()) {
                console.log('[TDM Smelter] Dang cat nguyen lieu vao Horreum...');
                await storeResourcesToHorreum();
            }

            if (didWork && isSmelteryPage()) {
                setTimeout(function () {
                    window.location.reload();
                }, 1200);
            }
        } catch (error) {
            console.log('[TDM Smelter] Loi:', error);
            setNextTry(60000);
        } finally {
            isRunning = false;
            if (window.tdmScheduler) {
                window.tdmScheduler.release('smelter');
            }
        }
    }

    setTimeout(runSmelter, 1200);
    setInterval(runSmelter, 15000);
})();
