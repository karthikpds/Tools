const input = document.getElementById("input");
const indent = document.getElementById("indent");
const output = document.getElementById("output");
const error = document.getElementById("error");
const copyButton = document.getElementById("copy");

function update() {
  output.value = "";
  error.textContent = "";
  if (input.value.trim() !== "") {
    try {
      output.value = formatJson(input.value, indent.value);
    } catch (e) {
      error.textContent = e.message;
    }
  }
  input.setAttribute("aria-invalid", String(error.textContent !== ""));
  copyButton.disabled = output.value === "";
}

input.addEventListener("input", update);
indent.addEventListener("change", update);
setUpCopyButton(copyButton, output);
update();
