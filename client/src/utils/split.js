import gsap from 'gsap';
import { SplitText } from 'gsap/SplitText';

gsap.registerPlugin(SplitText);

// Classes that paint text with `background-clip: text`. Once SplitText wraps the
// letters in their own (transformed) elements, the parent's clipped background no
// longer reaches them and the text turns invisible, so the class has to move onto
// each split piece instead.
const GRADIENT_CLASSES = ['text-frost', 'text-candy', 'text-gradient-crimson'];
const SELECTOR = GRADIENT_CLASSES.map((c) => `.${c}`).join(',');

export function splitText(target, vars) {
  const roots =
    typeof target === 'string'
      ? Array.from(document.querySelectorAll(target))
      : Array.isArray(target)
      ? target
      : [target];

  const split = new SplitText(roots, vars);
  const pieces = split.chars?.length ? split.chars : split.words?.length ? split.words : split.lines;
  const rootFixes = [];

  roots.forEach((root) => {
    const holders = [];
    if (root.matches?.(SELECTOR)) holders.push(root);
    root.querySelectorAll?.(SELECTOR).forEach((el) => holders.push(el));

    holders.forEach((holder) => {
      const classes = GRADIENT_CLASSES.filter((c) => holder.classList.contains(c));
      pieces.forEach((p) => {
        if (holder.contains(p)) p.classList.add(...classes);
      });
      holder.classList.remove(...classes);
      if (holder === root) rootFixes.push([root, classes]);
    });
  });

  const originalRevert = split.revert.bind(split);
  split.revert = () => {
    originalRevert();
    rootFixes.forEach(([el, classes]) => el.classList.add(...classes));
    return split;
  };
  return split;
}
