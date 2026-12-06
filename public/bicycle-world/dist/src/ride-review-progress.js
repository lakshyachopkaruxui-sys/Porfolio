const progressKey = 'visitor-ride-review-progress';
const offerKey = 'visitor-board-offer-state';
const caseKey = 'visitor-read-normal-case';

export function createRideReviewProgress(storage) {
  function read(key) { try { return storage()?.getItem(key); } catch { return null; } }
  function write(key, value) { try { storage()?.setItem(key, value); } catch {} }
  let hobbies = ['hobbies', 'ready'].includes(read(progressKey));
  let offer = read(offerKey);
  let completedStop = false;
  return {
    get canInvite() { return hobbies && !offer; },
    get canSuggest() { return completedStop && !offer && read(caseKey) === '1'; },
    get offered() { return Boolean(offer); },
    visit(stop) {
      if (stop === 'work' && !hobbies) { hobbies = true; write(progressKey, 'hobbies'); }
    },
    returnedFromStop() { completedStop = true; },
    record(value) { offer = value; write(offerKey, value); },
  };
}
