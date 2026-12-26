// Création d'éléments sans innerHTML : le texte reçu est toujours échappé
export function el(tag, props = {}, ...children) {
  const node = document.createElement(tag);
  Object.entries(props).forEach(([key, value]) => {
    if (key === "class") node.className = value;
    else if (key === "text") node.textContent = value;
    else if (key.startsWith("on")) node.addEventListener(key.slice(2), value);
    else node.setAttribute(key, value);
  });
  node.append(...children);
  return node;
}

export const label = (value) =>
  value ? String(value)[0].toUpperCase() + String(value).slice(1) : "-";

export const time = (value) => {
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? "-" : date.toLocaleTimeString("en-GB");
};
