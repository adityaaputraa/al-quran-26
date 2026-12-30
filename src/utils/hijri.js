const formatter = new Intl.DateTimeFormat('id-ID-u-ca-islamic-uma', {
  day: 'numeric',
  month: 'numeric',
  year: 'numeric',
});
const monthFormatter = new Intl.DateTimeFormat('id-ID-u-ca-islamic-uma', {
  month: 'long',
  year: 'numeric',
});

export function hijriParts(date) {
  const parts = Object.fromEntries(
    formatter.formatToParts(date).map((part) => [part.type, part.value]),
  );
  return {
    day: Number(parts.day),
    month: Number(parts.month),
    year: Number(parts.year),
  };
}

export function hijriMonthLabel(date) {
  return monthFormatter.format(date);
}

function addDays(date, days) {
  const result = new Date(date);
  result.setDate(result.getDate() + days);
  return result;
}

export function hijriMonthDays(anchor) {
  const target = hijriParts(anchor);
  const days = [];
  for (let offset = -45; offset <= 45; offset += 1) {
    const date = addDays(anchor, offset);
    const parts = hijriParts(date);
    if (parts.month === target.month && parts.year === target.year) {
      days.push({ date, hijriDay: parts.day });
    }
  }
  return days.sort((a, b) => a.hijriDay - b.hijriDay);
}

const EVENTS = [
  { month: 1, day: 1, title: '1 Muharram' },
  { month: 3, day: 12, title: 'Maulid Nabi Muhammad SAW' },
  { month: 7, day: 27, title: "Isra Mikraj" },
  { month: 9, day: 1, title: 'Awal Ramadhan' },
  { month: 9, day: 17, title: "Nuzulul Qur'an" },
  { month: 10, day: 1, title: 'Idul Fitri' },
  { month: 12, day: 10, title: 'Idul Adha' },
];

export function upcomingHijriEvents(from = new Date(), count = 4) {
  const found = [];
  for (let offset = 0; offset <= 400 && found.length < count; offset += 1) {
    const date = addDays(from, offset);
    const parts = hijriParts(date);
    const event = EVENTS.find((item) => item.month === parts.month && item.day === parts.day);
    if (event) found.push({ ...event, date, daysFromNow: offset, hijriYear: parts.year });
  }
  return found;
}
