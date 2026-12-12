/* eslint-disable @typescript-eslint/no-require-imports */
// Dumps page text at each battle stage (debug aid). Usage: node explore.js <game>
const L = require('./lib');
(async () => {
  const game = process.argv[2];
  const s = L.session('explore-' + game);
  const browser = await L.launch();
  const A = await L.newPlayer(browser, game, 'QA_A' + L.tag(), s.errs);
  const B = await L.newPlayer(browser, game, 'QA_B' + L.tag(), s.errs);
  const code = await L.createRoom(A);
  console.log('code', code);
  await L.joinRoom(B, code);
  console.log('inRoom', await L.bothInRoom(A, B));
  console.log('--- A waiting:\n', (await L.text(A)).slice(0, 600));
  await L.readyBoth(A, B);
  await L.sleep(5000);
  console.log('--- A playing:\n', (await L.text(A)).slice(0, 1200));
  await L.shot(A, `explore-${game}-A`);
  await A.close(); await L.sleep(2500);
  console.log('--- B after A closed:\n', (await L.text(B)).slice(0, 800));
  await L.shot(B, `explore-${game}-B-after-leave`);
  s.report(s.errs);
  await browser.close();
})();
