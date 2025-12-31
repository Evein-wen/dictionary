class Dictionary {
    constructor() {
        this.searchInput = document.getElementById('searchInput');
        this.searchBtn = document.getElementById('searchBtn');
        this.result = document.getElementById('result');
        this.loading = document.getElementById('loading');
        this.error = document.getElementById('error');
        this.historyList = document.getElementById('historyList');
        this.pronounceBtn = document.getElementById('pronounceBtn');
        this.clearHistoryBtn = document.getElementById('clearHistory');
        this.navItems = document.querySelectorAll('.nav-item');

        this.searchHistory = this.loadHistory();
        this.currentWord = '';

        this.init();
    }

    init() {
        this.searchBtn.addEventListener('click', () => this.search());
        this.searchInput.addEventListener('keypress', (e) => {
            if (e.key === 'Enter') {
                e.preventDefault();
                this.search();
            }
        });

        document.querySelectorAll('.quick-btn').forEach(btn => {
            btn.addEventListener('click', () => {
                this.searchInput.value = btn.dataset.word;
                this.search();
            });
        });

        this.pronounceBtn.addEventListener('click', () => this.pronounce());
        this.clearHistoryBtn.addEventListener('click', () => this.clearHistory());

        this.navItems.forEach(item => {
            item.addEventListener('click', () => {
                const section = item.dataset.section;
                this.switchSection(section);
            });
        });

        this.renderHistory();
    }

    switchSection(section) {
        this.navItems.forEach(item => {
            item.classList.toggle('active', item.dataset.section === section);
        });

        const searchSection = document.querySelector('.search-section');
        const historySection = document.querySelector('.history-section');

        if (section === 'search') {
            searchSection.classList.remove('hidden');
            historySection.classList.add('hidden');
        } else if (section === 'history') {
            searchSection.classList.add('hidden');
            historySection.classList.remove('hidden');
        }
    }

    async search() {
        const word = this.searchInput.value.trim();
        if (!word) {
            this.showError('请输入单词');
            return;
        }

        this.showLoading();
        this.hideError();
        this.hideResult();

        try {
            const data = await this.fetchWordData(word);
            this.displayResult(data);
            this.addToHistory(word);

            if (window.innerWidth < 600) {
                this.searchInput.blur();
            }
        } catch (err) {
            this.showError('未找到该单词');
            console.error('Search error:', err);
        }

        this.hideLoading();
    }

    async fetchWordData(word) {
        try {
            const response = await fetch(`https://api.dictionaryapi.dev/api/v2/entries/en/${encodeURIComponent(word)}`);
            if (!response.ok) {
                throw new Error('Word not found');
            }
            const data = await response.json();
            return data[0];
        } catch (err) {
            throw new Error('Failed to fetch word data');
        }
    }

    displayResult(data) {
        this.currentWord = data.word;

        document.getElementById('wordTitle').textContent = data.word;

        const phonetic = data.phonetic ||
            (data.phonetics && data.phonetics.find(p => p.text)?.text) ||
            '';
        document.getElementById('phonetic').textContent = phonetic ? `/${phonetic}/` : '';

        const definitionsContainer = document.getElementById('definitions');
        definitionsContainer.innerHTML = '';

        data.meanings.forEach(meaning => {
            const posDiv = document.createElement('div');
            posDiv.className = 'part-of-speech';

            const posTitle = document.createElement('h3');
            posTitle.textContent = meaning.partOfSpeech;
            posDiv.appendChild(posTitle);

            meaning.definitions.slice(0, 3).forEach(def => {
                const defItem = document.createElement('div');
                defItem.className = 'definition-item';

                const defText = document.createElement('div');
                defText.className = 'definition';
                defText.textContent = `${meaning.definitions.indexOf(def) + 1}. ${def.definition}`;
                defItem.appendChild(defText);

                if (def.example) {
                    const exampleText = document.createElement('div');
                    exampleText.className = 'example';
                    exampleText.textContent = `例: ${def.example}`;
                    defItem.appendChild(exampleText);
                }

                if (def.synonyms && def.synonyms.length > 0) {
                    const synonymsText = document.createElement('div');
                    synonymsText.className = 'synonyms';
                    synonymsText.style.fontSize = '12px';
                    synonymsText.style.color = '#666';
                    synonymsText.style.marginTop = '4px';
                    synonymsText.textContent = `同义词: ${def.synonyms.slice(0, 4).join(', ')}`;
                    defItem.appendChild(synonymsText);
                }

                posDiv.appendChild(defItem);
            });

            definitionsContainer.appendChild(posDiv);
        });

        this.showResult();
    }

    pronounce() {
        if (!this.currentWord) return;

        if ('speechSynthesis' in window) {
            speechSynthesis.cancel();
            const utterance = new SpeechSynthesisUtterance(this.currentWord);
            utterance.lang = 'en-US';
            utterance.rate = 0.9;
            utterance.pitch = 1;
            speechSynthesis.speak(utterance);
        }
    }

    loadHistory() {
        try {
            const saved = localStorage.getItem('dictionaryHistory');
            return saved ? JSON.parse(saved) : [];
        } catch (e) {
            return [];
        }
    }

    saveHistory() {
        try {
            localStorage.setItem('dictionaryHistory', JSON.stringify(this.searchHistory));
        } catch (e) {
            console.error('Failed to save history:', e);
        }
    }

    addToHistory(word) {
        const existingIndex = this.searchHistory.findIndex(h => h.word.toLowerCase() === word.toLowerCase());

        if (existingIndex > -1) {
            this.searchHistory.splice(existingIndex, 1);
        }

        this.searchHistory.unshift({
            word: word,
            time: new Date().toLocaleString('zh-CN', {
                month: '2-digit',
                day: '2-digit',
                hour: '2-digit',
                minute: '2-digit'
            })
        });

        this.searchHistory = this.searchHistory.slice(0, 15);
        this.saveHistory();
        this.renderHistory();
    }

    renderHistory() {
        this.historyList.innerHTML = '';

        if (this.searchHistory.length === 0) {
            this.historyList.innerHTML = '<li class="empty-history">暂无记录</li>';
            return;
        }

        this.searchHistory.forEach(item => {
            const li = document.createElement('li');
            li.innerHTML = `
                <span>${item.word}</span>
                <span class="history-time">${item.time}</span>
            `;
            li.addEventListener('click', () => {
                this.searchInput.value = item.word;
                this.switchSection('search');
                this.search();
            });
            this.historyList.appendChild(li);
        });
    }

    clearHistory() {
        if (confirm('确定清空历史记录?')) {
            this.searchHistory = [];
            this.saveHistory();
            this.renderHistory();
        }
    }

    showLoading() {
        this.loading.classList.remove('hidden');
    }

    hideLoading() {
        this.loading.classList.add('hidden');
    }

    showResult() {
        this.result.classList.remove('hidden');
    }

    hideResult() {
        this.result.classList.add('hidden');
    }

    showError(message) {
        this.error.textContent = message;
        this.error.classList.remove('hidden');
    }

    hideError() {
        this.error.classList.add('hidden');
    }
}

document.addEventListener('DOMContentLoaded', () => {
    new Dictionary();
});
