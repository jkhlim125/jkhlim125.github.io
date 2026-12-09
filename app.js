const imageDialog = document.querySelector('#imageDialog');
const dialogImage = document.querySelector('#dialogImage');
const dialogCaption = document.querySelector('#dialogCaption');
const closeDialog = document.querySelector('#closeDialog');
let previouslyFocused = null;

document.querySelectorAll('.figure-open[data-image]').forEach((button) => {
  button.addEventListener('click', () => {
    if (!imageDialog || !dialogImage || typeof imageDialog.showModal !== 'function') return;
    previouslyFocused = button;
    dialogImage.src = button.dataset.image;
    dialogImage.alt = button.querySelector('img')?.alt || 'Enlarged project figure';
    dialogCaption.textContent = button.dataset.caption || '';
    imageDialog.showModal();
    closeDialog?.focus();
  });
});
closeDialog?.addEventListener('click', () => imageDialog?.close());
imageDialog?.addEventListener('click', (event) => {
  if (event.target === imageDialog) imageDialog.close();
});
imageDialog?.addEventListener('close', () => previouslyFocused?.focus());
