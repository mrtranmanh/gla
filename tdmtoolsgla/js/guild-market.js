(function () {
    'use strict';

    if (window.tdmScheduler && !window.tdmScheduler.isTopFrame()) {
        return;
    }

    const ENABLED_KEY = 'tdmGuildMarketAutoBuyEnabled';
    const MIN_PRICE_KEY = 'tdmGuildMarketAutoBuyMinPrice';
    const MAX_PRICE_KEY = 'tdmGuildMarketAutoBuyMaxPrice';
    const BOUGHT_IDS_KEY = 'tdmGuildMarketAutoBuyBoughtIds';
    const MIN_GOLD_KEY = 'tdmGuildMarketAutoBuyMinGold';
    const COOLDOWN_MINUTES_KEY = 'tdmGuildMarketCooldownMinutes';
    const COOLDOWN_UNTIL_KEY = 'tdmGuildMarketCooldownUntil';
    const PENDING_PACKS_KEY = 'tdmGuildMarketPendingPacks';
    const ALLOWED_NAMES_KEY = 'tdmGuildMarketAllowedNames';
    const ITEM_LEVEL_KEY = 'tdmGuildMarketItemLevel';
    const DEFAULT_MIN_PRICE = 10000;
    const DEFAULT_MAX_PRICE = 100000;
    const DEFAULT_MIN_GOLD = 100000;
    const DEFAULT_COOLDOWN_MINUTES = 3;
    const DEFAULT_ALLOWED_NAMES = 'Malachite pendant, Triskele, Scarab, Gold symbol, Ra`s Eye, Sugilith pendant';
    const DEFAULT_ITEM_LEVEL = 1;
    const MAX_SCAN_PAGES = 5;
    const ALLOWED_ITEM_TYPES = ['6', '9']; // 6: Rings, 9: Amulets
    const SELL_DURATION_24H = '3';
    const MARKET_24H_FEE_RATE = 0.04;
    const RUN_COOLDOWN_MS = 3000;
    const INVENTORY_SIZE = { width: 8, height: 5 };
    const FALLBACK_INVENTORY_BAGS = [512, 513, 514, 515];
    const PACKAGE_SCAN_EDGE_PAGES = 2;

    let isRunning = false;

    function delay(ms) {
        return new Promise(function (resolve) {
            setTimeout(resolve, ms);
        });
    }

    function parseGold(text) {
        return Number(String(text || '').replace(/[^\d]/g, '')) || 0;
    }

    function formatGold(value) {
        return String(Number(value) || 0).replace(/\B(?=(\d{3})+(?!\d))/g, '.');
    }

    function getPlayerGold() {
        const goldNode = document.getElementById('sstat_gold_val');
        if (!goldNode) {
            return null;
        }
        const digits = String(goldNode.textContent || '').replace(/[^\d]/g, '');
        return digits ? Number(digits) : null;
    }

    function getMinPrice() {
        const raw = localStorage.getItem(MIN_PRICE_KEY);
        if (raw === null) {
            return DEFAULT_MIN_PRICE;
        }
        return Math.max(0, parseGold(raw));
    }

    function getMaxPrice() {
        const saved = parseGold(localStorage.getItem(MAX_PRICE_KEY));
        return saved > 0 ? saved : DEFAULT_MAX_PRICE;
    }

    function getMinGold() {
        const saved = parseGold(localStorage.getItem(MIN_GOLD_KEY));
        return saved > 0 ? saved : DEFAULT_MIN_GOLD;
    }

    function getCooldownMinutes() {
        const saved = parseInt(localStorage.getItem(COOLDOWN_MINUTES_KEY) || '', 10);
        return saved > 0 ? saved : DEFAULT_COOLDOWN_MINUTES;
    }

    function getAllowedItemNames() {
        const raw = localStorage.getItem(ALLOWED_NAMES_KEY);
        const text = raw !== null ? raw : DEFAULT_ALLOWED_NAMES;
        return text
            .split(',')
            .map(function (name) {
                return name.trim().toLowerCase();
            })
            .filter(Boolean);
    }

    function getAllowedItemLevel() {
        const raw = localStorage.getItem(ITEM_LEVEL_KEY);
        if (raw === null) {
            return DEFAULT_ITEM_LEVEL;
        }
        return Math.max(0, parseInt(raw, 10) || 0);
    }

    function isCooldownActive() {
        const cooldownUntil = Number(sessionStorage.getItem(COOLDOWN_UNTIL_KEY) || '0');
        return cooldownUntil > Date.now();
    }

    function setCooldown(minutes) {
        const durationMinutes = minutes > 0 ? minutes : getCooldownMinutes();
        sessionStorage.setItem(COOLDOWN_UNTIL_KEY, String(Date.now() + durationMinutes * 60000));
    }

    function isEnabled() {
        return localStorage.getItem(ENABLED_KEY) !== 'false';
    }

    function isAutoGoActive() {
        return sessionStorage.getItem('autoGoActive') === 'true';
    }

    function isGuildMarketPage() {
        const url = new URL(window.location.href);
        return url.searchParams.get('mod') === 'guildMarket';
    }

    function isOldestSortPage() {
        const url = new URL(window.location.href);
        return url.searchParams.get('s') === 'd';
    }

    function getSecureHash() {
        const url = new URL(window.location.href);
        const queryHash = url.searchParams.get('sh');
        if (queryHash) {
            return queryHash;
        }

        if (typeof secureHash !== 'undefined' && secureHash) {
            return secureHash;
        }

        const hashInput = document.querySelector('input[name="sh"], input[name="secureHash"]');
        return hashInput ? hashInput.value : '';
    }

    function getCsrfToken(root) {
        const scope = root || document;
        const meta = scope.querySelector('meta[name="csrf-token"]') || document.querySelector('meta[name="csrf-token"]');
        if (meta && meta.getAttribute('content')) {
            return meta.getAttribute('content');
        }
        const input = scope.querySelector('input[name="csrf_token"]') || document.querySelector('input[name="csrf_token"]');
        return (input && input.value) || '';
    }

    function buildGuildMarketUrl(page) {
        const url = new URL('/game/index.php', window.location.origin);
        url.searchParams.set('mod', 'guildMarket');
        url.searchParams.set('fl', '0');
        url.searchParams.set('fq', '-1');
        url.searchParams.set('f', '0');
        url.searchParams.set('qry', '');
        url.searchParams.set('seller', '');
        url.searchParams.set('s', 'd');
        url.searchParams.set('p', String(page || 1));

        const hash = getSecureHash();
        if (hash) {
            url.searchParams.set('sh', hash);
        }

        return url.toString();
    }

    function maybeGoToGuildMarket(silent) {
        if (isGuildMarketPage()) {
            return false;
        }
        if (!isEnabled()) {
            if (!silent) setStatus('Dang tat Protect your gold.');
            return false;
        }
        if (!isAutoGoActive()) {
            return false;
        }
        if (isCooldownActive()) {
            const leftSec = Math.ceil((Number(sessionStorage.getItem(COOLDOWN_UNTIL_KEY) || '0') - Date.now()) / 1000);
            if (!silent) setStatus('Dang tam nghi Protect your gold, con ' + leftSec + 's.');
            return false;
        }

        const gold = getPlayerGold();
        const minGold = getMinGold();
        const hasPending = getPendingPacks().length > 0;
        if (gold === null) {
            if (!silent) setStatus('Khong doc duoc gold hien tai.');
            return false;
        }
        if (!hasPending && gold < minGold) {
            if (!silent) setStatus('Gold (' + formatGold(gold) + ') < Minimum gold (' + formatGold(minGold) + ').');
            return false;
        }
        if (window.tdmScheduler && window.tdmScheduler.isBusy('guildMarket')) {
            return false;
        }

        window.location.href = buildGuildMarketUrl(1);
        return true;
    }

    function setEnabled(enabled) {
        localStorage.setItem(ENABLED_KEY, enabled ? 'true' : 'false');
    }

    function getBoughtIds() {
        try {
            const value = JSON.parse(sessionStorage.getItem(BOUGHT_IDS_KEY) || '[]');
            return Array.isArray(value) ? value : [];
        } catch (error) {
            return [];
        }
    }

    function rememberBoughtId(buyId) {
        const ids = getBoughtIds();
        if (!ids.includes(buyId)) {
            ids.push(buyId);
            sessionStorage.setItem(BOUGHT_IDS_KEY, JSON.stringify(ids.slice(-100)));
        }
    }

    function getPendingPacks() {
        try {
            const parsed = JSON.parse(localStorage.getItem(PENDING_PACKS_KEY) || '[]');
            return Array.isArray(parsed) ? parsed : [];
        } catch (error) {
            return [];
        }
    }

    function savePendingPacks(packs) {
        localStorage.setItem(PENDING_PACKS_KEY, JSON.stringify(packs.slice(0, 50)));
    }

    function createPendingPackRecord(item) {
        return {
            id: String(Date.now()) + '_' + Math.random().toString(36).slice(2, 7),
            buyId: item.buyId,
            price: item.price,
            name: getItemName(item.item),
            level: getItemLevel(item.item),
            hash: item.item.dataset.hash || '',
            basis: item.item.dataset.basis || '',
            priceGold: item.item.dataset.priceGold || '',
            triedCount: 0,
            createdAt: Date.now(),
        };
    }

    function addPendingPack(pack) {
        const packs = getPendingPacks();
        packs.push(pack);
        savePendingPacks(packs);
    }

    function removePendingPack(packId) {
        const packs = getPendingPacks().filter(function (pack) {
            return pack && pack.id !== packId;
        });
        savePendingPacks(packs);
    }

    function updatePendingPack(updatedPack) {
        const packs = getPendingPacks().map(function (pack) {
            return pack && pack.id === updatedPack.id ? updatedPack : pack;
        });
        savePendingPacks(packs);
    }

    function elementMatchesPackRecord(itemEl, pack) {
        if (!itemEl || !pack) {
            return false;
        }
        const elName = getItemName(itemEl).toLowerCase();
        const elLevel = getItemLevel(itemEl);
        const packName = String(pack.name || '').toLowerCase();
        const packLevel = Number(pack.level) || 0;

        if (packName && elName && elName !== packName) {
            return false;
        }
        if (packLevel > 0 && elLevel > 0 && elLevel !== packLevel) {
            return false;
        }
        const elHash = itemEl.dataset.hash || '';
        if (pack.hash && elHash === pack.hash) {
            return true;
        }
        const elBasis = itemEl.dataset.basis || '';
        if (pack.basis && elBasis === pack.basis && packName && elName === packName) {
            return true;
        }
        const elPriceGold = itemEl.dataset.priceGold || '';
        return Boolean(pack.basis && elBasis === pack.basis && pack.priceGold && elPriceGold === pack.priceGold);
    }

    function parseHtml(html) {
        return new DOMParser().parseFromString(html, 'text/html');
    }

    function buildGameUrl(file, params) {
        const sh = getSecureHash();
        const next = new URLSearchParams();

        if (sh) {
            next.set('sh', sh);
        }

        Object.keys(params).forEach(function (key) {
            if (params[key] !== undefined && params[key] !== null) {
                next.set(key, params[key]);
            }
        });

        return file + '?' + next.toString();
    }

    async function gameGet(file, params, retries) {
        const maxRetries = retries || 3;
        let lastError = null;

        for (let attempt = 1; attempt <= maxRetries; attempt++) {
            try {
                const response = await fetch(buildGameUrl(file, params), {
                    credentials: 'same-origin',
                });
                const text = await response.text();

                if (!response.ok) {
                    throw new Error('HTTP ' + response.status + ': ' + text.slice(0, 120));
                }

                return text;
            } catch (error) {
                lastError = error;
                if (attempt < maxRetries) {
                    await delay(400 * attempt);
                    continue;
                }
                throw lastError;
            }
        }
    }

    async function gameMove(params) {
        const response = await fetch(buildGameUrl('ajax.php', Object.assign({
            a: Date.now(),
        }, params)), {
            credentials: 'same-origin',
            redirect: 'manual',
        });
        const text = await response.text();

        if (response.type === 'opaqueredirect' || response.status === 0) {
            throw new Error('Game redirect sang lobby khi move item.');
        }

        if (!response.ok) {
            throw new Error('HTTP ' + response.status + ': ' + text.slice(0, 120));
        }

        try {
            return JSON.parse(text);
        } catch (error) {
            return text;
        }
    }

    function getInventoryItemIds(root) {
        return Array.from(root.querySelectorAll('#inv [data-item-id]'))
            .map(function (item) {
                return item.dataset.itemId || item.getAttribute('data-item-id') || '';
            })
            .filter(Boolean);
    }

    function getAvailableInventoryBags() {
        const bags = Array.from(document.querySelectorAll('#inventory_nav [data-bag-number]'))
            .filter(function (bag) {
                return bag.getAttribute('data-available') === 'true';
            })
            .map(function (bag) {
                return parseInt(bag.getAttribute('data-bag-number'), 10);
            })
            .filter(function (bag) {
                return !Number.isNaN(bag);
            });

        return bags.length ? bags : FALLBACK_INVENTORY_BAGS;
    }

    function getGridItems(container) {
        return Array.from(container.querySelectorAll('.ui-draggable')).map(function (item) {
            return {
                x: Math.floor(parseInt(item.style.left || item.dataset.positionX || '0', 10) / 32),
                y: Math.floor(parseInt(item.style.top || item.dataset.positionY || '0', 10) / 32),
                w: parseInt(item.dataset.measurementX || '1', 10),
                h: parseInt(item.dataset.measurementY || '1', 10),
                element: item,
            };
        }).filter(function (item) {
            return !Number.isNaN(item.x) && !Number.isNaN(item.y) && item.w > 0 && item.h > 0;
        });
    }

    function createGrid(width, height, items) {
        const grid = [];

        for (let y = 0; y < height; y++) {
            grid[y] = [];
            for (let x = 0; x < width; x++) {
                grid[y][x] = false;
            }
        }

        items.forEach(function (item) {
            for (let y = 0; y < item.h; y++) {
                for (let x = 0; x < item.w; x++) {
                    if (grid[item.y + y] && grid[item.y + y][item.x + x] !== undefined) {
                        grid[item.y + y][item.x + x] = true;
                    }
                }
            }
        });

        return grid;
    }

    function findGridSpot(width, height, grid) {
        for (let y = 0; y <= grid.length - height; y++) {
            for (let x = 0; x <= grid[y].length - width; x++) {
                let free = true;

                for (let dy = 0; dy < height && free; dy++) {
                    for (let dx = 0; dx < width; dx++) {
                        if (!grid[y + dy] || grid[y + dy][x + dx]) {
                            free = false;
                            break;
                        }
                    }
                }

                if (free) {
                    return { x, y };
                }
            }
        }

        return null;
    }

    async function loadInventoryBag(bag) {
        const html = await gameGet('ajax.php', {
            mod: 'inventory',
            submod: 'loadBag',
            bag,
            shopType: 0,
        });
        const doc = parseHtml('<div>' + html + '</div>');
        const container = doc.querySelector('#inv') || doc.body;
        const items = getGridItems(container);

        return {
            bag,
            items,
            grid: createGrid(INVENTORY_SIZE.width, INVENTORY_SIZE.height, items),
        };
    }

    async function getInventorySpot(width, height) {
        for (const bag of getAvailableInventoryBags()) {
            const bagState = await loadInventoryBag(bag);
            const spot = findGridSpot(width, height, bagState.grid);

            if (spot) {
                return { bag, spot };
            }
        }

        return null;
    }

    function getFallbackRow(form) {
        let node = form.nextElementSibling;
        while (node && !node.matches('tr')) {
            node = node.nextElementSibling;
        }
        return node && node.matches('tr') ? node : null;
    }

    function getBuyFields(form, buyId) {
        const fields = {
            buyid: buyId,
            qry: '',
            seller: '',
            f: '0',
            fl: '0',
            fq: '-1',
            s: '',
            p: '1',
            buy: 'Buy',
        };

        if (form) {
            Array.from(form.querySelectorAll('input[name]')).forEach(function (input) {
                fields[input.name] = input.value || '';
            });
        }

        fields.buyid = fields.buyid || buyId;
        fields.buy = fields.buy || 'Buy';
        return fields;
    }

    function getPriceFromRow(row) {
        const cells = row ? row.querySelectorAll('td') : [];
        return cells.length >= 3 ? parseGold(cells[2].textContent) : 0;
    }

    function getGuildMarketItem(form, index) {
        const fallbackRow = form ? getFallbackRow(form) : null;
        const item = (form && form.querySelector('[data-item-id]')) || (fallbackRow && fallbackRow.querySelector('[data-item-id]'));
        const buyIdInput = form && form.querySelector('input[name="buyid"]');
        const row = item && (item.closest('tr') || fallbackRow);

        if (!item || !buyIdInput || !row) {
            return null;
        }

        const submit = form.querySelector('input[type="submit"][name="buy"]') || row.querySelector('input[type="submit"][name="buy"]');
        const price = getPriceFromRow(row);

        return {
            form,
            action: form.getAttribute('action') || '',
            buyId: buyIdInput.value,
            fields: getBuyFields(form, buyIdInput.value),
            price,
            item,
            submit,
            index,
        };
    }

    function getGuildMarketItemFromRow(row, index, forms, buyIdInputs) {
        const item = row.querySelector('[data-item-id]');
        const submit = row.querySelector('input[type="submit"][name="buy"]');
        const buyIdInput = row.querySelector('input[name="buyid"]') || buyIdInputs[index];
        const form = (submit && submit.form) || (buyIdInput && buyIdInput.form) || (item && item.closest('form')) || forms[index] || null;

        if (!item || !buyIdInput) {
            return null;
        }

        return {
            form,
            action: (form && form.getAttribute('action')) || (forms[0] && forms[0].getAttribute('action')) || '',
            buyId: buyIdInput.value,
            fields: getBuyFields(form, buyIdInput.value),
            price: getPriceFromRow(row),
            item,
            submit,
            index,
        };
    }

    function getGuildMarketItems(root) {
        const scope = root || document;
        const forms = Array.from(scope.querySelectorAll('#market_table form[name="buyForm"], form[name="buyForm"]'));
        const itemsFromForms = forms
            .map(function (form, index) {
                return getGuildMarketItem(form, index);
            })
            .filter(Boolean);

        if (itemsFromForms.length) {
            return itemsFromForms;
        }

        const rows = Array.from(scope.querySelectorAll('#market_item_table tr'))
            .filter(function (row) {
                return row.querySelector('[data-item-id]') || row.querySelector('input[type="submit"][name="buy"]');
            });
        const buyIdInputs = Array.from(scope.querySelectorAll('#market_table input[name="buyid"], input[name="buyid"]'));

        return rows
            .map(function (row, index) {
                return getGuildMarketItemFromRow(row, index, forms, buyIdInputs);
            })
            .filter(Boolean);
    }

    function getMarketItemType(itemElement) {
        if (!itemElement) {
            return '';
        }
        const basis = itemElement.dataset.basis || '';
        if (basis) {
            return basis.split('-')[0];
        }
        const contentType = itemElement.dataset.contentType || '';
        if (contentType === '64' || contentType === '48') {
            return '6';
        }
        if (contentType === '1024') {
            return '9';
        }
        return '';
    }

    function getItemName(itemElement) {
        if (!itemElement) {
            return '';
        }
        const rawTooltip = itemElement.dataset.tooltip || itemElement.getAttribute('data-tooltip') || '';
        if (rawTooltip) {
            try {
                const parsed = JSON.parse(rawTooltip);
                if (Array.isArray(parsed) && Array.isArray(parsed[0]) && Array.isArray(parsed[0][0]) && typeof parsed[0][0][0] === 'string') {
                    return parsed[0][0][0].trim();
                }
            } catch (error) {
                const match = rawTooltip.match(/\[\[\["([^"]+)"/);
                if (match) {
                    return match[1].trim();
                }
            }
        }
        return '';
    }

    function getItemLevel(itemElement) {
        if (!itemElement) {
            return 0;
        }
        return parseInt(itemElement.dataset.level || itemElement.getAttribute('data-level') || '0', 10) || 0;
    }

    function isAllowedMarketItem(itemElement) {
        if (!itemElement) {
            return false;
        }
        const allowedLevel = getAllowedItemLevel();
        if (allowedLevel > 0 && getItemLevel(itemElement) !== allowedLevel) {
            return false;
        }
        const allowedNames = getAllowedItemNames();
        if (allowedNames.length > 0) {
            const name = getItemName(itemElement).toLowerCase();
            if (!name || !allowedNames.includes(name)) {
                return false;
            }
        }
        return true;
    }

    function filterBuyableItems(items, remainingGold, minPrice, maxPrice, boughtIds) {
        return items.filter(function (item) {
            if (!item || !item.buyId || item.price <= 0) {
                return false;
            }
            if (!isAllowedMarketItem(item.item)) {
                return false;
            }
            if (item.price < minPrice || item.price > maxPrice) {
                return false;
            }
            const fee = Math.ceil(item.price * MARKET_24H_FEE_RATE);
            if (item.price + fee > remainingGold) {
                return false;
            }
            if (boughtIds.includes(item.buyId)) {
                return false;
            }
            if (item.submit && item.submit.disabled) {
                return false;
            }
            return true;
        });
    }

    function resolveSameOriginUrl(rawUrl) {
        try {
            const parsed = new URL(rawUrl || window.location.href, window.location.href);
            if (parsed.hostname === window.location.hostname) {
                parsed.protocol = window.location.protocol;
            }
            return parsed.toString();
        } catch (error) {
            return buildGameUrl('index.php', { mod: 'guildMarket' });
        }
    }

    async function buyGuildMarketItem(item) {
        const rawBeforeGold = getPlayerGold();
        const beforeGold = rawBeforeGold === null ? 0 : rawBeforeGold;
        const beforeInventoryIds = getInventoryItemIds(document);
        const itemQuery = getItemName(item.item);
        const beforePackages = await getLikelyPackageSnapshot(itemQuery);
        const formData = new URLSearchParams();
        Object.keys(item.fields).forEach(function (key) {
            formData.set(key, item.fields[key]);
        });

        const csrfToken = formData.get('csrf_token') || getCsrfToken(document);
        if (csrfToken && !formData.get('csrf_token')) {
            formData.set('csrf_token', csrfToken);
        }

        const buyUrl = resolveSameOriginUrl(
            item.action ||
            (item.form && item.form.getAttribute('action')) ||
            buildGameUrl('index.php', { mod: 'guildMarket' })
        );
        const headers = {
            'Content-Type': 'application/x-www-form-urlencoded;charset=UTF-8',
            'X-Requested-With': 'XMLHttpRequest',
        };
        if (csrfToken) {
            headers['x-csrf-token'] = csrfToken;
        }

        let lastError = null;
        for (let attempt = 1; attempt <= 3; attempt++) {
            try {
                const response = await fetch(buyUrl, {
                    method: 'POST',
                    body: formData,
                    headers,
                    credentials: 'same-origin',
                    redirect: 'follow',
                });

                const text = await response.text();
                if (response.url && response.url.includes('lobby.gladiatus')) {
                    throw new Error('Game redirect sang lobby. Hay reload trang roi thu lai.');
                }

                if (!response.ok) {
                    throw new Error('HTTP ' + response.status + ': ' + text.slice(0, 120));
                }

                const buyDoc = parseHtml(text);
                const goldNode = buyDoc.getElementById('sstat_gold_val');
                const afterGold = goldNode ? parseGold(goldNode.textContent) : beforeGold;
                const infoBox = buyDoc.querySelector('#container_infobox, .container_infobox, .error-box');
                const infoText = infoBox && infoBox.textContent ? infoBox.textContent.trim() : '';

                if (afterGold >= beforeGold) {
                    setStatus('Mua buyid ' + item.buyId + ' khong thanh cong (co the da co nguoi mua truoc' + (infoText ? ': ' + infoText.slice(0, 80) : '') + ').');
                    return {
                        bought: false,
                        html: text,
                        beforeInventoryIds,
                        beforePackages,
                    };
                }

                return {
                    bought: true,
                    afterGold,
                    html: text,
                    beforeInventoryIds,
                    beforePackages,
                };
            } catch (error) {
                lastError = error;
                if (attempt < 3) {
                    await delay(400 * attempt);
                    continue;
                }
                throw lastError;
            }
        }
    }

    function findBoughtInventoryItem(doc, item, beforeInventoryIds) {
        const beforeIds = beforeInventoryIds || [];
        const inventoryItems = Array.from(doc.querySelectorAll('#inv [data-item-id]'));
        const newItem = inventoryItems.find(function (inventoryItem) {
            return !beforeIds.includes(inventoryItem.dataset.itemId || '');
        });

        if (newItem) {
            return newItem;
        }

        const boughtHash = item.item.dataset.hash || '';
        const boughtPriceGold = item.item.dataset.priceGold || '';

        return inventoryItems.find(function (inventoryItem) {
            if (boughtHash && inventoryItem.dataset.hash === boughtHash) {
                return true;
            }

            return item.buyId && inventoryItem.dataset.itemId === item.buyId;
        }) || null;
    }

    function getGuildMarketMaxPage(root) {
        const scope = root || document;
        let maxPage = 1;

        Array.from(scope.querySelectorAll('a[href*="p="]')).forEach(function (link) {
            const matches = (link.getAttribute('href') || '').match(/(?:[?&])p=(\d+)/g) || [];
            matches.forEach(function (match) {
                const page = parseInt(match.replace(/^\D+/, ''), 10);
                if (!Number.isNaN(page) && page > maxPage) {
                    maxPage = page;
                }
            });
        });

        const marketText = (scope.querySelector('#market_table')?.parentNode?.textContent || scope.body?.textContent || '');
        const pageRatioMatch = marketText.match(/Page\s+\d+\s*\/\s*(\d+)/i);
        if (pageRatioMatch) {
            const totalPages = parseInt(pageRatioMatch[1], 10);
            if (!Number.isNaN(totalPages) && totalPages > maxPage) {
                maxPage = totalPages;
            }
        }

        return maxPage;
    }

    function getPackagePageNumbers(root) {
        const pages = Array.from(root.querySelectorAll('.pagination .paging_numbers a, .pagination .paging_numbers_current'))
            .map(function (page) {
                return parseInt(page.textContent.trim(), 10);
            })
            .filter(function (page) {
                return !Number.isNaN(page) && page > 0;
            });

        Array.from(root.querySelectorAll('a[href*="page="]')).forEach(function (link) {
            const matches = (link.getAttribute('href') || '').match(/(?:[?&])page=(\d+)/g) || [];
            matches.forEach(function (match) {
                const page = parseInt(match.replace(/^\D+/, ''), 10);
                if (!Number.isNaN(page) && page > 0) {
                    pages.push(page);
                }
            });
        });

        const bodyText = (root.querySelector('#packages')?.parentNode?.textContent || root.body?.textContent || '');
        const pageRatioMatch = bodyText.match(/Page\s+\d+\s*\/\s*(\d+)/i);
        if (pageRatioMatch) {
            const totalPages = parseInt(pageRatioMatch[1], 10);
            if (!Number.isNaN(totalPages) && totalPages > 0) {
                pages.push(totalPages);
            }
        }

        const maxPage = pages.length ? Math.max.apply(null, pages) : 1;
        const pageNumbers = [];
        for (let page = 1; page <= maxPage; page++) {
            pageNumbers.push(page);
        }

        return pageNumbers;
    }

    function getLikelyPackagePageNumbers(root) {
        const pages = getPackagePageNumbers(root);
        const maxPage = pages.length ? Math.max.apply(null, pages) : 1;
        const selected = [];

        for (let page = maxPage; page > Math.max(0, maxPage - PACKAGE_SCAN_EDGE_PAGES); page--) {
            selected.push(page);
        }

        for (let page = 1; page <= Math.min(PACKAGE_SCAN_EDGE_PAGES, maxPage); page++) {
            selected.push(page);
        }

        return selected.filter(function (page, index, list) {
            return page > 0 && list.indexOf(page) === index;
        });
    }

    function getPackageItemData(packageItem) {
        const item = packageItem.querySelector('[data-content-type]');
        const input = packageItem.querySelector('input[value]');

        if (!item) {
            return null;
        }

        const itemType = (item.dataset.basis || '').split('-')[0] || item.dataset.contentType || '';
        const containerId = (input && input.value) || item.dataset.containerNumber || packageItem.dataset.containerNumber;

        if (!containerId) {
            return null;
        }

        return {
            element: packageItem,
            containerId: String(containerId).replace(/^-/, ''),
            item,
            itemId: item.dataset.itemId || '',
            hash: item.dataset.hash || '',
            basis: item.dataset.basis || '',
            priceGold: item.dataset.priceGold || '',
            amount: parseInt(item.dataset.amount || '1', 10) || 1,
            width: itemType === '14' ? 1 : parseInt(item.dataset.measurementX || '1', 10) || 1,
            height: itemType === '14' ? 1 : parseInt(item.dataset.measurementY || '1', 10) || 1,
        };
    }

    function packageMatchesBoughtItem(packageItem, boughtMarketItem) {
        const boughtHash = boughtMarketItem.item.dataset.hash || '';
        const boughtBasis = boughtMarketItem.item.dataset.basis || '';
        const boughtPriceGold = boughtMarketItem.item.dataset.priceGold || '';
        const boughtName = getItemName(boughtMarketItem.item).toLowerCase();
        const boughtLevel = getItemLevel(boughtMarketItem.item);
        const pkgName = getItemName(packageItem.item).toLowerCase();
        const pkgLevel = getItemLevel(packageItem.item);

        if (boughtName && pkgName && boughtName !== pkgName) {
            return false;
        }

        if (boughtLevel > 0 && pkgLevel > 0 && boughtLevel !== pkgLevel) {
            return false;
        }

        if (boughtHash && packageItem.hash === boughtHash) {
            return true;
        }

        if (boughtBasis && packageItem.basis === boughtBasis && boughtName && pkgName === boughtName) {
            return true;
        }

        if (boughtBasis && packageItem.basis === boughtBasis && boughtPriceGold && packageItem.priceGold === boughtPriceGold) {
            return true;
        }

        return false;
    }

    async function loadPackagePageItems(page, firstPageDoc, qry) {
        const doc = page === 1 && firstPageDoc ? firstPageDoc : parseHtml(await gameGet('index.php', {
            mod: 'packages',
            f: '0',
            fq: '-1',
            qry: qry || '',
            page,
        }));

        return Array.from(doc.querySelectorAll('#packages .packageItem'))
            .map(getPackageItemData)
            .filter(Boolean)
            .map(function (packageItem) {
                packageItem.page = page;
                return packageItem;
            });
    }

    async function getLikelyPackageSnapshot(qry) {
        const searchQuery = qry || '';
        const firstPageHtml = await gameGet('index.php', {
            mod: 'packages',
            f: '0',
            fq: '-1',
            qry: searchQuery,
            page: 1,
        });
        const firstPageDoc = parseHtml(firstPageHtml);
        let pages = getLikelyPackagePageNumbers(firstPageDoc);

        if (pages.length === 1 && pages[0] === 1 && !searchQuery) {
            const highPageDoc = parseHtml(await gameGet('index.php', {
                mod: 'packages',
                f: '0',
                fq: '-1',
                qry: searchQuery,
                page: 999,
            }));
            pages = getLikelyPackagePageNumbers(highPageDoc);

            if (pages.length === 1 && pages[0] === 1) {
                pages = [999, 998, 1, 2];
            }
        }

        const items = [];

        for (const page of pages) {
            items.push.apply(items, await loadPackagePageItems(page, firstPageDoc, searchQuery));
        }

        return {
            pages,
            items,
            containerIds: items.map(function (packageItem) {
                return packageItem.containerId;
            }),
        };
    }

    async function findBoughtPackageItem(boughtMarketItem, beforePackages) {
        const itemQuery = getItemName(boughtMarketItem.item);
        const afterPackages = await getLikelyPackageSnapshot(itemQuery);
        const beforeIds = beforePackages && Array.isArray(beforePackages.containerIds) ? beforePackages.containerIds : [];
        const newMatchedPackage = afterPackages.items.find(function (packageItem) {
            return !beforeIds.includes(packageItem.containerId) && packageMatchesBoughtItem(packageItem, boughtMarketItem);
        });

        if (newMatchedPackage) {
            setStatus('Tim thay package moi khop item o page ' + newMatchedPackage.page + ', container ' + newMatchedPackage.containerId + '.');
            return newMatchedPackage;
        }

        const matchedPackage = afterPackages.items.find(function (packageItem) {
            return packageMatchesBoughtItem(packageItem, boughtMarketItem);
        });

        if (matchedPackage) {
            setStatus('Tim thay package khop item o page ' + matchedPackage.page + ', container ' + matchedPackage.containerId + '.');
            return matchedPackage;
        }

        setStatus('Da quet package pages ' + afterPackages.pages.join(', ') + ' nhung chua thay package khop item.');
        return null;
    }

    async function movePackageToInventory(packageItem) {
        const inventory = await getInventorySpot(packageItem.width, packageItem.height);

        if (!inventory) {
            throw new Error('Khong co o trong trong inventory de lay item tu Packages.');
        }

        const moved = await gameMove({
            mod: 'inventory',
            submod: 'move',
            from: '-' + packageItem.containerId,
            fromX: 1,
            fromY: 1,
            to: inventory.bag,
            toX: inventory.spot.x + 1,
            toY: inventory.spot.y + 1,
            amount: packageItem.amount,
        });

        if (!moved || moved.error) {
            throw new Error('Loi move package vao inventory: ' + JSON.stringify(moved));
        }

        return inventory;
    }

    async function findMovedInventoryItem(packageItem, inventory) {
        const bagState = await loadInventoryBag(inventory.bag);

        return bagState.items
            .map(function (gridItem) {
                return gridItem.element;
            })
            .find(function (inventoryItem) {
                if (packageItem.hash && inventoryItem.dataset.hash === packageItem.hash) {
                    return true;
                }

                if (packageItem.basis && inventoryItem.dataset.basis === packageItem.basis && packageItem.priceGold && inventoryItem.dataset.priceGold === packageItem.priceGold) {
                    return true;
                }

                return inventoryItem.dataset.positionX === String(inventory.spot.x + 1) &&
                    inventoryItem.dataset.positionY === String(inventory.spot.y + 1);
            }) || null;
    }

    async function postSellToGuildMarket(sellId, price, sellForm, doc) {
        const formData = new URLSearchParams();
        if (sellForm) {
            Array.from(sellForm.querySelectorAll('input[type="hidden"]')).forEach(function (input) {
                if (input.name && input.value !== undefined) {
                    formData.set(input.name, input.value);
                }
            });
        }
        formData.set('sellid', sellId);
        formData.set('preis', String(price));
        formData.set('dauer', SELL_DURATION_24H);
        formData.set('sell_mode', '1');
        formData.set('anbieten', 'Offer');

        const csrfToken = formData.get('csrf_token') || getCsrfToken(doc);
        if (csrfToken && !formData.get('csrf_token')) {
            formData.set('csrf_token', csrfToken);
        }

        const sellUrl = buildGameUrl('index.php', {
            mod: 'guildMarket',
            s: 'p',
            a: Date.now(),
        });

        const headers = {
            'Content-Type': 'application/x-www-form-urlencoded;charset=UTF-8',
            'X-Requested-With': 'XMLHttpRequest',
        };
        if (csrfToken) {
            headers['x-csrf-token'] = csrfToken;
        }

        setStatus('Dang POST dang ban sellid ' + sellId + ' gia ' + formatGold(price) + '...');
        const response = await fetch(sellUrl, {
            method: 'POST',
            body: formData,
            headers,
            credentials: 'same-origin',
            redirect: 'follow',
        });

        const text = await response.text();
        if (response.url && response.url.includes('lobby.gladiatus')) {
            throw new Error('Game redirect sang lobby khi ban lai. Hay reload trang roi thu lai.');
        }

        if (!response.ok) {
            throw new Error('Loi ban lai HTTP ' + response.status + ': ' + text.slice(0, 120));
        }

        const sellDoc = parseHtml(text);
        const infoBox = sellDoc.querySelector('#container_infobox, .container_infobox, .error-box');
        if (infoBox && infoBox.textContent && infoBox.textContent.trim()) {
            throw new Error('Server tu choi ban lai: ' + infoBox.textContent.trim().slice(0, 160));
        }

        if (sellDoc.querySelector('#inv [data-item-id="' + sellId + '"]')) {
            throw new Error('Ban lai that bai: item sellid ' + sellId + ' van con trong inventory.');
        }

        return text;
    }

    async function findPackInInventoryBags(pack) {
        for (const bag of getAvailableInventoryBags()) {
            const bagState = await loadInventoryBag(bag);
            const matched = bagState.items
                .map(function (gridItem) {
                    return gridItem.element;
                })
                .find(function (inventoryItem) {
                    return elementMatchesPackRecord(inventoryItem, pack);
                });
            if (matched) {
                return matched;
            }
        }
        return null;
    }

    async function processPendingPacks(remainingGold) {
        const packs = getPendingPacks();
        if (!packs.length) {
            return { relisted: 0, spentFee: 0 };
        }

        let relisted = 0;
        let spentFee = 0;
        const sellForm = document.getElementById('sellForm');

        for (const pack of packs) {
            if (!isEnabled()) {
                break;
            }
            const fee = Math.ceil((Number(pack.price) || 0) * MARKET_24H_FEE_RATE);
            if (remainingGold - spentFee < fee) {
                setStatus('Chua du gold tra phi 4% (' + formatGold(fee) + ') de ban lai mon "' + pack.name + '".');
                continue;
            }

            setStatus('Dang kiem tra mon mua do "' + (pack.name || 'item') + '" gia ' + formatGold(pack.price) + '...');
            let inventoryItem = await findPackInInventoryBags(pack);

            if (!inventoryItem) {
                const snapshot = await getLikelyPackageSnapshot(pack.name || '');
                const matchedPkg = snapshot.items.find(function (packageItem) {
                    return elementMatchesPackRecord(packageItem.item, pack);
                });
                if (matchedPkg) {
                    const inventory = await movePackageToInventory(matchedPkg);
                    inventoryItem = await findMovedInventoryItem(matchedPkg, inventory);
                }
            }

            if (!inventoryItem) {
                pack.triedCount = (pack.triedCount || 0) + 1;
                if (pack.triedCount >= 3) {
                    setStatus('Khong tim thay mon "' + (pack.name || 'item') + '" sau 3 lan thu, xoa khoi hang doi.');
                    removePendingPack(pack.id);
                } else {
                    updatePendingPack(pack);
                }
                continue;
            }

            if (!isAllowedMarketItem(inventoryItem)) {
                removePendingPack(pack.id);
                continue;
            }

            const sellId = inventoryItem.dataset.itemId || inventoryItem.getAttribute('data-item-id');
            await postSellToGuildMarket(sellId, pack.price, sellForm, document);
            removePendingPack(pack.id);
            relisted += 1;
            spentFee += fee;
            await delay(150);
        }

        return { relisted, spentFee };
    }

    async function sellBoughtItem(buyResult, item) {
        const doc = parseHtml(buyResult.html);
        const sellForm = doc.getElementById('sellForm') || document.getElementById('sellForm');
        let boughtInventoryItem = findBoughtInventoryItem(doc, item, buyResult.beforeInventoryIds);

        if (!boughtInventoryItem) {
            setStatus('Khong thay item trong inventory, dang tim trong Packages...');
            const packageItem = await findBoughtPackageItem(item, buyResult.beforePackages);

            if (!packageItem) {
                throw new Error('Da mua nhung khong tim thay item trong Packages de ban lai.');
            }

            const inventory = await movePackageToInventory(packageItem);
            boughtInventoryItem = await findMovedInventoryItem(packageItem, inventory);

            if (!boughtInventoryItem) {
                throw new Error('Da lay package vao inventory nhung khong tim thay item vua move.');
            }
        }

        if (!isAllowedMarketItem(boughtInventoryItem)) {
            throw new Error(
                'Tu choi ban lai: item "' + getItemName(boughtInventoryItem) + '" (lv ' + getItemLevel(boughtInventoryItem) + ', type=' + getMarketItemType(boughtInventoryItem) + ') khong khop bo loc.'
            );
        }

        const sellId = boughtInventoryItem.dataset.itemId || boughtInventoryItem.getAttribute('data-item-id');
        return postSellToGuildMarket(sellId, item.price, sellForm, doc);
    }

    function setStatus(message) {
        console.log('TDM Guild Market:', message);
    }

    async function runAutoBuy() {
        if (isRunning) {
            return;
        }
        if (!isEnabled()) {
            setStatus('Protect your gold dang tat.');
            return;
        }
        if (isCooldownActive()) {
            const leftSec = Math.ceil((Number(sessionStorage.getItem(COOLDOWN_UNTIL_KEY) || '0') - Date.now()) / 1000);
            const lastSummary = sessionStorage.getItem('tdmGuildMarketLastSummary');
            setStatus('Dang tam nghi, con ' + leftSec + 's.' + (lastSummary ? ' Ly do truoc do: ' + lastSummary : ''));
            return;
        }

        const lastRunAt = Number(sessionStorage.getItem('tdmGuildMarketAutoBuyLastRunAt') || '0');
        if (Date.now() - lastRunAt < RUN_COOLDOWN_MS) {
            return;
        }
        sessionStorage.setItem('tdmGuildMarketAutoBuyLastRunAt', String(Date.now()));

        if (!isAutoGoActive()) {
            setStatus('Dang cho Auto Go bat de chay Protect your gold.');
            return;
        }

        let remainingGold = getPlayerGold();
        const minGold = getMinGold();
        const minPrice = getMinPrice();
        const maxPrice = getMaxPrice();

        if (remainingGold === null) {
            setStatus('Khong doc duoc gold hien tai.');
            return;
        }

        const hasPending = getPendingPacks().length > 0;
        if (!hasPending && remainingGold < minGold) {
            setStatus('Gold chua du ' + formatGold(minGold) + ', dung check.');
            return;
        }

        if (!isOldestSortPage()) {
            if (window.tdmScheduler && window.tdmScheduler.isBusy('guildMarket')) {
                return;
            }
            window.location.href = buildGuildMarketUrl(1);
            return;
        }

        if (window.tdmScheduler && !window.tdmScheduler.acquire('guildMarket', 120000)) {
            return;
        }

        isRunning = true;
        let bought = 0;
        let relistedPending = 0;
        let spent = 0;
        let stopWithCooldown = false;

        try {
            const pendingResult = await processPendingPacks(remainingGold);
            relistedPending = pendingResult.relisted;
            spent += pendingResult.spentFee;
            remainingGold -= pendingResult.spentFee;

            const boughtIds = getBoughtIds();
            const maxPageToScan = Math.min(MAX_SCAN_PAGES, getGuildMarketMaxPage(document));
            const pageItemsSummary = [];

            if (remainingGold >= minGold && remainingGold >= minPrice) {
                for (let page = 1; page <= maxPageToScan; page++) {
                    let pageDoc = document;
                    if (page > 1) {
                        await delay(250);
                        const html = await gameGet('index.php', {
                            mod: 'guildMarket',
                            fl: '0',
                            fq: '-1',
                            f: '0',
                            qry: '',
                            seller: '',
                            s: 'd',
                            p: page,
                        });
                        pageDoc = parseHtml(html);
                    }

                    const pageItems = getGuildMarketItems(pageDoc);
                    if (!pageItems.length) {
                        pageItemsSummary.push('p' + page + ':0items');
                        break;
                    }

                    const candidates = filterBuyableItems(pageItems, remainingGold, minPrice, maxPrice, boughtIds);
                    pageItemsSummary.push('p' + page + ':' + pageItems.length + 'items/' + candidates.length + 'ok');
                    if (!candidates.length && page === 1) {
                        const sample = pageItems.slice(0, 5).map(function (it) {
                            return 'id=' + it.buyId + ',type=' + getMarketItemType(it.item) + ',price=' + it.price + (boughtIds.includes(it.buyId) ? '(bought)' : '');
                        }).join(' | ');
                        pageItemsSummary.push('sample[' + sample + ']');
                    }
                    for (const item of candidates) {
                        const fee = Math.ceil(item.price * MARKET_24H_FEE_RATE);
                        if (!isEnabled() || item.price + fee > remainingGold) {
                            break;
                        }

                        setStatus('Dang mua buyid ' + item.buyId + ' (page ' + page + ') gia ' + formatGold(item.price) + '...');
                        const buyResult = await buyGuildMarketItem(item);
                        rememberBoughtId(item.buyId);
                        boughtIds.push(item.buyId);

                        if (!buyResult || !buyResult.bought) {
                            continue;
                        }

                        const pendingPack = createPendingPackRecord(item);
                        addPendingPack(pendingPack);

                        await delay(250);
                        setStatus('Da mua buyid ' + item.buyId + ', dang ban lai 24h gia ' + formatGold(item.price) + '...');
                        await sellBoughtItem(buyResult, item);
                        removePendingPack(pendingPack.id);

                        bought += 1;
                        spent += item.price + fee;
                        remainingGold -= (item.price + fee);

                        if (remainingGold < minGold || remainingGold < minPrice) {
                            break;
                        }

                        await delay(150);
                    }

                    if (remainingGold < minGold || remainingGold < minPrice || stopWithCooldown) {
                        break;
                    }
                }
            }

            if (bought > 0 || relistedPending > 0) {
                setStatus('Da ban lai ' + relistedPending + ' mon do va mua moi ' + bought + ' mon, tong chi ' + formatGold(spent) + '. Dang reload...');
                setTimeout(function () {
                    window.location.reload();
                }, 1000);
            } else {
                const summary = 'Khong co mon phu hop (' + formatGold(minPrice) + '-' + formatGold(maxPrice) + ', gold=' + formatGold(remainingGold) + '). ' + pageItemsSummary.join('; ');
                sessionStorage.setItem('tdmGuildMarketLastSummary', summary);
                setStatus(summary + ' Tam nghi ' + getCooldownMinutes() + ' phut.');
                setCooldown();
                setTimeout(function () {
                    window.location.reload();
                }, 800);
            }
        } catch (error) {
            const errMsg = 'Loi Protect your gold: ' + (error.message || error);
            sessionStorage.setItem('tdmGuildMarketLastSummary', errMsg);
            console.log('TDM Protect Gold failed:', error && (error.stack || error));
            setStatus(errMsg);
            setCooldown();
            setTimeout(function () {
                window.location.reload();
            }, 1000);
        } finally {
            isRunning = false;
            if (window.tdmScheduler) {
                window.tdmScheduler.release('guildMarket');
            }
        }
    }

    function init() {
        if (!isGuildMarketPage()) {
            maybeGoToGuildMarket(false);
            setInterval(function () {
                maybeGoToGuildMarket(true);
            }, 5000);
            return;
        }

        setTimeout(runAutoBuy, 500);
        setInterval(runAutoBuy, 5000);
    }

    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', init);
    } else {
        init();
    }
})();
