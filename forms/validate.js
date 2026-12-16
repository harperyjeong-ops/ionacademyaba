// Empty strings are permitted only on optional fields. No free text is used as a filename.
function ionIssue(f, v) {
  const clean = (x, n) => typeof x === 'string' && x.length <= n && !/[\u0000-\u0008\u000b\u000c\u000e-\u001f]/.test(x);
  const valid = x => f.choices.some(c => c.value === x);
  const list = a => Array.isArray(a) && a.length && a.length <= f.choices.length &&
    new Set(a).size === a.length && a.every(valid) &&
    (!f.exclusiveLast || a.length === 1 || !a.includes(f.choices[f.choices.length-1].value));
  if (f.type === 'check') {
    if (f.key==='familyConsent' && !list(v)) return 'family';
    if (f.other) {
      if (!v || !list(v.selected)) return 'pick';
      return v.selected.includes('Other') && !(clean(v.other,100) && v.other.trim()) ? 'other' : '';
    }
    return list(v) ? '' : 'pick';
  }
  if (f.rows) {
    if (!Array.isArray(v) || v.length !== f.rows.length) return 'pick';
    return v.every(x=>x === '' || valid(x)) ? '' : 'pick';
  }
  if (f.type === 'file') {
    if (!Array.isArray(v) || v.length > f.count) return 'count';
    if (f.required && !v.length) return 'missing';
    if (!v.every(x=>x && typeof x.ext === 'string' && f.accept.split(',').includes(x.ext))) return 'format';
    return v.every(x=>Number.isSafeInteger(x.size) && x.size > 0 && x.size <= f.maxMB * 1048576) ? '' : 'size';
  }
  if (!clean(v,f.max || 250)) return 'invalid';
  if (f.type==='ack') return v.toUpperCase()==='Y' ? '' : 'booking';
  if (!v.trim()) return f.required ? 'missing' : '';
  if (f.type === 'radio' && !valid(v)) return 'pick';
  if (f.type === 'date' && (!/^\d{4}-\d{2}-\d{2}$/.test(v) || isNaN(Date.parse(v)) || new Date(v).toISOString().slice(0,10) !== v)) return 'date';
  if (f.type === 'email' && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v)) return 'email';
  if (f.type === 'tel' && (!/^[+\d(). -]+$/.test(v) || v.replace(/\D/g,'').length < 10)) return 'phone';
  if (f.key === 'zip' && !/^\d{5}(-\d{4})?$/.test(v)) return 'zip';
  if (f.key === 'npi' && !/^\d{10}$/.test(v)) return 'npi';
  return '';
}

// A quick format check for mismatched extensions, repeated on the server.
function ionFileSignature(ext,bytes) {
  const b=Array.from(bytes.slice(0,32),n=>n&255);
  const has=(...a)=>a.every((n,i)=>b[i]===n);
  const str=String.fromCharCode(...b);
  if(ext==='pdf') return str.startsWith('%PDF-');
  if(ext==='jpg'||ext==='jpeg') return has(255,216,255);
  if(ext==='png') return has(137,80,78,71,13,10,26,10);
  if(ext==='doc') return has(208,207,17,224,161,177,26,225);
  if(ext==='docx') return has(80,75,3,4);
  return (ext==='heic'||ext==='heif') && str.slice(4,8)==='ftyp' &&
    /heic|heix|hevc|hevx|mif1|msf1/.test(str.slice(8));
}
