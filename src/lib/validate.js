// Pure checks used by both forms, and by the tests. Plain JavaScript so Node can run it directly.
export const fileRules = { types: ['pdf', 'dwg', 'dxf', 'jpg', 'jpeg', 'png'], maxMb: 10, maxFiles: 5 };

/** @param {string} v */
export const emailOk = (v) => /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v.trim());
/** @param {string} v */
export const phoneOk = (v) => { const d = v.replace(/\D/g, ''); return /^[+(\d][\d\s().-]*$/.test(v.trim()) && d.length >= 9 && d.length <= 15; };

/** @param {{ label: string, kind: string, value: string, required: boolean, min?: number }} f */
export function fieldError(f) {
  const v = f.value.trim();
  if (!v) return f.required ? (f.kind === 'select' ? `Choose an option for “${f.label}”.` : `Fill in “${f.label}”.`) : '';
  if (f.kind === 'email' && !emailOk(v)) return 'Enter an email address like name@example.com.';
  if (f.kind === 'tel' && !phoneOk(v)) return 'Enter a phone number with 9 to 15 digits, for example 077 123 4567.';
  if (f.kind === 'number' && !(Number(v) > 0)) return 'Enter a number greater than zero.';
  if (f.min && v.length < f.min) return `Add a little more detail, at least ${f.min} characters.`;
  return '';
}

/** @param {{ name: string, size: number }} file @param {{ name: string, size: number }[]} already */
export function fileError(file, already) {
  const ext = file.name.split('.').pop()?.toLowerCase() ?? '';
  if (!file.name.includes('.') || !fileRules.types.includes(ext)) return `${file.name} is not an accepted type. Use PDF, DWG, DXF, JPG or PNG.`;
  if (file.size > fileRules.maxMb * 1024 * 1024) return `${file.name} is larger than ${fileRules.maxMb} MB.`;
  if (file.size === 0) return `${file.name} is empty.`;
  if (already.some((f) => f.name === file.name && f.size === file.size)) return `${file.name} is already on the list.`;
  if (already.length >= fileRules.maxFiles) return `You can list up to ${fileRules.maxFiles} files. ${file.name} was not added.`;
  return '';
}
