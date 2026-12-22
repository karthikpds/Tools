function setUpCopyButton(button, field) {
  const label = button.textContent;
  let timer;

  button.addEventListener("click", async () => {
    try {
      await navigator.clipboard.writeText(field.value);
      button.textContent = "Copied";
    } catch {
      // Clipboard access can be blocked; leave the text selected to copy by hand.
      field.select();
      button.textContent = "Selected – copy manually";
    }
    clearTimeout(timer);
    timer = setTimeout(() => {
      button.textContent = label;
    }, 1500);
  });
}
