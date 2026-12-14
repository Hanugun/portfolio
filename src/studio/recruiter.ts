import { openProject } from './studio';

const sheet = document.querySelector<HTMLDialogElement>('#recruiter-view')!;
let previousFocus: HTMLElement | null = null;

export function openRecruiter() {
  if (sheet.open) return;
  previousFocus = document.activeElement as HTMLElement;
  sheet.showModal();
  sheet.scrollTop = 0;
}

document.querySelector('#recruiter-trigger')!.addEventListener('click', openRecruiter);
document.querySelector('#recruiter-close')!.addEventListener('click', () => sheet.close());
sheet.addEventListener('close', () => {
  // Opening a project replaces this sheet: never steal the new dialog's focus.
  if (!document.querySelector('dialog[open]') && previousFocus?.isConnected) previousFocus.focus({ preventScroll: true });
});
sheet.addEventListener('click', event => {
  const link = (event.target as Element).closest<HTMLAnchorElement>('[data-recruiter-project]');
  if (link) {
    // Preserve ordinary link behavior for opening a separate tab.
    if (event.metaKey || event.ctrlKey || event.altKey || event.shiftKey) return;
    event.preventDefault();
    sheet.close();
    void openProject(link.dataset.recruiterProject!, true, document.querySelector<HTMLElement>('#recruiter-trigger')!);
    return;
  }
  if (event.target !== sheet) return;
  const rect = sheet.getBoundingClientRect();
  if (event.clientX < rect.left || event.clientX > rect.right || event.clientY < rect.top || event.clientY > rect.bottom) sheet.close();
});
