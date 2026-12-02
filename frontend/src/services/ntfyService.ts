export type NtfyPriority = 'default' | 'high' | 'urgent';

export function isValidNtfyTopic(topic: string) {
  return /^[A-Za-z0-9_-]{1,64}$/.test(topic);
}

export async function sendNtfyNotification(
  topic: string,
  title: string,
  message: string,
  priority: NtfyPriority = 'default',
  tags: string[] = [],
) {
  if (!isValidNtfyTopic(topic)) {
    throw new Error('Le nom du canal ntfy est invalide.');
  }

  const url = new URL(`https://ntfy.sh/${encodeURIComponent(topic)}`);
  url.searchParams.set('title', title);
  url.searchParams.set('priority', priority);
  if (tags.length > 0) url.searchParams.set('tags', tags.join(','));

  const response = await fetch(url, { method: 'POST', body: message });
  if (!response.ok) {
    throw new Error(`ntfy a répondu avec le statut HTTP ${response.status}.`);
  }
}
