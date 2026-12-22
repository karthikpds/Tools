const form = document.getElementById("options");
const lengthInput = document.getElementById("length");
const lengthValue = document.getElementById("length-value");
const skipLookalikes = document.getElementById("skip-lookalikes");
const output = document.getElementById("output");
const message = document.getElementById("message");
const copyButton = document.getElementById("copy");
const generateButton = document.getElementById("generate");

function update() {
  lengthValue.textContent = lengthInput.value;
  const sets = [...form.querySelectorAll('input[name="set"]:checked')].map((box) => box.value);
  const ready = sets.length > 0;

  if (ready) {
    const options = { length: Number(lengthInput.value), sets, skipLookalikes: skipLookalikes.checked };
    output.value = generatePassword(options);
    message.textContent = `About ${Math.floor(passwordEntropy(options))} bits of entropy`;
  } else {
    output.value = "";
    message.textContent = "Choose at least one kind of character.";
  }
  copyButton.disabled = !ready;
  generateButton.disabled = !ready;
}

form.addEventListener("input", update);
form.addEventListener("submit", (event) => event.preventDefault());
generateButton.addEventListener("click", update);
setUpCopyButton(copyButton, output);
update();
