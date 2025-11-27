# Animation Assets

This directory contains Lottie animation files for the Kids Learning Adventure game.

## Lottie Animations

Lottie animations are JSON files that contain vector-based animations. They're lightweight and scale perfectly.

### Required Animations

1. **confetti.json** - Confetti celebration animation
   - Duration: 2-3 seconds
   - Usage: Background celebration when completing tasks
   - Free source: [LottieFiles - Confetti](https://lottiefiles.com/search?q=confetti&category=animations)

2. **success.json** - Success checkmark or star animation
   - Duration: 1-2 seconds
   - Usage: Centered success indicator
   - Free source: [LottieFiles - Success](https://lottiefiles.com/search?q=success&category=animations)

3. **stars.json** - Twinkling stars animation
   - Duration: 1-2 seconds (loop)
   - Usage: Star earning animation
   - Free source: [LottieFiles - Stars](https://lottiefiles.com/search?q=stars&category=animations)

4. **loading.json** - Loading spinner
   - Duration: 1 second (loop)
   - Usage: Loading states
   - Free source: [LottieFiles - Loading](https://lottiefiles.com/search?q=loading&category=animations)

### Optional Animations

- **character-dance.json** - Dancing character for celebrations
- **fireworks.json** - Fireworks explosion
- **balloon-pop.json** - Balloon popping animation
- **trophy.json** - Trophy award animation

## How to Get Lottie Animations

### Free Sources

1. **LottieFiles** (https://lottiefiles.com/)
   - Largest library of free Lottie animations
   - Sign up for free account
   - Download as `.json` file
   - Many have Creative Commons licenses

2. **IconScout** (https://iconscout.com/lottie-animations)
   - Free and premium animations
   - High-quality designs

3. **Create Your Own**
   - Use Adobe After Effects with Bodymovin plugin
   - Use LottieFiles Creator (web-based)

## Installation Steps

1. Download Lottie JSON files from LottieFiles
2. Place them in this `assets/animations/` directory
3. Update imports in `CelebrationOverlay.tsx`:
   ```typescript
   source={require('@/assets/animations/confetti.json')}
   ```

## File Specifications

- **Format**: JSON
- **File size**: Keep under 100KB each
- **Optimization**: Use LottieFiles optimizer before adding
- **Colors**: Choose kid-friendly bright colors
- **Style**: Simple, clear animations (not too complex)

## Currently Implemented

The app currently uses:
- ✅ Basic Animated API for celebrations (emoji-based)
- ⏳ Lottie integration prepared (needs animation files)

## Next Steps

1. Visit https://lottiefiles.com/
2. Search for "confetti celebration kids"
3. Download free JSON file
4. Save as `confetti.json` in this directory
5. Repeat for `success.json`
6. Test with `npm start`

## Fallback

If Lottie files are not found, the app will gracefully fall back to:
- Emoji-based celebrations (🎉)
- Simple scale animations
- Text-based success messages

The app is designed to work with or without Lottie files!

---

*For implementation details, see `components/ui/CelebrationOverlay.tsx`*
