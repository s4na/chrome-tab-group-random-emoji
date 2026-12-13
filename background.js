const EMOJIS = [
  "🔥", "⭐", "🎉", "🚀", "💡", "🎯", "🎨", "🎵",
  "🌈", "🌟", "💎", "🏆", "🎲", "🧩", "🔮", "🌸", "🍀", "🐱",
  "🐶", "🦊", "🦄", "🐝", "🦋", "🐙", "🌻", "🍕", "☕", "🧪",
  "📚", "✏️", "🔧", "🎸", "🏠", "⚡", "🌍", "💜", "🧡", "💚",
  "🫐", "🍇", "🍒", "🥑", "🌶️", "🍩", "🧁", "🎂", "🍭", "🫧",
];

function getRandomEmoji() {
  return EMOJIS[Math.floor(Math.random() * EMOJIS.length)];
}

chrome.tabGroups.onCreated.addListener(async (group) => {
  if (group.title) return;

  try {
    // The creation event may predate a rename, e.g. while the worker starts.
    const current = await chrome.tabGroups.get(group.id);
    if (!current.title) {
      await chrome.tabGroups.update(group.id, { title: getRandomEmoji() });
    }
  } catch {
    // The group may have been removed before either operation completed.
  }
});
