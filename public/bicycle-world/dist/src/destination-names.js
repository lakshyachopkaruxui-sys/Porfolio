const NAMES=Object.freeze({about:"Meet Lakshya",projects:"Works",work:"Hobbies",music:"Oak’s lab",cloud:"The Viewfinder"});

/** Presentation names are independent of the approved route geometry. */
export function destinationName(id, fallback=''){
  return NAMES[id] ?? fallback;
}
