# Memory Game Project

## Project Goal
To create an engaging, premium-quality Memory Game web application that is easily customizable and features a competitive leaderboard.

## Description
This project is a fully responsive Memory Game built with HTML, CSS, and JavaScript. It features a modern glassmorphism design, smooth 3D animations, a dynamic configuration system for easy theming, and a local leaderboard to track high scores.

# Memory Game Configuration

This guide explains how to customize the Memory Game using the `cards.json` file.

## `cards.json` Structure

The file uses the following structure:

```json
{
  "theme": {
    "background": "linear-gradient(...)",
    "accent": "#ff6b6b"
  },
  "cardBackUrl": "card-back.png",
  "cards": [
    "fa-ghost",
    "..."
  ]
}
```

## Customization Options

### 1. Changing the Theme

You can modify the `theme` object to change the visual appearance:
- **`background`**: Accepts any valid CSS background property (colors, gradients, or images).
- **`accent`**: The primary interaction color (buttons, highlights).

### 2. Changing the Card Back

Update the `cardBackUrl` property to point to an image file or url.
- **Default**: `"card-back.png"` 

### 3. Changing the Card Icons

The `cards` array contains the Font Awesome class names for the card faces. 
- You must provide at least **8 unique icons** for the 4x4 grid.
- You can find more icons at [Font Awesome](https://fontawesome.com/search?o=r&m=free).
- **Example**: To add a user icon, add `"fa-user"` to the list.