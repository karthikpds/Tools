// Reads a Unix timestamp, working out its unit from its size. The cut-offs put
// every date from 1973 to 5138 in the right unit.
function parseTimestamp(input) {
  const text = input.trim();
  if (!/^-?\d+(\.\d+)?$/.test(text)) {
    throw new Error("Enter a Unix timestamp using digits only, such as 1735689600.");
  }

  const value = Number(text);
  const size = Math.abs(value);
  let unit, ms;
  if (size < 1e11) [unit, ms] = ["seconds", Math.round(value * 1000)];
  else if (size < 1e14) [unit, ms] = ["milliseconds", Math.floor(value)];
  else if (size < 1e17) [unit, ms] = ["microseconds", Math.floor(value / 1e3)];
  else [unit, ms] = ["nanoseconds", Math.floor(value / 1e6)];

  const date = new Date(ms);
  if (Number.isNaN(date.getTime())) throw new Error("That timestamp is too large to be a date.");
  return { unit, date };
}

function formatLocalTime(date) {
  return date.toLocaleString(undefined, { dateStyle: "medium", timeStyle: "long" });
}

// The value a <input type="datetime-local"> expects, in the local time zone.
function toDateTimeInput(date) {
  const pad = (number, width = 2) => String(number).padStart(width, "0");
  const day = [pad(date.getFullYear(), 4), pad(date.getMonth() + 1), pad(date.getDate())];
  const time = [pad(date.getHours()), pad(date.getMinutes()), pad(date.getSeconds())];
  return `${day.join("-")}T${time.join(":")}`;
}

// "3 days ago", "in 2 hours", using the largest unit that fits.
function relativeTime(date, now = new Date()) {
  const seconds = Math.trunc((date - now) / 1000);
  if (seconds === 0) return "now";

  const units = [
    ["year", 31557600],
    ["month", 2629800],
    ["day", 86400],
    ["hour", 3600],
    ["minute", 60],
    ["second", 1],
  ];
  const [unit, size] = units.find(([, size]) => Math.abs(seconds) >= size);
  return new Intl.RelativeTimeFormat("en").format(Math.trunc(seconds / size), unit);
}

// Lets the tests load this file in Node; browsers skip it.
if (typeof module !== "undefined") {
  module.exports = { parseTimestamp, toDateTimeInput, relativeTime };
}
