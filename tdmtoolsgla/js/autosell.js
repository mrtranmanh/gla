(function () {
    'use strict';

    if (window.tdmScheduler && !window.tdmScheduler.isTopFrame()) {
        return;
    }

    const INVENTORY_SIZE = { width: 8, height: 5 };
    const SHOP_SIZE = { width: 6, height: 8 };
    const FALLBACK_INVENTORY_BAGS = [512, 513, 514, 515];
    const PACKAGE_PAGE_LIMIT = 15;
    const MAX_SELL_PER_RUN = 20;
    const DEFAULT_INTERVAL_MIN = 15;
    const DEFAULT_QUALITIES = ['-1', '0'];
    const DEFAULT_ITEM_TYPES = ['1', '2', '3', '4', '5', '6', '8', '9'];
    const NEXT_RUN_KEY = 'tdmAutoSellNextRunAt';

    const SHOP_PAGES = [
        { sub: 1, subsub: 2 },
        { sub: 2, subsub: 2 },
        { sub: 3, subsub: 2 },
        { sub: 4, subsub: 2 },
        { sub: 5, subsub: 2 },
        { sub: 5, subsub: 1 },
        { sub: 6, subsub: 2 },
    ];

    let isRunning = false;

    function delay(ms) {
        return new Promise(function (resolve) {
            setTimeout(resolve, ms);
        });
    }

    function isAutoGoActive() {
        return sessionStorage.getItem('autoGoActive') === 'true';
    }

    function isAutoSellEnabled() {
        return isAutoGoActive() && localStorage.getItem('tdmAutoSellEnabled') === 'true';
    }

    function getIntervalMs() {
        const val = parseInt(localStorage.getItem('tdmAutoSellInterval'), 10);
        const mins = !Number.isNaN(val) && val >= 1 ? val : DEFAULT_INTERVAL_MIN;
        return mins * 60 * 1000;
    }

    function getConfiguredBagNumbers() {
        const raw = localStorage.getItem('tdmAutoSellBags') || '';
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
            const saved = JSON.parse(localStorage.getItem('tdmAutoSellQualities'));
            if (Array.isArray(saved)) {
                return new Set(saved.map(String));
            }
        } catch (e) {
            return new Set(DEFAULT_QUALITIES);
        }
        return new Set(DEFAULT_QUALITIES);
    }

    function getAllowedItemTypes() {
        try {
            const saved = JSON.parse(localStorage.getItem('tdmAutoSellItemTypes'));
            if (Array.isArray(saved)) {
                return new Set(saved.map(String));
            }
        } catch (e) {
            return new Set(DEFAULT_ITEM_TYPES);
        }
        return new Set(DEFAULT_ITEM_TYPES);
    }

    function getMaxLevel() {
        const val = parseInt(localStorage.getItem('tdmAutoSellMaxLevel'), 10);
        return !Number.isNaN(val) && val > 0 ? val : 0;
    }

    function getMaxPrice() {
        const val = parseInt(localStorage.getItem('tdmAutoSellMaxPrice'), 10);
        return !Number.isNaN(val) && val > 0 ? val : 0;
    }

    function shouldSkipUnknownScroll() {
        const raw = localStorage.getItem('tdmAutoSellSkipUnknownScroll');
        return raw === null ? true : raw === 'true';
    }

    function getQuery() {
        return new URLSearchParams(window.location.search);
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
        Object.keys(params || {}).forEach(function (key) {
            if (params[key] !== undefined && params[key] !== null) {
                next.set(key, params[key]);
            }
        });
        if (sh && !next.has('sh')) {
            next.set('sh', sh);
        }
        return `${window.location.origin}/game/${file}?${next.toString()}`;
    }

    async function gameGet(file, params) {
        const response = await fetch(buildGameUrl(file, params), {
            credentials: 'same-origin',
            redirect: 'follow',
        });
        return response.text();
    }

    async function gameMove(params) {
        const body = new URLSearchParams();
        const csrfToken = getCsrfToken();
        if (csrfToken) {
            body.set('csrf_token', csrfToken);
        }
        const response = await fetch(buildGameUrl('ajax.php', params), {
            method: 'POST',
            credentials: 'same-origin',
            headers: {
                'Content-Type': 'application/x-www-form-urlencoded; charset=UTF-8',
                'X-Requested-With': 'XMLHttpRequest',
            },
            body: body.toString(),
        });
        const text = await response.text();
        try {
            return JSON.parse(text);
        } catch (e) {
            return { raw: text };
        }
    }

    function parseHtml(html) {
        return new DOMParser().parseFromString(html, 'text/html');
    }

    function getAvailableInventoryBags() {
        const nav = document.querySelector('#inventory_nav');
        if (!nav) {
            return FALLBACK_INVENTORY_BAGS.slice();
        }
        const bags = Array.from(nav.querySelectorAll('[data-bag-number]'))
            .filter(function (el) { return el.getAttribute('data-available') !== 'false'; })
            .map(function (el) { return parseInt(el.getAttribute('data-bag-number'), 10); })
            .filter(function (num) { return !Number.isNaN(num) && num > 0; });
        return bags.length ? bags : FALLBACK_INVENTORY_BAGS.slice();
    }

    function getGridSize(container, fallback) {
        const w = parseInt(container.getAttribute('data-measurement-x'), 10);
        const h = parseInt(container.getAttribute('data-measurement-y'), 10);
        return {
            width: !Number.isNaN(w) && w > 0 ? w : fallback.width,
            height: !Number.isNaN(h) && h > 0 ? h : fallback.height,
        };
    }

    function createGrid(width, height, elements) {
        const grid = Array.from({ length: width }, function () {
            return Array(height).fill(false);
        });
        elements.forEach(function (el) {
            const x = (parseInt(el.getAttribute('data-position-x'), 10) || 1) - 1;
            const y = (parseInt(el.getAttribute('data-position-y'), 10) || 1) - 1;
            const w = parseInt(el.getAttribute('data-measurement-x'), 10) || 1;
            const h = parseInt(el.getAttribute('data-measurement-y'), 10) || 1;
            for (let dx = 0; dx < w; dx++) {
                for (let dy = 0; dy < h; dy++) {
                    if (grid[x + dx] && y + dy < height) {
                        grid[x + dx][y + dy] = true;
                    }
                }
            }
        });
        return grid;
    }

    function canFit(grid, x, y, width, height) {
        if (x + width > grid.length || y + height > grid[0].length) {
            return false;
        }
        for (let dx = 0; dx < width; dx++) {
            for (let dy = 0; dy < height; dy++) {
                if (grid[x + dx][y + dy]) {
                    return false;
                }
            }
        }
        return true;
    }

    function findGridSpot(width, height, grid) {
        for (let y = 0; y <= grid[0].length - height; y++) {
            for (let x = 0; x <= grid.length - width; x++) {
                if (canFit(grid, x, y, width, height)) {
                    return { x, y };
                }
            }
        }
        return null;
    }

    function markGridUsed(grid, x, y, width, height) {
        for (let dx = 0; dx < width; dx++) {
            for (let dy = 0; dy < height; dy++) {
                if (grid[x + dx] && y + dy < grid[0].length) {
                    grid[x + dx][y + dy] = true;
                }
            }
        }
    }

    function getItemBasisType(el) {
        const basis = el.getAttribute('data-basis') || '';
        return basis.split('-')[0] || '';
    }

    function getItemTooltipText(el) {
        return (el.getAttribute('data-tooltip') || '').toLowerCase();
    }

    function getItemName(el) {
        try {
            const parsed = JSON.parse(el.getAttribute('data-tooltip') || '[]');
            if (Array.isArray(parsed) && Array.isArray(parsed[0]) && Array.isArray(parsed[0][0])) {
                return String(parsed[0][0][0] || 'Item');
            }
        } catch (e) {
            // ignore
        }
        return el.getAttribute('data-basis') || 'Item';
    }

    function isSellableItem(el, options) {
        const basisType = getItemBasisType(el);
        if (!basisType) return false;
        if (options.allowedTypes.size > 0 && !options.allowedTypes.has(basisType)) {
            return false;
        }

        const rawQuality = el.getAttribute('data-quality');
        const quality = (rawQuality === null || rawQuality === '') ? '-1' : String(rawQuality);
        if (options.allowedQualities.size > 0 && !options.allowedQualities.has(quality)) {
            return false;
        }

        const level = parseInt(el.getAttribute('data-level') || '0', 10);
        if (options.maxLevel > 0 && level > options.maxLevel) {
            return false;
        }

        const price = parseInt(el.getAttribute('data-price-gold') || '0', 10);
        if (options.maxPrice > 0 && price > options.maxPrice) {
            return false;
        }

        const tooltip = getItemTooltipText(el);
        // Bo qua do soulbound, do su kien, hoac do dia nguc
        if (tooltip.includes('soul bound') || tooltip.includes('soulbound') || tooltip.includes('underworld') || basisType === '21') {
            return false;
        }

        // Bo qua do chua hoc cuon ren (scroll)
        if (options.skipUnknownScroll && (
            tooltip.includes('you haven\\u0027t learned') ||
            tooltip.includes("haven't learned") ||
            tooltip.includes('not learned')
        )) {
            return false;
        }

        return true;
    }

    async function loadInventoryBag(bag) {
        const html = await gameGet('ajax.php', {
            mod: 'inventory',
            submod: 'loadBag',
            bag: bag,
            shopType: 0,
        });
        const doc = parseHtml(html);
        const elements = Array.from(doc.querySelectorAll('.ui-draggable[data-basis]'));
        const isUnavailable = Boolean(doc.querySelector('.unavailable'));
        return {
            bag,
            isUnavailable,
            elements,
            grid: createGrid(INVENTORY_SIZE.width, INVENTORY_SIZE.height, elements),
        };
    }

    async function getShopMaps() {
        const maps = [];
        for (const page of SHOP_PAGES) {
            const html = await gameGet('index.php', Object.assign({ mod: 'inventory' }, page));
            const doc = parseHtml(html);
            const shop = doc.querySelector('#shop');
            if (!shop) continue;

            const containerId = shop.getAttribute('data-container-number');
            if (!containerId) continue;

            const size = getGridSize(shop, SHOP_SIZE);
            const items = Array.from(shop.querySelectorAll('.ui-draggable[data-basis]'));
            maps.push({
                containerId,
                grid: createGrid(size.width, size.height, items),
            });
        }
        return maps;
    }

    function findShopSpot(shopMaps, width, height) {
        for (const shopMap of shopMaps) {
            const spot = findGridSpot(width, height, shopMap.grid);
            if (spot) {
                return {
                    containerId: shopMap.containerId,
                    spot,
                    grid: shopMap.grid,
                };
            }
        }
        return null;
    }

    function parseItemMeta(el, sourceInfo) {
        return {
            name: getItemName(el),
            width: parseInt(el.getAttribute('data-measurement-x'), 10) || 1,
            height: parseInt(el.getAttribute('data-measurement-y'), 10) || 1,
            amount: parseInt(el.getAttribute('data-amount'), 10) || 1,
            price: parseInt(el.getAttribute('data-price-gold') || '0', 10),
            x: parseInt(el.getAttribute('data-position-x'), 10) || 1,
            y: parseInt(el.getAttribute('data-position-y'), 10) || 1,
            bag: sourceInfo.bag || null,
            containerId: sourceInfo.containerId || null,
        };
    }

    async function findPackageCandidates(options) {
        const candidates = [];
        const seenContainers = new Set();
        const typeFilters = options.allowedTypes.size > 0
            ? Array.from(options.allowedTypes)
            : ['0'];
        const maxPagesPerType = typeFilters.length > 1 ? 2 : PACKAGE_PAGE_LIMIT;

        for (const fType of typeFilters) {
            for (let page = 1; page <= maxPagesPerType; page++) {
                const html = await gameGet('index.php', {
                    mod: 'packages',
                    f: fType,
                    fq: '-1',
                    qry: '',
                    page: page,
                });
                const doc = parseHtml(html);
                const pkgItems = Array.from(doc.querySelectorAll('#packages .packageItem'));
                if (!pkgItems.length) break;

                for (const pkg of pkgItems) {
                    const containerInput = pkg.querySelector('input[name="packages[]"]');
                    const itemEl = pkg.querySelector('[data-basis]');
                    if (!containerInput || !itemEl) continue;
                    if (seenContainers.has(containerInput.value)) continue;
                    seenContainers.add(containerInput.value);

                    if (isSellableItem(itemEl, options)) {
                        candidates.push(parseItemMeta(itemEl, { containerId: containerInput.value }));
                        if (candidates.length >= MAX_SELL_PER_RUN) {
                            return candidates;
                        }
                    }
                }
            }
        }
        return candidates;
    }

    async function findBagCandidates(bagNumbers, options) {
        const candidates = [];
        for (const bag of bagNumbers) {
            const bagState = await loadInventoryBag(bag);
            if (bagState.isUnavailable) continue;

            for (const el of bagState.elements) {
                if (isSellableItem(el, options)) {
                    candidates.push(parseItemMeta(el, { bag: bag }));
                    if (candidates.length >= MAX_SELL_PER_RUN) {
                        return candidates;
                    }
                }
            }
        }
        return candidates;
    }

    async function runAutoSell() {
        if (isRunning || !isAutoSellEnabled()) {
            return;
        }

        if (window.location.href.includes('mod=auction') || window.location.href.includes('mod=guildMarket')) {
            return;
        }

        const nextRunAt = Number(localStorage.getItem(NEXT_RUN_KEY) || 0);
        if (nextRunAt > Date.now()) {
            const remainSec = Math.ceil((nextRunAt - Date.now()) / 1000);
            console.log('[TDM AutoSell] Dang tam nghi, con ' + remainSec + 's.');
            return;
        }

        if (!getSecureHash()) {
            return;
        }

        if (window.tdmScheduler && !window.tdmScheduler.acquire('autoSell', 90000)) {
            return;
        }

        isRunning = true;
        window.tdmAutoSellRunning = true;

        try {
            const options = {
                allowedTypes: getAllowedItemTypes(),
                allowedQualities: getAllowedQualities(),
                maxLevel: getMaxLevel(),
                maxPrice: getMaxPrice(),
                skipUnknownScroll: shouldSkipUnknownScroll(),
            };

            const bagNumbers = getConfiguredBagNumbers();
            const candidates = bagNumbers.length
                ? await findBagCandidates(bagNumbers, options)
                : await findPackageCandidates(options);

            if (!candidates.length) {
                console.log('[TDM AutoSell] Khong co mon nao khop bo loc de ban.');
                localStorage.setItem(NEXT_RUN_KEY, String(Date.now() + getIntervalMs()));
                return;
            }

            const shopMaps = await getShopMaps();
            if (!shopMaps.length) {
                console.log('⚠️ [TDM AutoSell] Khong lay duoc danh sach Shop.');
                localStorage.setItem(NEXT_RUN_KEY, String(Date.now() + getIntervalMs()));
                return;
            }

            let tempBagStates = null;
            if (!bagNumbers.length) {
                const availBags = getAvailableInventoryBags();
                tempBagStates = [];
                for (const b of availBags) {
                    const st = await loadInventoryBag(b);
                    if (!st.isUnavailable) tempBagStates.push(st);
                }
            }

            let soldCount = 0;
            let totalGold = 0;

            for (const item of candidates) {
                const shopSpot = findShopSpot(shopMaps, item.width, item.height);
                if (!shopSpot) {
                    console.log('⚠️ [TDM AutoSell] Shop da day, dung ban.');
                    break;
                }

                let fromBag = item.bag;
                let fromX = item.x;
                let fromY = item.y;

                if (!fromBag) {
                    let invSpot = null;
                    let invBagState = null;
                    for (const st of (tempBagStates || [])) {
                        const spot = findGridSpot(item.width, item.height, st.grid);
                        if (spot) {
                            invSpot = spot;
                            invBagState = st;
                            break;
                        }
                    }

                    if (!invSpot) {
                        console.log('⚠️ [TDM AutoSell] Tui do khong du cho trong cho ' + item.name + ' (' + item.width + 'x' + item.height + ').');
                        continue;
                    }

                    const moveToInv = await gameMove({
                        mod: 'inventory',
                        submod: 'move',
                        from: `-${item.containerId}`,
                        fromX: 1,
                        fromY: 1,
                        to: invBagState.bag,
                        toX: invSpot.x + 1,
                        toY: invSpot.y + 1,
                        amount: item.amount,
                    });

                    if (!moveToInv || moveToInv.error) {
                        continue;
                    }

                    fromBag = invBagState.bag;
                    fromX = invSpot.x + 1;
                    fromY = invSpot.y + 1;
                    await delay(180);
                }

                const moveToShop = await gameMove({
                    mod: 'inventory',
                    submod: 'move',
                    from: fromBag,
                    fromX: fromX,
                    fromY: fromY,
                    to: shopSpot.containerId,
                    toX: shopSpot.spot.x + 1,
                    toY: shopSpot.spot.y + 1,
                    amount: item.amount,
                });

                if (moveToShop && !moveToShop.error) {
                    markGridUsed(shopSpot.grid, shopSpot.spot.x, shopSpot.spot.y, item.width, item.height);
                    soldCount++;
                    totalGold += item.price;
                    console.log('✅ [TDM AutoSell] Da ban: ' + item.name + (item.price ? ' (+' + item.price + ' gold)' : ''));
                    await delay(250);
                }
            }

            if (soldCount > 0) {
                console.log('✅ [TDM AutoSell] Hoan tat: da ban ' + soldCount + ' mon, tong thu ~' + totalGold + ' gold.');
            }

            localStorage.setItem(NEXT_RUN_KEY, String(Date.now() + getIntervalMs()));
        } catch (error) {
            const msg = (error && error.message) ? error.message : String(error);
            if (msg.includes('Failed to fetch') || msg.includes('AbortError')) {
                console.log('⚠️ [TDM AutoSell] Trang vua chuyen huong, thu lai sau 10s.');
                localStorage.setItem(NEXT_RUN_KEY, String(Date.now() + 10 * 1000));
            } else {
                console.log('❌ [TDM AutoSell] Loi khi ban do:', error);
                localStorage.setItem(NEXT_RUN_KEY, String(Date.now() + 3 * 60 * 1000));
            }
        } finally {
            isRunning = false;
            window.tdmAutoSellRunning = false;
            if (window.tdmScheduler) {
                window.tdmScheduler.release('autoSell');
            }
        }
    }

    setTimeout(runAutoSell, 150);
    setInterval(runAutoSell, 15000);
})();
