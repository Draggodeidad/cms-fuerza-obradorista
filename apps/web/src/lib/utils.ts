import { createCn } from 'cn/config';

const spacing = [
  'xs',
  'sm',
  'md',
  'lg',
  'xl',
  '2xl',
  '3xl',
  '4xl',
  'gutter',
  'page-max',
  'reading-max',
  'sidebar',
  'touch-target',
  'admin-max',
  'form-max',
  'dialog-max',
  'menu-min',
  'calendar-max',
  'control-padding',
];

export const cn = createCn({
  extend: {
    theme: {
      spacing,
      shadow: ['float'],
      ease: ['state-change', 'enter', 'exit', 'sheet'],
    },
    classGroups: {
      'font-size': [
        {
          text: [
            'display-xl',
            'display-lg',
            'display-md',
            'headline-xl',
            'headline-lg',
            'headline-md',
            'headline-sm',
            'kicker',
            'ui-title',
            'ui-section',
            'ui-lg',
            'ui-md',
            'ui-sm',
            'body-lg',
            'body-md',
            'body-sm',
            'label-lg',
            'label-md',
            'label-sm',
            'data',
          ],
        },
      ],
      duration: [{ duration: ['state-change', 'enter', 'exit', 'sheet'] }],
    },
  },
});

export type WithoutChild<T> = 'child' extends keyof T ? Omit<T, 'child'> : T;
export type WithoutChildren<T> = 'children' extends keyof T
  ? Omit<T, 'children'>
  : T;
export type WithoutChildrenOrChild<T> = WithoutChildren<WithoutChild<T>>;
export type WithElementRef<T, U extends HTMLElement = HTMLElement> = T & {
  ref?: U | null;
};
