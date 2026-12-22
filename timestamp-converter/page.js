const timestampInput = document.getElementById("timestamp");
const picker = document.getElementById("picker");
const message = document.getElementById("message");
const results = document.getElementById("results");
const copyRows = [...results.querySelectorAll(".copy-row")];

// Shows a date in every result, or clears them all when there is no date.
function showResults(date) {
  const milliseconds = date?.getTime();
  const values = date && {
    local: formatLocalTime(date),
    utc: date.toISOString(),
    seconds: Math.floor(milliseconds / 1000),
    milliseconds,
  };
  for (const row of copyRows) {
    const field = row.querySelector("input");
    field.value = values?.[field.id] ?? "";
    row.querySelector("button").disabled = !values;
  }
}

function showProblem(text) {
  message.textContent = text;
  message.className = text ? "error" : "hint";
  timestampInput.setAttribute("aria-invalid", String(text !== ""));
}

function updateFromTimestamp() {
  showProblem("");
  if (timestampInput.value.trim() === "") {
    picker.value = "";
    showResults(null);
    return;
  }
  try {
    const { unit, date } = parseTimestamp(timestampInput.value);
    picker.value = toDateTimeInput(date);
    message.textContent = `${relativeTime(date)} (read as ${unit})`;
    showResults(date);
  } catch (e) {
    picker.value = "";
    showProblem(e.message);
    showResults(null);
  }
}

function updateFromPicker() {
  showProblem("");
  const date = new Date(picker.value);
  if (Number.isNaN(date.getTime())) {
    timestampInput.value = "";
    showResults(null);
    return;
  }
  timestampInput.value = Math.floor(date.getTime() / 1000);
  message.textContent = relativeTime(date);
  showResults(date);
}

function useCurrentTime() {
  timestampInput.value = Math.floor(Date.now() / 1000);
  updateFromTimestamp();
}

timestampInput.addEventListener("input", updateFromTimestamp);
picker.addEventListener("input", updateFromPicker);
document.getElementById("now").addEventListener("click", useCurrentTime);
results.addEventListener("submit", (event) => event.preventDefault());
for (const row of copyRows) setUpCopyButton(row.querySelector("button"), row.querySelector("input"));
useCurrentTime();
