(function () {
    'use strict';
    console.log('[TDM Underworld] init');

    function isUnderworldEnabled() {
        return localStorage.getItem('tdmUnderworldEnabled') === 'true'
            && sessionStorage.getItem('autoGoActive') === 'true';
    }

    function isInUnderworld() {
        const href = window.location.href;
        return href.includes('mod=underworld')
            || href.includes('submod=underworld')
            || document.body.classList.contains('underworld')
            || Boolean(document.querySelector('#underworld_intro, .underworld_box, #content .underworld, #submenu2 a[href*="mod=underworld"]'));
    }

    function getPlayerHpPercent() {
        return Number(document.getElementById('header_values_hp_percent')?.textContent?.trim()?.replace(/[^0-9]/g, '') || 100);
    }

    function tryMoveToHighestMap() {
        const menuLinks = Array.from(document.querySelectorAll('#submenu2 a.menuitem, #submenu1 a.menuitem'));
        const mapLinks = menuLinks.filter(function (a) {
            const href = a.getAttribute('href') || '';
            const text = (a.textContent || '').trim().toLowerCase();
            if (!href || href === '#' || a.classList.contains('inactive')) return false;
            if (text.includes('leave') || text.includes('pray')) return false;
            return href.includes('mod=location') || href.includes('mod=underworld') || href.includes('loc=');
        });

        if (!mapLinks.length) return false;
        const highestMap = menuLinks.length ? mapLinks[mapLinks.length - 1] : null;
        if (!highestMap) return false;

        const targetHref = highestMap.getAttribute('href') || '';
        const isCurrentByClass = highestMap.classList.contains('active') || highestMap.classList.contains('current');
        const isCurrentByUrl = targetHref && window.location.href.includes(targetHref.replace(/&sh=[^&]+/, ''));

        if (!isCurrentByClass && !isCurrentByUrl) {
            console.log('[TDM Underworld] Chuyen sang map cao nhat:', highestMap.textContent.trim());
            highestMap.click();
            return true;
        }
        return false;
    }

    function runUnderworld() {
        if (window.tdmScheduler && !window.tdmScheduler.isTopFrame()) {
            return;
        }
        if (!isUnderworldEnabled()) {
            return;
        }
        if (!isInUnderworld()) {
            return;
        }
        if (window.tdmHealRunning || window.tdmHealScanRunning || (window.tdmScheduler && window.tdmScheduler.isLocalBusy())) {
            return;
        }
        if (getPlayerHpPercent() < 10) {
            return;
        }

        if (tryMoveToHighestMap()) {
            return;
        }

        // Chon con quai/boss da mo khoa (tranh o dau '?' chua mo)
        const boxes = Array.from(document.querySelectorAll('.expedition_box'));
        const unlockedButtons = [];
        for (const box of boxes) {
            const btn = box.querySelector('.expedition_button:not(:disabled)');
            if (!btn) continue;
            const img = box.querySelector('img');
            const src = img ? (img.getAttribute('src') || '').toLowerCase() : '';
            const hasBonus = Boolean(box.querySelector('.expedition_bonus'));
            const isUnknown = !img || src.includes('enemy_unknown') || src.includes('unknown') || src.includes('question') || !hasBonus;
            if (!isUnknown) {
                unlockedButtons.push(btn);
            }
        }

        const targetBtn = unlockedButtons.length
            ? unlockedButtons[unlockedButtons.length - 1]
            : null;

        if (targetBtn) {
            console.log('[TDM Underworld] Dang tan cong...');
            targetBtn.click();
            return;
        }

        // Neu het cooldown (nut Go to expedition dang sang) nhung nut Attack van bi disabled -> reload trang
        const expBarText = (document.getElementById('cooldown_bar_text_expedition')?.textContent || '').trim();
        if (expBarText && !/\d+:\d+:\d+/.test(expBarText)) {
            console.log('[TDM Underworld] Het cooldown, reload de cap nhat nut Attack...');
            window.location.reload();
        }
    }

    setTimeout(runUnderworld, 1500);
    setInterval(runUnderworld, 4000);
})();
