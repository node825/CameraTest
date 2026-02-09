# Placeholder Images

This directory should contain 20 placeholder face images for the QA system.

## Required Images

The system expects 20 images with the following naming convention:
- `face_001.jpg` through `face_020.jpg`

## Image Specifications

- **Format**: JPG, PNG, or WebP
- **Dimensions**: Recommended 400x400px to 800x800px
- **Content**: Face photographs for recognition testing
- **Naming**: Sequential numbering from 001 to 020

## For Development

During development, you can use placeholder image services like:
- `https://via.placeholder.com/400x400?text=Face+001`
- `https://i.pravatar.cc/400?img=1`

The `server/data/images.json` file references these images by their URLs.

## Production

In a production environment, replace these with actual face photographs that match the person records in the database.
