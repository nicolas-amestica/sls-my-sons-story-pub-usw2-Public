/** Expresión para lecturas que excluyen ítems borrados lógicamente */
export const NOT_DELETED_FILTER = "attribute_not_exists(#del)";
export const NOT_DELETED_NAMES = { "#del": "deletedAt" };

/**
 * @param {object} item
 * @returns {boolean}
 */
export function isActiveItem(item) {
  return item && (item.deletedAt === undefined || item.deletedAt === null);
}
