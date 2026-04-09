const API_URL = process.env.REACT_APP_API_URL || '';
const MOCK_MODE = process.env.REACT_APP_MOCK === 'true';

// Mock data generators
function mockClassify() {
  const isHotdog = Math.random() > 0.5;
  const confidences = ['high', 'medium', 'low'];
  const hotdogReasons = [
    'Classic frankfurter in a bun with mustard — textbook hotdog.',
    'That is unmistakably a hotdog. Jian-Yang would be proud.',
    'Cylindrical meat product in an elongated bread vessel. Hotdog confirmed.',
  ];
  const notHotdogReasons = [
    'This appears to be a sandwich. Not a hotdog.',
    'Interesting food item, but definitely not a hotdog.',
    'I see no evidence of a frankfurter or bun here.',
    'That is a pizza. Absolutely not a hotdog.',
  ];
  return {
    id: crypto.randomUUID(),
    is_hotdog: isHotdog,
    confidence: confidences[Math.floor(Math.random() * 2)], // mostly high/medium
    reasoning: isHotdog
      ? hotdogReasons[Math.floor(Math.random() * hotdogReasons.length)]
      : notHotdogReasons[Math.floor(Math.random() * notHotdogReasons.length)],
    response_time_ms: 800 + Math.floor(Math.random() * 1200),
  };
}

let mockHistory = [];

function mockStats() {
  const total = mockHistory.length;
  const hotdogs = mockHistory.filter((h) => h.is_hotdog).length;
  const notHotdogs = total - hotdogs;

  let currentStreak = { type: 'hotdog', count: 0 };
  let bestStreak = { type: 'hotdog', count: 0 };
  let tempStreak = { type: '', count: 0 };

  for (const item of mockHistory) {
    const type = item.is_hotdog ? 'hotdog' : 'not_hotdog';
    if (type === tempStreak.type) {
      tempStreak.count++;
    } else {
      if (tempStreak.count > bestStreak.count) bestStreak = { ...tempStreak };
      tempStreak = { type, count: 1 };
    }
  }
  if (tempStreak.count > bestStreak.count) bestStreak = { ...tempStreak };
  currentStreak = { ...tempStreak };

  return {
    total,
    hotdogs,
    not_hotdogs: notHotdogs,
    hotdog_rate: total > 0 ? hotdogs / total : 0,
    current_streak: currentStreak.count > 0 ? currentStreak : { type: 'hotdog', count: 0 },
    best_streak: bestStreak.count > 0 ? bestStreak : { type: 'hotdog', count: 0 },
  };
}

export async function classifyImage(base64, sessionId) {
  if (MOCK_MODE) {
    await new Promise((r) => setTimeout(r, 1000 + Math.random() * 1000));
    const result = mockClassify();
    mockHistory.unshift({
      id: result.id,
      created_at: new Date().toISOString(),
      is_hotdog: result.is_hotdog,
      confidence: result.confidence,
      reasoning: result.reasoning,
    });
    return result;
  }
  const res = await fetch(`${API_URL}/api/classify`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ image: base64, session_id: sessionId }),
  });
  if (!res.ok) {
    const err = await res.json().catch(() => ({}));
    throw new Error(err.error || `Classify failed: ${res.status}`);
  }
  return res.json();
}

export async function getHistory(sessionId, limit = 20) {
  if (MOCK_MODE) {
    return mockHistory.slice(0, limit);
  }
  const res = await fetch(`${API_URL}/api/history?session_id=${sessionId}&limit=${limit}`);
  if (!res.ok) throw new Error(`History failed: ${res.status}`);
  return res.json();
}

export async function getStats(sessionId) {
  if (MOCK_MODE) {
    return mockStats();
  }
  const res = await fetch(`${API_URL}/api/stats?session_id=${sessionId}`);
  if (!res.ok) throw new Error(`Stats failed: ${res.status}`);
  return res.json();
}
