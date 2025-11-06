CREATE DATABASE IF NOT EXISTS la_liga CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
USE la_liga;

CREATE TABLE IF NOT EXISTS leagues (
  id INT AUTO_INCREMENT PRIMARY KEY,
  name VARCHAR(191) NOT NULL,
  season VARCHAR(100),
  rules_url VARCHAR(500),
  status ENUM('draft','active','archived') DEFAULT 'draft',
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS categories (
  id INT AUTO_INCREMENT PRIMARY KEY,
  league_id INT NOT NULL,
  name VARCHAR(191) NOT NULL,
  gender VARCHAR(50),
  age_limit INT,
  capacity INT,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT fk_categories_league FOREIGN KEY (league_id) REFERENCES leagues(id) ON DELETE CASCADE
) ENGINE=InnoDB;

USE la_liga;

-- Sedes
CREATE TABLE IF NOT EXISTS venues (
  id INT AUTO_INCREMENT PRIMARY KEY,
  name VARCHAR(191) NOT NULL,
  address VARCHAR(500),
  lat DOUBLE,
  lng DOUBLE,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB;

-- Equipos
CREATE TABLE IF NOT EXISTS teams (
  id INT AUTO_INCREMENT PRIMARY KEY,
  league_id INT NOT NULL,
  category_id INT NOT NULL,
  name VARCHAR(191) NOT NULL,
  coach_name VARCHAR(191),
  status ENUM('preinscrito','aprobado','rechazado') DEFAULT 'preinscrito',
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT fk_teams_league FOREIGN KEY (league_id) REFERENCES leagues(id) ON DELETE CASCADE,
  CONSTRAINT fk_teams_category FOREIGN KEY (category_id) REFERENCES categories(id) ON DELETE CASCADE
) ENGINE=InnoDB;

-- Partidos
CREATE TABLE IF NOT EXISTS matches (
  id INT AUTO_INCREMENT PRIMARY KEY,
  league_id INT NOT NULL,
  category_id INT NOT NULL,
  home_team_id INT NOT NULL,
  away_team_id INT NOT NULL,
  venue_id INT,
  starts_at DATETIME,
  status ENUM('programado','en_juego','finalizado') DEFAULT 'programado',
  referee_name VARCHAR(191),
  home_score INT DEFAULT 0,
  away_score INT DEFAULT 0,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT fk_matches_league FOREIGN KEY (league_id) REFERENCES leagues(id) ON DELETE CASCADE,
  CONSTRAINT fk_matches_category FOREIGN KEY (category_id) REFERENCES categories(id) ON DELETE CASCADE,
  CONSTRAINT fk_matches_home_team FOREIGN KEY (home_team_id) REFERENCES teams(id) ON DELETE CASCADE,
  CONSTRAINT fk_matches_away_team FOREIGN KEY (away_team_id) REFERENCES teams(id) ON DELETE CASCADE,
  CONSTRAINT fk_matches_venue FOREIGN KEY (venue_id) REFERENCES venues(id) ON DELETE SET NULL
) ENGINE=InnoDB;

-- Eventos de partido (goles, tarjetas)
CREATE TABLE IF NOT EXISTS match_events (
  id INT AUTO_INCREMENT PRIMARY KEY,
  match_id INT NOT NULL,
  minute INT NOT NULL,
  type ENUM('gol','amarilla','roja','fin') NOT NULL,
  player_name VARCHAR(191),
  notes VARCHAR(500),
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT fk_events_match FOREIGN KEY (match_id) REFERENCES matches(id) ON DELETE CASCADE
) ENGINE=InnoDB;

-- (Opcional) Tabla de posiciones (standings) — para cálculos posteriores
CREATE TABLE IF NOT EXISTS standings (
  league_id INT NOT NULL,
  category_id INT NOT NULL,
  team_id INT NOT NULL,
  pj INT DEFAULT 0, g INT DEFAULT 0, e INT DEFAULT 0, p INT DEFAULT 0,
  gf INT DEFAULT 0, gc INT DEFAULT 0, dg INT DEFAULT 0, pts INT DEFAULT 0,
  PRIMARY KEY (league_id, category_id, team_id),
  CONSTRAINT fk_standings_league FOREIGN KEY (league_id) REFERENCES leagues(id) ON DELETE CASCADE,
  CONSTRAINT fk_standings_category FOREIGN KEY (category_id) REFERENCES categories(id) ON DELETE CASCADE,
  CONSTRAINT fk_standings_team FOREIGN KEY (team_id) REFERENCES teams(id) ON DELETE CASCADE
) ENGINE=InnoDB;


USE la_liga;

-- Jugadores
CREATE TABLE IF NOT EXISTS players (
  id INT AUTO_INCREMENT PRIMARY KEY,
  display_name VARCHAR(191) NOT NULL,
  birthdate DATE NULL,
  position VARCHAR(50) NULL,
  photo_url VARCHAR(500) NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB;

-- Plantillas (jugadores por equipo)
CREATE TABLE IF NOT EXISTS team_players (
  team_id INT NOT NULL,
  player_id INT NOT NULL,
  jersey INT NULL,
  status ENUM('pendiente','aprobado','rechazado') DEFAULT 'pendiente',
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (team_id, player_id),
  CONSTRAINT fk_tp_team FOREIGN KEY (team_id) REFERENCES teams(id) ON DELETE CASCADE,
  CONSTRAINT fk_tp_player FOREIGN KEY (player_id) REFERENCES players(id) ON DELETE CASCADE
) ENGINE=InnoDB;

-- Índices útiles
CREATE INDEX idx_matches_lc ON matches (league_id, category_id);
CREATE INDEX idx_matches_teams ON matches (home_team_id, away_team_id);
CREATE INDEX idx_standings_lct ON standings (league_id, category_id, team_id);

-- (si no la tenías) Standings ya creada en pasos previos; si no, crea así:
CREATE TABLE IF NOT EXISTS standings (
  league_id INT NOT NULL,
  category_id INT NOT NULL,
  team_id INT NOT NULL,
  pj INT DEFAULT 0, g INT DEFAULT 0, e INT DEFAULT 0, p INT DEFAULT 0,
  gf INT DEFAULT 0, gc INT DEFAULT 0, dg INT DEFAULT 0, pts INT DEFAULT 0,
  PRIMARY KEY (league_id, category_id, team_id),
  CONSTRAINT fk_standings_league FOREIGN KEY (league_id) REFERENCES leagues(id) ON DELETE CASCADE,
  CONSTRAINT fk_standings_category FOREIGN KEY (category_id) REFERENCES categories(id) ON DELETE CASCADE,
  CONSTRAINT fk_standings_team FOREIGN KEY (team_id) REFERENCES teams(id) ON DELETE CASCADE
) ENGINE=InnoDB;

USE la_liga;

CREATE TABLE IF NOT EXISTS users (
  id INT AUTO_INCREMENT PRIMARY KEY,
  username VARCHAR(100) NOT NULL UNIQUE,
  email VARCHAR(191) UNIQUE,
  password_hash VARCHAR(255) NOT NULL,
  role ENUM('admin','organizer','coach','referee') NOT NULL DEFAULT 'organizer',
  active TINYINT(1) NOT NULL DEFAULT 1,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB;

-- Contraseña temporal: admin123 (luego la cambias con /users/:id PATCH)
INSERT INTO users (username, email, password_hash, role)
VALUES ('admin', 'admin@local', '$2a$10$83KZRqKqv7zq2mD5c2q4ZeN0D1x.0zYh3O9ZkE3CwF1Pp0Yl1b0hi', 'admin');
-- hash = bcryptjs('admin123', 10)


USE la_liga;

-- Ligar equipos a un usuario delegado
ALTER TABLE teams
  ADD COLUMN coach_user_id INT NULL AFTER coach_name;

ALTER TABLE teams
  ADD CONSTRAINT fk_teams_coach_user
  FOREIGN KEY (coach_user_id) REFERENCES users(id)
  ON DELETE SET NULL;

-- Índices útiles
CREATE INDEX idx_teams_coach_user ON teams (coach_user_id);

