-- =============================================================================
--  Fuerza Obradorista — Portal Web Institucional Autoadministrable
--  Esquema de base de datos de referencia · Cloudflare D1 (SQLite)
-- =============================================================================
--
--  Este archivo es el DISEÑO DE REFERENCIA de la base de datos.
--  La fuente de verdad durante el desarrollo será el esquema de Drizzle
--  (packages/db/src/schema/*.ts) y las migraciones generadas con drizzle-kit.
--  Este SQL y el esquema de Drizzle deben mantenerse equivalentes.
--
--  Convenciones
--  ------------
--  * Nombres de tablas y columnas en inglés, snake_case, tablas en singular.
--  * IDs: TEXT. Las tablas propias usan UUID v7 (ordenable por tiempo) generado
--    en la aplicación. Las tablas de Better Auth usan los IDs que genera la librería.
--  * Fechas: INTEGER con milisegundos Unix (Drizzle: mode 'timestamp_ms').
--    El DEFAULT es solo una red de seguridad: la app siempre envía el valor.
--    updated_at lo actualiza la app ($onUpdate en Drizzle), no hay triggers.
--  * Booleanos: INTEGER 0/1 con CHECK.
--  * Enums: TEXT con CHECK (validados también con Zod en packages/shared).
--  * D1 aplica las llaves foráneas por defecto (equivale a PRAGMA foreign_keys = ON).
--  * Contenido enriquecido: se guarda el JSON de Tiptap (fuente editable) y el HTML
--    ya saneado y renderizado en el servidor (para servir rápido al público).
--
--  Orden: 1) Autenticación (Better Auth)  2) Medios  3) Notas
--         4) Galería  5) Redes sociales  6) Configuración del sitio
--         7) Auditoría  8) Datos iniciales
-- =============================================================================


-- =============================================================================
-- 1. AUTENTICACIÓN — tablas requeridas por Better Auth (+ plugin admin)
-- -----------------------------------------------------------------------------
-- IMPORTANTE: antes de la primera migración, generar el esquema oficial con
-- `npx @better-auth/cli generate` y confirmar que coincide con esto. Si una
-- versión de Better Auth pide columnas nuevas, manda lo que diga la librería.
-- =============================================================================

CREATE TABLE user (
    id              TEXT    PRIMARY KEY NOT NULL,
    name            TEXT    NOT NULL,
    email           TEXT    NOT NULL UNIQUE COLLATE NOCASE,
    email_verified  INTEGER NOT NULL DEFAULT 0 CHECK (email_verified IN (0, 1)),
    image           TEXT,
    -- Plugin admin de Better Auth
    role            TEXT    NOT NULL DEFAULT 'editor' CHECK (role IN ('admin', 'editor')),
    banned          INTEGER NOT NULL DEFAULT 0 CHECK (banned IN (0, 1)),
    ban_reason      TEXT,
    ban_expires     INTEGER,
    -- Plugin twoFactor (recomendado para cuentas admin)
    two_factor_enabled INTEGER NOT NULL DEFAULT 0 CHECK (two_factor_enabled IN (0, 1)),
    must_change_password INTEGER NOT NULL DEFAULT 0 CHECK (must_change_password IN (0, 1)),
    created_at      INTEGER NOT NULL DEFAULT (CAST(strftime('%s', 'now') AS INTEGER) * 1000),
    updated_at      INTEGER NOT NULL DEFAULT (CAST(strftime('%s', 'now') AS INTEGER) * 1000)
);

CREATE TABLE session (
    id               TEXT    PRIMARY KEY NOT NULL,
    user_id          TEXT    NOT NULL REFERENCES user (id) ON DELETE CASCADE,
    token            TEXT    NOT NULL UNIQUE,
    expires_at       INTEGER NOT NULL,
    ip_address       TEXT,
    user_agent       TEXT,
    impersonated_by  TEXT    REFERENCES user (id) ON DELETE SET NULL,  -- plugin admin
    created_at       INTEGER NOT NULL DEFAULT (CAST(strftime('%s', 'now') AS INTEGER) * 1000),
    updated_at       INTEGER NOT NULL DEFAULT (CAST(strftime('%s', 'now') AS INTEGER) * 1000)
);
CREATE INDEX idx_session_user_id ON session (user_id);

CREATE TABLE account (
    id                        TEXT    PRIMARY KEY NOT NULL,
    user_id                   TEXT    NOT NULL REFERENCES user (id) ON DELETE CASCADE,
    account_id                TEXT    NOT NULL,
    provider_id               TEXT    NOT NULL,           -- 'credential' para email+password
    access_token              TEXT,
    refresh_token             TEXT,
    id_token                  TEXT,
    access_token_expires_at   INTEGER,
    refresh_token_expires_at  INTEGER,
    scope                     TEXT,
    password                  TEXT,                       -- hash (nunca texto plano)
    created_at                INTEGER NOT NULL DEFAULT (CAST(strftime('%s', 'now') AS INTEGER) * 1000),
    updated_at                INTEGER NOT NULL DEFAULT (CAST(strftime('%s', 'now') AS INTEGER) * 1000)
);
CREATE INDEX idx_account_user_id ON account (user_id);
CREATE UNIQUE INDEX uq_account_provider ON account (provider_id, account_id);

CREATE TABLE verification (
    id          TEXT    PRIMARY KEY NOT NULL,
    identifier  TEXT    NOT NULL,
    value       TEXT    NOT NULL,
    expires_at  INTEGER NOT NULL,
    created_at  INTEGER NOT NULL DEFAULT (CAST(strftime('%s', 'now') AS INTEGER) * 1000),
    updated_at  INTEGER NOT NULL DEFAULT (CAST(strftime('%s', 'now') AS INTEGER) * 1000)
);
CREATE INDEX idx_verification_identifier ON verification (identifier);

-- Plugin twoFactor de Better Auth (TOTP + códigos de respaldo)
CREATE TABLE two_factor (
    id            TEXT PRIMARY KEY NOT NULL,
    user_id       TEXT NOT NULL REFERENCES user (id) ON DELETE CASCADE,
    secret        TEXT NOT NULL,
    backup_codes  TEXT NOT NULL,
    verified INTEGER DEFAULT 1,
    failed_verification_count INTEGER DEFAULT 0,
    locked_until INTEGER
);
CREATE INDEX idx_two_factor_user_id ON two_factor (user_id);
CREATE INDEX idx_two_factor_secret ON two_factor (secret);

-- Límite de intentos de Better Auth guardado en BD (en Workers la memoria
-- no se comparte entre instancias, así que no sirve el almacenamiento en memoria)
CREATE TABLE rate_limit (
    id            TEXT    PRIMARY KEY NOT NULL,
    key           TEXT    NOT NULL UNIQUE,
    count         INTEGER NOT NULL,
    last_request  INTEGER NOT NULL
);


-- =============================================================================
-- 2. MEDIOS — biblioteca central de imágenes guardadas en R2
-- -----------------------------------------------------------------------------
-- El navegador del admin comprime la imagen antes de subirla (WebP, máx. 1920 px)
-- y genera una miniatura (~400 px). Las dos van a R2; aquí solo quedan los
-- metadatos. Una sola fila representa la imagen y su miniatura.
-- =============================================================================

CREATE TABLE media (
    id             TEXT    PRIMARY KEY NOT NULL,
    r2_key         TEXT    NOT NULL UNIQUE,          -- p. ej. media/2026/11/<uuid>.webp
    thumb_r2_key   TEXT    NOT NULL UNIQUE,          -- p. ej. media/2026/11/<uuid>_thumb.webp
    original_name  TEXT,                             -- nombre del archivo subido (referencia)
    mime_type      TEXT    NOT NULL CHECK (mime_type IN ('image/webp', 'image/jpeg', 'image/png', 'image/avif')),
    size_bytes     INTEGER NOT NULL CHECK (size_bytes > 0),
    width          INTEGER NOT NULL CHECK (width > 0),
    height         INTEGER NOT NULL CHECK (height > 0),
    alt_text       TEXT    NOT NULL DEFAULT '',      -- obligatorio en el formulario (accesibilidad)
    credit         TEXT,                             -- crédito o fuente de la foto
    uploaded_by    TEXT    REFERENCES user (id) ON DELETE SET NULL,
    created_at     INTEGER NOT NULL DEFAULT (CAST(strftime('%s', 'now') AS INTEGER) * 1000),
    updated_at     INTEGER NOT NULL DEFAULT (CAST(strftime('%s', 'now') AS INTEGER) * 1000)
);
CREATE INDEX idx_media_created_at ON media (created_at DESC);


-- =============================================================================
-- 3. NOTAS / NOTICIAS
-- =============================================================================

CREATE TABLE category (
    id          TEXT    PRIMARY KEY NOT NULL,
    slug        TEXT    NOT NULL UNIQUE,
    name        TEXT    NOT NULL,
    sort_order  INTEGER NOT NULL DEFAULT 0,
    created_at  INTEGER NOT NULL DEFAULT (CAST(strftime('%s', 'now') AS INTEGER) * 1000),
    updated_at  INTEGER NOT NULL DEFAULT (CAST(strftime('%s', 'now') AS INTEGER) * 1000)
);

CREATE TABLE post (
    id               TEXT    PRIMARY KEY NOT NULL,
    slug             TEXT    NOT NULL UNIQUE,
    title            TEXT    NOT NULL,
    excerpt          TEXT    NOT NULL DEFAULT '',       -- resumen para tarjetas y para OG
    content_json     TEXT    NOT NULL DEFAULT '{}',     -- documento Tiptap (fuente editable)
    content_html     TEXT    NOT NULL DEFAULT '',       -- HTML saneado, generado en el servidor
    cover_media_id   TEXT    REFERENCES media (id) ON DELETE SET NULL,
    category_id      TEXT    NOT NULL REFERENCES category (id) ON DELETE RESTRICT,
    status           TEXT    NOT NULL DEFAULT 'draft' CHECK (status IN ('draft', 'published', 'archived')),
    is_featured      INTEGER NOT NULL DEFAULT 0 CHECK (is_featured IN (0, 1)),  -- destacada en la landing
    published_at     INTEGER,                           -- se asigna al publicar por primera vez
    seo_title        TEXT,                              -- opcional; si es NULL se usa title
    seo_description  TEXT,                              -- opcional; si es NULL se usa excerpt
    author_id        TEXT    REFERENCES user (id) ON DELETE SET NULL,
    updated_by       TEXT    REFERENCES user (id) ON DELETE SET NULL,
    created_at       INTEGER NOT NULL DEFAULT (CAST(strftime('%s', 'now') AS INTEGER) * 1000),
    updated_at       INTEGER NOT NULL DEFAULT (CAST(strftime('%s', 'now') AS INTEGER) * 1000),
    -- Una nota publicada siempre tiene fecha de publicación
    CHECK (status <> 'published' OR published_at IS NOT NULL)
);
-- Listado público: publicadas, de la más reciente a la más antigua
CREATE INDEX idx_post_status_published ON post (status, published_at DESC);
-- Filtro por categoría en /notas?categoria=...
CREATE INDEX idx_post_category_published ON post (category_id, status, published_at DESC);
-- Destacadas en la landing
CREATE INDEX idx_post_featured ON post (is_featured, status, published_at DESC);

-- Redirecciones 301 cuando cambia el slug de una nota.
-- Los enlaces ya compartidos (WhatsApp, Facebook, X) siguen funcionando.
CREATE TABLE post_slug_redirect (
    old_slug    TEXT    PRIMARY KEY NOT NULL,
    post_id     TEXT    NOT NULL REFERENCES post (id) ON DELETE CASCADE,
    created_at  INTEGER NOT NULL DEFAULT (CAST(strftime('%s', 'now') AS INTEGER) * 1000)
);
CREATE INDEX idx_post_slug_redirect_post ON post_slug_redirect (post_id);


-- =============================================================================
-- 4. GALERÍA — álbumes de fotos
-- =============================================================================

CREATE TABLE album (
    id              TEXT    PRIMARY KEY NOT NULL,
    slug            TEXT    NOT NULL UNIQUE,
    title           TEXT    NOT NULL,
    description     TEXT    NOT NULL DEFAULT '',
    cover_media_id  TEXT    REFERENCES media (id) ON DELETE SET NULL,  -- si es NULL se usa la 1.ª foto
    event_date      INTEGER,                                          -- fecha del evento (opcional)
    location        TEXT,                                             -- lugar del evento (opcional)
    status          TEXT    NOT NULL DEFAULT 'draft' CHECK (status IN ('draft', 'published', 'archived')),
    published_at    INTEGER,
    created_by      TEXT    REFERENCES user (id) ON DELETE SET NULL,
    updated_by      TEXT    REFERENCES user (id) ON DELETE SET NULL,
    created_at      INTEGER NOT NULL DEFAULT (CAST(strftime('%s', 'now') AS INTEGER) * 1000),
    updated_at      INTEGER NOT NULL DEFAULT (CAST(strftime('%s', 'now') AS INTEGER) * 1000),
    CHECK (status <> 'published' OR published_at IS NOT NULL)
);
CREATE INDEX idx_album_status_published ON album (status, published_at DESC);

-- Fotos de un álbum. Si se borra el álbum o el medio, se borra la relación.
CREATE TABLE album_photo (
    album_id    TEXT    NOT NULL REFERENCES album (id) ON DELETE CASCADE,
    media_id    TEXT    NOT NULL REFERENCES media (id) ON DELETE CASCADE,
    caption     TEXT    NOT NULL DEFAULT '',
    sort_order  INTEGER NOT NULL DEFAULT 0,
    created_at  INTEGER NOT NULL DEFAULT (CAST(strftime('%s', 'now') AS INTEGER) * 1000),
    PRIMARY KEY (album_id, media_id)
);
CREATE INDEX idx_album_photo_order ON album_photo (album_id, sort_order);
CREATE INDEX idx_album_photo_media ON album_photo (media_id);


-- =============================================================================
-- 5. REDES SOCIALES
-- =============================================================================

CREATE TABLE social_link (
    id          TEXT    PRIMARY KEY NOT NULL,
    platform    TEXT    NOT NULL CHECK (platform IN (
                    'facebook', 'instagram', 'x', 'tiktok', 'youtube',
                    'threads', 'whatsapp', 'telegram', 'linkedin', 'website'
                )),
    label       TEXT,                     -- texto opcional, p. ej. "Canal de WhatsApp"
    handle      TEXT,                     -- p. ej. @fuerzaobradorista (solo para mostrar)
    url         TEXT    NOT NULL CHECK (url LIKE 'https://%'),
    sort_order  INTEGER NOT NULL DEFAULT 0,
    is_visible  INTEGER NOT NULL DEFAULT 1 CHECK (is_visible IN (0, 1)),
    created_at  INTEGER NOT NULL DEFAULT (CAST(strftime('%s', 'now') AS INTEGER) * 1000),
    updated_at  INTEGER NOT NULL DEFAULT (CAST(strftime('%s', 'now') AS INTEGER) * 1000)
);
CREATE INDEX idx_social_link_visible_order ON social_link (is_visible, sort_order);


-- =============================================================================
-- 6. CONFIGURACIÓN DEL SITIO — una sola fila (id = 1)
-- -----------------------------------------------------------------------------
-- Una tabla de una fila con columnas tipadas, no una tabla clave/valor:
-- así se valida con Zod/Drizzle y no hay que convertir tipos a mano.
-- =============================================================================

CREATE TABLE site_settings (
    id                       INTEGER PRIMARY KEY NOT NULL CHECK (id = 1),
    -- Identidad
    site_name                TEXT    NOT NULL DEFAULT 'Fuerza Obradorista',
    tagline                  TEXT    NOT NULL DEFAULT '',
    -- Hero de la landing
    hero_title               TEXT    NOT NULL DEFAULT '',
    hero_subtitle            TEXT    NOT NULL DEFAULT '',
    hero_media_id            TEXT    REFERENCES media (id) ON DELETE SET NULL,
    hero_cta_label           TEXT,                       -- botón opcional del hero
    hero_cta_url             TEXT,
    -- Quiénes somos
    about_title              TEXT    NOT NULL DEFAULT 'Quiénes somos',
    about_content_json       TEXT    NOT NULL DEFAULT '{}',
    about_content_html       TEXT    NOT NULL DEFAULT '',
    about_media_id           TEXT    REFERENCES media (id) ON DELETE SET NULL,
    -- Contacto
    contact_email            TEXT,
    contact_phone            TEXT,
    contact_address          TEXT,
    contact_map_url          TEXT,
    -- Aviso de privacidad (/aviso-de-privacidad); el texto lo provee el área jurídica
    privacy_content_json     TEXT    NOT NULL DEFAULT '{}',
    privacy_content_html     TEXT    NOT NULL DEFAULT '',
    -- SEO por defecto
    default_seo_title      TEXT    NOT NULL DEFAULT 'Fuerza Obradorista',
    default_seo_description  TEXT    NOT NULL DEFAULT '',
    default_og_media_id      TEXT    REFERENCES media (id) ON DELETE SET NULL,
    updated_by               TEXT    REFERENCES user (id) ON DELETE SET NULL,
    updated_at               INTEGER NOT NULL DEFAULT (CAST(strftime('%s', 'now') AS INTEGER) * 1000)
);


-- =============================================================================
-- 7. AUDITORÍA — quién hizo qué y cuándo
-- -----------------------------------------------------------------------------
-- Solo se agregan filas, nunca se editan ni se borran desde la app.
-- En un sitio político importa poder responder "¿quién publicó o borró esto?".
-- =============================================================================

CREATE TABLE audit_log (
    id           TEXT    PRIMARY KEY NOT NULL,
    user_id      TEXT    REFERENCES user (id) ON DELETE SET NULL,
    user_email   TEXT,                -- copia del correo: el registro sobrevive si se borra el usuario
    action       TEXT    NOT NULL CHECK (action IN (
                     'create', 'update', 'delete', 'publish', 'unpublish', 'archive',
                     'login', 'login_failed', 'logout', 'role_change', 'ban', 'unban'
                 )),
    entity_type  TEXT    NOT NULL CHECK (entity_type IN (
                     'post', 'album', 'album_photo', 'media', 'social_link',
                     'site_settings', 'category', 'user', 'session'
                 )),
    entity_id    TEXT,
    summary      TEXT,                -- descripción legible, p. ej. "Publicó la nota «…»"
    metadata     TEXT,                -- JSON con detalles (campos cambiados, IP, etc.)
    ip_address   TEXT,
    created_at   INTEGER NOT NULL DEFAULT (CAST(strftime('%s', 'now') AS INTEGER) * 1000)
);
CREATE INDEX idx_audit_log_created ON audit_log (created_at DESC);
CREATE INDEX idx_audit_log_entity ON audit_log (entity_type, entity_id);
CREATE INDEX idx_audit_log_user ON audit_log (user_id, created_at DESC);


-- =============================================================================
-- 8. DATOS INICIALES (seed)
-- -----------------------------------------------------------------------------
-- El primer usuario admin NO se crea aquí: el hash de la contraseña lo genera
-- Better Auth. Se crea con un script de la app (pnpm db:seed-admin).
-- =============================================================================

INSERT INTO category (id, slug, name, sort_order) VALUES
    ('cat_noticia',      'noticias',        'Noticia',       1),
    ('cat_comunicado',   'comunicados',     'Comunicado',    2),
    ('cat_actualizacion','actualizaciones', 'Actualización', 3);

INSERT INTO site_settings (id) VALUES (1);
