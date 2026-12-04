/**
 * AGI Vision System — Build Script
 * Production build and optimization
 */

import { readFileSync, writeFileSync, mkdirSync } from 'fs';
import { join } from 'path';

const BUILD_DIR = 'dist';

function build() {
  console.log('🔨 Building AGI Vision System...');
  
  // Create build directory
  try {
    mkdirSync(BUILD_DIR, { recursive: true });
  } catch (error) {
    // Directory already exists
  }

  // Read package.json
  const packageJson = JSON.parse(readFileSync('package.json', 'utf-8'));
  
  // Create build manifest
  const buildManifest = {
    name: packageJson.name,
    version: packageJson.version,
    buildTime: new Date().toISOString(),
    nodeVersion: process.version,
    platform: process.platform,
    arch: process.arch
  };

  writeFileSync(
    join(BUILD_DIR, 'manifest.json'),
    JSON.stringify(buildManifest, null, 2)
  );

  // Copy essential files
  console.log('✅ Build complete');
  console.log(`📦 Build manifest: ${join(BUILD_DIR, 'manifest.json')}`);
  
  return buildManifest;
}

// Run build if executed directly
if (import.meta.url === `file://${process.argv[1]}`) {
  build();
}

export default build;
