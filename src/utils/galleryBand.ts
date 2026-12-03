/**
 * Free vertical band, in CSS pixels from the top of the canvas, between the pinned gallery
 * heading and the project details panel. The DOM overlay measures it (it knows the real text
 * heights); the 3D scene reads it on phones so the focused card always fits between the two.
 *
 * A plain mutable object on purpose: Drei renders <Scroll html> in a separate React root, but
 * both roots share this module, and the scene reads it every frame without re-rendering.
 */
export const galleryBand = {
  top: 0,
  bottom: 0,
  measured: false,
};
