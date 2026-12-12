import { fields, roles } from './samples.js';

function assert(condition, message) {
  if (!condition) throw new Error(message);
}

export function safeText(value, label, single = false) {
  if (value === null) return null;
  assert(typeof value === 'string', label + 'は文字列か null で指定してください。');
  assert(!single || !/[\r\n\u0085\u2028\u2029]/u.test(value), label + 'に改行は使えません。');
  const text = value.trim();
  const normalized = text.normalize('NFKC');
  const secret = /(?:password|passwd|パスワード|合言葉|\bpw\b|api[\s_-]*key|APIキー|access[\s_-]*token|secret)\s*[:=]\s*\S|authorization(?:\s*[:=]\s*|\s+)\S|^\s*-----BEGIN|<\s*script|\b(?:sk|ghp|github_pat|xox[baprs])[-_][a-z0-9_-]{10,}/imu;
  const address = /(?:\d{1,3}\.){3}\d{1,3}|(?:[a-f0-9]{1,4}:){2,}[a-f0-9:]*|(?:\b|\[)::(?:[a-f0-9]{1,4}|\])/iu;
  const phone = /(?<!\d)\+?\d(?:[\d().\- \t]{7,}\d)(?!\d)/gu;
  const domains = normalized.replace(/(?<=[a-z0-9])。(?=[a-z0-9])/giu, '.').match(/(?:[\p{L}\p{N}](?:[\p{L}\p{N}-]*[\p{L}\p{N}])?\.)+(?:[a-z][a-z0-9-]*|[\p{L}]{2,})/giu) ?? [];
  const phoneLike = [...normalized.matchAll(phone)].some(([match]) =>
    match.replace(/\D/gu, '').length >= 10 && !/^\d{4}-\d{2}-\d{2}$/u.test(match));
  assert(!secret.test(normalized) && !address.test(normalized) && !phoneLike &&
    !domains.some(domain => !/(?:^|\.)example\.invalid$/iu.test(domain)),
  label + 'に認証情報、連絡先、ドメイン、スクリプトなどの形式に似た値が含まれています。架空の役割名や区分に置き換えてください。');
  assert(text.length <= 2000, label + 'は2000文字以内にしてください。');
  return text || null;
}

export function required(value, label, single = false) {
  const text = safeText(value, label, single);
  assert(text, label + 'を入力してください。');
  return text;
}

export function date(value, label) {
  assert(typeof value === 'string' && /^[1-9]\d{3}-\d{2}-\d{2}$/u.test(value), label + 'に日付を入力してください。');
  const time = new Date(value);
  assert(!Number.isNaN(time.valueOf()) && time.toISOString().slice(0, 10) === value, label + 'に実在する日付を入力してください。');
  return value;
}

export function today() {
  const now = new Date();
  const local = new Date(now.valueOf() - now.getTimezoneOffset() * 60_000);
  return local.toISOString().slice(0, 10);
}

function object(value, allowed, label) {
  assert(value && typeof value === 'object' && !Array.isArray(value), label + 'はJSONのオブジェクトで指定してください。');
  assert(Object.keys(value).every(key => allowed.includes(key)), label + 'に指定できない項目があります。');
}

export function procedure(raw) {
  object(raw, ['values', 'extraFields'], '手順');
  const extraFields = raw.extraFields;
  assert(extraFields && typeof extraFields === 'object' && !Array.isArray(extraFields) &&
    Object.keys(extraFields).length <= 20, '追加の手順欄は20欄まで指定できます。');
  const extra = Object.fromEntries(Object.entries(extraFields).sort(([a], [b]) => a.localeCompare(b)).map(([key, label]) => {
    assert(/^extra[A-Z][A-Za-z0-9]{0,24}$/u.test(key), '追加の欄のIDは extra に英大文字で始まる英数字を続けてください。');
    return [key, required(label, '追加の欄の名前', true)];
  }));
  const schema = { ...fields, ...Object.fromEntries(Object.entries(extra).map(([key, label]) => [key, [label, 'text']])) };
  object(raw.values, Object.keys(schema), '手順の値');
  const values = Object.fromEntries(Object.entries(schema).map(([key, [label, kind]]) => {
    const value = safeText(raw.values[key] ?? null, label, kind !== 'text');
    assert(!value || kind !== 'role' || roles.includes(value), label + 'は社員番号と役割の一覧から選んでください。');
    assert(!value || kind !== 'contact' || ['未記入', '記入済み'].includes(value),
      label + 'は未記入か記入済みで指定してください。');
    return [key, value === '未記入' && kind === 'contact' ? null : value];
  }));
  return { values, extraFields: extra };
}

export function schemaFor(proc) {
  return { ...fields, ...Object.fromEntries(Object.entries(proc.extraFields).map(([key, label]) => [key, [label, 'text']])) };
}

export function cardList(raw, proc) {
  assert(Array.isArray(raw) && raw.length > 0 && raw.length <= 20, 'カードは1枚以上20枚以下にしてください。');
  const schema = schemaFor(proc);
  const ids = new Set();
  return raw.map(card => {
    object(card, ['id', 'time', 'title', 'situation', 'prompt', 'requires'], 'カード');
    assert(typeof card.id === 'string' && /^C(?:0[1-9]|1\d|20)$/u.test(card.id) &&
      !ids.has(card.id), 'カード番号は重複のない C01〜C20 にしてください。');
    ids.add(card.id);
    assert(typeof card.time === 'string' && /^(?:[01]\d|2[0-3]):[0-5]\d$/u.test(card.time), card.id + ' の時刻は HH:MM で指定してください。');
    assert(Array.isArray(card.requires) && card.requires.length > 0 &&
      new Set(card.requires).size === card.requires.length &&
      card.requires.every(key => typeof key === 'string' && Object.hasOwn(schema, key)),
    card.id + ' に重複のない手順欄のIDを指定してください。');
    return {
      id: card.id,
      time: card.time,
      title: required(card.title, '見出し', true),
      situation: required(card.situation, '状況'),
      prompt: required(card.prompt, '決めること'),
      requires: card.requires
    };
  }).sort((a, b) => a.time.localeCompare(b.time) || a.id.localeCompare(b.id));
}

export function gaps(card, proc) {
  const schema = schemaFor(proc);
  return card.requires.filter(key => !proc.values[key]).map(field => ({
    field, label: schema[field][0], text: schema[field][0] + 'が未記入'
  }));
}

export function overlap(card, proc) {
  const values = proc.values;
  const pairs = [
    ['lead', 'leadBackup', '初動責任者と代理'],
    ['recorder', 'lead', '初動責任者と記録係'],
    ['recorder', 'recorderBackup', '記録係と代理'],
    ['firstReportWriter', 'firstReportApprover', '第一報の起案者と承認者']
  ];
  const matches = pairs.filter(([first, second]) =>
    card.requires.includes(first) && values[first] && values[first] === values[second]);
  return matches.map(([first, , label]) => values[first] + '（' + label + '）').join('、') || null;
}

export function candidate(raw, version, id, inputId) {
  object(raw, ['version', 'cardId', 'inputId', 'title', 'text', 'question'], '候補');
  assert(raw.version === version && raw.cardId === id && raw.inputId === inputId,
    '版・カード番号・入力IDが現在のカードと一致しません。指示をコピーし直してください。');
  return {
    title: required(raw.title, '候補の見出し', true),
    text: required(raw.text, '指摘の下書き'),
    question: safeText(raw.question ?? null, '質問の下書き')
  };
}

export function same(a, b) {
  return JSON.stringify(a) === JSON.stringify(b);
}
