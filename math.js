function gcd(a, b) {
  return b === 0 ? Math.abs(a) : gcd(b, a % b);
}

function lcm(a, b) {
  return Math.abs(a * b) / gcd(a, b);
}

function calculateLCM(arr) {
  if (!arr || arr.length === 0) return 0;
  return arr.reduce((acc, num) => lcm(acc, num));
}

function calculateHCF(arr) {
  if (!arr || arr.length === 0) return 0;
  return arr.reduce((acc, num) => gcd(acc, num));
}

module.exports = { calculateLCM, calculateHCF };
