// Lecture à voix haute : les pièges des téléphones (voir app/js/core/voix.js), avec une synthèse vocale simulée.
import test from 'node:test';
import assert from 'node:assert/strict';

const said = [];
const fake = {
  speaking: false, pending: false, cancels: 0, cur: null,
  getVoices: () => [{ name: 'Voix en ligne', lang: 'fr-FR', localService: false }, { name: 'Amélie', lang: 'fr-FR', localService: true }],
  addEventListener() {},
  speak(u) { said.push(u); this.cur = u; this.speaking = true; },
  cancel() { this.cancels++; const u = this.cur; this.cur = null; this.speaking = false; if (u && u.onend) u.onend(); }, // Safari : onend après cancel
  resume() {}, pause() {},
};
class U { constructor(t) { this.text = t; } }
globalThis.window = { speechSynthesis: fake, SpeechSynthesisUtterance: U };
globalThis.SpeechSynthesisUtterance = U;
const V = await import('../../app/js/core/voix.js');
const finish = () => { const u = fake.cur; fake.cur = null; fake.speaking = false; u.onstart && u.onstart(); u.onend(); };

test('voix : la lecture part du clic, sans annuler quand rien ne joue, avec une voix installée', () => {
  said.length = 0; fake.cancels = 0;
  V.lire(['Première phrase. Deuxième phrase.', 'Autre partie.']);
  assert.equal(said.length, 1, 'parole lancée tout de suite (iPhone)');
  assert.equal(fake.cancels, 0, 'pas de cancel() avant la première parole');
  assert.equal(said[0].voice.name, 'Amélie', 'voix installée sur l’appareil d’abord');
  finish(); assert.equal(said.length, 2); finish();
  assert.equal(V.voixState(), 'idle');
});

test('voix : la pause coupe la phrase, la reprise la relit (Android), un onend tardif est ignoré', () => {
  said.length = 0;
  V.lire(['Alpha. Bêta.']);
  const first = said[0].text;
  V.pause();
  assert.equal(V.voixState(), 'paused');
  assert.equal(said.length, 1, 'le onend émis par cancel() ne lance pas la phrase suivante');
  V.reprendre();
  assert.equal(said.at(-1).text, first, 'on relit la phrase interrompue');
  V.stop();
});

test('voix : juste après un arrêt, on attend un peu avant de reparler ; une voix qui échoue laisse place à la voix par défaut', async () => {
  said.length = 0;
  V.lire(['Gamma.']);
  assert.equal(said.length, 0, 'parler juste après cancel() est ignoré sur téléphone : on attend');
  await new Promise((r) => setTimeout(r, 200));
  const u = said[0]; fake.cur = null; fake.speaking = false;
  u.onerror({ error: 'synthesis-failed' });
  assert.equal(said.length, 2); assert.equal(said[1].voice, undefined); assert.equal(said[1].lang, 'fr-FR');
  V.stop();
});
