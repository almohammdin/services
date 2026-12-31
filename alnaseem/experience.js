// Neither preview link changes preferences, data or navigation.
const design = new URLSearchParams(location.search).get('design');
if (design === 'classic' || design === 'previous') {
  for (const link of document.querySelectorAll('link[data-experience]')) link.disabled = true;
  if (design === 'classic') document.getElementById('naseem-surface').disabled = true;
  else import('./transitions.js?v=1').catch(() => {});
} else {
  // Each enhancement can fail independently. The app itself always works without them.
  import('./entrance.js?v=2').then(m => m.installEntrance()).catch(() => {});
  import('./journey.js?v=2').then(m => m.installJourney()).catch(() => {});
  import('./canopy.js?v=2').then(m => m.installOverview()).catch(() => {});
}
