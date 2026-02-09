/**
 * Camera simulation utility script.
 *
 * Simulates a camera system that adds new images to the queue at regular intervals.
 */

import fs from 'fs/promises';
import path from 'path';
import { FaceImage, ImageStatus } from '@face-recognition-qa/shared';

/**
 * Configuration for camera simulation.
 */
const config = {
  intervalSeconds: 10, // Add new image every 10 seconds
  maxImages: 100, // Maximum number of images to generate
  burstMode: false, // If true, add multiple images at once
  burstSize: 3, // Number of images to add in burst mode
};

/**
 * Get current images count.
 *
 * @returns Current number of images
 */
async function getCurrentImageCount(): Promise<number> {
  const dataDir = path.join(process.cwd(), 'data');
  const imagesPath = path.join(dataDir, 'images.json');

  try {
    const data = await fs.readFile(imagesPath, 'utf-8');
    const parsed = JSON.parse(data);
    return (parsed.images || []).length;
  } catch {
    return 0;
  }
}

/**
 * Generate a new image.
 *
 * @param index - Image index
 * @returns New image object
 */
function generateImage(index: number): FaceImage {
  const imageNumber = String(index).padStart(3, '0');

  return {
    id: `img-${imageNumber}`,
    fileName: `image${imageNumber}.jpg`,
    imageUrl: `/images/image${imageNumber}.jpg`,
    status: ImageStatus.WAITING,
    assignedTo: null,
    assignedAt: null,
    processedAt: null,
    result: null,
    processedBy: null,
    createdAt: new Date().toISOString(),
  };
}

/**
 * Add new images to the queue.
 *
 * @param count - Number of images to add
 */
async function addImages(count: number = 1): Promise<void> {
  const dataDir = path.join(process.cwd(), 'data');
  const imagesPath = path.join(dataDir, 'images.json');

  // Read existing images
  let existingImages: FaceImage[] = [];
  try {
    const data = await fs.readFile(imagesPath, 'utf-8');
    const parsed = JSON.parse(data);
    existingImages = parsed.images || [];
  } catch (error) {
    console.error('Error reading images file:', error);
    return;
  }

  // Check if max limit reached
  if (existingImages.length >= config.maxImages) {
    console.log(`X Maximum image limit (${config.maxImages}) reached`);
    return;
  }

  // Generate new images
  const newImages: FaceImage[] = [];
  const startIndex = existingImages.length + 1;

  for (let i = 0; i < count; i++) {
    if (existingImages.length + newImages.length >= config.maxImages) {
      break;
    }
    newImages.push(generateImage(startIndex + i));
  }

  if (newImages.length === 0) {
    return;
  }

  // Add to existing images
  const allImages = [...existingImages, ...newImages];
  const imagesData = { images: allImages };

  // Save to file
  await fs.writeFile(imagesPath, JSON.stringify(imagesData, null, 2), 'utf-8');

  const timestamp = new Date().toLocaleTimeString();
  console.log(
    `[${timestamp}] OK Added ${newImages.length} new image(s) (Total: ${allImages.length}/${config.maxImages})`
  );
}

/**
 * Start camera simulation.
 */
async function startSimulation(): Promise<void> {
  console.log('=== Camera Simulation Started ===');
  console.log(`Configuration:`);
  console.log(`  Interval: ${config.intervalSeconds} seconds`);
  console.log(`  Max Images: ${config.maxImages}`);
  console.log(`  Burst Mode: ${config.burstMode ? 'Enabled' : 'Disabled'}`);
  if (config.burstMode) {
    console.log(`  Burst Size: ${config.burstSize} images`);
  }
  console.log('\nPress Ctrl+C to stop\n');

  const currentCount = await getCurrentImageCount();
  console.log(`Current images in queue: ${currentCount}\n`);

  // Add images at regular intervals
  const intervalMs = config.intervalSeconds * 1000;

  const interval = setInterval(async () => {
    try {
      const count = config.burstMode ? config.burstSize : 1;
      await addImages(count);
    } catch (error) {
      console.error('Error adding images:', error);
    }
  }, intervalMs);

  // Handle graceful shutdown
  process.on('SIGINT', () => {
    console.log('\n\n=== Camera Simulation Stopped ===');
    clearInterval(interval);
    process.exit(0);
  });

  process.on('SIGTERM', () => {
    console.log('\n\n=== Camera Simulation Stopped ===');
    clearInterval(interval);
    process.exit(0);
  });
}

// Parse command line arguments
const args = process.argv.slice(2);
if (args.includes('--burst')) {
  config.burstMode = true;
}
if (args.includes('--fast')) {
  config.intervalSeconds = 5;
}
if (args.includes('--slow')) {
  config.intervalSeconds = 30;
}

// Start simulation
startSimulation().catch((error) => {
  console.error('Fatal error:', error);
  process.exit(1);
});
