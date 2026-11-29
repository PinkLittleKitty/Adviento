import React from 'react';

export type GiftTheme = 'red' | 'burgundy' | 'ivory' | 'rose' | 'gold24';

export interface GiftSpec {
  day: number;
  theme: GiftTheme;
  colSpanDesktop: number;
  rowSpanDesktop: number;
  colDesktop: number;
  rowDesktop: number;
  colSpanMobile: number;
  rowSpanMobile: number;
  colMobile: number;
  rowMobile: number;
}

export const GIFT_GRID_LAYOUT: GiftSpec[] = [
  {
    day: 1, theme: 'red',
    colDesktop: 1, rowDesktop: 1, colSpanDesktop: 2, rowSpanDesktop: 1,
    colMobile: 1, rowMobile: 1, colSpanMobile: 2, rowSpanMobile: 1,
  },
  {
    day: 7, theme: 'ivory',
    colDesktop: 3, rowDesktop: 1, colSpanDesktop: 1, rowSpanDesktop: 1,
    colMobile: 3, rowMobile: 1, colSpanMobile: 1, rowSpanMobile: 1,
  },
  {
    day: 15, theme: 'burgundy',
    colDesktop: 4, rowDesktop: 1, colSpanDesktop: 1, rowSpanDesktop: 1,
    colMobile: 1, rowMobile: 2, colSpanMobile: 1, rowSpanMobile: 1,
  },
  {
    day: 24, theme: 'gold24',
    colDesktop: 5, rowDesktop: 1, colSpanDesktop: 2, rowSpanDesktop: 2,
    colMobile: 2, rowMobile: 2, colSpanMobile: 2, rowSpanMobile: 2,
  },
  {
    day: 22, theme: 'rose',
    colDesktop: 7, rowDesktop: 1, colSpanDesktop: 1, rowSpanDesktop: 1,
    colMobile: 1, rowMobile: 3, colSpanMobile: 1, rowSpanMobile: 1,
  },
  {
    day: 10, theme: 'red',
    colDesktop: 8, rowDesktop: 1, colSpanDesktop: 1, rowSpanDesktop: 1,
    colMobile: 1, rowMobile: 4, colSpanMobile: 1, rowSpanMobile: 1,
  },

  {
    day: 13, theme: 'rose',
    colDesktop: 1, rowDesktop: 2, colSpanDesktop: 1, rowSpanDesktop: 2,
    colMobile: 2, rowMobile: 4, colSpanMobile: 1, rowSpanMobile: 2,
  },
  {
    day: 4, theme: 'ivory',
    colDesktop: 2, rowDesktop: 2, colSpanDesktop: 1, rowSpanDesktop: 1,
    colMobile: 3, rowMobile: 4, colSpanMobile: 1, rowSpanMobile: 1,
  },
  {
    day: 9, theme: 'burgundy',
    colDesktop: 3, rowDesktop: 2, colSpanDesktop: 2, rowSpanDesktop: 1,
    colMobile: 2, rowMobile: 5, colSpanMobile: 2, rowSpanMobile: 1,
  },
  {
    day: 20, theme: 'rose',
    colDesktop: 7, rowDesktop: 2, colSpanDesktop: 1, rowSpanDesktop: 1,
    colMobile: 1, rowMobile: 5, colSpanMobile: 1, rowSpanMobile: 1,
  },
  {
    day: 18, theme: 'ivory',
    colDesktop: 8, rowDesktop: 2, colSpanDesktop: 1, rowSpanDesktop: 1,
    colMobile: 1, rowMobile: 6, colSpanMobile: 1, rowSpanMobile: 1,
  },

  {
    day: 2, theme: 'red',
    colDesktop: 2, rowDesktop: 3, colSpanDesktop: 1, rowSpanDesktop: 1,
    colMobile: 2, rowMobile: 6, colSpanMobile: 1, rowSpanMobile: 1,
  },
  {
    day: 11, theme: 'rose',
    colDesktop: 3, rowDesktop: 3, colSpanDesktop: 2, rowSpanDesktop: 1,
    colMobile: 1, rowMobile: 7, colSpanMobile: 2, rowSpanMobile: 1,
  },
  {
    day: 3, theme: 'burgundy',
    colDesktop: 5, rowDesktop: 3, colSpanDesktop: 1, rowSpanDesktop: 2,
    colMobile: 3, rowMobile: 6, colSpanMobile: 1, rowSpanMobile: 2,
  },
  {
    day: 5, theme: 'rose',
    colDesktop: 6, rowDesktop: 3, colSpanDesktop: 1, rowSpanDesktop: 1,
    colMobile: 3, rowMobile: 8, colSpanMobile: 1, rowSpanMobile: 1,
  },
  {
    day: 16, theme: 'red',
    colDesktop: 7, rowDesktop: 3, colSpanDesktop: 1, rowSpanDesktop: 1,
    colMobile: 1, rowMobile: 8, colSpanMobile: 1, rowSpanMobile: 1,
  },
  {
    day: 23, theme: 'ivory',
    colDesktop: 8, rowDesktop: 3, colSpanDesktop: 1, rowSpanDesktop: 1,
    colMobile: 2, rowMobile: 8, colSpanMobile: 1, rowSpanMobile: 1,
  },

  {
    day: 8, theme: 'ivory',
    colDesktop: 1, rowDesktop: 4, colSpanDesktop: 1, rowSpanDesktop: 1,
    colMobile: 1, rowMobile: 9, colSpanMobile: 1, rowSpanMobile: 1,
  },
  {
    day: 19, theme: 'rose',
    colDesktop: 2, rowDesktop: 4, colSpanDesktop: 1, rowSpanDesktop: 1,
    colMobile: 2, rowMobile: 9, colSpanMobile: 1, rowSpanMobile: 1,
  },
  {
    day: 14, theme: 'burgundy',
    colDesktop: 3, rowDesktop: 4, colSpanDesktop: 1, rowSpanDesktop: 1,
    colMobile: 3, rowMobile: 9, colSpanMobile: 1, rowSpanMobile: 1,
  },
  {
    day: 12, theme: 'red',
    colDesktop: 4, rowDesktop: 4, colSpanDesktop: 1, rowSpanDesktop: 1,
    colMobile: 1, rowMobile: 10, colSpanMobile: 1, rowSpanMobile: 1,
  },
  {
    day: 21, theme: 'burgundy',
    colDesktop: 6, rowDesktop: 4, colSpanDesktop: 1, rowSpanDesktop: 1,
    colMobile: 2, rowMobile: 10, colSpanMobile: 1, rowSpanMobile: 1,
  },
  {
    day: 6, theme: 'red',
    colDesktop: 7, rowDesktop: 4, colSpanDesktop: 1, rowSpanDesktop: 1,
    colMobile: 3, rowMobile: 10, colSpanMobile: 1, rowSpanMobile: 1,
  },
  {
    day: 17, theme: 'ivory',
    colDesktop: 8, rowDesktop: 4, colSpanDesktop: 1, rowSpanDesktop: 1,
    colMobile: 2, rowMobile: 11, colSpanMobile: 2, rowSpanMobile: 1,
  },
];
