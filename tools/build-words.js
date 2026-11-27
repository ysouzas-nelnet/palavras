// Gera words.js a partir das listas de origem / Builds words.js from source lists.
//
// Uso / usage: node tools/build-words.js <pasta-com-listas> words.js
// A pasta precisa conter / the folder must contain:
//   lexico.txt     https://raw.githubusercontent.com/fserb/pt-br/master/lexico          (MIT)
//   conj.txt       https://raw.githubusercontent.com/fserb/pt-br/master/conjugações     (MIT)
//   freq.txt       https://raw.githubusercontent.com/hermitdave/FrequencyWords/master/content/2018/pt_br/pt_br_50k.txt
//   enable1.txt    https://raw.githubusercontent.com/dolph/dictionary/master/enable1.txt (public domain)
//   en_common.txt  https://raw.githubusercontent.com/first20hours/google-10000-english/master/google-10000-english-usa-no-swears.txt
//   en_freq.txt    https://raw.githubusercontent.com/hermitdave/FrequencyWords/master/content/2018/en/en_50k.txt
const fs = require('fs');
const [,, D, outPath] = process.argv;
const rd = f => fs.readFileSync(D + '/' + f, 'utf8').split(/\r?\n/).map(s => s.trim().split(/[ ,]/)[0]).filter(Boolean);
const okPt = w => /^[a-záàâãéêíóôõúüç]{5}$/.test(w);
const okEn = w => /^[a-z]{5}$/.test(w);
const words = s => new Set(s.split(/\s+/).filter(Boolean));

// ---------- PT ----------
const ptBlock = words(`merda porra henry paris sarah jesus maria foder bunda china texas índia lucas miami pedro angel diana japão césar paula bruno erica beach grand sofia putas bicha pênis mijar veado cagar tetas viado gozar tesão sêmen bosta pornô porno strip round light saint drive shows flash laser blues crack spray skate hobby sushi bacon jeans curry paulo irene jorge marta romeu viena judas elias silva vênus milão egito judeu judia negro negra suíça facto chupa super major hotel motel pizza ninja cosmo sutiã danar sexta goiás ceará piauí amapá braga cunha vasco sousa chico bento moura nunes abreu diogo joana mauro júlio celso pires simão hélio neves couto angra bauru weber black green queen color login drive media radio serie porem jóias sitio vadia putos puta sugar dante dolly reich greta nobel prime break chile stand front still trace coach cairo close mouse tesla karma orgia peido fezes nudez laura elena penny drink`);
const ptLex = new Set(rd('lexico.txt').filter(okPt));
const ptValid = new Set([...ptLex, ...rd('conj.txt').filter(okPt)]);
const ptAns = [];
for (const w of rd('freq.txt')) {
  if (ptLex.has(w) && !ptBlock.has(w) && !ptAns.includes(w)) ptAns.push(w);
  if (ptAns.length >= 1000) break;
}

// ---------- EN ----------
const enBlock = words(`haven thats whats jesus david frank peter james henry harry paris danny jimmy steve sarah billy tommy eddie chris bobby roger kevin scott brian maria larry simon jerry jason santa smith emily kelly alice laura china jenny annie india louis susan clark blake japan karen helen julie jones julia ricky jamie barry terry jesse marie sally linda vegas bruce katie donna italy teddy betty texas lewis tyler bible ellen kenny oscar tokyo davis wayne spain nancy randy dylan jacob casey ralph keith aaron diane craig diana miami marco korea janet wendy logan colin diego dutch irish tracy clara mario allen singh egypt perry lloyd cindy allah euros adams glenn elvis isaac kathy evans burke edgar joyce milan sperm booty babes thong spank butts email click links sites login users index admin yahoo drugs naked sexy bitch whore pussy raped penis boobs asses prick moron molly holly sonny riley shawn benny homer romeo chang pedro erica piper willy fanny patty mommy mummy daddy`);
const enValid = new Set(rd('enable1.txt').filter(okEn));
const enCommon = new Set(rd('en_common.txt').filter(okEn));
const enAns = [];
for (const w of rd('en_freq.txt')) {
  if (enValid.has(w) && enCommon.has(w) && !enBlock.has(w) && !enAns.includes(w)) enAns.push(w);
  if (enAns.length >= 900) break;
}

for (const w of ptAns) if (!ptValid.has(w)) throw new Error('pt ' + w);
for (const w of enAns) if (!enValid.has(w)) throw new Error('en ' + w);

const js = a => JSON.stringify([...a].sort().join(' ')) + '.split(" ")';
const out = `// Gerado automaticamente / auto-generated.
// PT: fserb/pt-br (léxico + conjugações, MIT). EN: ENABLE word list (domínio público / public domain).
// Respostas ordenadas por frequência (hermitdave/FrequencyWords) e filtradas manualmente.
window.WORDS = {
  pt: { answers: ${js(ptAns)}, valid: ${js(ptValid)} },
  en: { answers: ${js(enAns)}, valid: ${js(enValid)} }
};
`;
fs.writeFileSync(outPath, out);
console.log('pt', ptAns.length, ptValid.size, 'en', enAns.length, enValid.size, 'bytes', Buffer.byteLength(out));
