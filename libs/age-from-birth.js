/**
 * @description Calcula tiempo transcurrido desde birthIso hasta now usando incrementos calendario (UTC).
 * @param {string} birthIso - ISO 8601
 * @param {Date} [now=new Date()]
 * @returns {{ years: number, months: number, days: number, hours: number, birthIso: string, asOfIso: string }}
 */
export function computeAgeBreakdown(birthIso, now = new Date()) {
  const birth = new Date(birthIso);
  if (Number.isNaN(birth.getTime())) {
    const err = new Error("birthDateTimeIso inválido");
    err.statusCode = 400;
    throw err;
  }
  if (now.getTime() < birth.getTime()) {
    const err = new Error("La fecha de nacimiento no puede ser futura");
    err.statusCode = 400;
    throw err;
  }

  const addYears = (d, n) => {
    const r = new Date(d);
    r.setUTCFullYear(r.getUTCFullYear() + n);
    return r;
  };
  const addMonths = (d, n) => {
    const r = new Date(d);
    r.setUTCMonth(r.getUTCMonth() + n);
    return r;
  };
  const addDays = (d, n) => {
    const r = new Date(d);
    r.setUTCDate(r.getUTCDate() + n);
    return r;
  };

  let t = birth;
  let years = 0;
  let months = 0;
  let days = 0;

  while (true) {
    const n = addYears(t, 1);
    if (n.getTime() > now.getTime()) break;
    t = n;
    years += 1;
  }
  while (true) {
    const n = addMonths(t, 1);
    if (n.getTime() > now.getTime()) break;
    t = n;
    months += 1;
  }
  while (true) {
    const n = addDays(t, 1);
    if (n.getTime() > now.getTime()) break;
    t = n;
    days += 1;
  }

  const hours = Math.floor((now.getTime() - t.getTime()) / 3600000);

  return {
    years,
    months,
    days,
    hours,
    birthIso: birth.toISOString(),
    asOfIso: now.toISOString(),
  };
}

/**
 * @description Compone ISO UTC desde fecha YYYY-MM-DD y hora HH:mm (componentes en UTC).
 * @param {string} birthDate
 * @param {string} birthTime
 */
export function mergeBirthDateAndTimeToIso(birthDate, birthTime) {
  const [Y, M, D] = birthDate.split("-").map(Number);
  const timeParts = (birthTime || "00:00").split(":");
  const hh = Number(timeParts[0]);
  const mm = Number(timeParts[1] ?? 0);
  if ([Y, M, D, hh, mm].some((n) => Number.isNaN(n))) {
    const err = new Error("birthDate o birthTime con formato inválido (use YYYY-MM-DD y HH:mm)");
    err.statusCode = 400;
    throw err;
  }
  const dt = new Date(Date.UTC(Y, M - 1, D, hh, mm, 0, 0));
  return dt.toISOString();
}
