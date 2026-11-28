-- Demostración local opcional, sin usuarios ni cambios a los datos fijos.
-- Puede repetirse sin sobrescribir contenido editado desde el panel.
INSERT INTO post (id, slug, title, excerpt, content_json, content_html, category_id)
VALUES (
    '019afae4-0000-7000-8000-000000000001',
    'bienvenida-a-fuerza-obradorista',
    'Bienvenida a Fuerza Obradorista',
    'Un espacio para compartir noticias y actividades de nuestra comunidad.',
    '{"type":"doc","content":[{"type":"paragraph","content":[{"type":"text","text":"Aquí compartiremos las actividades de nuestra comunidad."}]}]}',
    '<p>Aquí compartiremos las actividades de nuestra comunidad.</p>',
    'cat_noticia'
) ON CONFLICT (id) DO NOTHING;

INSERT INTO album (id, slug, title, description)
VALUES (
    '019afae4-0000-7000-8000-000000000002',
    'encuentro-de-la-comunidad',
    'Encuentro de la comunidad',
    'Álbum de demostración; agrega fotografías antes de publicarlo.'
) ON CONFLICT (id) DO NOTHING;

INSERT INTO social_link (id, platform, label, url)
VALUES (
    '019afae4-0000-7000-8000-000000000003',
    'website',
    'Sitio de demostración',
    'https://example.invalid'
) ON CONFLICT (id) DO NOTHING;
