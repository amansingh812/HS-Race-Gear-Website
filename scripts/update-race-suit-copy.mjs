/**
 * Update ONLY description + shortDescription for the 33 off-the-rack SFI race suits.
 * Does not touch price, stock, images or anything else (unlike add-off-the-rack-suits.mjs,
 * which resets inventory). Fixes duplicate meta descriptions, thin product text, unsafe
 * class claims (Nitro / Sprint), and removes the unconfirmed "Made in USA" claim.
 *
 * Usage (on the server, uses .env.production):
 *   node scripts/update-race-suit-copy.mjs --dry-run   # show what would change
 *   node scripts/update-race-suit-copy.mjs             # apply
 * Created: 2026-12-06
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

// [slug part, short hook (meta), design paragraph]
const SUITS = [
  ['ace', 'a clean, classic all-rounder for any track', 'The Ace is our no-nonsense all-rounder: a simple, classic design that looks right anywhere from local bracket nights to club track days.'],
  ['alpha', 'our sharpest off-the-rack styling', 'The Alpha sits at the top of our off-the-rack styling, with sharp contrast panels for drivers who want a paddock-ready look without paying custom-suit prices.'],
  ['apex', 'sport-style panels for track days and autocross', 'The Apex uses a sport-style panel layout aimed at autocross and track-day drivers who want a clean, modern look at the wheel.'],
  ['asphalt', 'styled for asphalt short-track racing', 'Styled for asphalt short tracks, the Asphalt is a straightforward suit for local hobby, street stock and entry-level classes that accept SFI 3.2A/1.'],
  ['blast', 'lightweight suit styled for bracket drag racing', 'The Blast is styled for bracket and sportsman drag racing. Its single-layer construction keeps it light on hot days in the staging lanes.'],
  ['carbon', 'carbon-look graphics on a Nomex base', 'The Carbon pairs carbon-fibre-look graphic accents with a single-layer Nomex® base for a tech-inspired look.'],
  ['diamond', 'premium paddock styling at $329', 'The Diamond brings premium paddock styling to our $329 price point, with refined finishing and a classic one-piece cut.'],
  ['dirt', 'styled for weekly dirt-track hobby classes', 'The Dirt is styled for weekly dirt-track racing in entry-level classes, with a simple design that is easy to keep presentable between race nights.'],
  ['elite', 'our most tailored-looking off-the-rack design', 'The Elite is our most tailored-looking off-the-rack design, with clean lines and professional detailing for drivers who want to look sharp in the pits.'],
  ['fusion', 'bold graphics on a classic suit layout', 'The Fusion mixes bold graphics with a classic suit layout, for racers who want to stand out in the pits and on camera.'],
  ['ignite', 'light single-layer suit for sportsman drag', 'The Ignite is a light single-layer suit styled for sportsman and bracket drag racers who want certified protection without bulk.'],
  ['matrix', 'modern, sharp-lined panel design', 'The Matrix features a modern, sharp-lined panel design for drivers who prefer a contemporary look over classic stripes.'],
  ['midget', 'affordable certified suit for oval racing families', 'The Midget is styled for oval racing families, including quarter-midget programs whose rules call for an SFI 3.2A/1 suit.'],
  ['nitro', 'nitro-inspired graphics, SFI 3.2A/1 rated', 'The Nitro is named for its high-energy graphics. It is a single-layer SFI 3.2A/1 suit and is NOT suitable for nitro, Top Fuel, Funny Car or any NHRA class that requires SFI 3.2A/5 or higher.'],
  ['omega', 'refined premium silhouette', 'The Omega rounds out our premium-look tier, with a refined silhouette and understated detailing.'],
  ['one', 'our simplest entry-level certified suit', 'The HS One is our simplest entry-level suit: certified SFI 3.2A/1 Nomex® protection with a clean design, for racers buying their first fire suit.'],
  ['phantom', 'blacked-out, stealthy look', 'The Phantom has a stealthy, blacked-out look for drivers who want an aggressive style without loud graphics.'],
  ['podium', 'sharp lines for racers chasing the podium', 'The Podium is built around sharp lines and refined finishing, for racers who want to look the part when the photos are taken.'],
  ['pro-1', 'the original HS off-the-rack workhorse', 'The Pro 1 is the original HS off-the-rack workhorse, popular with weekend racers who want a dependable certified suit at a fair price.'],
  ['rebel', 'bold, graphic-forward design', 'The Rebel is for racers who want their gear to stand out, with a bold, graphic-forward design.'],
  ['rogue', 'aggressive colour blocking', 'The Rogue uses aggressive colour blocking for drivers who like a strong look from the grandstands.'],
  ['rush', 'ships fast from standard-size stock', 'The Rush is our quick-turnaround pick: standard sizes ship from inventory, so it suits racers who need a certified suit before the next race weekend.'],
  ['sprint', 'sprint-inspired styling, SFI 3.2A/1 rated', 'The Sprint is named for its sprint-car-inspired styling. Note that most sprint car series, including USAC and World of Outlaws, require an SFI 3.2A/5 suit, so check your rules; this single-layer suit is for classes that accept SFI 3.2A/1.'],
  ['stealth', 'subtle, understated dark design', 'The Stealth has a subtle, understated dark design for drivers who prefer a low-key look.'],
  ['strike', 'clean, aerodynamic-look lines', 'The Strike uses clean, aerodynamic-look lines that suit autocross and track-day drivers.'],
  ['super', 'refined step up from the Pro 1', 'The Super is a refined step up from the Pro 1, with premium-look finishing on the same certified single-layer base.'],
  ['titan', 'solid, premium-look construction', 'The Titan pairs a strong, premium look with the same certified single-layer Nomex® base as the rest of the line.'],
  ['track', 'comfortable pick for track days and HPDE', 'The Track is a comfortable pick for track days and HPDE sessions where organisers accept SFI 3.2A/1 (many also require fire-retardant underwear with single-layer suits).'],
  ['turbo', 'high-energy turbo-inspired styling', 'The Turbo has high-energy, turbo-inspired styling over the same certified Nomex® base as the rest of the line.'],
  ['vector', 'sharp angles and technical design', 'The Vector uses sharp angles and a technical design for a contemporary look.'],
  ['velocity', 'lightweight-feel, speed-themed design', 'The Velocity is a speed-themed design with a light single-layer feel.'],
  ['volt', 'bold, high-energy accents', 'The Volt uses bold, high-energy accents for racers who want their suit to match their personality.'],
  ['vortex', 'bold, modern silhouette', 'The Vortex combines aggressive graphics with a bold, modern silhouette.'],
];

const name = s => 'HS ' + s.split('-').map(w => w[0].toUpperCase() + w.slice(1)).join(' ') + ' SFI Race Suit';

const COMMON = (n) => `

Who it's for: SFI 3.2A/1 suits are accepted in many entry-level and sportsman classes, such as NHRA bracket cars running 10.00 ET or slower, SCCA Solo autocross, quarter midgets and many local hobby classes. Always check your series rulebook before you buy. Classes that require SFI 3.2A/5 (most sprint car racing, USAC, World of Outlaws and wheel-to-wheel road racing) need a multi-layer suit; see our custom SFI 3.2A/5 suits from $649.

What you get: the ${n} is made from genuine Nomex® meta-aramid fabric in single-layer construction, certified to SFI 3.2A/1 with the SFI Foundation label sewn into the collar. Standard sizes XS to 3XL, $329 (regularly $599). We recommend fire-retardant underwear with any single-layer suit. Want your own colours, logos or a made-to-measure fit? See our custom race suits.`;

await mongoose.connect(URI);
let changed = 0, missing = [];
for (const [part, hook, design] of SUITS) {
  const slug = `hs-${part}-sfi-race-suit`;
  const n = name(part);
  const shortDescription = `${n}: ${hook}. Off-the-rack SFI 3.2A/1 Nomex®, sizes XS–3XL, $329.`;
  const description = design + COMMON(n);
  const doc = await Product.findOne({ slug }, { _id: 1 }).lean();
  if (!doc) { missing.push(slug); continue; }
  if (shortDescription.length > 158) console.warn('long meta:', slug, shortDescription.length);
  if (DRY) { console.log(`[dry] ${slug}\n  ${shortDescription}`); }
  else { await Product.updateOne({ slug }, { $set: { shortDescription, description } }); }
  changed++;
}
console.log(`${DRY ? 'Would update' : 'Updated'} ${changed} suits.`, missing.length ? `Not found: ${missing.join(', ')}` : '');
await mongoose.disconnect();
