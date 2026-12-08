export const prefersReducedMotion = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;

export function trapDialogTab(event) {
  if (event.key !== 'Tab' || event.defaultPrevented) return;

  const controls = Array.from(event.currentTarget.querySelectorAll(
    'a[href], button, input, select, textarea, [tabindex]'
  )).filter(control => control.tabIndex >= 0 && !control.matches(':disabled') && control.getClientRects().length);
  const first = controls[0];
  const last = controls.at(-1);
  if (!first) {
    event.preventDefault();
  } else if (event.shiftKey && document.activeElement === first) {
    event.preventDefault();
    last.focus();
  } else if (!event.shiftKey && document.activeElement === last) {
    event.preventDefault();
    first.focus();
  }
}
