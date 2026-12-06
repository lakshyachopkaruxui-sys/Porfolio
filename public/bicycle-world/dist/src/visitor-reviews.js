// Both the canvas and the reader display the same bounded, public fields.
export function visitorReviews(items) {
  const reviews = [];
  if (!Array.isArray(items)) return reviews;
  for (const row of items) {
    if (!row || typeof row.name !== 'string' || typeof row.feedback !== 'string' ||
        !Number.isInteger(row.stars) || row.stars < 1 || row.stars > 5) continue;
    reviews.push({
      id:typeof row.id === 'string' && /^[1-9]\d*$/.test(row.id) ? row.id : '',
      name:row.name.slice(0,60), feedback:row.feedback.slice(0,600), stars:row.stars,
      linkedin:typeof row.linkedin === 'string' ? row.linkedin.slice(0,512) : '',
      createdAt:typeof row.createdAt === 'string' || typeof row.createdAt === 'number' ? row.createdAt : ''
    });
    if (reviews.length === 20) break;
  }
  return reviews;
}

export async function readReviewReceipt(response) {
  const body = await response.json().catch(() => null);
  const message = typeof body?.error === 'string' ? body.error : '';
  if (!response.ok) {
    if (response.status === 429) throw Error('Please wait a moment before posting another note.');
    throw Error(message || 'Your note could not be posted. Your writing is still here.');
  }
  const id = body?.review?.id;
  const saved = typeof id === 'string' && /^[1-9]\d*$/.test(id);
  if (!saved || body.ok === false || body.error) {
    throw Error('The board could not confirm your note. Your writing is still here.');
  }
  return body;
}

// Branch previews have no access to production notes. Let visitors exercise the same
// form and billboard using a small collection held by their own browser on this host.
export const localReviewPreview = globalThis.location?.protocol === 'https:' &&
  /^[a-z0-9-]+\.lakshyachopkar\.pages\.dev$/i.test(location.hostname);
const previewKey = 'garden-demo-notes-v1';

export function linkedInProfile(value) {
  if (typeof value !== 'string' || !value.trim()) return '';
  try {
    const u = new URL(value.trim());
    if (u.protocol === 'https:' && /^(www\.)?linkedin\.com$/i.test(u.hostname) &&
        /^\/in\/[a-zA-Z0-9_-]+\/?$/.test(u.pathname) && !u.username && !u.password &&
        !u.port && !u.search && !u.hash) return 'https://www.linkedin.com' + u.pathname.replace(/\/$/, '');
  } catch {}
  return null;
}
export async function readBoardNotes(signal) {
  if (localReviewPreview) {
    const stored = JSON.parse(localStorage.getItem(previewKey) || '[]');
    return {reviews: visitorReviews(stored)};
  }
  const response = await fetch('/api/reviews', {signal, cache: 'no-store', credentials: 'same-origin'});
  if (!response.ok) throw Error('Could not load visitor notes.');
  const data = await response.json();
  if (!Array.isArray(data.reviews)) throw Error('Could not read visitor notes.');
  return data;
}
export async function submitBoardNote(note, signal) {
  if (!localReviewPreview) {
    const response = await fetch('/api/reviews', {
      method: 'POST', headers: {'Content-Type':'application/json'}, credentials: 'same-origin', signal,
      body: JSON.stringify(note),
    });
    return readReviewReceipt(response);
  }
  const {name, stars, feedback, consent} = note;
  const linkedin = linkedInProfile(note.linkedin);
  if (consent !== true || !Number.isInteger(stars) || stars < 1 || stars > 5 ||
      typeof name !== 'string' || !name.trim() || name.length > 60 || typeof feedback !== 'string' ||
      feedback.trim().length < 10 || feedback.length > 600 || linkedin === null) {
    throw Error('Check your name, rating, feedback and consent before saving.');
  }
  const review = {id:String(Date.now()), name:name.trim(), stars, feedback:feedback.trim(), linkedin, createdAt:new Date().toISOString()};
  try {
    const {reviews} = await readBoardNotes(signal);
    localStorage.setItem(previewKey, JSON.stringify([review, ...reviews].slice(0, 12)));
  } catch {
    throw Error('This browser could not save your preview note. Your writing is still here.');
  }
  return {review};
}
