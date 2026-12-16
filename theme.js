/* =====================================================================
 * BẢNG MÀU GIAO DIỆN (BTC đổi được)
 * - Màu lưu ở Firebase: config/theme = { primary, accent, gold } (mã #RRGGBB)
 * - Mỗi màu thương hiệu trong CSS đã được gắn biến (xem tools/themeize.js):
 *     var(--th-00979c,#00979C)  ·  rgba(var(--thr-00979c,0,151,156),.3)
 *   Chưa chọn màu = không đặt biến = giao diện gốc.
 * - File này nạp sớm trong <head>: áp màu đã lưu trên máy (localStorage) để khỏi
 *   nhấp nháy, sau đó app-fixed.js nghe Firebase và gọi F30Theme.apply().
 * ===================================================================== */
(function () {
    // Danh sách màu do tools/themeize.js tự sinh — không sửa tay
    const COLORS = /*COLORS*/['001416','00191a','001a1b','001f20','002426','00282a','003234','003437','003639','00383a','003b3e','003c3e','003e41','004447','00484b','004a4d','005457','00585b','005a5d','005c5f','005f5a','006045','00686b','006d70','007276','00777b','00786f','00797d','007a55','00898e','00979c','009966','00b2b8','00b5bc','00d492','047857','059669','065f46','10b981','14b8a6','2dd4bf','3b2a00','3c2a0c','422f0d','461901','49340d','4f390e','563e0f','5a3e00','5c4310','5eead4','634810','694d11','6e4f0b','6e500c','6f5212','765712','785000','78500a','7b3306','7c2d12','7c5c13','836114','87620f','896615','8a5a00','8a6510','8a6a10','906b15','92400e','96f7e4','973c00','99c9ca','99f6e4','9a6b16','9a7418','9e7414','a57c17','a7d3d4','a87c14','b45309','b5861a','b8860b','bb4d00','c2410c','c48f14','c58b0e','c9971a','cbfbf1','ccfbf1','cfe3e3','d4af37','d5eaea','d9a21b','e0f2f1','e17100','e2c84b','e2eeee','e5a823','e5b92e','e5c158','e6f4f4','e6f6f6','e85a24','e9c766','ebf7f7','ef5a22','f0fdfa','f1f7f7','f59e0b','f5c542','facc15','fbbf24','fdba74','fde047','fde68a','fe9a00','fee685','fef3c6','fef3c7','fef9c3','ff6b35','ff7a45','ff8a5b','ff8a5c','ffb900','ffd230','ffd3bf','ffedd5','fff0e9','fff3b0','fff3b8','fff7cc','fff8d6','fff8dc','fffbe6','fffbeb'];

    // Màu gốc của từng họ (mốc để tính độ lệch)
    const DEFAULTS = { primary: '#00979C', accent: '#FF6B35', gold: '#D4AF37' };
    const PRESETS = [
        { name: 'Mặc định (Teal)', primary: '#00979C', accent: '#FF6B35', gold: '#D4AF37' },
        { name: 'Xanh dương', primary: '#1D6FD1', accent: '#F97316', gold: '#D4AF37' },
        { name: 'Đỏ đô', primary: '#B91C3C', accent: '#F59E0B', gold: '#D4AF37' },
        { name: 'Xanh lá', primary: '#15803D', accent: '#EA580C', gold: '#EAB308' },
        { name: 'Tím', primary: '#7C3AED', accent: '#EC4899', gold: '#F5C542' },
        { name: 'Xanh navy', primary: '#1E3A8A', accent: '#EF4444', gold: '#FACC15' },
    ];
    const CACHE_KEY = 'f30n-theme';

    function hexToRgb(hex) {
        const n = parseInt(hex.replace('#', ''), 16);
        return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
    }
    function rgbToHsl([r, g, b]) {
        r /= 255; g /= 255; b /= 255;
        const max = Math.max(r, g, b), min = Math.min(r, g, b), l = (max + min) / 2;
        if (max === min) return [0, 0, l];
        const d = max - min, s = l > 0.5 ? d / (2 - max - min) : d / (max + min);
        const h = max === r ? (g - b) / d + (g < b ? 6 : 0) : max === g ? (b - r) / d + 2 : (r - g) / d + 4;
        return [h * 60, s, l];
    }
    function hslToRgb(h, s, l) {
        h = ((h % 360) + 360) % 360 / 360;
        if (s === 0) { const v = Math.round(l * 255); return [v, v, v]; }
        const q = l < 0.5 ? l * (1 + s) : l + s - l * s, p = 2 * l - q;
        const f = t => { t = (t + 1) % 1; return t < 1 / 6 ? p + (q - p) * 6 * t : t < 1 / 2 ? q : t < 2 / 3 ? p + (q - p) * (2 / 3 - t) * 6 : p; };
        return [f(h + 1 / 3), f(h), f(h - 1 / 3)].map(v => Math.round(v * 255));
    }
    function family(hex) {
        const [h, s, l] = rgbToHsl(hexToRgb(hex));
        if (s < 0.25 || l < 0.04 || l > 0.97) return null;
        if (h >= 160 && h <= 195) return 'primary';
        if (h >= 8 && h < 32) return 'accent';
        if (h >= 32 && h <= 60) return 'gold';
        return null;
    }
    const isHex = v => typeof v === 'string' && /^#[0-9a-fA-F]{6}$/.test(v);

    // Dời một màu gốc theo màu mới của họ nó: đổi sắc độ, co giãn độ bão hòa, giữ độ sáng tương đối
    function shift(hex, fam, target) {
        const [h, s, l] = rgbToHsl(hexToRgb(hex));
        const [ah, as, al] = rgbToHsl(hexToRgb(DEFAULTS[fam]));
        const [th, ts, tl] = rgbToHsl(hexToRgb(target));
        const nh = h + (th - ah);
        const ns = Math.max(0, Math.min(1, s * (ts / (as || 1))));
        const nl = tl >= al ? l + (1 - l) * (tl - al) / (1 - al) : l * tl / al;
        return hslToRgb(nh, ns, Math.max(0, Math.min(1, nl)));
    }

    function normalize(theme) {
        const t = {};
        if (theme) for (const k of Object.keys(DEFAULTS)) if (isHex(theme[k])) t[k] = theme[k].toUpperCase();
        return t;
    }

    let current = {};
    function apply(theme) {
        current = normalize(theme);
        const root = document.documentElement.style;
        for (const hex of COLORS) {
            const fam = family(hex);
            const target = fam && current[fam];
            if (!target || target === DEFAULTS[fam]) {
                root.removeProperty('--th-' + hex); root.removeProperty('--thr-' + hex);
                continue;
            }
            const rgb = shift(hex, fam, target);
            root.setProperty('--th-' + hex, '#' + rgb.map(v => v.toString(16).padStart(2, '0')).join(''));
            root.setProperty('--thr-' + hex, rgb.join(','));
        }
        const meta = document.querySelector('meta[name="theme-color"]');
        if (meta) meta.setAttribute('content', current.primary ? color('#00686B') : '#00686B');
        try {
            if (Object.keys(current).length) localStorage.setItem(CACHE_KEY, JSON.stringify(current));
            else localStorage.removeItem(CACHE_KEY);
        } catch (e) { /* chế độ riêng tư */ }
    }

    // Màu đã đổi cho một mã gốc (dùng cho canvas, nơi không đọc được biến CSS)
    function color(hex) {
        const h = hex.replace('#', '').toLowerCase();
        const fam = family(h);
        const target = fam && current[fam];
        if (!target || target === DEFAULTS[fam]) return hex;
        return '#' + shift(h, fam, target).map(v => v.toString(16).padStart(2, '0')).join('');
    }

    window.F30Theme = {
        DEFAULTS, PRESETS, apply, color, normalize,
        get: () => Object.assign({}, DEFAULTS, current),
        isCustom: () => Object.keys(current).some(k => current[k] !== DEFAULTS[k]),
    };

    try { const cached = JSON.parse(localStorage.getItem(CACHE_KEY) || 'null'); if (cached) apply(cached); } catch (e) { /* bỏ qua */ }
})();
