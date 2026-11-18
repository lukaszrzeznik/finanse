const FORMAT = new Intl.DateTimeFormat('en-CA', { timeZone: 'Europe/Warsaw', year: 'numeric', month: '2-digit', day: '2-digit' });

/** Dzień kalendarzowy w Warszawie jako RRRR-MM-DD (zapisy czasu w bazie są w UTC, dni domenowe w Europe/Warsaw). */
export const dzienWarszawski = (d: Date): string => FORMAT.format(d);
