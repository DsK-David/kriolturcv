-- phpMyAdmin SQL Dump
-- version 5.2.1
-- https://www.phpmyadmin.net/
--
-- Host: 127.0.0.1
-- Generation Time: Aug 22, 2026 at 05:09 PM
-- Server version: 9.5.0
-- PHP Version: 8.2.4

SET SQL_MODE = "NO_AUTO_VALUE_ON_ZERO";
START TRANSACTION;
SET time_zone = "+00:00";


/*!40101 SET @OLD_CHARACTER_SET_CLIENT=@@CHARACTER_SET_CLIENT */;
/*!40101 SET @OLD_CHARACTER_SET_RESULTS=@@CHARACTER_SET_RESULTS */;
/*!40101 SET @OLD_COLLATION_CONNECTION=@@COLLATION_CONNECTION */;
/*!40101 SET NAMES utf8mb4 */;

--
-- Database: `krioltur`
--

-- --------------------------------------------------------

--
-- Table structure for table `admin_audit_logs`
--

CREATE TABLE `admin_audit_logs` (
  `id` int UNSIGNED NOT NULL,
  `admin_user_id` int UNSIGNED DEFAULT NULL,
  `action` varchar(100) NOT NULL,
  `entity_type` varchar(50) NOT NULL,
  `entity_id` int UNSIGNED DEFAULT NULL,
  `details` json DEFAULT NULL,
  `ip_address` varchar(64) DEFAULT NULL,
  `created_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

--
-- Dumping data for table `admin_audit_logs`
--

INSERT INTO `admin_audit_logs` (`id`, `admin_user_id`, `action`, `entity_type`, `entity_id`, `details`, `ip_address`, `created_at`) VALUES
(1, 4, 'guide.update', 'guide', 6, '{\"fields\": [\"updated_at\", \"name\", \"avatar\", \"phone\", \"island\", \"hourly_rate\", \"availability\", \"verified\", \"specialties\", \"languages\"]}', '::1', '2026-07-20 13:15:58'),
(2, 4, 'user.email_update', 'user', 5, '{\"to\": \"da33veiga@gmail.com\", \"from\": \"da33veiga@gmail.com\"}', '::1', '2026-07-20 13:15:58'),
(3, 4, 'guide.update', 'guide', 6, '{\"fields\": [\"updated_at\", \"name\", \"avatar\", \"phone\", \"island\", \"hourly_rate\", \"availability\", \"verified\", \"specialties\", \"languages\"]}', '::1', '2026-07-20 13:18:42'),
(4, 4, 'user.email_update', 'user', 5, '{\"to\": \"da33veiga@gmail.com\", \"from\": \"da33veiga@gmail.com\"}', '::1', '2026-07-20 13:18:42'),
(5, 4, 'user.email_update', 'user', 5, '{\"to\": \"da33veiga@gmail.com\", \"from\": \"da33veiga@gmail.com\"}', '::1', '2026-07-20 13:22:16'),
(6, 4, 'guide.update', 'guide', 6, '{\"fields\": [\"updated_at\", \"name\", \"avatar\", \"phone\", \"island\", \"hourly_rate\", \"availability\", \"verified\", \"specialties\", \"languages\"]}', '::1', '2026-07-20 13:25:53'),
(7, 4, 'user.email_update', 'user', 5, '{\"to\": \"da33veiga@gmail.com\", \"from\": \"da33veiga@gmail.com\"}', '::1', '2026-07-20 13:25:53');

-- --------------------------------------------------------

--
-- Table structure for table `admin_notifications`
--

CREATE TABLE `admin_notifications` (
  `id` int UNSIGNED NOT NULL,
  `admin_user_id` int UNSIGNED NOT NULL,
  `type` varchar(100) DEFAULT NULL,
  `title` varchar(255) NOT NULL,
  `message` text,
  `link` varchar(500) DEFAULT NULL,
  `read` tinyint(1) DEFAULT '0',
  `created_at` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

-- --------------------------------------------------------

--
-- Table structure for table `admin_roles`
--

CREATE TABLE `admin_roles` (
  `id` int UNSIGNED NOT NULL,
  `name` varchar(255) NOT NULL,
  `slug` varchar(255) NOT NULL,
  `description` text,
  `permissions` json DEFAULT NULL,
  `created_at` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

-- --------------------------------------------------------

--
-- Table structure for table `admin_role_assignments`
--

CREATE TABLE `admin_role_assignments` (
  `id` int UNSIGNED NOT NULL,
  `user_id` int UNSIGNED NOT NULL,
  `role_id` int UNSIGNED NOT NULL,
  `created_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

-- --------------------------------------------------------

--
-- Table structure for table `admin_settings`
--

CREATE TABLE `admin_settings` (
  `id` int UNSIGNED NOT NULL,
  `key` varchar(255) NOT NULL,
  `value` text,
  `type` enum('string','boolean','number','json') DEFAULT 'string',
  `created_at` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

-- --------------------------------------------------------

--
-- Table structure for table `admin_teams`
--

CREATE TABLE `admin_teams` (
  `id` int UNSIGNED NOT NULL,
  `name` varchar(255) NOT NULL,
  `description` text,
  `leader_id` int UNSIGNED DEFAULT NULL,
  `created_at` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

-- --------------------------------------------------------

--
-- Table structure for table `admin_team_members`
--

CREATE TABLE `admin_team_members` (
  `id` int UNSIGNED NOT NULL,
  `team_id` int UNSIGNED NOT NULL,
  `user_id` int UNSIGNED NOT NULL,
  `role` enum('member','lead') DEFAULT 'member',
  `created_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

-- --------------------------------------------------------

--
-- Table structure for table `chat_contacts`
--

CREATE TABLE `chat_contacts` (
  `id` int UNSIGNED NOT NULL,
  `user_id` int UNSIGNED NOT NULL,
  `guide_id` int UNSIGNED NOT NULL,
  `first_contact_at` timestamp NOT NULL,
  `created_at` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

--
-- Dumping data for table `chat_contacts`
--

INSERT INTO `chat_contacts` (`id`, `user_id`, `guide_id`, `first_contact_at`, `created_at`, `updated_at`) VALUES
(1, 4, 1, '2026-07-13 17:54:09', '2026-07-13 17:54:09', '2026-07-13 17:54:09'),
(2, 4, 4, '2026-07-13 17:54:13', '2026-07-13 17:54:13', '2026-07-13 17:54:13'),
(3, 4, 6, '2026-07-20 13:12:05', '2026-07-20 13:12:05', '2026-07-20 13:12:05');

-- --------------------------------------------------------

--
-- Table structure for table `chat_messages`
--

CREATE TABLE `chat_messages` (
  `id` int UNSIGNED NOT NULL,
  `conversation_id` int UNSIGNED NOT NULL,
  `sender_id` int UNSIGNED NOT NULL,
  `sender_type` varchar(20) NOT NULL DEFAULT 'user',
  `content` text NOT NULL,
  `message_type` varchar(20) NOT NULL DEFAULT 'text',
  `read` tinyint(1) NOT NULL DEFAULT '0',
  `created_at` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

--
-- Dumping data for table `chat_messages`
--

INSERT INTO `chat_messages` (`id`, `conversation_id`, `sender_id`, `sender_type`, `content`, `message_type`, `read`, `created_at`) VALUES
(1, 3, 4, 'user', 'Ola', 'text', 0, '2026-07-20 13:12:09');

-- --------------------------------------------------------

--
-- Table structure for table `daily_usage`
--

CREATE TABLE `daily_usage` (
  `id` int UNSIGNED NOT NULL,
  `user_id` int UNSIGNED NOT NULL,
  `usage_date` date NOT NULL,
  `routes_used` int DEFAULT '0',
  `created_at` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

-- --------------------------------------------------------

--
-- Table structure for table `favorites`
--

CREATE TABLE `favorites` (
  `id` int UNSIGNED NOT NULL,
  `user_id` int UNSIGNED NOT NULL,
  `place_id` int UNSIGNED NOT NULL,
  `created_at` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

-- --------------------------------------------------------

--
-- Table structure for table `guides`
--

CREATE TABLE `guides` (
  `id` int UNSIGNED NOT NULL,
  `user_id` int UNSIGNED DEFAULT NULL,
  `name` varchar(255) NOT NULL,
  `avatar` varchar(500) NOT NULL,
  `bio` text,
  `rating` decimal(2,1) DEFAULT '0.0',
  `review_count` int DEFAULT '0',
  `likes` int DEFAULT '0',
  `share_count` int DEFAULT '0',
  `phone` varchar(20) NOT NULL,
  `specialties` json NOT NULL,
  `languages` json NOT NULL,
  `island` enum('Santiago','Sal','Fogo','Boa Vista','São Vicente','Santo Antão','Maio','Brava','São Nicolau') NOT NULL,
  `hourly_rate` varchar(20) NOT NULL,
  `availability` enum('available','busy','offline') DEFAULT 'available',
  `verified` tinyint(1) DEFAULT '0',
  `latitude` decimal(10,7) DEFAULT NULL,
  `longitude` decimal(10,7) DEFAULT NULL,
  `created_at` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

--
-- Dumping data for table `guides`
--

INSERT INTO `guides` (`id`, `user_id`, `name`, `avatar`, `bio`, `rating`, `review_count`, `likes`, `share_count`, `phone`, `specialties`, `languages`, `island`, `hourly_rate`, `availability`, `verified`, `latitude`, `longitude`, `created_at`, `updated_at`) VALUES
(1, NULL, 'João Silva', 'https://i.pravatar.cc/150?img=12', NULL, 4.9, 127, 0, 0, '+238 555 1234', '[\"História\", \"Cultura\", \"Praias\"]', '[\"Português\", \"Inglês\", \"Francês\"]', 'Santiago', '€15', 'available', 1, NULL, NULL, '2026-07-09 15:29:50', '2026-07-09 15:29:50'),
(2, NULL, 'Maria Santos', 'https://i.pravatar.cc/150?img=32', NULL, 4.8, 95, 0, 0, '+238 555 2345', '[\"Natureza\", \"Montanhas\", \"Fotografia\"]', '[\"Português\", \"Inglês\"]', 'Santo Antão', '€18', 'available', 1, NULL, NULL, '2026-07-09 15:29:50', '2026-07-09 15:29:50'),
(3, NULL, 'Carlos Mendes', 'https://i.pravatar.cc/150?img=33', NULL, 4.7, 82, 0, 0, '+238 555 3456', '[\"Praias\", \"Mergulho\", \"Vida Marinha\"]', '[\"Português\", \"Espanhol\"]', 'Sal', '€20', 'busy', 1, NULL, NULL, '2026-07-09 15:29:50', '2026-07-09 15:29:50'),
(4, NULL, 'Ana Costa', 'https://i.pravatar.cc/150?img=44', NULL, 4.9, 156, 0, 0, '+238 555 4567', '[\"Cultura\", \"Gastronomia\", \"Música\"]', '[\"Português\", \"Inglês\", \"Alemão\"]', 'São Vicente', '€17', 'available', 1, NULL, NULL, '2026-07-09 15:29:50', '2026-07-09 15:29:50'),
(5, NULL, 'Pedro Lopes', 'https://i.pravatar.cc/150?img=51', NULL, 4.6, 68, 0, 0, '+238 555 5678', '[\"História\", \"Arquitetura\"]', '[\"Português\", \"Inglês\"]', 'Boa Vista', '€15', 'offline', 0, NULL, NULL, '2026-07-09 15:29:50', '2026-07-09 15:29:50'),
(6, 5, 'Marcos Silva', 'https://i.pravatar.cc/150?img=60', NULL, 0.0, 0, 0, 0, '+238 555 6789', '[\"Cultura\", \"História\", \"Praias\"]', '[\"Português\", \"Inglês\"]', 'Santiago', '€15', 'available', 1, NULL, NULL, '2026-07-20 13:10:11', '2026-07-20 13:25:53');

-- --------------------------------------------------------

--
-- Table structure for table `guide_favorites`
--

CREATE TABLE `guide_favorites` (
  `id` int UNSIGNED NOT NULL,
  `user_id` int UNSIGNED NOT NULL,
  `guide_id` int UNSIGNED NOT NULL,
  `created_at` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

-- --------------------------------------------------------

--
-- Table structure for table `guide_likes`
--

CREATE TABLE `guide_likes` (
  `id` int UNSIGNED NOT NULL,
  `user_id` int UNSIGNED NOT NULL,
  `guide_id` int UNSIGNED NOT NULL,
  `created_at` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

-- --------------------------------------------------------

--
-- Table structure for table `integrations`
--

CREATE TABLE `integrations` (
  `id` int UNSIGNED NOT NULL,
  `name` varchar(255) NOT NULL,
  `provider` varchar(100) NOT NULL,
  `api_key_encrypted` text,
  `webhook_url` varchar(500) DEFAULT NULL,
  `enabled` tinyint(1) DEFAULT '1',
  `last_sync_at` timestamp NULL DEFAULT NULL,
  `created_at` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

-- --------------------------------------------------------

--
-- Table structure for table `inventory_items`
--

CREATE TABLE `inventory_items` (
  `id` int UNSIGNED NOT NULL,
  `name` varchar(255) NOT NULL,
  `description` text,
  `category` varchar(100) DEFAULT NULL,
  `quantity` int UNSIGNED DEFAULT '0',
  `unit` varchar(50) DEFAULT NULL,
  `unit_price_cve` int UNSIGNED DEFAULT NULL,
  `status` enum('in_stock','low_stock','out_of_stock') DEFAULT 'in_stock',
  `created_at` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

-- --------------------------------------------------------

--
-- Table structure for table `invoices`
--

CREATE TABLE `invoices` (
  `id` int UNSIGNED NOT NULL,
  `user_id` int UNSIGNED NOT NULL,
  `invoice_number` varchar(50) NOT NULL,
  `subscription_id` int UNSIGNED DEFAULT NULL,
  `plan` varchar(50) DEFAULT NULL,
  `amount_cve` int UNSIGNED NOT NULL,
  `status` enum('pending','paid','cancelled','refunded') DEFAULT 'pending',
  `due_date` timestamp NULL DEFAULT NULL,
  `paid_at` timestamp NULL DEFAULT NULL,
  `created_at` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

-- --------------------------------------------------------

--
-- Table structure for table `knex_migrations`
--

CREATE TABLE `knex_migrations` (
  `id` int UNSIGNED NOT NULL,
  `name` varchar(255) DEFAULT NULL,
  `batch` int DEFAULT NULL,
  `migration_time` timestamp NULL DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

--
-- Dumping data for table `knex_migrations`
--

INSERT INTO `knex_migrations` (`id`, `name`, `batch`, `migration_time`) VALUES
(1, '20251225000001_create_users_table.ts', 1, '2026-03-23 13:08:00'),
(2, '20251225000002_create_user_profiles_table.ts', 1, '2026-03-23 13:08:01'),
(3, '20251225000003_create_tourist_places_table.ts', 1, '2026-03-23 13:08:01'),
(4, '20251225000004_create_guides_table.ts', 1, '2026-03-23 13:08:01'),
(5, '20251225000005_create_reviews_table.ts', 1, '2026-03-23 13:08:01'),
(6, '20251225000006_create_favorites_table.ts', 1, '2026-03-23 13:08:01'),
(7, '20251225000007_create_refresh_tokens_table.ts', 1, '2026-03-23 13:08:01'),
(8, '20251225000008_create_otp_codes_table.ts', 1, '2026-03-23 13:08:01'),
(9, '20251225000009_create_login_attempts_table.ts', 1, '2026-03-23 13:08:01'),
(10, '20251229000010_create_place_likes_table.ts', 1, '2026-03-23 13:08:01'),
(11, '20251229000011_create_shares_table.ts', 1, '2026-03-23 13:08:01'),
(12, '20251230000012_create_user_preferences_table.ts', 1, '2026-03-23 13:08:01'),
(13, '20260208000013_update_users_phone_fields.ts', 1, '2026-03-23 13:08:01'),
(14, '20260317000001_add_reset_password_otp_type.ts', 1, '2026-03-23 13:08:01'),
(15, '20260318000015_create_subscriptions_table.ts', 1, '2026-03-23 13:08:01'),
(16, '20260318000016_create_usage_tables.ts', 1, '2026-03-23 13:08:02'),
(17, '20260318000017_add_user_id_to_guides.ts', 1, '2026-03-23 13:08:02'),
(18, '20260319000018_create_guide_likes_table.ts', 1, '2026-03-23 13:08:02'),
(19, '20260319000019_create_guide_favorites_table.ts', 1, '2026-03-23 13:08:02'),
(20, '20260319000020_add_likes_to_guides.ts', 1, '2026-03-23 13:08:02'),
(21, '20260708000021_fix_phone_unique_constraint.ts', 2, '2026-07-08 13:14:58'),
(22, '20260709000022_add_role_to_users.ts', 3, '2026-07-09 15:29:16'),
(23, '20260709000023_add_blocked_at_to_users.ts', 3, '2026-07-09 15:29:16'),
(24, '20260709000024_create_admin_audit_logs_table.ts', 3, '2026-07-09 15:29:16'),
(25, '20260713000001_create_chat_messages_table.ts', 4, '2026-07-13 16:04:50'),
(26, '20260714000001_create_admin_teams_table.ts', 5, '2026-07-13 17:25:23'),
(27, '20260714000002_create_admin_roles_table.ts', 5, '2026-07-13 17:25:23'),
(28, '20260714000003_create_inventory_items_table.ts', 5, '2026-07-13 17:25:23'),
(29, '20260714000004_create_invoices_table.ts', 5, '2026-07-13 17:25:23'),
(30, '20260714000005_create_admin_notifications_table.ts', 5, '2026-07-13 17:25:24'),
(31, '20260714000006_create_admin_settings_table.ts', 5, '2026-07-13 17:25:24'),
(32, '20260714000007_create_support_tickets_table.ts', 5, '2026-07-13 17:25:24'),
(33, '20260714000008_create_integrations_table.ts', 5, '2026-07-13 17:25:24'),
(34, '20260714000009_create_payments_table.ts', 5, '2026-07-13 17:25:24'),
(35, '20260714000010_create_login_attempts_view_backfill.ts', 5, '2026-07-13 17:25:24'),
(36, '20260805000012_add_used_at_to_refresh_tokens.ts', 6, '2026-08-05 16:54:30'),
(37, '20260802000011_create_login_sessions_table.ts', 7, '2026-08-06 17:32:48');

-- --------------------------------------------------------

--
-- Table structure for table `knex_migrations_lock`
--

CREATE TABLE `knex_migrations_lock` (
  `index` int UNSIGNED NOT NULL,
  `is_locked` int DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

--
-- Dumping data for table `knex_migrations_lock`
--

INSERT INTO `knex_migrations_lock` (`index`, `is_locked`) VALUES
(1, 0);

-- --------------------------------------------------------

--
-- Table structure for table `login_attempts`
--

CREATE TABLE `login_attempts` (
  `id` int UNSIGNED NOT NULL,
  `user_id` int UNSIGNED DEFAULT NULL,
  `email` varchar(255) DEFAULT NULL,
  `ip_address` varchar(45) NOT NULL,
  `successful` tinyint(1) DEFAULT '0',
  `attempted_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

--
-- Dumping data for table `login_attempts`
--

INSERT INTO `login_attempts` (`id`, `user_id`, `email`, `ip_address`, `successful`, `attempted_at`) VALUES
(1, NULL, 'david.veiga@ideiacv.com', '::ffff:192.168.50.25', 0, '2026-03-23 13:22:28'),
(2, NULL, 'david.veiga@ideiacv.com', '::ffff:192.168.50.25', 0, '2026-03-23 13:22:33'),
(3, NULL, 'david.veiga@ideiacv.com', '::ffff:192.168.50.25', 1, '2026-03-25 12:57:17'),
(4, NULL, 'da33.veiga@gmail.com', '::ffff:192.168.50.25', 0, '2026-07-08 13:40:59'),
(5, NULL, 'david.veiga@ideiacv.com', '::ffff:192.168.50.25', 1, '2026-07-08 13:41:23'),
(6, NULL, 'deletetest_1783518904@example.com', '::1', 0, '2026-07-08 13:55:05'),
(7, NULL, 'david.veiga@gmail.com', '::ffff:192.168.50.25', 0, '2026-07-08 15:30:22'),
(8, NULL, 'david.veiga@gmail.com', '::ffff:192.168.50.25', 0, '2026-07-08 15:31:35'),
(9, NULL, 'david.veiga@ideiacv.com', '::ffff:192.168.50.25', 1, '2026-07-08 15:31:46'),
(10, NULL, 'david.veiga@ideiacv.com', '::ffff:192.168.50.25', 1, '2026-07-08 15:51:15'),
(11, NULL, 'david.veiga@ideiacv.com', '::ffff:192.168.50.25', 1, '2026-07-08 16:20:19'),
(12, NULL, 'david.veiga@ideiacv.com', '::1', 1, '2026-07-09 15:52:52'),
(13, NULL, 'david.veiga@ideiacv.com', '::1', 0, '2026-07-09 16:11:34'),
(14, NULL, 'david.veiga@ideiacv.com', '::1', 0, '2026-07-09 16:11:40'),
(15, NULL, 'david.veiga@ideiacv.com', '::1', 1, '2026-07-09 16:12:01'),
(16, NULL, 'david.veiga@ideiacv.com', '::1', 1, '2026-07-13 14:00:11'),
(17, NULL, 'david.veiga@ideiacv.com', '::1', 1, '2026-07-13 14:19:03'),
(18, NULL, 'david.veiga@ideiacv.com', '::1', 1, '2026-07-13 14:19:45'),
(19, NULL, 'david.veiga@ideiacv.com', '::1', 1, '2026-07-13 14:37:21'),
(20, NULL, 'david.veiga@ideiacv.com', '::1', 1, '2026-07-13 14:59:10'),
(21, NULL, 'david.veiga@ideiacv.com', '::1', 1, '2026-07-13 15:27:38'),
(22, NULL, 'david.veiga@ideiacv.com', '::1', 1, '2026-07-13 15:44:10'),
(23, NULL, 'david.veiga@ideiacv.com', '::ffff:192.168.50.25', 1, '2026-07-13 15:48:29'),
(24, NULL, 'david.veiga@ideiacv.com', '::1', 1, '2026-07-13 16:14:30'),
(25, NULL, 'david.veiga@ideiacv.com', '::1', 1, '2026-07-13 16:22:56'),
(26, NULL, 'david.veiga@ideiacv.com', '::1', 1, '2026-07-13 16:48:44'),
(27, NULL, 'david.veiga@ideiacv.com', '::1', 1, '2026-07-13 17:10:45'),
(28, NULL, 'david.veiga@ideiacv.com', '::1', 1, '2026-07-13 17:26:08'),
(29, NULL, 'david.veiga@ideiacv.com', '::1', 0, '2026-07-13 17:39:40'),
(30, NULL, 'david.veiga@ideiacv.com', '::1', 0, '2026-07-13 17:40:43'),
(31, NULL, 'david.veiga@ideiacv.com', '::1', 0, '2026-07-13 17:41:05'),
(32, NULL, 'david.veiga@ideiacv.com', '::1', 0, '2026-07-13 17:41:12'),
(33, 4, 'david.veiga@ideiacv.com', '::1', 1, '2026-07-13 17:42:04'),
(34, 4, 'david.veiga@ideiacv.com', '::ffff:192.168.50.25', 1, '2026-07-13 17:42:23'),
(35, 4, 'david.veiga@ideiacv.com', '::1', 1, '2026-07-20 11:46:35'),
(36, 4, 'david.veiga@ideiacv.com', '::1', 1, '2026-07-20 11:48:36'),
(37, 4, 'david.veiga@ideiacv.com', '::1', 1, '2026-07-20 12:16:55'),
(38, 4, 'david.veiga@ideiacv.com', '::1', 1, '2026-07-20 12:36:42'),
(39, 4, 'david.veiga@ideiacv.com', '::ffff:192.168.50.25', 1, '2026-07-20 13:04:56'),
(40, NULL, 'da33.veiga@gmail.com', '::ffff:192.168.50.25', 0, '2026-07-20 13:12:20'),
(41, NULL, 'da33.veiga@gmail.com', '::ffff:192.168.50.25', 0, '2026-07-20 13:15:59'),
(42, 5, 'da33veiga@gmail.com', '::ffff:192.168.50.25', 1, '2026-07-20 13:19:43'),
(43, 4, 'david.veiga@ideiacv.com', '::ffff:192.168.50.25', 1, '2026-08-06 17:35:14');

-- --------------------------------------------------------

--
-- Table structure for table `login_sessions`
--

CREATE TABLE `login_sessions` (
  `id` int UNSIGNED NOT NULL,
  `user_id` int UNSIGNED NOT NULL,
  `login_token_hash` varchar(255) NOT NULL,
  `expires_at` timestamp NOT NULL,
  `used_at` timestamp NULL DEFAULT NULL,
  `created_at` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

--
-- Dumping data for table `login_sessions`
--

INSERT INTO `login_sessions` (`id`, `user_id`, `login_token_hash`, `expires_at`, `used_at`, `created_at`, `updated_at`) VALUES
(1, 4, '33be29bbb0fa2040438335645c3c41a45916a0006bb1fa5ce53332fbe1bc9c5c', '2026-08-06 17:38:07', NULL, '2026-08-06 17:33:07', '2026-08-06 17:33:07'),
(2, 4, 'e8f91c14e6d3aef0b50d52a2ace49c0b973f76bc0b0383b9f359a84c7f0a0c05', '2026-08-06 17:40:10', '2026-08-06 17:35:14', '2026-08-06 17:35:09', '2026-08-06 17:35:14');

-- --------------------------------------------------------

--
-- Table structure for table `otp_codes`
--

CREATE TABLE `otp_codes` (
  `id` int UNSIGNED NOT NULL,
  `user_id` int UNSIGNED NOT NULL,
  `code` varchar(6) NOT NULL,
  `type` enum('login','verify_phone','verify_email','reset_password') NOT NULL,
  `expires_at` timestamp NOT NULL,
  `used_at` timestamp NULL DEFAULT NULL,
  `attempts` int DEFAULT '0',
  `created_at` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

--
-- Dumping data for table `otp_codes`
--

INSERT INTO `otp_codes` (`id`, `user_id`, `code`, `type`, `expires_at`, `used_at`, `attempts`, `created_at`, `updated_at`) VALUES
(1, 4, '801563', 'login', '2026-08-03 11:19:15', '2026-08-03 11:14:19', 0, '2026-08-03 11:14:14', '2026-08-03 11:14:14'),
(2, 4, '643441', 'login', '2026-08-03 11:19:19', '2026-08-06 17:32:17', 0, '2026-08-03 11:14:18', '2026-08-03 11:14:18'),
(3, 4, '897012', 'login', '2026-08-06 17:37:17', '2026-08-06 17:33:07', 0, '2026-08-06 17:32:17', '2026-08-06 17:32:17'),
(4, 4, '511023', 'login', '2026-08-06 17:38:07', '2026-08-06 17:35:10', 0, '2026-08-06 17:33:07', '2026-08-06 17:33:07'),
(5, 4, '701212', 'login', '2026-08-06 17:40:10', '2026-08-06 17:35:14', 0, '2026-08-06 17:35:09', '2026-08-06 17:35:09');

-- --------------------------------------------------------

--
-- Table structure for table `payments`
--

CREATE TABLE `payments` (
  `id` int UNSIGNED NOT NULL,
  `user_id` int UNSIGNED NOT NULL,
  `subscription_id` int UNSIGNED DEFAULT NULL,
  `invoice_id` int UNSIGNED DEFAULT NULL,
  `amount_cve` int UNSIGNED NOT NULL,
  `payment_method` varchar(100) DEFAULT NULL,
  `status` enum('pending','completed','failed','refunded') DEFAULT 'pending',
  `transaction_id` varchar(255) DEFAULT NULL,
  `paid_at` timestamp NULL DEFAULT NULL,
  `created_at` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

-- --------------------------------------------------------

--
-- Table structure for table `place_likes`
--

CREATE TABLE `place_likes` (
  `id` int UNSIGNED NOT NULL,
  `user_id` int UNSIGNED NOT NULL,
  `place_id` int UNSIGNED NOT NULL,
  `created_at` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

-- --------------------------------------------------------

--
-- Table structure for table `refresh_tokens`
--

CREATE TABLE `refresh_tokens` (
  `id` int UNSIGNED NOT NULL,
  `token_hash` varchar(255) NOT NULL,
  `user_id` int UNSIGNED NOT NULL,
  `expires_at` timestamp NOT NULL,
  `revoked` tinyint(1) DEFAULT '0',
  `created_at` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `used_at` timestamp NULL DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

--
-- Dumping data for table `refresh_tokens`
--

INSERT INTO `refresh_tokens` (`id`, `token_hash`, `user_id`, `expires_at`, `revoked`, `created_at`, `updated_at`, `used_at`) VALUES
(23, 'e5f01899a76789333641e4420a7fe77551dd89bd128cf0afc1fb93f7588f58fa', 4, '2026-07-20 17:42:05', 0, '2026-07-13 17:42:04', '2026-07-13 17:42:04', NULL),
(24, '7cf117d0b75e709c5abf865aadb7480f24cf49cd159109e1ae2a4d528bf12770', 4, '2026-07-20 17:42:23', 1, '2026-07-13 17:42:23', '2026-07-13 17:42:23', NULL),
(25, '510af9c7c1c1ef12f057922abf4430bd45b8778d5f328dc3aabd80d7c419875e', 4, '2026-07-27 11:46:35', 0, '2026-07-20 11:46:35', '2026-07-20 11:46:35', NULL),
(26, '3535edcfbb694364d55e953cf0781ac6cf33cb99d6daf5ba1ce883e3ca6774f9', 4, '2026-07-27 11:48:36', 0, '2026-07-20 11:48:36', '2026-07-20 11:48:36', NULL),
(27, '346ef60d3219b320cc8709dc75975e8b57cfe65d5db0ed23b036ad1c00ef67db', 4, '2026-07-27 12:16:56', 0, '2026-07-20 12:16:55', '2026-07-20 12:16:55', NULL),
(28, '98651349651c14a0a23ed8bcbf04b0de4de4b7d64ab16047e49fb8d9be58bda7', 4, '2026-07-27 12:36:43', 0, '2026-07-20 12:36:42', '2026-07-20 12:36:42', NULL),
(29, '176e7b07e590ce4e116e032398e3611d1405c8153a18eb32483f123207254121', 4, '2026-07-27 13:04:57', 1, '2026-07-20 13:04:56', '2026-07-20 13:04:56', NULL),
(30, '275ba7402eacd630f3cd7c94aec75284eaf035ade3890895310ca0883318ff68', 5, '2026-07-27 13:09:55', 0, '2026-07-20 13:09:54', '2026-07-20 13:09:54', NULL),
(31, 'ba88b5831cf17bb4f497fe7900a2a2eb4e5ef591b949165c88a6b263276daeb6', 5, '2026-07-27 13:19:44', 1, '2026-07-20 13:19:43', '2026-07-20 13:19:43', NULL),
(34, 'b9846cbdf3b32c868352e27e0d032066da279e2334d66c03cf0e78db6fe6c1c5', 4, '2026-08-13 17:35:14', 1, '2026-08-06 17:35:14', '2026-08-06 17:35:14', '2026-08-06 17:55:10'),
(35, '54f6c44045e8a7e9205c046ba581afb98768c7ee4e6b45d99679a8009608e6ac', 4, '2026-08-13 17:55:10', 0, '2026-08-06 17:55:10', '2026-08-06 17:55:10', NULL);

-- --------------------------------------------------------

--
-- Table structure for table `reviews`
--

CREATE TABLE `reviews` (
  `id` int UNSIGNED NOT NULL,
  `user_id` int UNSIGNED NOT NULL,
  `place_id` int UNSIGNED DEFAULT NULL,
  `guide_id` int UNSIGNED DEFAULT NULL,
  `rating` decimal(2,1) NOT NULL,
  `comment` text NOT NULL,
  `photos` json DEFAULT NULL,
  `created_at` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

-- --------------------------------------------------------

--
-- Table structure for table `shares`
--

CREATE TABLE `shares` (
  `id` int UNSIGNED NOT NULL,
  `user_id` int UNSIGNED DEFAULT NULL,
  `place_id` int UNSIGNED NOT NULL,
  `share_type` enum('whatsapp','facebook','instagram','twitter','link','other') NOT NULL,
  `platform_info` varchar(100) DEFAULT NULL,
  `created_at` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

-- --------------------------------------------------------

--
-- Table structure for table `subscriptions`
--

CREATE TABLE `subscriptions` (
  `id` int UNSIGNED NOT NULL,
  `user_id` int UNSIGNED NOT NULL,
  `plan` enum('free','premium','guide_pro') NOT NULL DEFAULT 'free',
  `status` enum('active','expired','cancelled') NOT NULL DEFAULT 'active',
  `starts_at` timestamp NOT NULL,
  `expires_at` timestamp NULL DEFAULT NULL,
  `payment_method` varchar(50) DEFAULT NULL,
  `stripe_subscription_id` varchar(255) DEFAULT NULL,
  `price_cve` int DEFAULT NULL,
  `created_at` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

--
-- Dumping data for table `subscriptions`
--

INSERT INTO `subscriptions` (`id`, `user_id`, `plan`, `status`, `starts_at`, `expires_at`, `payment_method`, `stripe_subscription_id`, `price_cve`, `created_at`, `updated_at`) VALUES
(1, 2, 'premium', 'active', '2026-03-23 13:25:42', '2027-03-23 13:25:42', 'test', NULL, 3900, '2026-03-23 13:25:42', '2026-03-23 13:25:42');

-- --------------------------------------------------------

--
-- Table structure for table `support_tickets`
--

CREATE TABLE `support_tickets` (
  `id` int UNSIGNED NOT NULL,
  `user_id` int UNSIGNED NOT NULL,
  `subject` varchar(255) NOT NULL,
  `message` text NOT NULL,
  `status` enum('open','in_progress','resolved','closed') DEFAULT 'open',
  `priority` enum('low','medium','high','urgent') DEFAULT 'medium',
  `assigned_to` int UNSIGNED DEFAULT NULL,
  `created_at` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

-- --------------------------------------------------------

--
-- Table structure for table `tourist_places`
--

CREATE TABLE `tourist_places` (
  `id` int UNSIGNED NOT NULL,
  `name` varchar(255) NOT NULL,
  `island` enum('Santiago','Sal','Fogo','Boa Vista','São Vicente','Santo Antão','Maio','Brava','São Nicolau') NOT NULL,
  `category` enum('praia','montanha','historia','cultura','natureza') NOT NULL,
  `latitude` decimal(10,7) NOT NULL,
  `longitude` decimal(10,7) NOT NULL,
  `description` text NOT NULL,
  `image_url` varchar(500) NOT NULL,
  `likes` int DEFAULT '0',
  `share_count` int DEFAULT '0',
  `rating` decimal(2,1) DEFAULT '0.0',
  `opening_hours` varchar(100) DEFAULT NULL,
  `entry_price` varchar(50) DEFAULT NULL,
  `created_at` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

--
-- Dumping data for table `tourist_places`
--

INSERT INTO `tourist_places` (`id`, `name`, `island`, `category`, `latitude`, `longitude`, `description`, `image_url`, `likes`, `share_count`, `rating`, `opening_hours`, `entry_price`, `created_at`, `updated_at`) VALUES
(1, 'Cidade Velha', 'Santiago', 'historia', 14.9167000, -23.6069000, 'Antiga capital de Cabo Verde e Patrimônio Mundial da UNESCO. Fundada em 1462, foi a primeira cidade europeia nos trópicos. Possui fortaleza histórica, pelourinho e ruínas coloniais que contam a história da colonização portuguesa e do comércio de escravos.', 'https://images.unsplash.com/photo-1591634616938-1dfa7ee2e617', 1245, 0, 4.8, '08:00 - 18:00', '500 CVE', '2026-07-09 15:29:50', '2026-07-09 15:29:50'),
(2, 'Pico do Fogo', 'Fogo', 'montanha', 14.9495000, -24.3449000, 'Vulcão ativo com 2.829 metros de altitude, o ponto mais alto de Cabo Verde. A última erupção foi em 2014. Oferece trilhas desafiadoras com vistas espetaculares da cratera e do oceano. A subida leva cerca de 4-6 horas.', 'https://images.unsplash.com/photo-1506905925346-21bda4d32df4', 2103, 0, 4.9, '06:00 - 16:00', 'Gratuito', '2026-07-09 15:29:50', '2026-07-09 15:29:50'),
(3, 'Praia de Santa Maria', 'Sal', 'praia', 16.5960000, -22.9041000, 'Uma das praias mais famosas de Cabo Verde, com areia branca e águas cristalinas azul-turquesa. Excelente para windsurf, kitesurf e mergulho. A vila de Santa Maria oferece restaurantes, bares e artesanato local.', 'https://images.unsplash.com/photo-1559827260-dc66d52bef19', 3421, 0, 4.7, '24 horas', 'Gratuito', '2026-07-09 15:29:50', '2026-07-09 15:29:50'),
(4, 'Salinas de Pedra de Lume', 'Sal', 'natureza', 16.7542000, -22.8954000, 'Crateras de sal vulcânicas onde você pode flutuar em águas salgadas similares ao Mar Morto. As salinas datam do século XVIII e estão dentro de uma cratera vulcânica. A concentração de sal permite flutuação natural.', 'https://images.unsplash.com/photo-1582407947304-fd86f028f716', 1876, 0, 4.6, '09:00 - 17:00', '500 CVE', '2026-07-09 15:29:50', '2026-07-09 15:29:50'),
(5, 'Mercado de Assomada', 'Santiago', 'cultura', 15.1000000, -23.6833000, 'O maior mercado a céu aberto de Cabo Verde, realizado às quartas-feiras e sábados. Encontre frutas tropicais, especiarias, artesanato local, tecidos tradicionais e experimente a autêntica vida cabo-verdiana.', 'https://images.unsplash.com/photo-1555243896-c709bfa0b564', 892, 0, 4.5, 'Qua e Sáb: 06:00 - 14:00', 'Gratuito', '2026-07-09 15:29:50', '2026-07-09 15:29:50'),
(6, 'Praia de Chaves', 'Boa Vista', 'praia', 16.1167000, -22.8833000, 'Praia selvagem de 5km com dunas de areia dourada e águas azuis transparentes. Local de desova de tartarugas marinhas (jul-out). Ideal para caminhadas na praia e observação do pôr do sol.', 'https://images.unsplash.com/photo-1507525428034-b723cf961d3e', 2654, 0, 4.8, '24 horas', 'Gratuito', '2026-07-09 15:29:50', '2026-07-09 15:29:50'),
(7, 'Mindelo - Baía de São Vicente', 'São Vicente', 'cultura', 16.8892000, -24.9881000, 'Capital cultural de Cabo Verde, berço da famosa Cesária Évora. A cidade portuária oferece arquitetura colonial, vida noturna vibrante, música ao vivo, festivais e o famoso Carnaval cabo-verdiano.', 'https://images.unsplash.com/photo-1514845994215-0f5e2424ff02', 1567, 0, 4.7, '24 horas', 'Gratuito', '2026-07-09 15:29:50', '2026-07-09 15:29:50'),
(8, 'Ponta do Sol', 'Santo Antão', 'natureza', 17.2058000, -25.0931000, 'Vila remota acessível por estrada panorâmica de montanha. Rodeada por picos dramáticos e vales verdejantes. Ponto de partida para trilhas de trekking espetaculares.', 'https://images.unsplash.com/photo-1506905925346-21bda4d32df4', 1234, 0, 4.9, '24 horas', 'Gratuito', '2026-07-09 15:29:50', '2026-07-09 15:29:50'),
(9, 'Deserto de Viana', 'Boa Vista', 'natureza', 16.1500000, -22.8167000, 'Paisagem desértica única em Cabo Verde com dunas de areia que se estendem até o oceano. Passeios de quadriciclo e buggy são populares. Contraste impressionante entre dunas douradas e o oceano azul.', 'https://images.unsplash.com/photo-1473496169904-658ba7c44d8a', 1845, 0, 4.6, '24 horas', 'Gratuito', '2026-07-09 15:29:50', '2026-07-09 15:29:50'),
(10, 'Tarrafal', 'Santiago', 'praia', 15.2786000, -23.7514000, 'Praia paradisíaca com águas calmas e cristalinas, ideal para famílias. A vila possui campo de concentração histórico da era colonial portuguesa, agora museu memorial.', 'https://images.unsplash.com/photo-1519046904884-53103b34b206', 1456, 0, 4.7, '24 horas', 'Gratuito', '2026-07-09 15:29:50', '2026-07-09 15:29:50'),
(11, 'Buracona - Olho Azul', 'Sal', 'natureza', 16.8333000, -22.9333000, 'Caverna marinha onde o sol cria um efeito de \"olho azul\" luminoso na água entre 10h-14h. Piscina natural formada por rochas vulcânicas. Excelente para snorkeling e observação de vida marinha.', 'https://images.unsplash.com/photo-1583212292454-1fe6229603b7', 2178, 0, 4.8, 'Melhor entre 10:00 - 14:00', '200 CVE', '2026-07-09 15:29:50', '2026-07-09 15:29:50'),
(12, 'Fajã de Água', 'Brava', 'natureza', 14.8500000, -24.7167000, 'Vila isolada acessível apenas por trilha ou barco. Rodeada por falésias dramáticas e o oceano Atlântico. Oferece tranquilidade absoluta e vistas deslumbrantes.', 'https://images.unsplash.com/photo-1506905925346-21bda4d32df4', 678, 0, 4.9, '24 horas', 'Gratuito', '2026-07-09 15:29:50', '2026-07-09 15:29:50'),
(45, 'Lighthouse Dona Maria Pia', 'Santiago', 'cultura', 14.9003920, -23.5092390, 'Lighthouse Dona Maria Pia é um ponto turístico localizado em Santiago, Cabo Verde. Um destino imperdível para conhecer a cultura e beleza natural do arquipélago.', 'https://maps.gstatic.com/mapfiles/place_api/icons/v1/png_71/generic_business-71.png', 0, 0, 0.0, NULL, NULL, '2026-07-09 15:29:50', '2026-07-09 15:29:50'),
(46, 'Discover santiago island', 'Santiago', 'cultura', 14.9172290, -23.5093860, 'Discover santiago island é um ponto turístico localizado em Santiago, Cabo Verde. Um destino imperdível para conhecer a cultura e beleza natural do arquipélago.', 'https://maps.gstatic.com/mapfiles/place_api/icons/v1/png_71/generic_business-71.png', 0, 0, 0.0, NULL, NULL, '2026-07-09 15:29:50', '2026-07-09 15:29:50'),
(47, 'Quebra Canela', 'Santiago', 'cultura', 14.9040490, -23.5171400, 'Quebra Canela is a subdivision of the city of Praia in the island of Santiago, Cape Verde.', 'https://maps.gstatic.com/mapfiles/place_api/icons/v1/png_71/geocode-71.png', 0, 0, 0.0, NULL, NULL, '2026-07-09 15:29:50', '2026-07-09 15:29:50'),
(48, 'Quintal da Música', 'Santiago', 'cultura', 14.9214500, -23.5070740, 'Quintal da Música, abbreviation: 5tal da Música is a music pub located in the downtown area of Praia', 'https://maps.gstatic.com/mapfiles/place_api/icons/v1/png_71/restaurant-71.png', 0, 0, 0.0, NULL, NULL, '2026-07-09 15:29:50', '2026-07-09 15:29:50'),
(49, 'Tira Chapéu', 'Santiago', 'cultura', 14.9156060, -23.5220360, 'Tira Chapéu is a subdivision of the city of Praia in the island of Santiago, Cape Verde.', 'https://maps.gstatic.com/mapfiles/place_api/icons/v1/png_71/geocode-71.png', 0, 0, 0.0, NULL, NULL, '2026-07-09 15:29:50', '2026-07-09 15:29:50'),
(50, 'Quartel Jaime Mota', 'Santiago', 'historia', 14.9162080, -23.5088770, 'Quartel Jaime Mota is a historical building in the historic city centre (Plateau) of Praia, Cape Verde.', 'https://maps.gstatic.com/mapfiles/place_api/icons/v1/png_71/generic_business-71.png', 0, 0, 0.0, NULL, NULL, '2026-07-09 15:29:50', '2026-07-09 15:29:50'),
(51, 'Plateau', 'Santiago', 'cultura', 14.9192760, -23.5081180, 'In geology and physical geography, a plateau, also called a high plain or a tableland...', 'https://maps.gstatic.com/mapfiles/place_api/icons/v1/png_71/geocode-71.png', 0, 0, 0.0, NULL, NULL, '2026-07-09 15:29:50', '2026-07-09 15:29:50'),
(52, 'Prainha Beach', 'Santiago', 'praia', 14.9041210, -23.5117460, 'Prainha Beach é um ponto turístico localizado em Santiago, Cabo Verde. Um destino imperdível para conhecer a cultura e beleza natural do arquipélago.', 'https://maps.gstatic.com/mapfiles/place_api/icons/v1/png_71/geocode-71.png', 0, 0, 0.0, NULL, NULL, '2026-07-09 15:29:50', '2026-07-09 15:29:50'),
(53, 'Resistance Museum', 'Santiago', 'historia', 15.2634800, -23.7437360, 'Resistance Museum é um ponto turístico localizado em Santiago, Cabo Verde. Um destino imperdível para conhecer a cultura e beleza natural do arquipélago.', 'https://maps.gstatic.com/mapfiles/place_api/icons/v1/png_71/museum-71.png', 0, 0, 0.0, NULL, NULL, '2026-07-09 15:29:50', '2026-07-09 15:29:50'),
(54, 'Logan Tours • Sal Island Tour', 'Santiago', 'cultura', 16.7544380, -22.9300770, 'Logan Tours • Sal Island Tour é um ponto turístico localizado em Santiago, Cabo Verde. Um destino imperdível para conhecer a cultura e beleza natural do arquipélago.', 'https://maps.gstatic.com/mapfiles/place_api/icons/v1/png_71/generic_business-71.png', 0, 0, 0.0, NULL, NULL, '2026-07-09 15:29:50', '2026-07-09 15:29:50'),
(55, 'Sea Turtle', 'Santiago', 'cultura', 16.1760400, -22.9164280, 'Sea turtles, sometimes called marine turtles, are reptiles...', 'https://maps.gstatic.com/mapfiles/place_api/icons/v1/png_71/generic_business-71.png', 0, 0, 0.0, NULL, NULL, '2026-07-09 15:29:50', '2026-07-09 15:29:50'),
(56, 'Pachamama Eco Park - Viveiro Botanical Garden', 'Santiago', 'cultura', 16.6214630, -22.9178980, 'Pachamama Eco Park - Viveiro Botanical Garden é um ponto turístico localizado em Santiago, Cabo Verde. Um destino imperdível para conhecer a cultura e beleza natural do arquipélago.', 'https://maps.gstatic.com/mapfiles/place_api/icons/v1/png_71/park-71.png', 0, 0, 0.0, NULL, NULL, '2026-07-09 15:29:50', '2026-07-09 15:29:50'),
(57, 'Monte Leão', 'Santiago', 'montanha', 16.6986830, -22.9815100, 'Rabo de Junco is a hill on the west coast of the island of Sal in Cape Verde.', 'https://maps.gstatic.com/mapfiles/place_api/icons/v1/png_71/generic_business-71.png', 0, 0, 0.0, NULL, NULL, '2026-07-09 15:29:50', '2026-07-09 15:29:50'),
(58, 'Fogo National Park', 'Fogo', 'natureza', 14.9812530, -24.3579130, 'Fogo Natural Park, on the island of Fogo, is one of ten natural parks in the country of Cape Verde.', 'https://maps.gstatic.com/mapfiles/place_api/icons/v1/png_71/park-71.png', 0, 0, 0.0, NULL, NULL, '2026-07-09 15:29:50', '2026-07-09 15:29:50'),
(59, 'Scenic Viewpoint', 'Fogo', 'natureza', 14.9134900, -24.2930240, 'Scenic Viewpoint é um ponto turístico localizado em Fogo, Cabo Verde. Um destino imperdível para conhecer a cultura e beleza natural do arquipélago.', 'https://maps.gstatic.com/mapfiles/place_api/icons/v1/png_71/generic_business-71.png', 0, 0, 0.0, NULL, NULL, '2026-07-09 15:29:50', '2026-07-09 15:29:50'),
(60, 'Gruta de Aguas Belas', 'Fogo', 'natureza', 15.0999000, -23.7706350, 'Gruta de Aguas Belas é um ponto turístico localizado em Fogo, Cabo Verde. Um destino imperdível para conhecer a cultura e beleza natural do arquipélago.', 'https://maps.gstatic.com/mapfiles/place_api/icons/v1/png_71/generic_business-71.png', 0, 0, 0.0, NULL, NULL, '2026-07-09 15:29:50', '2026-07-09 15:29:50'),
(61, 'Praia de Fonte Bila', 'Fogo', 'praia', 14.8931190, -24.5017250, 'Praia de Fonte Bila é um ponto turístico localizado em Fogo, Cabo Verde. Um destino imperdível para conhecer a cultura e beleza natural do arquipélago.', 'https://maps.gstatic.com/mapfiles/place_api/icons/v1/png_71/generic_business-71.png', 0, 0, 0.0, NULL, NULL, '2026-07-09 15:29:50', '2026-07-09 15:29:50'),
(62, 'Qualitur viagens e turismo', 'Fogo', 'cultura', 14.8940840, -24.4995120, 'Qualitur viagens e turismo é um ponto turístico localizado em Fogo, Cabo Verde. Um destino imperdível para conhecer a cultura e beleza natural do arquipélago.', 'https://maps.gstatic.com/mapfiles/place_api/icons/v1/png_71/generic_business-71.png', 0, 0, 0.0, NULL, NULL, '2026-07-09 15:29:50', '2026-07-09 15:29:50'),
(63, 'Serra Malagueta Natural Park', 'Fogo', 'natureza', 15.1856010, -23.6770010, 'Serra Malagueta Natural Park é um ponto turístico localizado em Fogo, Cabo Verde. Um destino imperdível para conhecer a cultura e beleza natural do arquipélago.', 'https://maps.gstatic.com/mapfiles/place_api/icons/v1/png_71/park-71.png', 0, 0, 0.0, NULL, NULL, '2026-07-09 15:29:50', '2026-07-09 15:29:50'),
(64, 'Tourismaio | Agência de Turismo', 'Maio', 'cultura', 15.1397190, -23.2126490, 'Tourismaio | Agência de Turismo é um ponto turístico localizado em Maio, Cabo Verde. Um destino imperdível para conhecer a cultura e beleza natural do arquipélago.', 'https://maps.gstatic.com/mapfiles/place_api/icons/v1/png_71/generic_business-71.png', 0, 0, 0.0, NULL, NULL, '2026-07-09 15:29:50', '2026-07-09 15:29:50'),
(65, 'Fontainhas', 'Santo Antão', 'cultura', 17.1879610, -25.1040550, 'Fontainhas is a settlement in the northern part of the island of Santo Antão, Cape Verde.', 'https://maps.gstatic.com/mapfiles/place_api/icons/v1/png_71/generic_business-71.png', 0, 0, 0.0, NULL, NULL, '2026-07-09 15:29:50', '2026-07-09 15:29:50'),
(66, 'Green Turtle Diving Center', 'Santo Antão', 'cultura', 17.0177430, -25.0738380, 'Green Turtle Diving Center é um ponto turístico localizado em Santo Antão, Cabo Verde. Um destino imperdível para conhecer a cultura e beleza natural do arquipélago.', 'https://maps.gstatic.com/mapfiles/place_api/icons/v1/png_71/generic_business-71.png', 0, 0, 0.0, NULL, NULL, '2026-07-09 15:29:50', '2026-07-09 15:29:50'),
(67, 'Santo antao discovery', 'Santo Antão', 'natureza', 17.0244730, -25.0667420, 'Santo antao discovery é um ponto turístico localizado em Santo Antão, Cabo Verde. Um destino imperdível para conhecer a cultura e beleza natural do arquipélago.', 'https://maps.gstatic.com/mapfiles/place_api/icons/v1/png_71/park-71.png', 0, 0, 0.0, NULL, NULL, '2026-07-09 15:29:50', '2026-07-09 15:29:50'),
(68, 'Vale do Paúl', 'Santo Antão', 'natureza', 17.1181080, -25.0504940, 'Vale do Paúl é um ponto turístico localizado em Santo Antão, Cabo Verde. Um destino imperdível para conhecer a cultura e beleza natural do arquipélago.', 'https://maps.gstatic.com/mapfiles/place_api/icons/v1/png_71/park-71.png', 0, 0, 0.0, NULL, NULL, '2026-07-09 15:29:50', '2026-07-09 15:29:50'),
(69, 'Santo Antao Tours', 'Santo Antão', 'cultura', 17.0912370, -25.1414840, 'Santo Antao Tours é um ponto turístico localizado em Santo Antão, Cabo Verde. Um destino imperdível para conhecer a cultura e beleza natural do arquipélago.', 'https://maps.gstatic.com/mapfiles/place_api/icons/v1/png_71/generic_business-71.png', 0, 0, 0.0, NULL, NULL, '2026-07-09 15:29:50', '2026-07-09 15:29:50'),
(70, 'Pico da Cruz', 'Santo Antão', 'montanha', 17.1166670, -25.0333330, 'Pico da Cruz is a mountain in the eastern part of the island of Santo Antão.', 'https://maps.gstatic.com/mapfiles/place_api/icons/v1/png_71/geocode-71.png', 0, 0, 0.0, NULL, NULL, '2026-07-09 15:29:50', '2026-07-09 15:29:50'),
(71, 'Cruzinha', 'Santo Antão', 'cultura', 17.1695230, -25.1659420, 'The Cruzinha Nature Reserve is a protected area in the northern part of the island of Santo Antão', 'https://maps.gstatic.com/mapfiles/place_api/icons/v1/png_71/geocode-71.png', 0, 0, 0.0, NULL, NULL, '2026-07-09 15:29:50', '2026-07-09 15:29:50'),
(72, 'Hiking Sao Nicolau', 'São Nicolau', 'cultura', 16.5664310, -24.3580450, 'Hiking Sao Nicolau é um ponto turístico localizado em São Nicolau, Cabo Verde. Um destino imperdível para conhecer a cultura e beleza natural do arquipélago.', 'https://maps.gstatic.com/mapfiles/place_api/icons/v1/png_71/generic_business-71.png', 0, 0, 0.0, NULL, NULL, '2026-07-09 15:29:50', '2026-07-09 15:29:50'),
(73, 'Parque Natural Monte Gordo', 'São Nicolau', 'montanha', 16.6220430, -24.3362670, 'Parque Natural Monte Gordo é um ponto turístico localizado em São Nicolau, Cabo Verde. Um destino imperdível para conhecer a cultura e beleza natural do arquipélago.', 'https://maps.gstatic.com/mapfiles/place_api/icons/v1/png_71/park-71.png', 0, 0, 0.0, NULL, NULL, '2026-07-09 15:29:50', '2026-07-09 15:29:50'),
(74, 'Carberinho', 'São Nicolau', 'cultura', 16.6394180, -24.4267560, 'Carberinho é um ponto turístico localizado em São Nicolau, Cabo Verde. Um destino imperdível para conhecer a cultura e beleza natural do arquipélago.', 'https://maps.gstatic.com/mapfiles/place_api/icons/v1/png_71/generic_business-71.png', 0, 0, 0.0, NULL, NULL, '2026-07-09 15:29:50', '2026-07-09 15:29:50'),
(75, 'Sao Nicolau Diving', 'São Nicolau', 'cultura', 16.5540650, -24.3578820, 'Sao Nicolau Diving é um ponto turístico localizado em São Nicolau, Cabo Verde. Um destino imperdível para conhecer a cultura e beleza natural do arquipélago.', 'https://maps.gstatic.com/mapfiles/place_api/icons/v1/png_71/generic_business-71.png', 0, 0, 0.0, NULL, NULL, '2026-07-09 15:29:50', '2026-07-09 15:29:50'),
(76, 'Baixo Rocha', 'São Nicolau', 'cultura', 16.5241340, -24.3350000, 'Baixo Rocha é um ponto turístico localizado em São Nicolau, Cabo Verde. Um destino imperdível para conhecer a cultura e beleza natural do arquipélago.', 'https://maps.gstatic.com/mapfiles/place_api/icons/v1/png_71/generic_business-71.png', 0, 0, 0.0, NULL, NULL, '2026-07-09 15:29:50', '2026-07-09 15:29:50');

-- --------------------------------------------------------

--
-- Table structure for table `users`
--

CREATE TABLE `users` (
  `id` int UNSIGNED NOT NULL,
  `email` varchar(255) NOT NULL,
  `phone` varchar(20) DEFAULT NULL,
  `password_hash` varchar(255) NOT NULL,
  `name` varchar(255) NOT NULL,
  `avatar_url` varchar(500) DEFAULT NULL,
  `email_verified_at` timestamp NULL DEFAULT NULL,
  `phone_verified_at` timestamp NULL DEFAULT NULL,
  `expo_push_token` varchar(255) DEFAULT NULL,
  `created_at` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `phone_country_code` varchar(10) DEFAULT NULL,
  `role` enum('user','admin') NOT NULL DEFAULT 'user',
  `blocked_at` timestamp NULL DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

--
-- Dumping data for table `users`
--

INSERT INTO `users` (`id`, `email`, `phone`, `password_hash`, `name`, `avatar_url`, `email_verified_at`, `phone_verified_at`, `expo_push_token`, `created_at`, `updated_at`, `phone_country_code`, `role`, `blocked_at`) VALUES
(2, 'premium@krioltur.cv', '+238555999888', '$2a$12$TJ6orsYHyKisSYV4fGwhruY.VlHtWF7kncDUwcWymacEuVfPQ46Su', 'Turista Premium', NULL, NULL, NULL, NULL, '2026-03-23 13:25:42', '2026-03-23 13:25:42', NULL, 'user', NULL),
(4, 'david.veiga@ideiacv.com', NULL, '$2a$12$dk/v0auO/3yDjQqYnYZkieiHNg1F6xwMwfGKKNtaeTOLWFlSipyRC', 'David Veiga', NULL, NULL, NULL, 'ExponentPushToken[HK5vKOMblRzRDdYqtuWaNU]', '2026-07-13 17:41:41', '2026-07-13 17:41:41', NULL, 'admin', NULL),
(5, 'da33veiga@gmail.com', '5556789', '$2a$12$7aU6GBzOfxoWA0KEULWzaez/wy3XLg6gSQfI1RPmhzGmp.khSBcgO', 'David Veiga', NULL, NULL, NULL, NULL, '2026-07-20 13:09:54', '2026-07-20 13:25:53', '+238', 'user', NULL);

-- --------------------------------------------------------

--
-- Table structure for table `user_preferences`
--

CREATE TABLE `user_preferences` (
  `id` int UNSIGNED NOT NULL,
  `user_id` int UNSIGNED NOT NULL,
  `push_notifications` tinyint(1) DEFAULT '1',
  `location_services` tinyint(1) DEFAULT '1',
  `app_language` enum('pt-BR','en','es') NOT NULL DEFAULT 'pt-BR',
  `created_at` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

--
-- Dumping data for table `user_preferences`
--

INSERT INTO `user_preferences` (`id`, `user_id`, `push_notifications`, `location_services`, `app_language`, `created_at`, `updated_at`) VALUES
(1, 2, 1, 1, 'pt-BR', '2026-03-23 13:25:42', '2026-03-23 13:25:42'),
(3, 4, 1, 1, 'pt-BR', '2026-07-13 17:46:40', '2026-07-13 17:46:40'),
(4, 5, 1, 1, 'pt-BR', '2026-07-20 13:19:46', '2026-07-20 13:19:46');

-- --------------------------------------------------------

--
-- Table structure for table `user_profiles`
--

CREATE TABLE `user_profiles` (
  `id` int UNSIGNED NOT NULL,
  `user_id` int UNSIGNED NOT NULL,
  `places_visited` int DEFAULT '0',
  `favorite_count` int DEFAULT '0',
  `reviews_count` int DEFAULT '0',
  `member_since` varchar(50) DEFAULT NULL,
  `created_at` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

--
-- Dumping data for table `user_profiles`
--

INSERT INTO `user_profiles` (`id`, `user_id`, `places_visited`, `favorite_count`, `reviews_count`, `member_since`, `created_at`, `updated_at`) VALUES
(2, 2, 8, 5, 3, '2026-03-23 12:25:41.576', '2026-03-23 13:25:42', '2026-03-23 13:25:42'),
(4, 5, 0, 0, 0, 'julho de 2026', '2026-07-20 13:09:54', '2026-07-20 13:09:54');

--
-- Indexes for dumped tables
--

--
-- Indexes for table `admin_audit_logs`
--
ALTER TABLE `admin_audit_logs`
  ADD PRIMARY KEY (`id`),
  ADD KEY `admin_audit_logs_entity_type_entity_id_index` (`entity_type`,`entity_id`),
  ADD KEY `admin_audit_logs_admin_user_id_index` (`admin_user_id`),
  ADD KEY `admin_audit_logs_created_at_index` (`created_at`);

--
-- Indexes for table `admin_notifications`
--
ALTER TABLE `admin_notifications`
  ADD PRIMARY KEY (`id`),
  ADD KEY `admin_notifications_admin_user_id_foreign` (`admin_user_id`),
  ADD KEY `idx_admin_notifications_read` (`read`);

--
-- Indexes for table `admin_roles`
--
ALTER TABLE `admin_roles`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `admin_roles_slug_unique` (`slug`);

--
-- Indexes for table `admin_role_assignments`
--
ALTER TABLE `admin_role_assignments`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `admin_role_assignments_user_id_role_id_unique` (`user_id`,`role_id`),
  ADD KEY `admin_role_assignments_role_id_foreign` (`role_id`);

--
-- Indexes for table `admin_settings`
--
ALTER TABLE `admin_settings`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `admin_settings_key_unique` (`key`);

--
-- Indexes for table `admin_teams`
--
ALTER TABLE `admin_teams`
  ADD PRIMARY KEY (`id`),
  ADD KEY `admin_teams_leader_id_foreign` (`leader_id`);

--
-- Indexes for table `admin_team_members`
--
ALTER TABLE `admin_team_members`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `admin_team_members_team_id_user_id_unique` (`team_id`,`user_id`),
  ADD KEY `admin_team_members_user_id_foreign` (`user_id`);

--
-- Indexes for table `chat_contacts`
--
ALTER TABLE `chat_contacts`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `chat_contacts_user_id_guide_id_unique` (`user_id`,`guide_id`),
  ADD KEY `chat_contacts_guide_id_foreign` (`guide_id`);

--
-- Indexes for table `chat_messages`
--
ALTER TABLE `chat_messages`
  ADD PRIMARY KEY (`id`),
  ADD KEY `chat_messages_sender_id_foreign` (`sender_id`),
  ADD KEY `chat_messages_conversation_id_created_at_index` (`conversation_id`,`created_at`),
  ADD KEY `chat_messages_conversation_id_read_index` (`conversation_id`,`read`);

--
-- Indexes for table `daily_usage`
--
ALTER TABLE `daily_usage`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `daily_usage_user_id_usage_date_unique` (`user_id`,`usage_date`);

--
-- Indexes for table `favorites`
--
ALTER TABLE `favorites`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `favorites_user_id_place_id_unique` (`user_id`,`place_id`),
  ADD KEY `favorites_place_id_foreign` (`place_id`),
  ADD KEY `favorites_user_id_index` (`user_id`);

--
-- Indexes for table `guides`
--
ALTER TABLE `guides`
  ADD PRIMARY KEY (`id`),
  ADD KEY `guides_island_index` (`island`),
  ADD KEY `guides_availability_index` (`availability`),
  ADD KEY `guides_verified_index` (`verified`),
  ADD KEY `guides_user_id_index` (`user_id`);

--
-- Indexes for table `guide_favorites`
--
ALTER TABLE `guide_favorites`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `guide_favorites_user_id_guide_id_unique` (`user_id`,`guide_id`),
  ADD KEY `guide_favorites_user_id_index` (`user_id`),
  ADD KEY `guide_favorites_guide_id_index` (`guide_id`);

--
-- Indexes for table `guide_likes`
--
ALTER TABLE `guide_likes`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `guide_likes_user_id_guide_id_unique` (`user_id`,`guide_id`),
  ADD KEY `guide_likes_user_id_index` (`user_id`),
  ADD KEY `guide_likes_guide_id_index` (`guide_id`);

--
-- Indexes for table `integrations`
--
ALTER TABLE `integrations`
  ADD PRIMARY KEY (`id`);

--
-- Indexes for table `inventory_items`
--
ALTER TABLE `inventory_items`
  ADD PRIMARY KEY (`id`);

--
-- Indexes for table `invoices`
--
ALTER TABLE `invoices`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `invoices_invoice_number_unique` (`invoice_number`),
  ADD KEY `invoices_user_id_foreign` (`user_id`),
  ADD KEY `invoices_subscription_id_foreign` (`subscription_id`);

--
-- Indexes for table `knex_migrations`
--
ALTER TABLE `knex_migrations`
  ADD PRIMARY KEY (`id`);

--
-- Indexes for table `knex_migrations_lock`
--
ALTER TABLE `knex_migrations_lock`
  ADD PRIMARY KEY (`index`);

--
-- Indexes for table `login_attempts`
--
ALTER TABLE `login_attempts`
  ADD PRIMARY KEY (`id`),
  ADD KEY `login_attempts_user_id_index` (`user_id`),
  ADD KEY `login_attempts_ip_address_index` (`ip_address`),
  ADD KEY `login_attempts_attempted_at_index` (`attempted_at`),
  ADD KEY `idx_login_attempts_ip` (`ip_address`),
  ADD KEY `idx_login_attempts_successful` (`successful`),
  ADD KEY `idx_login_attempts_attempted_at` (`attempted_at`);

--
-- Indexes for table `login_sessions`
--
ALTER TABLE `login_sessions`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `login_sessions_login_token_hash_unique` (`login_token_hash`),
  ADD KEY `login_sessions_login_token_hash_index` (`login_token_hash`),
  ADD KEY `login_sessions_user_id_index` (`user_id`),
  ADD KEY `login_sessions_expires_at_index` (`expires_at`);

--
-- Indexes for table `otp_codes`
--
ALTER TABLE `otp_codes`
  ADD PRIMARY KEY (`id`),
  ADD KEY `otp_codes_user_id_type_index` (`user_id`,`type`),
  ADD KEY `otp_codes_expires_at_index` (`expires_at`);

--
-- Indexes for table `payments`
--
ALTER TABLE `payments`
  ADD PRIMARY KEY (`id`),
  ADD KEY `payments_user_id_foreign` (`user_id`),
  ADD KEY `payments_subscription_id_foreign` (`subscription_id`),
  ADD KEY `payments_invoice_id_foreign` (`invoice_id`),
  ADD KEY `idx_payments_status` (`status`);

--
-- Indexes for table `place_likes`
--
ALTER TABLE `place_likes`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `place_likes_user_id_place_id_unique` (`user_id`,`place_id`),
  ADD KEY `place_likes_user_id_index` (`user_id`),
  ADD KEY `place_likes_place_id_index` (`place_id`);

--
-- Indexes for table `refresh_tokens`
--
ALTER TABLE `refresh_tokens`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `refresh_tokens_token_hash_unique` (`token_hash`),
  ADD KEY `refresh_tokens_token_hash_index` (`token_hash`),
  ADD KEY `refresh_tokens_user_id_index` (`user_id`),
  ADD KEY `refresh_tokens_expires_at_index` (`expires_at`);

--
-- Indexes for table `reviews`
--
ALTER TABLE `reviews`
  ADD PRIMARY KEY (`id`),
  ADD KEY `reviews_user_id_index` (`user_id`),
  ADD KEY `reviews_place_id_index` (`place_id`),
  ADD KEY `reviews_guide_id_index` (`guide_id`);

--
-- Indexes for table `shares`
--
ALTER TABLE `shares`
  ADD PRIMARY KEY (`id`),
  ADD KEY `shares_place_id_index` (`place_id`),
  ADD KEY `shares_user_id_index` (`user_id`),
  ADD KEY `shares_share_type_index` (`share_type`),
  ADD KEY `shares_created_at_index` (`created_at`);

--
-- Indexes for table `subscriptions`
--
ALTER TABLE `subscriptions`
  ADD PRIMARY KEY (`id`),
  ADD KEY `subscriptions_user_id_status_index` (`user_id`,`status`),
  ADD KEY `subscriptions_expires_at_index` (`expires_at`);

--
-- Indexes for table `support_tickets`
--
ALTER TABLE `support_tickets`
  ADD PRIMARY KEY (`id`),
  ADD KEY `support_tickets_user_id_foreign` (`user_id`),
  ADD KEY `idx_support_tickets_status` (`status`),
  ADD KEY `support_tickets_assigned_to_foreign` (`assigned_to`);

--
-- Indexes for table `tourist_places`
--
ALTER TABLE `tourist_places`
  ADD PRIMARY KEY (`id`),
  ADD KEY `tourist_places_island_index` (`island`),
  ADD KEY `tourist_places_category_index` (`category`),
  ADD KEY `tourist_places_rating_index` (`rating`);

--
-- Indexes for table `users`
--
ALTER TABLE `users`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `users_email_unique` (`email`),
  ADD UNIQUE KEY `users_phone_country_code_unique` (`phone`,`phone_country_code`),
  ADD KEY `users_email_index` (`email`),
  ADD KEY `users_phone_index` (`phone`),
  ADD KEY `users_role_index` (`role`);

--
-- Indexes for table `user_preferences`
--
ALTER TABLE `user_preferences`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `user_preferences_user_id_unique` (`user_id`),
  ADD KEY `user_preferences_user_id_index` (`user_id`);

--
-- Indexes for table `user_profiles`
--
ALTER TABLE `user_profiles`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `user_profiles_user_id_unique` (`user_id`);

--
-- AUTO_INCREMENT for dumped tables
--

--
-- AUTO_INCREMENT for table `admin_audit_logs`
--
ALTER TABLE `admin_audit_logs`
  MODIFY `id` int UNSIGNED NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=8;

--
-- AUTO_INCREMENT for table `admin_notifications`
--
ALTER TABLE `admin_notifications`
  MODIFY `id` int UNSIGNED NOT NULL AUTO_INCREMENT;

--
-- AUTO_INCREMENT for table `admin_roles`
--
ALTER TABLE `admin_roles`
  MODIFY `id` int UNSIGNED NOT NULL AUTO_INCREMENT;

--
-- AUTO_INCREMENT for table `admin_role_assignments`
--
ALTER TABLE `admin_role_assignments`
  MODIFY `id` int UNSIGNED NOT NULL AUTO_INCREMENT;

--
-- AUTO_INCREMENT for table `admin_settings`
--
ALTER TABLE `admin_settings`
  MODIFY `id` int UNSIGNED NOT NULL AUTO_INCREMENT;

--
-- AUTO_INCREMENT for table `admin_teams`
--
ALTER TABLE `admin_teams`
  MODIFY `id` int UNSIGNED NOT NULL AUTO_INCREMENT;

--
-- AUTO_INCREMENT for table `admin_team_members`
--
ALTER TABLE `admin_team_members`
  MODIFY `id` int UNSIGNED NOT NULL AUTO_INCREMENT;

--
-- AUTO_INCREMENT for table `chat_contacts`
--
ALTER TABLE `chat_contacts`
  MODIFY `id` int UNSIGNED NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=4;

--
-- AUTO_INCREMENT for table `chat_messages`
--
ALTER TABLE `chat_messages`
  MODIFY `id` int UNSIGNED NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=2;

--
-- AUTO_INCREMENT for table `daily_usage`
--
ALTER TABLE `daily_usage`
  MODIFY `id` int UNSIGNED NOT NULL AUTO_INCREMENT;

--
-- AUTO_INCREMENT for table `favorites`
--
ALTER TABLE `favorites`
  MODIFY `id` int UNSIGNED NOT NULL AUTO_INCREMENT;

--
-- AUTO_INCREMENT for table `guides`
--
ALTER TABLE `guides`
  MODIFY `id` int UNSIGNED NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=7;

--
-- AUTO_INCREMENT for table `guide_favorites`
--
ALTER TABLE `guide_favorites`
  MODIFY `id` int UNSIGNED NOT NULL AUTO_INCREMENT;

--
-- AUTO_INCREMENT for table `guide_likes`
--
ALTER TABLE `guide_likes`
  MODIFY `id` int UNSIGNED NOT NULL AUTO_INCREMENT;

--
-- AUTO_INCREMENT for table `integrations`
--
ALTER TABLE `integrations`
  MODIFY `id` int UNSIGNED NOT NULL AUTO_INCREMENT;

--
-- AUTO_INCREMENT for table `inventory_items`
--
ALTER TABLE `inventory_items`
  MODIFY `id` int UNSIGNED NOT NULL AUTO_INCREMENT;

--
-- AUTO_INCREMENT for table `invoices`
--
ALTER TABLE `invoices`
  MODIFY `id` int UNSIGNED NOT NULL AUTO_INCREMENT;

--
-- AUTO_INCREMENT for table `knex_migrations`
--
ALTER TABLE `knex_migrations`
  MODIFY `id` int UNSIGNED NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=38;

--
-- AUTO_INCREMENT for table `knex_migrations_lock`
--
ALTER TABLE `knex_migrations_lock`
  MODIFY `index` int UNSIGNED NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=2;

--
-- AUTO_INCREMENT for table `login_attempts`
--
ALTER TABLE `login_attempts`
  MODIFY `id` int UNSIGNED NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=44;

--
-- AUTO_INCREMENT for table `login_sessions`
--
ALTER TABLE `login_sessions`
  MODIFY `id` int UNSIGNED NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=3;

--
-- AUTO_INCREMENT for table `otp_codes`
--
ALTER TABLE `otp_codes`
  MODIFY `id` int UNSIGNED NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=6;

--
-- AUTO_INCREMENT for table `payments`
--
ALTER TABLE `payments`
  MODIFY `id` int UNSIGNED NOT NULL AUTO_INCREMENT;

--
-- AUTO_INCREMENT for table `place_likes`
--
ALTER TABLE `place_likes`
  MODIFY `id` int UNSIGNED NOT NULL AUTO_INCREMENT;

--
-- AUTO_INCREMENT for table `refresh_tokens`
--
ALTER TABLE `refresh_tokens`
  MODIFY `id` int UNSIGNED NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=36;

--
-- AUTO_INCREMENT for table `reviews`
--
ALTER TABLE `reviews`
  MODIFY `id` int UNSIGNED NOT NULL AUTO_INCREMENT;

--
-- AUTO_INCREMENT for table `shares`
--
ALTER TABLE `shares`
  MODIFY `id` int UNSIGNED NOT NULL AUTO_INCREMENT;

--
-- AUTO_INCREMENT for table `subscriptions`
--
ALTER TABLE `subscriptions`
  MODIFY `id` int UNSIGNED NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=2;

--
-- AUTO_INCREMENT for table `support_tickets`
--
ALTER TABLE `support_tickets`
  MODIFY `id` int UNSIGNED NOT NULL AUTO_INCREMENT;

--
-- AUTO_INCREMENT for table `tourist_places`
--
ALTER TABLE `tourist_places`
  MODIFY `id` int UNSIGNED NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=77;

--
-- AUTO_INCREMENT for table `users`
--
ALTER TABLE `users`
  MODIFY `id` int UNSIGNED NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=7;

--
-- AUTO_INCREMENT for table `user_preferences`
--
ALTER TABLE `user_preferences`
  MODIFY `id` int UNSIGNED NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=5;

--
-- AUTO_INCREMENT for table `user_profiles`
--
ALTER TABLE `user_profiles`
  MODIFY `id` int UNSIGNED NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=5;

--
-- Constraints for dumped tables
--

--
-- Constraints for table `admin_audit_logs`
--
ALTER TABLE `admin_audit_logs`
  ADD CONSTRAINT `admin_audit_logs_admin_user_id_foreign` FOREIGN KEY (`admin_user_id`) REFERENCES `users` (`id`) ON DELETE SET NULL;

--
-- Constraints for table `admin_notifications`
--
ALTER TABLE `admin_notifications`
  ADD CONSTRAINT `admin_notifications_admin_user_id_foreign` FOREIGN KEY (`admin_user_id`) REFERENCES `users` (`id`) ON DELETE CASCADE;

--
-- Constraints for table `admin_role_assignments`
--
ALTER TABLE `admin_role_assignments`
  ADD CONSTRAINT `admin_role_assignments_role_id_foreign` FOREIGN KEY (`role_id`) REFERENCES `admin_roles` (`id`) ON DELETE CASCADE,
  ADD CONSTRAINT `admin_role_assignments_user_id_foreign` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`) ON DELETE CASCADE;

--
-- Constraints for table `admin_teams`
--
ALTER TABLE `admin_teams`
  ADD CONSTRAINT `admin_teams_leader_id_foreign` FOREIGN KEY (`leader_id`) REFERENCES `users` (`id`) ON DELETE SET NULL;

--
-- Constraints for table `admin_team_members`
--
ALTER TABLE `admin_team_members`
  ADD CONSTRAINT `admin_team_members_team_id_foreign` FOREIGN KEY (`team_id`) REFERENCES `admin_teams` (`id`) ON DELETE CASCADE,
  ADD CONSTRAINT `admin_team_members_user_id_foreign` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`) ON DELETE CASCADE;

--
-- Constraints for table `chat_contacts`
--
ALTER TABLE `chat_contacts`
  ADD CONSTRAINT `chat_contacts_guide_id_foreign` FOREIGN KEY (`guide_id`) REFERENCES `guides` (`id`) ON DELETE CASCADE,
  ADD CONSTRAINT `chat_contacts_user_id_foreign` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`) ON DELETE CASCADE;

--
-- Constraints for table `chat_messages`
--
ALTER TABLE `chat_messages`
  ADD CONSTRAINT `chat_messages_conversation_id_foreign` FOREIGN KEY (`conversation_id`) REFERENCES `chat_contacts` (`id`) ON DELETE CASCADE,
  ADD CONSTRAINT `chat_messages_sender_id_foreign` FOREIGN KEY (`sender_id`) REFERENCES `users` (`id`) ON DELETE CASCADE;

--
-- Constraints for table `daily_usage`
--
ALTER TABLE `daily_usage`
  ADD CONSTRAINT `daily_usage_user_id_foreign` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`) ON DELETE CASCADE;

--
-- Constraints for table `favorites`
--
ALTER TABLE `favorites`
  ADD CONSTRAINT `favorites_place_id_foreign` FOREIGN KEY (`place_id`) REFERENCES `tourist_places` (`id`) ON DELETE CASCADE,
  ADD CONSTRAINT `favorites_user_id_foreign` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`) ON DELETE CASCADE;

--
-- Constraints for table `guides`
--
ALTER TABLE `guides`
  ADD CONSTRAINT `guides_user_id_foreign` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`) ON DELETE SET NULL;

--
-- Constraints for table `guide_favorites`
--
ALTER TABLE `guide_favorites`
  ADD CONSTRAINT `guide_favorites_guide_id_foreign` FOREIGN KEY (`guide_id`) REFERENCES `guides` (`id`) ON DELETE CASCADE,
  ADD CONSTRAINT `guide_favorites_user_id_foreign` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`) ON DELETE CASCADE;

--
-- Constraints for table `guide_likes`
--
ALTER TABLE `guide_likes`
  ADD CONSTRAINT `guide_likes_guide_id_foreign` FOREIGN KEY (`guide_id`) REFERENCES `guides` (`id`) ON DELETE CASCADE,
  ADD CONSTRAINT `guide_likes_user_id_foreign` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`) ON DELETE CASCADE;

--
-- Constraints for table `invoices`
--
ALTER TABLE `invoices`
  ADD CONSTRAINT `invoices_subscription_id_foreign` FOREIGN KEY (`subscription_id`) REFERENCES `subscriptions` (`id`) ON DELETE SET NULL,
  ADD CONSTRAINT `invoices_user_id_foreign` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`) ON DELETE CASCADE;

--
-- Constraints for table `login_attempts`
--
ALTER TABLE `login_attempts`
  ADD CONSTRAINT `login_attempts_user_id_foreign` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`) ON DELETE SET NULL;

--
-- Constraints for table `login_sessions`
--
ALTER TABLE `login_sessions`
  ADD CONSTRAINT `login_sessions_user_id_foreign` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`) ON DELETE CASCADE;

--
-- Constraints for table `otp_codes`
--
ALTER TABLE `otp_codes`
  ADD CONSTRAINT `otp_codes_user_id_foreign` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`) ON DELETE CASCADE;

--
-- Constraints for table `payments`
--
ALTER TABLE `payments`
  ADD CONSTRAINT `payments_invoice_id_foreign` FOREIGN KEY (`invoice_id`) REFERENCES `invoices` (`id`) ON DELETE SET NULL,
  ADD CONSTRAINT `payments_subscription_id_foreign` FOREIGN KEY (`subscription_id`) REFERENCES `subscriptions` (`id`) ON DELETE SET NULL,
  ADD CONSTRAINT `payments_user_id_foreign` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`) ON DELETE CASCADE;

--
-- Constraints for table `place_likes`
--
ALTER TABLE `place_likes`
  ADD CONSTRAINT `place_likes_place_id_foreign` FOREIGN KEY (`place_id`) REFERENCES `tourist_places` (`id`) ON DELETE CASCADE,
  ADD CONSTRAINT `place_likes_user_id_foreign` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`) ON DELETE CASCADE;

--
-- Constraints for table `refresh_tokens`
--
ALTER TABLE `refresh_tokens`
  ADD CONSTRAINT `refresh_tokens_user_id_foreign` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`) ON DELETE CASCADE;

--
-- Constraints for table `reviews`
--
ALTER TABLE `reviews`
  ADD CONSTRAINT `reviews_guide_id_foreign` FOREIGN KEY (`guide_id`) REFERENCES `guides` (`id`) ON DELETE CASCADE,
  ADD CONSTRAINT `reviews_place_id_foreign` FOREIGN KEY (`place_id`) REFERENCES `tourist_places` (`id`) ON DELETE CASCADE,
  ADD CONSTRAINT `reviews_user_id_foreign` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`) ON DELETE CASCADE;

--
-- Constraints for table `shares`
--
ALTER TABLE `shares`
  ADD CONSTRAINT `shares_place_id_foreign` FOREIGN KEY (`place_id`) REFERENCES `tourist_places` (`id`) ON DELETE CASCADE,
  ADD CONSTRAINT `shares_user_id_foreign` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`) ON DELETE SET NULL;

--
-- Constraints for table `subscriptions`
--
ALTER TABLE `subscriptions`
  ADD CONSTRAINT `subscriptions_user_id_foreign` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`) ON DELETE CASCADE;

--
-- Constraints for table `support_tickets`
--
ALTER TABLE `support_tickets`
  ADD CONSTRAINT `support_tickets_assigned_to_foreign` FOREIGN KEY (`assigned_to`) REFERENCES `users` (`id`) ON DELETE SET NULL,
  ADD CONSTRAINT `support_tickets_user_id_foreign` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`) ON DELETE CASCADE;

--
-- Constraints for table `user_preferences`
--
ALTER TABLE `user_preferences`
  ADD CONSTRAINT `user_preferences_user_id_foreign` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`) ON DELETE CASCADE;

--
-- Constraints for table `user_profiles`
--
ALTER TABLE `user_profiles`
  ADD CONSTRAINT `user_profiles_user_id_foreign` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`) ON DELETE CASCADE;
COMMIT;

/*!40101 SET CHARACTER_SET_CLIENT=@OLD_CHARACTER_SET_CLIENT */;
/*!40101 SET CHARACTER_SET_RESULTS=@OLD_CHARACTER_SET_RESULTS */;
/*!40101 SET COLLATION_CONNECTION=@OLD_COLLATION_CONNECTION */;
