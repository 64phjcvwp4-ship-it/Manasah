import type { SoapBubbleMaterialProps } from './use-soap-bubble';

/**
 * Restrained satin-glass soap bubble tuning harmonized with the calm
 * editorial mist-stone palette: whisper of iridescence, gentle edge
 * reflection, slow drift, and minimal press wobble.
 */
export const SUBTLE_LIGHT_BUBBLE: SoapBubbleMaterialProps = {
  environment: 'soft',
  glass: 0.85,
  bevel: 10,
  iridescence: 0.48,
  oilOpacity: 0.36,
  dispersion: 0.25,
  reflectivity: 0.72,
  mirage: 0.3,
  glintIntensity: 0.45,
  windowIntensity: 0.55,
  wobble: 0.16,
  speed: 0.35,
};

export const SUBTLE_DARK_BUBBLE: SoapBubbleMaterialProps = {
  environment: 'studio',
  glass: 0.88,
  bevel: 10,
  iridescence: 0.55,
  oilOpacity: 0.42,
  dispersion: 0.28,
  reflectivity: 0.82,
  mirage: 0.32,
  glintIntensity: 0.5,
  windowIntensity: 0.6,
  wobble: 0.16,
  speed: 0.35,
};
