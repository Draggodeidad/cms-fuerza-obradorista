import { shellText as text } from '@fo/shared/ui-text/shell';

export const navigation = [
  {
    label: text.home,
    route: '/admin/(session)/(panel)/(gated)',
    admin: false,
  },
  {
    label: text.posts,
    route: '/admin/(session)/(panel)/(gated)/notas',
    admin: false,
  },
  {
    label: text.gallery,
    route: '/admin/(session)/(panel)/(gated)/galeria',
    admin: false,
  },
  {
    label: text.media,
    route: '/admin/(session)/(panel)/(gated)/medios',
    admin: false,
  },
  {
    label: text.social,
    route: '/admin/(session)/(panel)/(gated)/(solo-admin)/redes',
    admin: true,
  },
  {
    label: text.site,
    route: '/admin/(session)/(panel)/(gated)/(solo-admin)/sitio',
    admin: true,
  },
  {
    label: text.users,
    route: '/admin/(session)/(panel)/(gated)/(solo-admin)/usuarios',
    admin: true,
  },
  {
    label: text.audit,
    route: '/admin/(session)/(panel)/(gated)/(solo-admin)/bitacora',
    admin: true,
  },
  {
    label: text.account,
    route: '/admin/(session)/(panel)/cuenta',
    admin: false,
  },
] as const;
