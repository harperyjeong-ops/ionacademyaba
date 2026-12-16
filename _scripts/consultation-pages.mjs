// Generate the two static entry pages from the shared application shell.
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';

const root = new URL('../', import.meta.url);
const template = readFileSync(new URL('application.html', root), 'utf8');
for (const [path, lang, home, title] of [
  ['consult/', 'en', 'index.html', 'Free parent consultation'],
  ['consult-ko/', 'ko', 'ko.html', '무료 부모 상담']
]) {
  const directory = new URL(path, root);
  const html = template
    .replace(/<!-- After editing this template, .*? -->/, '<!-- Generated from application.html by _scripts/consultation-pages.mjs. -->')
    .replace('<html lang="en">', `<html lang="${lang}" data-form="consultation">`)
    .replace('<title>', `<title>${title} | `)
    .replaceAll('href="index.html"', `href="../${home}"`)
    .replace(/(src|href)="(assets|forms)\//g, '$1="../$2/');
  mkdirSync(directory, {recursive:true});
  writeFileSync(new URL('index.html', directory), lang === 'ko' ? html
    .replace('Back to i:ON', '홈으로')
    .replace('Enable JavaScript to use this application. For assistance, contact welcome@ionaba.com.', '신청서를 이용하려면 자바스크립트를 활성화해 주세요. 도움이 필요하시면 welcome@ionaba.com으로 문의해 주세요.') : html);
}
