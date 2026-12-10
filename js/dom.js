// Petits utilitaires de création d'éléments DOM.
// Le texte est toujours inséré comme texte (jamais comme HTML) : pas de risque d'injection
// si une description contient des caractères spéciaux.

// Convertit une liste d'enfants en nœuds DOM. Ignore null, undefined et false, ce qui permet
// d'écrire `poteau.secteur && h('p', {}, poteau.secteur)` pour un champ facultatif.
function toNodes(children) {
  return children
    .flat()
    .filter((child) => child != null && child !== false)
    .map((child) => (child instanceof Node ? child : document.createTextNode(String(child))));
}

export function h(tag, props = {}, ...children) {
  const node = document.createElement(tag);

  for (const [key, value] of Object.entries(props)) {
    if (value == null || value === false) continue;
    if (key === 'class') node.className = value;
    else if (key.startsWith('on')) node.addEventListener(key.slice(2).toLowerCase(), value);
    else node.setAttribute(key, value === true ? '' : value);
  }

  node.append(...toNodes(children));
  return node;
}

// Remplace le contenu d'un élément, avec le même filtrage que h().
// À utiliser à la place de parent.replaceChildren(...) dès qu'un enfant peut être absent :
// replaceChildren afficherait sinon le texte « undefined ».
export function setChildren(parent, ...children) {
  parent.replaceChildren(...toNodes(children));
}
