const path = require('path');

/** @type {import('next').NextConfig} */
const nextConfig = {
  // Lock the traced workspace root to this project (a stray package-lock.json in the user home was confusing Next.js)
  outputFileTracingRoot: path.join(__dirname),
};

module.exports = nextConfig;

