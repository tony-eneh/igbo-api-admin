/**
 * Converts bytes into GB
 * @param bytes
 * @returns GB
 */
export const bytesToGB = (bytes: number): string => {
  const gb = bytes / (1024 * 1024 * 1024);
  return gb.toFixed(2); // Optionally, format the result to 2 decimal places
};
