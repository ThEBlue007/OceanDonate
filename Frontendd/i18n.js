(function () {
    const STORAGE_KEY = 'ocean_lang';
    const SUPPORTED = new Set(['th', 'en']);
    const SKIP_TAGS = new Set(['SCRIPT', 'STYLE', 'NOSCRIPT', 'CODE', 'PRE', 'TEXTAREA']);
    const SKIP_SELECTOR = '#dash-history-list, #event-log, #streamer-bio, #top-donor-name, #leaderboard-content, #lb-list, #timer-rules-list, #gift-selection-grid, #gift-catalog-list, #gift-preset-gallery, .notranslate';

    const originalText = new WeakMap();
    const originalPlaceholder = new WeakMap();

    // Phrase dictionary for static UI text across OceanDonate pages (longest phrases first).
    const DICT_PAIRS = [
        // Common / Navigation
        ['TH - ภาษาไทย', 'EN - English'],
        ['กลับหน้าแรก', 'Home'],
        ['หน้าแรก', 'Home'],
        ['วิธีใช้งาน', 'How to use'],
        ['แพ็กเกจ', 'Pricing'],
        ['ติดต่อ', 'Contact'],
        ['เข้าสู่ระบบ', 'Login'],
        ['สมัครสมาชิก', 'Register'],
        ['ออกจากระบบ', 'Logout'],
        ['ยกเลิก', 'Cancel'],
        ['ยืนยัน', 'Confirm'],
        ['บันทึก', 'Save'],
        ['คัดลอกลิงก์', 'Copy Link'],
        ['คัดลอก', 'Copy'],
        ['ดูรูป', 'Preview'],
        ['ลบ', 'Delete'],
        ['บาท', 'THB'],
        ['ครั้ง', 'Views'],
        ['วันนี้:', 'Today:'],
        ['รวม:', 'Total:'],

        // Homepage
        ['ทดลอง Live Demo Sandbox', 'Try Live Demo Sandbox'],
        ['เปิด Live Demo Sandbox', 'Open Live Demo Sandbox'],
        ['เข้าร่วมกับเรา', 'Join Us'],
        ['ทดลองเล่นทันที ไม่ต้องสมัคร', 'Try instantly, no sign-up'],
        ['โดเนทเลย', 'Donate Now'],
        ['ค้นหาสตรีมเมอร์ที่คุณชื่นชอบ', 'Find Your Favorite Streamers'],
        ['สนับสนุนครีเอเตอร์ที่คุณติดตามได้ง่ายๆ ผ่าน Ocean Donate', 'Support your favorite creators easily via OceanDonate'],
        ['เริ่มต้นใช้งานใน 3 ขั้นตอน', 'Get Started in 3 Steps'],
        ['ง่าย รวดเร็ว พร้อมรับโดเนทได้ทันทีภายใน 5 นาที', 'Fast, easy, and ready to receive donations in 5 minutes'],
        ['ฟรี 100% ไม่มีกั๊กฟีเจอร์', '100% Free, All Features'],
        ['เพราะนี่คือ Open Source Project สำหรับสตรีมเมอร์ทุกคน', 'An Open Source project built for every streamer'],
        ['เริ่มใช้งานเลย', 'Get Started Now'],
        ['ติดต่อเรา', 'Contact'],
        ['มีข้อสงสัยหรือต้องการสอบถามเกี่ยวกับการยื่นพอร์ต ติดต่อผมได้เลยครับ', 'Have questions about my portfolio? Feel free to reach out!'],

        // Demo Sandbox
        ['DEMO SANDBOX · ไม่มีการโอนเงินจริง ไม่ต้องเปิด OBS', 'DEMO SANDBOX · No real money, no OBS required'],
        ['จำลองการส่งโดเนท', 'Simulate Donation'],
        ['ชื่อผู้โดเนท', 'Donor Name'],
        ['จำนวนเงิน (บาท)', 'Amount (THB)'],
        ['หรือเลือกของขวัญ (Gift Catalog + Particle Effect)', 'Or pick a Gift (Fixed Price + Particle Effect)'],
        ['กำหนดเอง', 'Custom'],
        ['ข้อความ (อ่านด้วย Thai TTS ได้)', 'Message (supports Thai TTS)'],
        ['เสียงแจ้งเตือน (Web Audio)', 'Alert Sound (Web Audio)'],
        ['อ่านข้อความ (TTS)', 'Read Message (TTS)'],
        ['ส่งโดเนทจำลองเข้าคิว OBS', 'Send Demo Donation to Queue'],
        ['ยอดเดโมรวม', 'Demo Total'],
        ['รายการที่ยืนยัน', 'Confirmed Alerts'],
        ['คิวรอเล่น (AlertQueue)', 'Queue (AlertQueue)'],
        ['เป้าหมายค่าอุปกรณ์สตรีม', 'Stream Equipment Goal'],
        ['ทุก 1 บาท = +10 วินาที', 'Every 1 THB = +10 sec'],
        ['ยังไม่มีรายการ', 'No donations yet'],
        ['ควบคุมคิวแจ้งเตือน (Alert Queue Controls)', 'Alert Queue Controls'],
        ['กำลังเล่นตามปกติ', 'Playing normally'],
        ['พักคิว', 'Pause Queue'],
        ['เล่นต่อ', 'Resume'],
        ['ข้าม Alert', 'Skip Alert'],
        ['รีเซ็ต Sandbox', 'Reset Sandbox'],
        ['เข้าสู่ระบบ / Dashboard', 'Login / Dashboard'],
        ['โดเนททั่วไป', 'Regular Donation'],

        // Auth page
        ['รีเซ็ตรหัสผ่าน', 'Reset Password'],
        ['กรอกอีเมลบัญชีของคุณ หากพบรายการจะส่งลิงก์รีเซ็ตที่ใช้ได้ 30 นาที', 'Enter your account email. If found, we will send a 30-minute reset link.'],
        ['ส่งลิงก์รีเซ็ต', 'Send Reset Link'],
        ['กลับไปเข้าสู่ระบบ', 'Back to Login'],
        ['ตั้งรหัสผ่านใหม่', 'Set New Password'],
        ['รหัสผ่านใหม่ (12–128 ตัวอักษร)', 'New Password (12–128 characters)'],
        ['บันทึกรหัสผ่านใหม่', 'Save New Password'],
        ['ตั้งชื่อบัญชี OceanDonate', 'Choose Your OceanDonate Username'],
        ['อีเมลของคุณยืนยันจากผู้ให้บริการแล้ว เลือกชื่อผู้ใช้ที่ใช้ในลิงก์ Donate (3–24 ตัวอักษรอังกฤษ ตัวเลข _ หรือ -)', 'Your email is verified. Pick a username for your donation link (3–24 English letters, digits, _ or -).'],
        ['ชื่อผู้ใช้', 'Username'],
        ['สร้างบัญชี', 'Create Account'],

        // Donate page
        ['DEMO MODE · ไม่มีการโอนเงินจริง', 'DEMO MODE · No real money transferred'],
        ['ตัวอย่างหน้า Donate — ปิดการชำระเงินจริงและ Test Donation', 'Donate Page Preview — Real & test payments disabled'],
        ['ดูของขวัญทั้งหมด', 'Browse all gifts'],
        ['ถ้าเลือกของขวัญ ระบบจะใช้ราคาของขวัญนั้น และยังพิมพ์ข้อความได้', 'Selecting a gift uses its fixed price; you can still add a message.'],
        ['รูปจะแสดงบนหน้าจอเมื่อโดเนทตั้งแต่', 'Images appear on stream for donations of at least'],
        ['บาทขึ้นไป', 'THB or more'],
        ['เลือกแล้ว:', 'Selected:'],

        // Dashboard
        ['ข้อมูลตัวอย่าง · แยกจากยอดโดเนทจริง', 'Sample data · isolated from real donations'],
        ['ควบคุมระหว่างไลฟ์', 'Live Controls'],
        ['กำลังเล่นแจ้งเตือนตามปกติ', 'Alerts playing normally'],
        ['พักแจ้งเตือน', 'Pause alerts'],
        ['ข้ามรายการที่กำลังเล่น', 'Skip current alert'],
        ['พัก', 'Pause'],
        ['1 นาที', '1 min'],
        ['5 นาที', '5 min'],
        ['10 นาที', '10 min'],
        ['30 นาที', '30 min'],
        ['1 ชั่วโมง', '1 hour'],
        ['เมื่อพัก ระบบจะหยุด Alert ที่กำลังเล่นและเก็บไว้หน้าคิว; รายการใหม่จะเข้าคิว และเมื่อเล่นต่อหรือครบเวลา ระบบจะเล่นต่อจากรายการเดิม โดเนทยังรับได้ตามปกติ', 'When paused, the active alert stops and stays first in the queue. New donations remain queued and resume automatically after the timer or manual resume.'],
        ['ประวัติการโดเนท', 'Donation History'],
        ['เรียงตาม', 'Sort by'],
        ['ใหม่ไปเก่า', 'Newest first'],
        ['เก่าไปใหม่', 'Oldest first'],
        ['ยอดมากไปน้อย', 'Highest amount'],
        ['ยอดน้อยไปมาก', 'Lowest amount'],
        ['แสดงรายการทดสอบ/เดโม', 'Show test/demo entries'],
        ['รีเซ็ตข้อมูลทั้งหมด', 'Reset All Data'],
        ['ตกแต่งหน้ารับเงิน', 'Page Settings'],
        ['ลิงก์หน้ารับเงินของคุณ (ส่งให้คนโดเนท)', 'Your Donation Link (share with viewers)'],
        ['ข้อมูลโปรไฟล์ & ข้อความ', 'Profile & Messages'],
        ['รูปแบบหน้าโดเนท', 'Donate Page Layout'],
        ['ชุดสี', 'Color Palette'],
        ['Ocean — แบบปัจจุบัน', 'Ocean — Default'],
        ['Minimal — เรียบง่าย', 'Minimal — Clean'],
        ['Neon — แสงสีไลฟ์', 'Neon — Stream Glow'],
        ['Ocean — น้ำเงินทะเล', 'Ocean — Deep Blue'],
        ['Soft — สว่างนุ่ม', 'Soft — Light'],
        ['Neon — ม่วงชมพู', 'Neon — Purple/Pink'],
        ['บันทึกข้อมูลและโปรไฟล์', 'Save Profile Settings'],
        ['บันทึกโซเชียลมีเดีย', 'Save Social Links'],
        ['บันทึกคำต้องห้าม', 'Save Banned Words'],
        ['บัญชีที่เชื่อมต่อ (OAuth)', 'Linked Accounts (OAuth)'],
        ['ตัวอย่างหน้า Donate', 'Donate Page Preview'],
        ['คอมพิวเตอร์', 'Desktop'],
        ['มือถือ', 'Mobile'],
        ['วิดเจ็ต & แจ้งเตือน', 'Widgets & Alerts'],
        ['ลิงก์สำหรับใส่ใน OBS Studio', 'OBS Studio Browser Source URLs'],
        ['สร้าง Stream Key ใหม่', 'Regenerate Stream Key'],
        ['แจ้งเตือน (Alert Box)', 'Alert Box'],
        ['หลอดเป้าหมาย (Goal)', 'Goal Bar'],
        ['อันดับผู้โดเนท (Top Donor)', 'Top Donators'],
        ['เวลาไลฟ์ (Timer)', 'Live Timer'],
        ['ของขวัญ (Gifts)', 'Gift Catalog'],
        ['รูปแบบ', 'Appearance'],
        ['กฎการโดเนท', 'Donation Rules'],
        ['บันทึกการตั้งค่า Timer', 'Save Timer Settings'],
        ['เริ่มจับเวลา', 'Start Timer'],
        ['ตั้งเวลา', 'Set Time'],
        ['เพิ่มเวลา', 'Add Time'],
        ['ลดเวลา', 'Subtract Time'],
        ['เพิ่มกฎ', 'Add Rule'],
        ['บันทึกของขวัญ', 'Save Gifts'],
        ['บันทึกการตกแต่ง Alert', 'Save Alert Settings'],
        ['บันทึกเป้าหมาย', 'Save Goal Settings'],
        ['บันทึกตารางจัดอันดับ', 'Save Leaderboard'],
        ['ทดสอบและเล่นเสียง', 'Test Alert & Sound'],
        ['จัดการ', 'Action'],
        ['จำนวนเงิน', 'Amount'],
        ['วันที่/เวลา', 'Date/Time'],
        ['ข้อความ & รูปแนบ', 'Message & Media']
    ];

    const sortedPairs = DICT_PAIRS.slice().sort((a, b) => b[0].length - a[0].length);

    function getLang() {
        try {
            const saved = localStorage.getItem(STORAGE_KEY);
            return SUPPORTED.has(saved) ? saved : 'th';
        } catch (_) {
            return 'th';
        }
    }

    function translateTextNodes(lang) {
        if (!document.body) return;
        const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT, {
            acceptNode(node) {
                const parent = node.parentElement;
                if (!parent || SKIP_TAGS.has(parent.tagName)) return NodeFilter.FILTER_REJECT;
                if (parent.closest(SKIP_SELECTOR)) return NodeFilter.FILTER_REJECT;
                if (parent.hasAttribute('data-th') && parent.hasAttribute('data-en')) return NodeFilter.FILTER_REJECT;
                if (parent.closest('[data-th][data-en]')) return NodeFilter.FILTER_REJECT;
                if (!node.nodeValue || !node.nodeValue.trim()) return NodeFilter.FILTER_REJECT;
                return NodeFilter.FILTER_ACCEPT;
            }
        });
        let node;
        while ((node = walker.nextNode())) {
            if (!originalText.has(node)) originalText.set(node, node.nodeValue);
            const source = originalText.get(node);
            if (lang === 'th') {
                if (node.nodeValue !== source) node.nodeValue = source;
                continue;
            }
            let updated = source;
            for (const [th, en] of sortedPairs) {
                if (updated.includes(th)) updated = updated.split(th).join(en);
            }
            if (node.nodeValue !== updated) node.nodeValue = updated;
        }
    }

    function translatePlaceholders(lang) {
        document.querySelectorAll('input[placeholder], textarea[placeholder]').forEach(el => {
            if (el.hasAttribute('data-th-placeholder') && el.hasAttribute('data-en-placeholder')) {
                el.placeholder = el.getAttribute(`data-${lang}-placeholder`);
                return;
            }
            if (!originalPlaceholder.has(el)) originalPlaceholder.set(el, el.placeholder);
            const src = originalPlaceholder.get(el);
            if (lang === 'th') {
                el.placeholder = src;
                return;
            }
            let updated = src;
            for (const [th, en] of sortedPairs) {
                if (updated.includes(th)) updated = updated.split(th).join(en);
            }
            el.placeholder = updated;
        });
    }

    function apply(lang) {
        const next = SUPPORTED.has(lang) ? lang : 'th';
        document.documentElement.lang = next;

        const flagImg = document.getElementById('flagImg');
        const langText = document.getElementById('langText');
        if (flagImg) {
            flagImg.src = next === 'en' ? 'https://flagcdn.com/w20/gb.png' : 'https://flagcdn.com/w20/th.png';
            flagImg.alt = next.toUpperCase();
        }
        if (langText) {
            if (langText.dataset.fullLabel === 'true') {
                langText.textContent = next === 'en' ? 'EN - English' : 'TH - ภาษาไทย';
            } else {
                langText.textContent = next.toUpperCase();
            }
        }

        document.querySelectorAll('.lang-el, [data-th][data-en]').forEach(el => {
            if (el.hasAttribute(`data-${next}`)) {
                el.innerHTML = el.getAttribute(`data-${next}`);
            }
            if (el.hasAttribute(`data-${next}-placeholder`)) {
                el.placeholder = el.getAttribute(`data-${next}-placeholder`);
            }
        });

        translateTextNodes(next);
        translatePlaceholders(next);

        window.dispatchEvent(new CustomEvent('ocean:langchange', { detail: { lang: next } }));
    }

    function setLang(lang) {
        const next = SUPPORTED.has(lang) ? lang : 'th';
        try {
            localStorage.setItem(STORAGE_KEY, next);
        } catch (_) {}
        apply(next);
        return next;
    }

    function toggleLang() {
        return setLang(getLang() === 'en' ? 'th' : 'en');
    }

    function bindToggleButton() {
        const btn = document.getElementById('langToggle');
        if (!btn || btn.dataset.i18nBound === 'true') return;
        btn.dataset.i18nBound = 'true';
        btn.addEventListener('click', (event) => {
            event.preventDefault();
            event.stopImmediatePropagation();
            toggleLang();
        }, true);
    }

    window.OceanI18n = { getLang, setLang, toggleLang, apply };

    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', () => {
            bindToggleButton();
            apply(getLang());
        });
    } else {
        bindToggleButton();
        apply(getLang());
    }
})();
