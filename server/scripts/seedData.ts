/**
 * Data seeding utility script.
 *
 * Seeds the database with additional test data.
 */

import fs from 'fs/promises';
import path from 'path';
import { FaceImage, ImageStatus } from '@face-recognition-qa/shared';

/**
 * Generate additional test images.
 *
 * @param startIndex - Starting index for image numbering
 * @param count - Number of images to generate
 * @returns Array of images
 */
function generateImages(startIndex: number, count: number): FaceImage[] {
  const images: FaceImage[] = [];
  const baseDate = new Date();

  for (let i = 0; i < count; i++) {
    const imageNumber = String(startIndex + i).padStart(3, '0');
    const createdAt = new Date(baseDate.getTime() + i * 2 * 60 * 1000); // 2 minutes apart

    images.push({
      id: `img-${imageNumber}`,
      fileName: `image${imageNumber}.jpg`,
      imageUrl: `/images/image${imageNumber}.jpg`,
      status: ImageStatus.WAITING,
      assignedTo: null,
      assignedAt: null,
      processedAt: null,
      result: null,
      processedBy: null,
      createdAt: createdAt.toISOString(),
    });
  }

  return images;
}

/**
 * Seed additional data.
 */
async function seedData(): Promise<void> {
  console.log('Starting data seeding...');

  const dataDir = path.join(process.cwd(), 'data');
  const imagesPath = path.join(dataDir, 'images.json');

  // Read existing images
  let existingImages: FaceImage[] = [];
  try {
    const data = await fs.readFile(imagesPath, 'utf-8');
    const parsed = JSON.parse(data);
    existingImages = parsed.images || [];
  } catch (error) {
    console.log('No existing images found, starting fresh');
  }

  // Generate new images
  const startIndex = existingImages.length + 1;
  const newImages = generateImages(startIndex, 10); // Add 10 new images

  // Combine and save
  const allImages = [...existingImages, ...newImages];
  const imagesData = { images: allImages };
  await fs.writeFile(imagesPath, JSON.stringify(imagesData, null, 2), 'utf-8');

  console.log(`OK Added ${newImages.length} new images`);
  console.log(`OK Total images: ${allImages.length}`);
  console.log('\nOK Data seeding completed successfully!');
}

// Run seeding
seedData()
  .then(() => {
    process.exit(0);
  })
  .catch((error) => {
    console.error('Error seeding data:', error);
    process.exit(1);
  });
