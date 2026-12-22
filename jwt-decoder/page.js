const input = document.getElementById("input");
const error = document.getElementById("error");
const times = document.getElementById("times");
const payloadOutput = document.getElementById("payload");
const headerOutput = document.getElementById("header");
const copyButton = document.getElementById("copy");

function timeRow({ label, date }) {
  const row = document.createElement("div");
  const term = document.createElement("dt");
  const details = document.createElement("dd");
  term.textContent = label;
  details.textContent = `${formatLocalTime(date)} (${relativeTime(date)})`;
  row.append(term, details);
  return row;
}

function update() {
  error.textContent = "";
  headerOutput.value = "";
  payloadOutput.value = "";
  times.replaceChildren();
  if (input.value.trim() !== "") {
    try {
      const { header, payload } = decodeJwt(input.value);
      headerOutput.value = header.formatted;
      payloadOutput.value = payload.formatted;
      times.replaceChildren(...jwtTimes(payload.value).map(timeRow));
    } catch (e) {
      error.textContent = e.message;
    }
  }
  input.setAttribute("aria-invalid", String(error.textContent !== ""));
  copyButton.disabled = payloadOutput.value === "";
}

input.addEventListener("input", update);
setUpCopyButton(copyButton, payloadOutput);
update();
