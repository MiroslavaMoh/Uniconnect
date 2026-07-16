//Aqui estas las query que se usaron para hacer la base de datos adaptadas el pg

-- Tipo ENUM para el estado de las conexiones
CREATE TYPE estado_conexion AS ENUM (
    'pendiente',
    'aceptada',
    'rechazada'
);

-- Tabla de usuarios
CREATE TABLE usuarios (
    id SERIAL PRIMARY KEY,
    nombre VARCHAR(120) NOT NULL,
    correo VARCHAR(150) UNIQUE NOT NULL,
    carrera VARCHAR(100),
    generacion VARCHAR(9),
    bio TEXT,
    habilidades VARCHAR(255)
);

-- Tabla de conexiones
CREATE TABLE conexiones (
    id SERIAL PRIMARY KEY,
    usuario_id INT NOT NULL,
    conectado_id INT NOT NULL,
    estado estado_conexion DEFAULT 'pendiente',

    CONSTRAINT fk_conexion_usuario
        FOREIGN KEY (usuario_id)
        REFERENCES usuarios(id),

    CONSTRAINT fk_conexion_conectado
        FOREIGN KEY (conectado_id)
        REFERENCES usuarios(id),

    CONSTRAINT un_conexion
        UNIQUE (usuario_id, conectado_id)
);

-- Tabla de publicaciones
CREATE TABLE publicaciones (
    id SERIAL PRIMARY KEY,
    usuario_id INT NOT NULL,
    contenido TEXT NOT NULL,
    creada_en TIMESTAMP DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT fk_publicacion_usuario
        FOREIGN KEY (usuario_id)
        REFERENCES usuarios(id)
);

-- Tabla de likes
CREATE TABLE likes (
    id SERIAL PRIMARY KEY,
    publicacion_id INT NOT NULL,
    usuario_id INT NOT NULL,

    CONSTRAINT fk_like_publicacion
        FOREIGN KEY (publicacion_id)
        REFERENCES publicaciones(id),

    CONSTRAINT fk_like_usuario
        FOREIGN KEY (usuario_id)
        REFERENCES usuarios(id),

    CONSTRAINT un_like
        UNIQUE (publicacion_id, usuario_id)
);

-- Tabla de comentarios
CREATE TABLE comentarios (
    id SERIAL PRIMARY KEY,
    publicacion_id INT NOT NULL,
    usuario_id INT NOT NULL,
    contenido VARCHAR(500) NOT NULL,

    CONSTRAINT fk_comentario_publicacion
        FOREIGN KEY (publicacion_id)
        REFERENCES publicaciones(id),

    CONSTRAINT fk_comentario_usuario
        FOREIGN KEY (usuario_id)
        REFERENCES usuarios(id)
);

//Aqui estan los insert originales

INSERT INTO usuarios (
    nombre,
    correo,
    carrera,
    generacion,
    bio,
    habilidades
)
VALUES
(
    'Edier',
    'edier@universidad.com',
    'Ingeniería en Sistemas',
    '2022-2026',
    'Estudiante interesado en desarrollo web.',
    'HTML, CSS, JavaScript'
),
(
    'Joseph',
    'joseph@universidad.com',
    'Ingeniería de Software',
    '2021-2025',
    'Apasionado por las bases de datos.',
    'PostgreSQL, MySQL, Python'
),
(
    'Miros',
    'miros@universidad.com',
    'Ingeniería en Desarrollo de Software',
    '2023-2027',
    'Interesado en diseño UI/UX y desarrollo frontend.',
    'Figma, React, Tailwind CSS'
),
(
    'Diego',
    'diego@universidad.com',
    'Ingeniería en Computación',
    '2022-2026',
    'Le gusta el desarrollo de aplicaciones móviles.',
    'Flutter, Dart, Firebase'
),
(
    'Dario',
    'dario@universidad.com',
    'Ingeniería en Tecnologías de la Información',
    '2021-2025',
    'Interesado en ciberseguridad y redes.',
    'Linux, Redes, Seguridad'
),
(
    'Jessica',
    'jessica@universidad.com',
    'Ingeniería de Software',
    '2023-2027',
    'Disfruta el análisis de datos y la inteligencia artificial.',
    'Python, Pandas, Machine Learning'
);