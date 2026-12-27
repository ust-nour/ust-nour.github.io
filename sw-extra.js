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
 *   - a page that does not answer is an older build and is moved the same way,
 *     except the admin workbench, which an old build cannot guard.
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
    const timer = setTimeout(() => resolve({ answered: false, writing: false }), 700);
    channel.port1.onmessage = (event) => {
      clearTimeout(timer);
      resolve({ answered: true, writing: !!(event.data && event.data.writing) });
    };
    try {
      client.postMessage({ type: WHO }, [channel.port2]);
    } catch {
      clearTimeout(timer);
      resolve({ answered: false, writing: false });
    }
  });
}

async function moveEveryOpenPage() {
  const windows = await self.clients.matchAll({ type: 'window', includeUncontrolled: true });
  for (const client of windows) {
    const url = client.url || '';
    const answer = await ask(client);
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
  setTimeout(() => { void moveEveryOpenPage().catch(() => {}); }, 1200);
  // A second pass for a tab that appeared while the first one was running.
  setTimeout(() => { void moveEveryOpenPage().catch(() => {}); }, 12000);
});
