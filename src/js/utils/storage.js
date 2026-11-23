const STORAGE_PREFIX = 'techora:v1';
const fallbackStore = new Map();

function readIdList(value) {
  try {
    const parsed = JSON.parse(value ?? '[]');
    return Array.isArray(parsed)
      ? parsed.filter((id) => typeof id === 'string')
      : [];
  } catch {
    return [];
  }
}

function storageKey(collection) {
  return `${STORAGE_PREFIX}:${collection}`;
}

export function readCollection(collection) {
  if (fallbackStore.has(collection)) {
    return [...fallbackStore.get(collection)];
  }

  try {
    const currentValue = localStorage.getItem(storageKey(collection));
    if (currentValue !== null) return readIdList(currentValue);

    // Migrate data saved before the versioned storage keys were introduced.
    const legacyValue = localStorage.getItem(`techora-${collection}`);
    if (legacyValue === null) return [];

    const legacyIds = readIdList(legacyValue);
    localStorage.setItem(storageKey(collection), JSON.stringify(legacyIds));
    return legacyIds;
  } catch {
    return [];
  }
}

export function toggleCollectionId(collection, id) {
  const currentIds = readCollection(collection);
  const wasActive = currentIds.includes(id);
  const nextIds = wasActive
    ? currentIds.filter((currentId) => currentId !== id)
    : [...currentIds, id];

  try {
    localStorage.setItem(storageKey(collection), JSON.stringify(nextIds));
    fallbackStore.delete(collection);
  } catch {
    fallbackStore.set(collection, nextIds);
  }

  return { active: !wasActive, count: nextIds.length };
}
