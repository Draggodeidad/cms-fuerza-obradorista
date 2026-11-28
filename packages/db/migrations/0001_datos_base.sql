-- Datos fijos del portal (D-A9); presentes también sin seed de demostración.
INSERT INTO category (id, slug, name, sort_order) VALUES
    ('cat_noticia',      'noticias',        'Noticia',       1),
    ('cat_comunicado',   'comunicados',     'Comunicado',    2),
    ('cat_actualizacion','actualizaciones', 'Actualización', 3);

INSERT INTO site_settings (id) VALUES (1);
