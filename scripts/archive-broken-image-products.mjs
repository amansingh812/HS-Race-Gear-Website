/**
 * Hide the 6 apparel products whose Cloudinary photos return 401 (SEO audit 16 Dec 2026).
 * Sets status 'archived' (page 404s, drops out of shop + sitemap). Nothing is deleted.
 *   node scripts/archive-broken-image-products.mjs --dry-run
 *   node scripts/archive-broken-image-products.mjs
 *   node scripts/archive-broken-image-products.mjs --restore   # after new photos are uploaded
 */
import mongoose from 'mongoose';
import dotenv from 'dotenv';
import fs from 'fs';
dotenv.config({ path: fs.existsSync('.env.production') ? '.env.production' : '.env.local' });
const DRY = process.argv.includes('--dry-run');
const RESTORE = process.argv.includes('--restore');
const SLUGS = [
  'crimson-shadow-sublimated-motorsport-crew-hoodie',
  'thunder-grid-sublimated-motorsport-crew-hoodie',
  'venom-strike-sublimated-motorsport-crew-hoodie',
  'pink-slash-sublimated-motorsport-performance-tee',
  'red-spear-sublimated-motorsport-performance-tee-1773861429296',
  'wild-brush-sublimated-motorsport-performance-tee',
];
const Product = mongoose.model('Product', new mongoose.Schema({}, { strict: false }), 'products');
await mongoose.connect(process.env.MONGODB_URI);
const to = RESTORE ? 'active' : 'archived';
for (const slug of SLUGS) {
  const p = await Product.findOne({ slug });
  if (!p) { console.log('not found', slug); continue; }
  console.log(`${DRY ? '[dry] ' : ''}${slug}: ${p.get('status')} -> ${to}`);
  if (!DRY) await Product.updateOne({ slug }, { $set: { status: to } });
}
await mongoose.disconnect();
