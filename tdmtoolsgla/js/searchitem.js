const savedSearchItemEnabled = localStorage.getItem('tdmSearchItemEnabled');
const shouldEnableSearchItem = savedSearchItemEnabled === null ? true : savedSearchItemEnabled === 'true';
const searchItemMode = localStorage.getItem('tdmSearchItemMode') || 'thorough';

if (sessionStorage.getItem('autoGoActive') === 'true' && shouldEnableSearchItem) {

    const dialog = document.querySelector('#blackoutDialog');
    const searchType = {
        back: document.querySelector('#blackoutDialog .action_buttons #back_to_safety'),
        quick: document.querySelector('#blackoutDialog .action_buttons #back_to_safety + button'),
        thorough: document.querySelector('#blackoutDialog .action_buttons #back_to_safety + button + button'),
    };

    const href = window.location.href;
    const inUnderworld = href.includes('mod=underworld')
        || href.includes('submod=underworld')
        || document.body.classList.contains('underworld')
        || Boolean(document.getElementById('wrapper_game')?.classList.contains('underworld'))
        || Boolean(document.querySelector('#underworld_intro, .underworld_box, #content .underworld, #submenu2 a[href*="mod=underworld"]'));

    const btnText = (el) => (el ? (el.textContent || el.value || 'yes').trim() : 'null');

    if (dialog || searchType.back || searchType.quick || searchType.thorough) {
        console.log(
            `SearchItem: Phat hien dialog (inUnderworld=${inUnderworld}) | `
            + `back="${btnText(searchType.back)}", quick="${btnText(searchType.quick)}", thorough="${btnText(searchType.thorough)}"`
        );
    }

    if (inUnderworld) {
        if (searchType.back) {
            console.log(`🛡️ SearchItem: Bam BACK (Underworld) -> "${btnText(searchType.back)}"`);
            searchType.back.click();
        } else if (dialog) {
            console.log('SearchItem: Khong tim thay nut BACK trong Underworld.');
        }
    } else if (searchItemMode === 'back' && searchType.back) {
        console.log(`🛡️ SearchItem: Bam BACK (theo cau hinh) -> "${btnText(searchType.back)}"`);
        searchType.back.click();
    } else if (searchItemMode === 'quick' && searchType.quick) {
        console.log(`🔍 SearchItem: Bam QUICK (theo cau hinh) -> "${btnText(searchType.quick)}"`);
        searchType.quick.click();
    } else if (searchType.thorough) {
        console.log(`🔍 SearchItem: Bam THOROUGH -> "${btnText(searchType.thorough)}"`);
        searchType.thorough.click();
    } else if (searchType.quick) {
        console.log(`🔍 SearchItem: Khong co THOROUGH, bam QUICK -> "${btnText(searchType.quick)}"`);
        searchType.quick.click();
    } else if (searchType.back) {
        console.log(`🛡️ SearchItem: Khong co THOROUGH/QUICK, bam BACK -> "${btnText(searchType.back)}"`);
        searchType.back.click();
    } else if (dialog) {
        const allBtns = Array.from(dialog.querySelectorAll('button, input[type="button"], input[type="submit"]'))
            .map(el => `${el.id || el.className || el.tagName}:"${btnText(el)}"`)
            .join(', ');
        console.log(`SearchItem: Co #blackoutDialog nhung khong khop selector. Nut hien co: [${allBtns}]`);
    }
}
