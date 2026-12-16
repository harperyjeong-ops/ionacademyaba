// Generate the bilingual consultation and referral pages from the shared application shell.
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';

const root = new URL('../', import.meta.url);
const template = readFileSync(new URL('application.html', root), 'utf8');
for (const [path, lang, home, title, kind] of [
  ['consult/', 'en', 'index.html', 'Free parent consultation', 'consultation'],
  ['consult-ko/', 'ko', 'ko.html', '무료 부모 상담', 'consultation'],
  ['refer/', 'en', 'index.html', 'Refer a patient', 'referral'],
  ['refer-ko/', 'ko', 'ko.html', '환자 의뢰서', 'referral']
]) {
  const directory = new URL(path, root);
  const html = template
    .replace(/<!-- After editing this template, .*? -->/, '<!-- Generated from application.html by _scripts/form-pages.mjs. -->')
    .replace('<html lang="en">', `<html lang="${lang}" data-form="${kind}">`)
    .replace('<title>', `<title>${title} | `)
    .replaceAll('href="index.html"', `href="../${home}"`)
    .replace(/(src|href)="(assets|forms)\//g, '$1="../$2/');
  const page = kind === 'referral'
    ? html.replaceAll('welcome@ionaba.com','admin@ionaba.com')
        .replace('</footer>', '<span>·</span> <span>' + (lang === 'ko' ? '팩스' : 'Fax') + ' 888-550-8220</span></footer>')
    : html;
  mkdirSync(directory, {recursive:true});
  writeFileSync(new URL('index.html', directory), lang === 'ko' ? page
    .replace('Back to i:ON', '홈으로')
    .replace('Enable JavaScript to use this application. For assistance, contact ', '양식을 이용하려면 자바스크립트를 활성화해 주세요. 문의 이메일 ') : page);
}
