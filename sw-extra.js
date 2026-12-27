/**
 * Loaded into the generated worker (see `workbox.importScripts` in vite.config.ts).
 *
 * A page that is still running an older build cannot switch itself: the code that
 * would move it is in the build it does not have. So the worker asks every open
 * page «are you this build, and is someone writing in you?»:
 *
 *   - a page of this build that has unsaved writing is left alone. It reloads
 *     itself the moment the field is free (src/main.tsx), so nothing typed is lost;
 *   - a page of this build that is clean is moved once to its own address — the
 *     same page, the same route, now on the new build;
 *   - a page that answers but cannot say whether someone is writing is a build
 *     from before the guard existed. It is left where it is: it moves itself on
 *     the visitor's next interaction, so no page is reloaded at a random moment.
 *     (Its own code has no draft keeping, so text typed there is lost at that
 *     interaction — the guard can only exist in a build that carries it.)
 *   - a page that does not answer at all is an old build with no listener: it
 *     never moves itself, so it is moved here, except the admin workbench.
 *
 * The move starts AFTER activate has finished. Awaiting client.navigate() inside
 * the activate handler (inside waitUntil) deadlocks the worker and every open tab
 * stops responding — measured on 25 December with three tabs.
 *
 * Nothing moves before the new build is fully cached: workbox precaches during
 * install, and activate only runs once install has succeeded, so by the time any
 * navigation is asked for, every asset of the new build is already in the cache.
 */
const WHO = 'UST_WHO_AM_I';

function ask(client) {
  return new Promise((resolve) => {
    const channel = new MessageChannel();
    const timer = setTimeout(() => resolve({ answered: false, writing: false, reports: false }), 700);
    channel.port1.onmessage = (event) => {
      clearTimeout(timer);
      const data = event.data || {};
      resolve({ answered: true, writing: !!data.writing, reports: 'writing' in data });
    };
    try {
      client.postMessage({ type: WHO }, [channel.port2]);
    } catch {
      clearTimeout(timer);
      resolve({ answered: false, writing: false, reports: false });
    }
  });
}

/**
 * One move per page, never two. A navigation creates a new client id, so the
 * first pass cannot recognise the page it just moved; the second pass therefore
 * only touches pages that never answer (they cannot move themselves) and leaves
 * every page of this build alone — it has already been moved, or it arrived
 * after activate and got the new build on its own.
 */
async function moveEveryOpenPage(silentOnly) {
  const windows = await self.clients.matchAll({ type: 'window', includeUncontrolled: true });
  for (const client of windows) {
    const url = client.url || '';
    const answer = await ask(client);
    if (silentOnly && answer.answered) continue;
    // Cannot report writing: leave it to move itself on the next interaction.
    if (answer.answered && !answer.reports) continue;
    if (answer.writing) continue;
    // An old build cannot tell us it is mid-edit; leave its workbench alone.
    if (!answer.answered && (url.includes('#/admin') || url.includes('#/content'))) continue;
    try {
      await client.navigate(url);
    } catch {
      /* a page that refuses stays as it is */
    }
  }
}

self.addEventListener('activate', (event) => {
  event.waitUntil(new Promise((resolve) => setTimeout(resolve, 400)));
  // Outside activate, outside waitUntil: the navigation must not be awaited by
  // the event that is claiming the clients.
  setTimeout(() => { void moveEveryOpenPage(false).catch(() => {}); }, 1200);
  // A second pass, only for a page that cannot move itself and appeared late.
  setTimeout(() => { void moveEveryOpenPage(true).catch(() => {}); }, 12000);
});
