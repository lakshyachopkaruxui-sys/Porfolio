export const PROJECT_ORDER = Object.freeze(['jan-aushadhi', 'syringe', 'giggles', 'connectaid', 'pixel-mania', 'workplace-mode', 'tear', 'dhan-drishti']);
export const FEATURED_PROJECTS = new Set(PROJECT_ORDER.slice(0, 3));

// Continue in the same order as the visible gallery, including category views.
// When there is no other match, offer the next two studies in the full collection.
export function followingProjects(id, visibleIds) {
  const ids = visibleIds.length > 1 && visibleIds.includes(id) ? visibleIds : PROJECT_ORDER;
  const index = ids.indexOf(id);
  if (index < 0) return [];
  return [...ids.slice(index + 1), ...ids.slice(0, index)].slice(0, 2);
}

export const COMPACT_FILTER_LABELS = {research: 'Research', interaction: 'Interaction', physical: 'Physical'};
export const VR_FILTER = Object.freeze({id: 'ar-vr', label: 'AR / VR'});
