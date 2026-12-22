const form = document.getElementById("options");
const count = document.getElementById("count");
const output = document.getElementById("output");
const error = document.getElementById("error");
const copyButton = document.getElementById("copy");
const generateButton = document.getElementById("generate");

function update() {
  const ready = count.checkValidity();
  const version = Number(form.elements.version.value);
  output.value = ready ? generateUuids(version, Number(count.value)).join("\n") : "";
  error.textContent = ready ? "" : "Enter a whole number from 1 to 1000.";
  count.setAttribute("aria-invalid", String(!ready));
  copyButton.disabled = !ready;
  generateButton.disabled = !ready;
}

form.addEventListener("input", update);
form.addEventListener("submit", (event) => event.preventDefault());
generateButton.addEventListener("click", update);
setUpCopyButton(copyButton, output);
update();
