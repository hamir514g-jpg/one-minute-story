// State Management
const STATE = {
    currentTheme: localStorage.getItem('theme') || 'dark',
    stories: JSON.parse(localStorage.getItem('oms_stories')) || [],
    threads: JSON.parse(localStorage.getItem('oms_threads')) || [],
    dailyTopic: "ایک پراسرار دروازہ جس کے پیچھے روشنی تھی...",
    writingTimer: null,
    timeLeft: 60,
    isWriting: false,
    categories: ["مزاحیہ", "ڈراؤنی", "سبق آموز", "اسلامی", "محبت"]
};

// Seed Dummy Data if empty
if (STATE.stories.length === 0) {
    STATE.stories = [
        { id: 1, title: 'آخری ٹرین', author: 'علی رضا', category: 'ڈراؤنی', content: 'رات کے دو بج رہے تھے۔ پلیٹ فارم بالکل سنسان تھا۔ اچانک ایک ٹرین آ کر رکی جس میں کوئی ڈرائیور نہیں تھا۔ میں اس میں سوار ہو گیا...', likes: 120, time: '1 منٹ', date: new Date().toISOString() },
        { id: 2, title: 'سچی توبہ', author: 'عمران', category: 'اسلامی', content: 'اس نے آسمان کی طرف دیکھا، آنکھوں سے آنسو بہہ رہے تھے۔ ساری زندگی کی خطائیں ایک پل میں یاد آئیں۔ اس کے ہونٹوں سے نکلا، "یا اللہ مجھے معاف کر دے"۔', likes: 215, time: '1 منٹ', date: new Date().toISOString() },
        { id: 3, title: 'بندر کی شرارت', author: 'احمد', category: 'مزاحیہ', content: 'میں نے سموسہ خریدا اور کھانے ہی والا تھا کہ اچانک ایک بندر چھت سے کودا، سموسہ چھینا اور مسکراتے ہوئے واپس بھاگ گیا۔ میری بھوک دھری کی دھری رہ گئی۔', likes: 89, time: '1 منٹ', date: new Date().toISOString() },
        { id: 4, title: 'ماں کا پیار', author: 'ثناء', category: 'محبت', content: 'دن بھر کی تھکن کے بعد جب میں گھر لوٹا تو ماں جاگ رہی تھی۔ اس نے مسکرا کر پوچھا، "بیٹا کھانا کھایا؟" ساری تھکن اتر گئی۔', likes: 340, time: '1 منٹ', date: new Date().toISOString() }
    ];
    saveState();
}

if (STATE.threads.length === 0) {
    STATE.threads = [
        { id: 1, author: 'علی', text: 'یہ جنگل بہت گھنا تھا اور شام ڈھل چکی تھی۔' },
        { id: 2, author: 'سارا', text: 'اچانک جھاڑیوں سے ایک عجیب سی آواز آئی۔' },
        { id: 3, author: 'اسامہ', text: 'میں نے ٹارچ جلائی تو سامنے ایک پرانی حویلی تھی۔' }
    ];
    localStorage.setItem('oms_threads', JSON.stringify(STATE.threads));
}

function saveState() {
    localStorage.setItem('oms_stories', JSON.stringify(STATE.stories));
    localStorage.setItem('oms_threads', JSON.stringify(STATE.threads));
}

// App Logic Outline
const app = {
    init: function () {
        this.cacheDOM();
        this.bindEvents();
        this.initTheme();
        this.renderHome();

        document.getElementById('daily-topic').textContent = STATE.dailyTopic;
    },

    cacheDOM: function () {
        this.views = document.querySelectorAll('.view');
        this.navBtns = document.querySelectorAll('.nav-btn');
        this.themeToggle = document.getElementById('theme-toggle');
        this.mobileMenuBtn = document.querySelector('.mobile-menu-btn');
        this.mobileNav = document.querySelector('.mobile-nav');
        this.modal = document.getElementById('notification-modal');

        // Write view
        this.storyInput = document.getElementById('story-content-input');
        this.wordCounter = document.getElementById('word-counter');
        this.startTypingBtn = document.getElementById('start-typing-btn');
        this.submitStoryBtn = document.getElementById('submit-story-btn');
        this.timerText = document.getElementById('story-timer');
        this.progressCircle = document.querySelector('.progress-ring__circle');
    },

    bindEvents: function () {
        this.themeToggle.addEventListener('click', () => this.toggleTheme());
        this.mobileMenuBtn.addEventListener('click', () => {
            this.mobileNav.classList.toggle('active');
        });

        // Category Filter
        document.querySelectorAll('.cat-btn').forEach(btn => {
            btn.addEventListener('click', (e) => {
                document.querySelectorAll('.cat-btn').forEach(b => b.classList.remove('active'));
                e.target.classList.add('active');
                this.renderStories(e.target.dataset.cat);
            });
        });

        // Writing Events
        this.startTypingBtn.addEventListener('click', () => this.startTimer());

        this.storyInput.addEventListener('input', () => {
            if (!STATE.isWriting) return;
            const words = this.storyInput.value.trim().split(/\s+/).filter(w => w.length > 0).length;
            this.wordCounter.textContent = words;
            if (words > 200) {
                // Truncate to 200
                const allowedText = this.storyInput.value.trim().split(/\s+/).slice(0, 200).join(' ');
                this.storyInput.value = allowedText;
                this.wordCounter.textContent = 200;
                this.showModal("حد مکمل", "آپ 200 الفاظ ہی لکھ سکتے ہیں۔");
            }
        });

        this.submitStoryBtn.addEventListener('click', () => this.submitStory());
    },

    initTheme: function () {
        document.body.setAttribute('data-theme', STATE.currentTheme);
        const icon = this.themeToggle.querySelector('i');
        if (STATE.currentTheme === 'light') {
            document.body.classList.remove('dark-mode');
            icon.classList.remove('fa-moon');
            icon.classList.add('fa-sun');
        } else {
            document.body.classList.add('dark-mode');
            icon.classList.remove('fa-sun');
            icon.classList.add('fa-moon');
        }
    },

    toggleTheme: function () {
        STATE.currentTheme = STATE.currentTheme === 'dark' ? 'light' : 'dark';
        localStorage.setItem('theme', STATE.currentTheme);
        this.initTheme();
    },

    navigate: function (viewId, callback) {
        // Hide all
        this.views.forEach(v => v.classList.remove('active'));
        this.navBtns.forEach(b => b.classList.remove('active'));

        // Show target
        document.getElementById(`view-${viewId}`).classList.add('active');

        // Activate buttons
        document.querySelectorAll(`.nav-btn[data-target="${viewId}"]`).forEach(btn => {
            btn.classList.add('active');
        });

        this.mobileNav.classList.remove('active');

        // Logic routing
        if (viewId === 'home') this.renderHome();
        if (viewId === 'leaderboard') this.renderLeaderboard();
        if (viewId === 'story-battle') this.loadBattle();
        if (viewId === 'continue-story') this.renderThread();
        if (viewId === 'write-story') this.resetWriter();

        if (callback) callback();
        window.scrollTo(0, 0);
    },

    // UI Renderers
    renderHome: function () {
        this.renderStories('all');
    },

    renderStories: function (category) {
        const grid = document.getElementById('stories-grid');
        grid.innerHTML = '';

        let filtered = category === 'all' ? STATE.stories : STATE.stories.filter(s => s.category === category);

        // Sort by newest
        filtered.sort((a, b) => new Date(b.date) - new Date(a.date));

        if (filtered.length === 0) {
            grid.innerHTML = `<p class="text-center" style="grid-column: 1/-1;">اس کیٹیگری میں کوئی کہانی موجود نہیں۔</p>`;
            return;
        }

        filtered.forEach(story => {
            const card = document.createElement('div');
            card.className = 'story-card glass-effect';
            card.innerHTML = `
                <div class="story-category">${story.category}</div>
                <h3>${story.title || 'بغیر عنوان'}</h3>
                <div class="story-meta">
                    <span><i class="fa-solid fa-pen-nib"></i> ${story.author || 'نامعلوم'}</span>
                    <span><i class="fa-regular fa-clock"></i> ${story.time}</span>
                </div>
                <p class="story-excerpt">${story.content}</p>
                <div class="story-footer">
                    <div class="card-stats">
                        <span><i class="fa-solid fa-heart ${story.likes > 0 ? 'highlight' : ''}"></i> ${story.likes}</span>
                    </div>
                    <button class="btn-secondary" onclick="app.readStory(${story.id})" style="padding: 5px 15px;">مکمل پڑھیں</button>
                </div>
            `;
            grid.appendChild(card);
        });
    },

    readStory: function (id) {
        const story = STATE.stories.find(s => s.id === id);
        if (!story) return;

        const area = document.getElementById('read-story-content-area');
        area.innerHTML = `
            <div class="read-header">
                <div class="badge">${story.category}</div>
                <h1 class="read-title">${story.title || 'بغیر عنوان'}</h1>
                <div class="story-meta justify-content-center" style="justify-content: center; gap: 20px;">
                    <span><i class="fa-solid fa-user"></i> ${story.author || 'نامعلوم'}</span>
                    <span><i class="fa-regular fa-calendar"></i> ${new Date(story.date).toLocaleDateString()}</span>
                    <span><i class="fa-regular fa-clock"></i> ${story.time}</span>
                </div>
            </div>
            
            <div class="read-body">
                ${story.content.replace(/\n/g, '<br>')}
            </div>
            
            <div class="read-actions">
                <button class="action-btn" onclick="app.likeStory(${story.id}, this)">
                    <i class="fa-solid fa-heart"></i> <span class="like-count">${story.likes}</span> پسند کریں
                </button>
                <button class="action-btn" onclick="app.showModal('شیئر', 'کہانی کا لنک کاپی ہو گیا۔')">
                    <i class="fa-solid fa-share-nodes"></i> شیئر
                </button>
            </div>
        `;

        this.navigate('read-story');
    },

    likeStory: function (id, btn) {
        const story = STATE.stories.find(s => s.id === id);
        if (story && !btn.classList.contains('liked')) {
            story.likes++;
            btn.classList.add('liked');
            btn.querySelector('.like-count').textContent = story.likes;
            saveState();
        }
    },

    openRandomStory: function () {
        if (STATE.stories.length === 0) return;
        const randomId = STATE.stories[Math.floor(Math.random() * STATE.stories.length)].id;
        this.readStory(randomId);
    },

    // Writer Logic
    resetWriter: function () {
        clearInterval(STATE.writingTimer);
        this.storyInput.value = '';
        this.storyInput.disabled = true;
        document.getElementById('story-title-input').value = '';
        document.getElementById('story-author-input').value = '';
        this.wordCounter.textContent = '0';
        STATE.timeLeft = 60;
        STATE.isWriting = false;
        this.timerText.textContent = STATE.timeLeft;
        this.setProgress(100);

        this.startTypingBtn.style.display = 'block';
        this.submitStoryBtn.style.display = 'none';
    },

    startTimer: function () {
        this.storyInput.disabled = false;
        this.storyInput.focus();
        this.startTypingBtn.style.display = 'none';
        this.submitStoryBtn.style.display = 'block';

        STATE.isWriting = true;
        STATE.timeLeft = 60;

        STATE.writingTimer = setInterval(() => {
            STATE.timeLeft--;
            this.timerText.textContent = STATE.timeLeft;

            const percent = (STATE.timeLeft / 60) * 100;
            this.setProgress(percent);

            if (STATE.timeLeft <= 0) {
                clearInterval(STATE.writingTimer);
                this.storyInput.disabled = true;
                STATE.isWriting = false;
                this.showModal("وقت ختم!", "آپ کا 1 منٹ مکمل ہو گیا ہے۔ اب آپ کہانی جمع کرا سکتے ہیں۔");
            }
        }, 1000);
    },

    setProgress: function (percent) {
        const radius = this.progressCircle.r.baseVal.value;
        const circumference = radius * 2 * Math.PI;
        this.progressCircle.style.strokeDasharray = `${circumference} ${circumference}`;
        const offset = circumference - percent / 100 * circumference;
        this.progressCircle.style.strokeDashoffset = offset;
    },

    submitStory: function () {
        const content = this.storyInput.value.trim();
        if (content.length < 10) {
            this.showModal("غلطی", "کہانی بہت چھوٹی ہے۔ کچھ اور لکھیں۔");
            return;
        }

        const newStory = {
            id: Date.now(),
            title: document.getElementById('story-title-input').value.trim() || 'بغیر عنوان',
            author: document.getElementById('story-author-input').value.trim() || 'گمنام مصنف',
            category: document.getElementById('story-cat-input').value,
            content: content,
            likes: 0,
            time: '1 منٹ',
            date: new Date().toISOString()
        };

        STATE.stories.push(newStory);
        saveState();
        this.showModal("کامیابی!", "آپ کی کہانی کامیابی کے ساتھ شائع ہو گئی ہے۔");
        this.readStory(newStory.id);
    },

    // Leaderboard View
    renderLeaderboard: function () {
        const list = document.getElementById('leaderboard-list');
        list.innerHTML = '';

        const sorted = [...STATE.stories].sort((a, b) => b.likes - a.likes).slice(0, 10);

        sorted.forEach((story, idx) => {
            const li = document.createElement('li');
            li.className = 'leader-item glass-effect';
            li.innerHTML = `
                <div class="leader-rank">#${idx + 1}</div>
                <div class="leader-info">
                    <div class="leader-name">${story.author || 'گمنام مصنف'}</div>
                    <div class="leader-stats">کہانی: ${story.title || 'بغیر عنوان'} | کیٹیگری: ${story.category}</div>
                </div>
                <div class="leader-score">
                    <i class="fa-solid fa-heart"></i> ${story.likes}
                </div>
            `;
            list.appendChild(li);
        });
    },

    // Battle View
    loadBattle: function () {
        if (STATE.stories.length < 2) {
            document.querySelector('.battle-arena').innerHTML = '<p class="text-center">مقابلے کے لیے کم از کم 2 کہانیاں درکار ہیں۔</p>';
            return;
        }

        // Pick 2 random unique stories
        let s1 = STATE.stories[Math.floor(Math.random() * STATE.stories.length)];
        let s2 = STATE.stories[Math.floor(Math.random() * STATE.stories.length)];
        while (s1.id === s2.id) {
            s2 = STATE.stories[Math.floor(Math.random() * STATE.stories.length)];
        }

        const setupCard = (story, num) => {
            document.getElementById(`battle-card-${num}`).innerHTML = `
                <div class="badge mb-3">${story.category}</div>
                <div class="battle-text">"${story.content}"</div>
                <div class="text-muted mb-3">- ${story.author || 'گمنام'}</div>
                <button class="btn-primary vote-btn" onclick="app.voteBattle(${story.id})">
                    <i class="fa-solid fa-thumbs-up"></i> ووٹ دیں
                </button>
            `;
        };

        setupCard(s1, 1);
        setupCard(s2, 2);
    },

    voteBattle: function (id) {
        this.showModal("شکریہ!", "آپ کا ووٹ درج کر لیا گیا ہے۔");
        this.likeStory(id, document.createElement('button')); // Virtual button to reuse logic
        setTimeout(() => this.loadBattle(), 1000);
    },

    // Continue Story View
    renderThread: function () {
        const container = document.getElementById('thread-lines');
        container.innerHTML = '';

        STATE.threads.forEach(t => {
            const div = document.createElement('div');
            div.className = 'thread-line';
            div.innerHTML = `
                <span class="thread-author">${t.author}:</span>
                ${t.text}
            `;
            container.appendChild(div);
        });

        // Scroll to bottom
        container.scrollTop = container.scrollHeight;
    },

    addThreadLine: function () {
        const input = document.getElementById('new-line-input');
        const text = input.value.trim();

        if (text.length < 5) {
            this.showModal("غلطی", "لائن بہت چھوٹی ہے۔");
            return;
        }

        STATE.threads.push({
            id: Date.now(),
            author: 'مہمان',
            text: text
        });

        saveState();
        input.value = '';
        this.renderThread();
    },

    // Modal
    showModal: function (title, msg) {
        document.getElementById('modal-title').textContent = title;
        document.getElementById('modal-msg').textContent = msg;
        this.modal.classList.add('active');
    },

    closeModal: function () {
        this.modal.classList.remove('active');
    }
};

// Initialize App
document.addEventListener('DOMContentLoaded', () => {
    app.init();
});
