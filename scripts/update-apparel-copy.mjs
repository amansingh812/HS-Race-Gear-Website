/**
 * Unique description + shortDescription for the HS crew shirts & hoodies (Google listed most of
 * them as "Discovered/Crawled - currently not indexed" because the copy was near-identical).
 * Touches ONLY description + shortDescription. Also deletes the test product
 * `hs-race-crew-hoodie-test` (approved by the owner, 2026-12-15).
 *
 *   node scripts/update-apparel-copy.mjs --dry-run
 *   node scripts/update-apparel-copy.mjs
 */
import mongoose from 'mongoose';
import dotenv from 'dotenv';
import fs from 'fs';

dotenv.config({ path: fs.existsSync('.env.production') ? '.env.production' : '.env.local' });
const URI = process.env.MONGODB_URI;
if (!URI) { console.error('MONGODB_URI not set'); process.exit(1); }
const DRY = process.argv.includes('--dry-run');
const Product = mongoose.models.Product ||
  mongoose.model('Product', new mongoose.Schema({}, { strict: false }), 'products');

// design -> who it suits (used in both shirt and hoodie copy)
const DESIGNS = {
  ace: 'a clean, classic look that matches almost any team livery',
  apex: 'a sharp, modern look for road-racing, autocross and track-day crews',
  attack: 'an aggressive, high-contrast look for crews who want to be seen',
  downforce: 'an aero-inspired design for road-course and time-attack teams',
  draft: 'a speedway-inspired design for oval and stock-car crews',
  dragster: 'a drag-strip design for bracket, sportsman and pro-mod crews',
  elite: 'a refined, professional look for sponsor days and the hospitality tent',
  endurance: 'an endurance-racing theme for long race weekends and multi-driver teams',
  highline: 'a dirt-track theme for crews who run the cushion and the high line',
  legacy: 'a heritage look for family race teams and long-running programs',
  monster: 'a loud, bold design for crews who like big graphics',
  outlaw: 'an outlaw-racing theme for sprint car and late model crews',
  patriot: 'a stars-and-stripes theme for American race teams',
  pitroad: 'a pit-lane theme for the crew members who go over the wall',
  race: 'a straightforward racing design that works for any crew',
  redline: 'a high-revving, red-accented design',
  redtide: 'a bold red colourway for teams that run red',
  royal: 'a deep royal-blue look for teams that run blue',
  rush: 'a fast-shipping, easy pick when the crew needs shirts before race day',
  super: 'a step-up design with premium-look detailing',
  velocity: 'a speed-themed design with flowing graphics',
  winged: 'a winged design popular with sprint car and midget crews',
};
const SHIRT = (n, d) => ({
  short: `HS ${n} sublimated crew shirt: ${d}. Breathable performance poly, $29.99, team names and sponsor logos printed in for bulk orders.`,
  long: `The HS ${n} crew shirt is ${d}. The design is dye-sublimated into the fabric rather than printed on top, so the colours do not crack, peel or fade after a season of pit-lane washing.\n\nIt is cut from breathable performance polyester that wicks sweat on hot race days. Like every HS crew shirt, it can be customised with your team name, car number and sponsor logos when you order for the whole crew, so the team matches your driver's suit.\n\nCrew shirts are team apparel, not fire-protective gear: they are not SFI or Nomex rated and are not for anyone in the car. For driver protection, see our SFI-certified custom race suits.`,
});
const HOODIE = (n, d) => ({
  short: `HS ${n} sublimated crew hoodie: ${d}. Fleece-backed poly blend for cold mornings in the pits, $64.99, team and sponsor branding available.`,
  long: `The HS ${n} crew hoodie is ${d}. It is built for early mornings, night races and late-season events, with a soft fleece-backed poly blend and the full design dye-sublimated into the fabric so it stays sharp wash after wash.\n\nOrder it for the whole crew with your team name, car number and sponsor logos printed in, and pair it with the matching HS ${n} crew shirt where available.\n\nThis is team apparel, not fire-protective gear: it is not SFI or Nomex rated and should not be worn in the car. For driver protection, see our SFI-certified custom race suits.`,
});

await mongoose.connect(URI);
let n = 0;
for (const [key, desc] of Object.entries(DESIGNS)) {
  const name = key === 'pitroad' ? 'Pitroad' : key[0].toUpperCase() + key.slice(1);
  for (const [type, tpl] of [['shirt', SHIRT], ['hoodie', HOODIE]]) {
    const slug = `hs-${key}-crew-${type}`;
    const p = await Product.findOne({ slug });
    if (!p) continue;
    const c = tpl(name, desc);
    console.log(`${DRY ? '[dry] ' : ''}${slug}: ${c.short.length} chars`);
    if (!DRY) await Product.updateOne({ slug }, { $set: { description: c.long, shortDescription: c.short } });
    n++;
  }
}
const test = await Product.findOne({ slug: 'hs-race-crew-hoodie-test' });
console.log(test ? `${DRY ? '[dry] would delete' : 'deleted'} hs-race-crew-hoodie-test (${test._id})` : 'test product not found');
if (test && !DRY) await Product.deleteOne({ _id: test._id });
console.log(`${n} apparel products ${DRY ? 'would be ' : ''}updated`);
await mongoose.disconnect();
