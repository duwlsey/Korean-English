const get = id => document.getElementById(id);
const cover = get('cover');
const main = document.querySelector('main');
const input = get('korean');
const arrange = get('arrange');
const practice = get('practice');
const answer = get('answer');
const status = get('status');
const storageKey = 'korean-english-sentences-v1';
let draft;

function readSentences() {
  try {
    const values = JSON.parse(localStorage.getItem(storageKey) || '[]');
    return Array.isArray(values) ? values.filter(entry =>
      entry && typeof entry.ko === 'string' && typeof entry.en === 'string') : [];
  } catch {
    return [];
  }
}

function showSentences() {
  const entries = readSentences();
  get('sentences').replaceChildren(...entries.map(entry => {
    const item = document.createElement('li');
    const ko = document.createElement('p');
    const en = document.createElement('p');
    ko.textContent = entry.ko;
    en.textContent = entry.en;
    en.lang = 'en';
    item.append(ko, en);
    return item;
  }));
  document.querySelector('.saved').hidden = entries.length === 0;
}

function message(text = '') {
  status.textContent = text;
  status.hidden = !text;
}

function resetDraft() {
  draft = undefined;
  practice.hidden = true;
  answer.hidden = true;
  message();
}

const practiceLabels = document.querySelector('.practice-labels');
const labelAlignment = new ResizeObserver(([entry]) => {
  practiceLabels.style.setProperty('--first-block-height', `${entry.target.offsetHeight}px`);
});

function showBlocks(parts) {
  const blocks = get('blocks');
  labelAlignment.disconnect();
  blocks.replaceChildren();
  parts.forEach(({ ko, added }, index) => {
    const pair = document.createElement('div');
    const phrase = document.createElement('div');
    const entry = document.createElement('div');
    const attempt = document.createElement('input');
    pair.className = 'block-pair';
    phrase.className = attempt.className = 'block';
    if (added) phrase.classList.add('block-added');
    entry.className = 'block-entry';
    phrase.textContent = ko;
    attempt.lang = 'en';
    attempt.setAttribute('aria-label', `영어 도전 ${index + 1}, ${added ? '보충한 말 ' : ''}${ko}`);
    attempt.autocomplete = 'off';
    attempt.spellcheck = false;
    attempt.maxLength = 160;
    attempt.enterKeyHint = index === parts.length - 1 ? 'done' : 'next';
    attempt.addEventListener('keydown', event => {
      if (event.key !== 'Enter' || event.isComposing) return;
      const following = pair.nextElementSibling?.querySelector('input');
      if (following) following.focus();
      else get('check').click();
    });
    entry.append(attempt);
    pair.append(phrase, entry);
    blocks.append(pair);
    if (index === 0) labelAlignment.observe(phrase);
  });
}

async function analyze(source) {
  const offline = analyzeOffline(source);
  if (offline) return offline;
  if (location.protocol === 'file:' || location.hostname === 'duwlsey.github.io') {
    throw new Error('이 문장을 나누려면 선생님이 알려 준 앱 주소로 접속해 주세요.');
  }
  const response = await fetch('/analyze', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ source }),
    signal: AbortSignal.timeout(185_000)
  });
  if (response.status === 422) return null;
  if (response.status === 409) return response.json();
  if (!response.ok) throw new Error('문장 분석 서버가 응답하지 않았어요. 잠시 후 다시 눌러 주세요.');
  return response.json();
}

cover.addEventListener('click', () => {
  cover.hidden = true;
  main.hidden = false;
  showSentences();
  input.focus();
});

input.addEventListener('input', resetDraft);
get('source').addEventListener('submit', async event => {
  event.preventDefault();
  const source = input.value.trim();
  if (!source || arrange.disabled) return;
  resetDraft();
  if (!/[가-힣]/.test(source)) {
    message('한국어 문장을 써 주세요.');
    return;
  }
  arrange.disabled = true;
  arrange.textContent = '재배열 중…';
  input.disabled = true;
  const delayNotice = setTimeout(() => {
    message('응답이 지연되고 있어요. 잠시만 더 기다려 주세요.');
  }, 60_000);
  try {
    const result = await analyze(source);
    message();
    if (!result) {
      message('이 문장을 나누기 어려워요. 짧게 바꾸어 써 보세요.');
      return;
    }
    draft = { source, ...result };
    if (result.needsAlignment) {
      showAnswer('재배열에 실패했어요.');
      return;
    }
    showBlocks(result.parts);
    practice.hidden = false;
  } catch (error) {
    message(error.name === 'TimeoutError' || error instanceof TypeError
      ? '연결을 확인하고 다시 눌러 주세요.' : error.message);
  } finally {
    clearTimeout(delayNotice);
    input.disabled = Boolean(draft);
    arrange.disabled = Boolean(draft);
    arrange.textContent = '재배열';
  }
});

function showAnswer(notice = '') {
  if (!draft) return;
  get('english').textContent = draft.english;
  answer.hidden = false;
  message(notice);
  if (!notice) get('english').focus();
}

get('check').addEventListener('click', () => showAnswer());

get('next').addEventListener('click', () => {
  if (!draft || answer.hidden) return;
  try {
    const entries = readSentences();
    entries.push({ ko: draft.source, en: draft.english });
    localStorage.setItem(storageKey, JSON.stringify(entries));
  } catch {
    message('문장을 저장하지 못했어요. 브라우저의 저장 공간을 확인해 주세요.');
    return;
  }
  showSentences();
  input.value = '';
  resetDraft();
  input.disabled = false;
  arrange.disabled = false;
  input.focus();
});

window.addEventListener('storage', event => {
  if (event.key === storageKey && !main.hidden) showSentences();
});
