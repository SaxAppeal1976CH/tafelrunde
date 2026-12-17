// Mühle-Computer im Hintergrund (Web Worker), damit Animationen flüssig bleiben.
importScripts('muehle-regeln.js');
onmessage = e => {
  const {id, s, stufe, tipp} = e.data;
  const z = tipp ? self.Muehle.tipp(s) : self.Muehle.computer(s, stufe);
  postMessage({id, z});
};
