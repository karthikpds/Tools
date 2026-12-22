const input = document.getElementById("input");
const output = document.getElementById("output");
const error = document.getElementById("error");
const copyButton = document.getElementById("copy");

function update() {
  try {
    output.value = decodeBase64(input.value);
    error.textContent = "";
  } catch (e) {
    output.value = "";
    error.textContent = e.message;
  }
  input.setAttribute("aria-invalid", String(error.textContent !== ""));
  copyButton.disabled = output.value === "";
}

input.addEventListener("input", update);
setUpCopyButton(copyButton, output);
update();
