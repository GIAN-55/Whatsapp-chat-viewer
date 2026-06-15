/**
 * User Color Utility - Generate consistent colors for usernames
 */

const USER_COLORS = [
  '#e74c3c', // red
  '#e67e22', // orange
  '#f1c40f', // yellow
  '#2ecc71', // green
  '#1abc9c', // teal
  '#3498db', // blue
  '#9b59b6', // purple
  '#e91e63', // pink
  '#795548', // brown
  '#607d8b', // blue-gray
  '#00bcd4', // cyan
  '#8bc34a', // light-green
  '#ff9800', // amber
  '#673ab7', // deep-purple
  '#ff5722', // deep-orange
];

/**
 * Generate a consistent color for a username
 * @param {string} username - The username to generate color for
 * @returns {string} Hex color code
 */
export function getUserColor(username) {
  if (!username) return USER_COLORS[0];
  
  // Simple hash function to get consistent index
  let hash = 0;
  for (let i = 0; i < username.length; i++) {
    const char = username.charCodeAt(i);
    hash = ((hash << 5) - hash) + char;
    hash = hash & hash; // Convert to 32bit integer
  }
  
  const index = Math.abs(hash) % USER_COLORS.length;
  return USER_COLORS[index];
}

export default { getUserColor };
