import tabloidTheme from './tabloidTheme';
import broadsheetTheme from './broadsheetTheme';

// The first theme is the default edition. Theme ids must match EDITIONS in src/lib/edition.js.
export function getThemes() {
  return [tabloidTheme, broadsheetTheme];
}
