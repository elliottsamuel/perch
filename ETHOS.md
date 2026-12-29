# The Perch design ethos

*A living document. Every screen we design gets checked against it, and we change it whenever we learn something new.*

## Who we're designing for

Someone caring for a person they love through serious illness, or healing themselves. They're short on time and energy, and their attention is already spoken for. They might be anxious, grieving, guilty, numb or exhausted, and often several of these at once.

They're probably holding their phone one-handed, in a hospital hallway, a parked car, or a dark bedroom at 2am. They'll be interrupted. They may be crying.

**Perch should feel like a breath of fresh air: the one thing on their phone that asks nothing of them.**

## The core question

> **What is the mental load of this screen?**

Each element has to earn its place. If it doesn't clearly help this person, right now, it goes.

## Principles

1. **One thing at a time.** A screen has one purpose and asks for at most one decision. Where possible it asks for none, and offers a good default.
2. **Nothing to keep up with.** No streaks, badges, scores, unread counts, red dots or "you missed a day." Perch never adds to the list of things they're failing at.
3. **Readable when depleted.** Use large type, warm contrast, short lines and plain words. Cut every sentence in half, then ask whether it's needed at all.
4. **Pick it up, put it down.** Value in under ten seconds. Any screen can be left mid-way and nothing is lost. Coming back never feels like starting over.
5. **Made for one thumb and a shaking hand.** Big targets. Primary actions sit within reach at the bottom. Nothing depends on precision or memory.
6. **Gentle motion, no surprises.** Every change transitions. Nothing pops, jumps or flashes. Motion is slow, soft and meaningful, and stops entirely for anyone who asks their device for reduced motion.
7. **A person, not a product.** Real voices from real caregivers. Copy sounds like a wise friend sitting beside them, never like a system, a clinic or a marketer.
8. **Quiet by default.** No notifications they didn't ask for. No upsells, no pressure, no urgency.
9. **Honest, always.** Examples are labeled as examples. Privacy is explained in one plain sentence. We never pretend something is working when it isn't.
10. **Room to feel.** White space is a feature. Empty states are calm, never apologetic. There's always a way out and a way back.

## The screen review: questions to ask of every design

**Purpose**
- What is the one thing this screen is for? Can I say it in five words?
- Would someone in a hospital hallway, at 2am, one-handed, understand it in three seconds?

**Load**
- How many decisions does it ask for? Can it be one? Can it be zero?
- How many words are on it? Could it be half?
- For each element: what does it add, for whom, right now? What happens if we remove it?
- Is anything here asking them to remember, compare, or keep track?

**Feeling**
- Does anything create obligation, guilt, comparison or urgency?
- How should they feel when they put the phone down? Does this screen move them toward that?
- Does it sound like a person who cares?

**Safety**
- If they're interrupted right now, do they lose anything?
- Does every change of state transition gently?
- Is there always a clear, calm way back?

## The levers

These are the dials we turn when a design feels heavy.

| Lever | Lighter | Heavier |
| --- | --- | --- |
| Choices | One clear default | Menus, filters, settings |
| Words | A sentence | A paragraph |
| Density | One idea per screen | Lists, grids, dashboards |
| Type | Large, generous line height | Small, tight |
| Color | Warm, low-contrast ground, one accent | Many colors competing |
| Motion | Slow fades and drifts | Snaps, bounces, spinners |
| Chrome | Content first, controls recede | Bars, badges, icons everywhere |
| Voice | A friend, in plain words | A system, in jargon |
| Time | Moments (under a minute) | Sessions, setup, onboarding |

## What we're learning from

- **Calm and Headspace:** the slowness, and the permission to do nothing.
- **Finch and How We Feel:** emotional check-ins that don't feel clinical.
- **Apple Journal and Day One:** writing that feels private and safe.
- **Gentler Streak:** health tracking that refuses to shame.
- **Handwritten letters and field guides:** the intimacy of one voice speaking directly to you.

## Decisions log

- **Dec 2026:** MVP is Birdsong only, with advice from other caregivers. The Nest and Branches stay visible as calm "coming soon" pages, so people know what's ahead.
- **Dec 2026:** The new-or-experienced question moved out of the Birdsong screen and into Settings. It's asked once at the start, and no one should have to keep making that choice.
- **Dec 2026:** We're exploring three visual directions side by side (Letters, Dusk, Field guide) before committing to one.

## Page guidelines (v1.19)

Every screen follows the same order, so the eye always knows where to go:

1. **One mark.** A single small illustration or icon, never more than one.
2. **One name.** The biggest type on the page, and only one thing is that big.
3. **One promise.** A single sentence, in the serif, quieter than the name.
4. **At most three short lines.** Each under about six words. No paragraphs.
5. **One action.** One field or one button, with a one-line label above it.

Spacing: generous and consistent — roughly 8px between a label and what it labels, 24–30px between groups, and a hairline only where a group changes. If a screen needs more text than this, it needs a second screen, not smaller type.

Each design changes only the surface (paper, night sky, glass), never the order.

**The style guide at `style/index.html` (https://app.my-perch.com/style/) is the single source of truth for logo, color, type, components, layout and voice. Every Perch page (app, website, surveys) follows it.**

## Brand (from the Perch Bird Mark design brief, Sept 2026 — use these going forward)

Minimal and sleek, warm but not whimsical: "This will be seen by parents in hospitals." White or linen ground, sage as the one main color, lots of space.

| Token | Hex | Use |
|---|---|---|
| Sage | `#7B9E8A` | Primary brand color: wordmark, bird mark, accents |
| Deep sage | `#2F4938` | Buttons and text-on-white where sage is too light (from my-perch.com) |
| Warm gold | `#C4A96A` | Accent only, sparingly |
| Near-black | `#1a1a18` | Text |
| Linen | `#F6F1E8` | Background, soft panels |
| White | `#FFFFFF` | Background, reversed marks |
| Body | `#53534E` | Body text (from my-perch.com) |
| Hairline | `#E2E5E3` | Lines and borders (from my-perch.com) |

Wordmark: "Perch" in Cormorant Garamond Semibold Italic, near-black or sage. It leads; the bird mark is secondary.
Bird mark: small bird perching, facing right, sage fill, small round eye, settled posture, subtle tail, short beak. Works sage on white, sage on linen, white on sage, near-black on white.
Type for pages: Newsreader (headings) and Public Sans (text), as on my-perch.com.
