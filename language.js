(function (root) {
  const phrases = [
    [0, '나는|내가|저는|제가', 'I'], [0, '우리는|우리가', 'we'],
    [0, '그는|그가', 'he'], [0, '그녀는|그녀가', 'she'],
    [0, '아이는|아이가', 'the child'], [0, '친구는|친구가', 'my friend'],
    [0, '고양이는|고양이가', 'the cat'], [0, '강아지는|강아지가', 'the dog'],
    [1, '던졌다|던졌어요|던졌습니다', 'threw'], [1, '먹었다|먹었어요|먹었습니다', 'ate'],
    [1, '넘어졌다|넘어졌어요|넘어졌습니다', 'fell'],
    [1, '달렸다|달렸어요|달렸습니다', 'ran'], [1, '실패했다|실패했어요|실패했습니다', 'failed'],
    [1, '읽었다|읽었어요|읽었습니다', 'read'], [1, '썼다|썼어요|썼습니다', 'wrote'],
    [1, '갔다|갔어요|갔습니다', 'went'], [1, '봤다|보았다|봤어요|보았습니다', 'saw'],
    [1, '만났다|만났어요', 'met'], [1, '그렸다|그렸어요', 'drew'],
    [1, '마셨다|마셨어요', 'drank'], [1, '만들었다|만들었어요', 'made'],
    [1, '샀다|샀어요', 'bought'], [1, '찾았다|찾았어요', 'found'],
    [1, '잤다|잤어요', 'slept'], [1, '놀았다|놀았어요', 'played'],
    [1, '웃었다|웃었어요', 'laughed'], [1, '울었다|울었어요', 'cried'],
    [2, '밧줄을', 'a rope'], [2, '아침을|아침밥을', 'breakfast'],
    [2, '책을', 'a book'], [2, '그림을', 'a picture'], [2, '편지를', 'a letter'],
    [2, '물을', 'water'], [2, '사과를', 'an apple'], [2, '친구를', 'my friend'],
    [2, '고양이를', 'a cat'], [2, '강아지를', 'a dog'], [2, '꽃을', 'a flower'],
    [2, '빵을', 'bread'], [2, '밥을', 'a meal'], [2, '일기를', 'a diary entry'],
    [3, '달리다가', 'while running'], [3, '걷다가', 'while walking'],
    [4, '친구를 향해|친구를 향하여', 'toward my friend'],
    [4, '엄마와|엄마랑', 'with my mom'], [4, '아빠와|아빠랑', 'with my dad'],
    [4, '친구와|친구랑', 'with my friend'], [4, '학교에', 'to school'],
    [4, '집에', 'home'], [4, '공원에서', 'in the park'], [4, '학교에서', 'at school'],
    [4, '도서관에서', 'at the library'], [4, '집에서', 'at home'],
    [5, '오늘 아침', 'this morning'], [5, '어제 아침', 'yesterday morning'],
    [5, '오늘', 'today'], [5, '어제', 'yesterday'], [5, '내일', 'tomorrow'],
    [5, '오늘 저녁', 'this evening'], [5, '아침에', 'in the morning'],
    [6, '하지만', 'but'], [6, '그리고', 'and']
  ];

  const squash = text => text.normalize('NFC').replace(/\s+/g, '');
  const vocabulary = phrases.flatMap(([rank, words, en]) =>
    words.split('|').map(ko => ({ rank, ko, en, key: squash(ko) }))
  ).sort((left, right) => right.key.length - left.key.length);

  function sentence(parts, ending) {
    const text = parts.map(part => part.en).join(' ');
    return text[0].toUpperCase() + text.slice(1) + ending;
  }

  function preserveSentenceEnding(input, english) {
    const tail = /([.!?…。！？]+)(?=["”’»」』)\]]*$)/u;
    const ending = input.trim().match(tail)?.[1] || '';
    const text = english.trim();
    return tail.test(text) ? text.replace(tail, ending) : text + ending;
  }

  function analyzeOffline(input) {
    const source = squash(input);
    const bare = source.replace(/[.!…。！]+$/, '');
    const fullness = bare.match(/^(나는|내가|저는|제가|우리는|우리가|그는|그가|그녀는|그녀가)?(배가?)불[렀럿]다$/);
    if (fullness) {
      const [, subject, expression] = fullness;
      const en = subject ? vocabulary.find(part => part.ko === subject).en : 'I';
      const verb = en === 'we' ? 'were' : 'was';
      return {
        parts: [
          subject ? { ko: subject, en } : { ko: '나는', en, added: true },
          { ko: expression === '배가' ? '배가 불렀다' : '배불렀다', en: verb + ' full.' }
        ],
        english: preserveSentenceEnding(input, sentence([{ en }, { en: verb + ' full' }], ''))
      };
    }
    // Only claim a result for clauses the bundled vocabulary can account for.
    let rest = bare.replace(/했따/g, '했다')
      .replace(/됐따/g, '됐다').replace(/졌따/g, '졌다').replace(/었따/g, '었다');
    rest = rest.replace(/(달렸|먹었|읽었|넘어졌|실패했|웃었)지만/g, '$1다하지만');
    const ordered = [];
    let clause = [];
    function finishClause() {
      if (clause.filter(part => part.rank === 1).length !== 1) return false;
      if (clause.filter(part => part.rank === 0).length > 1) return false;
      if (!ordered.length && !clause.some(part => part.rank === 0)) {
        if (clause.some(part => part.ko.endsWith('습니다'))) return false;
        clause.unshift({ rank: 0, ko: '나는', en: 'I', added: true });
      }
      clause.sort((left, right) => left.rank - right.rank);
      ordered.push(...clause);
      clause = [];
      return true;
    }
    while (rest) {
      const part = vocabulary.find(entry => rest.startsWith(entry.key));
      if (!part) return null;
      rest = rest.slice(part.key.length);
      if (part.rank === 6) {
        if (!finishClause()) return null;
        ordered.push(part);
      } else {
        clause.push(part);
      }
    }
    if (!finishClause()) return null;
    return {
      parts: ordered.map(({ ko, en, added }) => added ? { ko, en, added } : { ko, en }),
      english: preserveSentenceEnding(input, sentence(ordered, ''))
    };
  }

  root.analyzeOffline = analyzeOffline;
  root.preserveSentenceEnding = preserveSentenceEnding;
})(globalThis);
