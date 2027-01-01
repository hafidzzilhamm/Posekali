# Project: Online Photobooth Studio

## 1. Project Overview

Build a modern, premium, browser-based online photobooth application.

Working brand name: [NAMA BRAND]

The application allows users to capture photos directly using their device camera or upload photos from their gallery.

Users can customize their photos using different photobooth styles, frames, layouts, filters, stickers, typography, backgrounds, and other creative tools.

The application must be fully functional, responsive, and optimized for desktop and mobile devices.

This project should feel like a real creative SaaS product, not a basic CRUD application or a static UI prototype.

## 2. Main Objectives

- Build a premium photobooth web application.
- Provide a smooth camera capture experience.
- Support gallery photo uploads.
- Offer multiple photobooth styles.
- Provide a flexible photo customization editor.
- Support high-quality photo exports.
- Support guest users and registered accounts.
- Allow registered users to save and manage projects.
- Create a responsive experience for phones, tablets, and desktops.

## 3. Technology Stack

Use the following technologies:

Frontend:

- Next.js
- React
- TypeScript
- Tailwind CSS
- shadcn/ui
- Lucide Icons
- Framer Motion

Photo Editing:

- HTML Canvas API
- Fabric.js or another suitable canvas library
- Browser MediaDevices API
- Canvas-based image processing

State Management:

- Zustand

Backend and Database:

- Supabase
- PostgreSQL
- Supabase Authentication
- Supabase Storage

Development:

- npm
- ESLint
- Git

Choose stable, compatible package versions.

Do not introduce unnecessary dependencies.

## 4. Visual Design System

The entire application must use Glassmorphism as its primary visual identity.

Design characteristics:

- Translucent glass panels.
- Background blur effects.
- Soft gradient backgrounds.
- Subtle transparent borders.
- Smooth shadows.
- Rounded corners.
- Modern typography.
- Floating interface elements.
- Smooth micro-interactions.

Color direction:

- Soft lavender.
- Baby blue.
- Pastel pink.
- White.
- Neutral gray.
- Dark navy for text.

Do not make the interface excessively colorful or visually crowded.

Maintain good contrast and readability.

Use glass effects selectively. The photo editing workspace must remain comfortable to use.

Typography:

- Use Inter or another modern sans-serif font.

Icons:

- Use Lucide Icons consistently.

Animations:

- Use Framer Motion for page transitions, dialogs, hover effects, and micro-interactions.
- Keep animations smooth and lightweight.

Support both light and dark themes if practical.

## 5. Photobooth Styles

Provide six primary photobooth styles.

Modern Minimalist

- Clean white and black frames.
- Minimal typography.
- Thin borders.
- Simple layouts.
- Elegant compositions.

Fun

- Bright colors.
- Cute stickers.
- Doodles.
- Playful typography.
- Decorative elements.

Retro

- Vintage film aesthetics.
- Warm colors.
- Film grain.
- Analog camera effects.
- Classic date stamps.

Y2K

- Metallic elements.
- Chrome decorations.
- Holographic gradients.
- Futuristic typography.
- Pink, blue, and silver accents.

Korean

- Korean four-cut layouts.
- Soft pastel frames.
- Minimal decorations.
- Cute typography.
- Clean photo compositions.

Custom Mix

- Allow users to combine elements from different styles.
- Allow users to customize frame colors and decorations.

Each style should have its own frame collection and visual identity.

## 6. Main Application Features

### A. Landing Page

Create a premium marketing landing page.

Sections:

- Hero section.
- Product preview.
- How it works.
- Photobooth style showcase.
- Feature highlights.
- Call to action.
- Footer.

Primary CTA:
"Start Your Photobooth"

Users should be able to start without creating an account.

### B. Authentication

Support:

- Register.
- Login.
- Logout.
- Forgot password.
- User profile.

Provide guest mode.

Registered users can save projects and access them later.

Guest users can use the core photobooth features without registration.

### C. Camera Studio

Implement real camera functionality.

Features:

- Request camera permission.
- Live camera preview.
- Front and rear camera selection when supported.
- Camera switching.
- Mirror mode.
- Countdown timer.
- Capture photo.
- Retake photo.
- Multiple photo sessions.
- Camera error handling.

Countdown options:

- 3 seconds.
- 5 seconds.
- 10 seconds.

Allow users to select the number of shots.

### D. Gallery Upload

Allow users to upload photos from their device.

Features:

- Multiple image uploads.
- Drag and drop.
- Image preview.
- Remove uploaded photos.
- Reorder photos.
- Replace photos.
- Crop and rotate.

Validate supported image formats and file sizes.

### E. Photobooth Layout

Support multiple layouts:

- 2-photo layout.
- 3-photo layout.
- 4-photo vertical strip.
- 4-photo grid.
- 6-photo layout.
- 8-photo collage.

Layouts must be customizable.

### F. Photo Editor

Create a functional photo editing workspace.

Tools:

1. Frame customization.
2. Background customization.
3. Filter selection.
4. Brightness adjustment.
5. Contrast adjustment.
6. Saturation adjustment.
7. Temperature adjustment.
8. Crop.
9. Rotate.
10. Flip.
11. Text insertion.
12. Font selection.
13. Text color.
14. Text size.
15. Text positioning.
16. Sticker library.
17. Decorative elements.
18. Date stamp.
19. Border customization.

Provide:

- Undo.
- Redo.
- Reset changes.
- Live preview.
- Object selection.
- Object deletion.
- Layer ordering.

Changes must be reflected in the actual export output.

### G. Export Studio

Support:

- PNG export.
- JPEG export.
- High-resolution export.
- Photo strip export.
- Collage export.
- Print-friendly layout.

Provide a preview before downloading.

Ensure exported images preserve the selected layout, frame, text, stickers, and filters.

### H. Project Management

For registered users:

- Create projects.
- Save projects.
- Rename projects.
- Delete projects.
- Reopen projects.
- Continue editing.
- View project history where practical.

Use Supabase for persistent storage.

### I. Additional Creative Features

Prepare architecture for:

- Random theme generator.
- Random pose suggestions.
- Custom frame creator.
- QR-based photo sharing.
- Presentation preview.
- Favorite frames.
- Recently used styles.

Implement these after core functionality is stable.

## 7. Application Pages

Create the following pages:

/
Landing page.

/studio
Main photobooth studio.

/studio/camera
Camera capture interface.

/studio/editor
Photo editing workspace.

/templates
Frame and template collection.

/dashboard
Registered user dashboard.

/projects
Saved user projects.

/settings
Account and application settings.

/login
Login.

/register
Registration.

Guest users must be able to access the main studio without authentication.

Protect account-specific routes.

## 8. Responsive Design

Desktop:

- Spacious editing workspace.
- Left toolbar.
- Central photo preview.
- Right customization panel.
- Top navigation.

Tablet:

- Adaptive editor layout.
- Collapsible panels.

Mobile:

- Touch-friendly controls.
- Camera-first interface.
- Bottom toolbar.
- Responsive editor panels.
- No horizontal overflow.
- Comfortable photo preview.

Do not simply scale down desktop layouts.

## 9. Architecture and Code Quality

Requirements:

- Use reusable React components.
- Separate business logic from UI components.
- Use TypeScript types properly.
- Avoid giant components.
- Keep files organized by feature.
- Use clean naming conventions.
- Handle errors gracefully.
- Validate user inputs.
- Avoid unnecessary re-renders.
- Optimize image processing.
- Avoid storing large image files directly in database rows.

Use local browser state or IndexedDB for temporary guest projects where appropriate.

Use Supabase Storage for persistent user projects and uploaded assets.

Keep Supabase credentials in environment variables.

Provide ".env.example".

Never expose secret keys in client-side code.

## 10. Performance and Privacy

- Lazy load heavy components.
- Optimize image processing.
- Avoid unnecessary image uploads.
- Release camera MediaStream tracks when leaving the camera page.
- Request camera permission only when needed.
- Handle unsupported browser APIs.
- Provide clear camera permission instructions.
- Process guest photos locally whenever possible.
- Do not upload user photos without explicit user action.

## 11. Development Rules

IMPORTANT:

1. Read this file before starting development.
2. Inspect the existing project before modifying files.
3. Do not overwrite existing working functionality without a reason.
4. Build real functionality, not decorative buttons.
5. Do not use fake camera previews.
6. Do not use placeholder interactions for core features.
7. Keep the interface consistent.
8. Test features after implementation.
9. Fix TypeScript and build errors.
10. Maintain mobile responsiveness.
11. Explain important architectural decisions.
12. Update documentation when architecture changes.

## 12. Development Priorities

Follow this order:

Phase 1:

- Project setup.
- Design system.
- Landing page.
- Authentication.
- Dashboard.

Phase 2:

- Camera studio.
- Gallery upload.
- Capture workflow.
- Photo layouts.

Phase 3:

- Photo editor.
- Frames.
- Filters.
- Stickers.
- Typography.
- Background customization.

Phase 4:

- Export system.
- Project saving.
- Supabase integration.
- User dashboard.

Phase 5:

- Advanced features.
- Performance optimization.
- Responsive refinement.
- Testing.
- Deployment.

Do not attempt to implement every feature in one step.

## 13. Final Product Standard

The final product should:

- Look like a professional creative SaaS platform.
- Work on desktop and mobile.
- Capture real photos.
- Support gallery uploads.
- Provide genuinely functional editing tools.
- Export high-quality images.
- Allow users to customize photobooth styles.
- Support guest and registered users.
- Have clean architecture.
- Be ready for GitHub and public deployment.

Always prioritize functionality, usability, visual consistency, and code quality.
