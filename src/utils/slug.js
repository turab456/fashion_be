/**
 * Transforms a string into a URL-safe, clean lowercase slug format.
 * @param {String} text - Source string (e.g. "Minimalist Coats")
 */
export const slugify = (text) => {
  if (!text) return "";
  return text
    .toString()
    .toLowerCase()
    .trim()
    .replace(/\s+/g, "-")           // Replace spaces with dashes
    .replace(/[^\w\-]+/g, "")       // Remove special symbols and non-word characters
    .replace(/\-\-+/g, "-")         // Replace consecutive multiple dashes with a single dash
    .replace(/^-+/, "")             // Trim dashes from the start
    .replace(/-+$/, "");            // Trim dashes from the end
};

export default slugify;
