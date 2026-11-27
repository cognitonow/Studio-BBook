'use client';

export default function myImageLoader({ src, width, quality }) {
  // Previously, this loader tried to use an external service (picsum.photos)
  // and process it through a non-existent local API.
  //
  // Now, we will generate a placeholder image directly using placehold.co.
  // This avoids external dependencies and the 404 errors.
  
  const height = Math.round(width * 0.75); // Maintain a 4:3 aspect ratio
  const randomBgColor = Math.floor(Math.random()*16777215).toString(16);
  const textColor = 'ffffff';

  return `https://placehold.co/${width}x${height}/${randomBgColor}/${textColor}.png?text=Placeholder`;
}
