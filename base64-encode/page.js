const input = document.getElementById("input");
const urlSafe = document.getElementById("url-safe");
const output = document.getElementById("output");
const copyButton = document.getElementById("copy");

function update() {
  output.value = encodeBase64(input.value, { urlSafe: urlSafe.checked });
  copyButton.disabled = output.value === "";
}

input.addEventListener("input", update);
urlSafe.addEventListener("change", update);
setUpCopyButton(copyButton, output);
update();
