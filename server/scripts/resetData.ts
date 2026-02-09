/**
 * Data reset utility script.
 *
 * Resets all data files to their initial state.
 */

import fs from 'fs/promises';
import path from 'path';
import { FaceImage, User, ImageStatus } from '@face-recognition-qa/shared';

/**
 * Initial users data.
 */
const initialUsers: User[] = [
  {
    id: 'user-1',
    username: 'david',
    displayName: 'David Cohen',
    password: '1234',
    role: 'user',
    createdAt: '2026-01-01T00:00:00.000Z',
    lastLoginAt: null,
  },
  {
    id: 'user-2',
    username: 'sarah',
    displayName: 'Sarah Levi',
    password: '1234',
    role: 'user',
    createdAt: '2026-01-01T00:00:00.000Z',
    lastLoginAt: null,
  },
  {
    id: 'user-3',
    username: 'admin',
    displayName: 'System Administrator',
    password: 'admin',
    role: 'admin',
    createdAt: '2026-01-01T00:00:00.000Z',
    lastLoginAt: null,
  },
];

/**
 * Generate initial images data.
 *
 * @param count - Number of images to generate
 * @returns Array of images
 */
function generateInitialImages(count: number): FaceImage[] {
  const images: FaceImage[] = [];
  const baseDate = new Date('2026-02-01T10:00:00.000Z');

  for (let i = 1; i <= count; i++) {
    const imageNumber = String(i).padStart(3, '0');
    const createdAt = new Date(baseDate.getTime() + (i - 1) * 5 * 60 * 1000); // 5 minutes apart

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
 * Reset data files.
 */
async function resetData(): Promise<void> {
  console.log('Starting data reset...');

  const dataDir = path.join(process.cwd(), 'data');

  // Ensure data directory exists
  try {
    await fs.access(dataDir);
  } catch {
    console.log('Creating data directory...');
    await fs.mkdir(dataDir, { recursive: true });
  }

  // Reset users.json
  const usersPath = path.join(dataDir, 'users.json');
  const usersData = { users: initialUsers };
  await fs.writeFile(usersPath, JSON.stringify(usersData, null, 2), 'utf-8');
  console.log(`OK Reset users.json (${initialUsers.length} users)`);

  // Reset images.json
  const imagesPath = path.join(dataDir, 'images.json');
  const initialImages = generateInitialImages(20);
  const imagesData = { images: initialImages };
  await fs.writeFile(imagesPath, JSON.stringify(imagesData, null, 2), 'utf-8');
  console.log(`OK Reset images.json (${initialImages.length} images)`);

  console.log('\nOK Data reset completed successfully!');
  console.log('\nInitial credentials:');
  console.log('  User 1: username=david, password=1234');
  console.log('  User 2: username=sarah, password=1234');
  console.log('  Admin:  username=admin, password=admin');
}

// Run reset
resetData()
  .then(() => {
    process.exit(0);
  })
  .catch((error) => {
    console.error('Error resetting data:', error);
    process.exit(1);
  });
