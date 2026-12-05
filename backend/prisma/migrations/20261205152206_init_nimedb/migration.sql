-- CreateTable
CREATE TABLE `users` (
    `id` INTEGER NOT NULL AUTO_INCREMENT,
    `name` VARCHAR(100) NOT NULL,
    `username` VARCHAR(50) NOT NULL,
    `email` VARCHAR(191) NOT NULL,
    `password_hash` VARCHAR(255) NOT NULL,
    `avatar_url` VARCHAR(1000) NULL,
    `bio` TEXT NULL,
    `role` ENUM('USER', 'MODERATOR', 'ADMIN') NOT NULL DEFAULT 'USER',
    `status` ENUM('ACTIVE', 'SUSPENDED', 'DISABLED') NOT NULL DEFAULT 'ACTIVE',
    `list_visibility` ENUM('PUBLIC', 'PRIVATE') NOT NULL DEFAULT 'PUBLIC',
    `last_login_at` DATETIME(3) NULL,
    `created_at` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `updated_at` DATETIME(3) NOT NULL,

    UNIQUE INDEX `users_username_key`(`username`),
    UNIQUE INDEX `users_email_key`(`email`),
    INDEX `users_status_idx`(`status`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `refresh_tokens` (
    `id` VARCHAR(191) NOT NULL,
    `user_id` INTEGER NOT NULL,
    `token_hash` VARCHAR(255) NOT NULL,
    `expires_at` DATETIME(3) NOT NULL,
    `revoked_at` DATETIME(3) NULL,
    `created_at` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),

    UNIQUE INDEX `refresh_tokens_token_hash_key`(`token_hash`),
    INDEX `refresh_tokens_user_id_expires_at_idx`(`user_id`, `expires_at`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `password_reset_tokens` (
    `id` VARCHAR(191) NOT NULL,
    `user_id` INTEGER NOT NULL,
    `token_hash` VARCHAR(255) NOT NULL,
    `expires_at` DATETIME(3) NOT NULL,
    `used_at` DATETIME(3) NULL,
    `created_at` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),

    UNIQUE INDEX `password_reset_tokens_token_hash_key`(`token_hash`),
    INDEX `password_reset_tokens_user_id_expires_at_idx`(`user_id`, `expires_at`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `email_verification_tokens` (
    `id` VARCHAR(191) NOT NULL,
    `user_id` INTEGER NOT NULL,
    `token_hash` VARCHAR(255) NOT NULL,
    `expires_at` DATETIME(3) NOT NULL,
    `verified_at` DATETIME(3) NULL,
    `created_at` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),

    UNIQUE INDEX `email_verification_tokens_token_hash_key`(`token_hash`),
    INDEX `email_verification_tokens_user_id_expires_at_idx`(`user_id`, `expires_at`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `anime` (
    `id` INTEGER NOT NULL AUTO_INCREMENT,
    `slug` VARCHAR(191) NOT NULL,
    `kitsu_id` VARCHAR(64) NULL,
    `mal_id` INTEGER NULL,
    `tmdb_id` INTEGER NULL,
    `tmdb_type` ENUM('TV', 'MOVIE') NULL,
    `title` VARCHAR(255) NOT NULL,
    `title_english` VARCHAR(255) NULL,
    `title_japanese` VARCHAR(255) NULL,
    `synopsis` TEXT NULL,
    `poster_url` VARCHAR(1000) NULL,
    `banner_url` VARCHAR(1000) NULL,
    `type` ENUM('TV', 'MOVIE', 'OVA', 'ONA', 'SPECIAL', 'MUSIC', 'UNKNOWN') NOT NULL DEFAULT 'UNKNOWN',
    `status` ENUM('FINISHED', 'CURRENT', 'UPCOMING', 'TBA', 'UNKNOWN') NOT NULL DEFAULT 'UNKNOWN',
    `season` ENUM('WINTER', 'SPRING', 'SUMMER', 'FALL', 'UNKNOWN') NOT NULL DEFAULT 'UNKNOWN',
    `season_year` INTEGER NULL,
    `episodes` INTEGER NULL,
    `duration_minutes` INTEGER NULL,
    `pacing` ENUM('SLOW', 'MEDIUM', 'FAST') NULL,
    `age_rating` VARCHAR(30) NULL,
    `is_adult` BOOLEAN NOT NULL DEFAULT false,
    `average_score` DECIMAL(4, 2) NULL,
    `popularity_rank` INTEGER NULL,
    `rating_rank` INTEGER NULL,
    `start_date` DATE NULL,
    `end_date` DATE NULL,
    `source` ENUM('KITSU', 'TMDB', 'MANUAL') NOT NULL DEFAULT 'KITSU',
    `source_url` VARCHAR(1000) NULL,
    `last_synced_at` DATETIME(3) NULL,
    `created_at` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `updated_at` DATETIME(3) NOT NULL,

    UNIQUE INDEX `anime_slug_key`(`slug`),
    UNIQUE INDEX `anime_kitsu_id_key`(`kitsu_id`),
    UNIQUE INDEX `anime_mal_id_key`(`mal_id`),
    INDEX `anime_title_idx`(`title`),
    INDEX `anime_status_season_year_season_idx`(`status`, `season_year`, `season`),
    INDEX `anime_type_average_score_idx`(`type`, `average_score`),
    UNIQUE INDEX `anime_tmdb_id_tmdb_type_key`(`tmdb_id`, `tmdb_type`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `genres` (
    `id` INTEGER NOT NULL AUTO_INCREMENT,
    `name` VARCHAR(80) NOT NULL,
    `slug` VARCHAR(80) NOT NULL,
    `created_at` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `updated_at` DATETIME(3) NOT NULL,

    UNIQUE INDEX `genres_name_key`(`name`),
    UNIQUE INDEX `genres_slug_key`(`slug`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `tags` (
    `id` INTEGER NOT NULL AUTO_INCREMENT,
    `name` VARCHAR(100) NOT NULL,
    `slug` VARCHAR(100) NOT NULL,
    `category` ENUM('MOOD', 'THEME', 'PACING', 'CONTENT_WARNING', 'DEMOGRAPHIC', 'SETTING', 'OTHER') NOT NULL DEFAULT 'OTHER',
    `description` TEXT NULL,
    `is_sensitive` BOOLEAN NOT NULL DEFAULT false,
    `created_at` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `updated_at` DATETIME(3) NOT NULL,

    UNIQUE INDEX `tags_slug_key`(`slug`),
    INDEX `tags_category_idx`(`category`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `studios` (
    `id` INTEGER NOT NULL AUTO_INCREMENT,
    `kitsu_id` VARCHAR(64) NULL,
    `name` VARCHAR(191) NOT NULL,
    `slug` VARCHAR(191) NOT NULL,
    `website` VARCHAR(1000) NULL,
    `created_at` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `updated_at` DATETIME(3) NOT NULL,

    UNIQUE INDEX `studios_kitsu_id_key`(`kitsu_id`),
    UNIQUE INDEX `studios_name_key`(`name`),
    UNIQUE INDEX `studios_slug_key`(`slug`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `anime_genres` (
    `anime_id` INTEGER NOT NULL,
    `genre_id` INTEGER NOT NULL,

    INDEX `anime_genres_genre_id_idx`(`genre_id`),
    PRIMARY KEY (`anime_id`, `genre_id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `anime_tags` (
    `anime_id` INTEGER NOT NULL,
    `tag_id` INTEGER NOT NULL,
    `relevance` DECIMAL(5, 2) NOT NULL DEFAULT 50,
    `is_spoiler` BOOLEAN NOT NULL DEFAULT false,

    INDEX `anime_tags_tag_id_relevance_idx`(`tag_id`, `relevance`),
    PRIMARY KEY (`anime_id`, `tag_id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `anime_studios` (
    `anime_id` INTEGER NOT NULL,
    `studio_id` INTEGER NOT NULL,
    `is_main` BOOLEAN NOT NULL DEFAULT false,

    INDEX `anime_studios_studio_id_idx`(`studio_id`),
    PRIMARY KEY (`anime_id`, `studio_id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `anime_relations` (
    `id` INTEGER NOT NULL AUTO_INCREMENT,
    `from_anime_id` INTEGER NOT NULL,
    `to_anime_id` INTEGER NOT NULL,
    `relation_type` ENUM('PREQUEL', 'SEQUEL', 'SIDE_STORY', 'PARENT_STORY', 'SUMMARY', 'ALTERNATIVE', 'SPIN_OFF', 'ADAPTATION', 'CHARACTER', 'OTHER') NOT NULL,
    `source` ENUM('KITSU', 'TMDB', 'MANUAL') NOT NULL DEFAULT 'KITSU',
    `is_verified` BOOLEAN NOT NULL DEFAULT false,
    `created_at` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `updated_at` DATETIME(3) NOT NULL,

    INDEX `anime_relations_to_anime_id_idx`(`to_anime_id`),
    UNIQUE INDEX `anime_relations_from_anime_id_to_anime_id_relation_type_key`(`from_anime_id`, `to_anime_id`, `relation_type`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `streaming_providers` (
    `id` INTEGER NOT NULL AUTO_INCREMENT,
    `tmdb_provider_id` INTEGER NULL,
    `name` VARCHAR(120) NOT NULL,
    `slug` VARCHAR(120) NOT NULL,
    `logo_url` VARCHAR(1000) NULL,
    `website_url` VARCHAR(1000) NULL,
    `created_at` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `updated_at` DATETIME(3) NOT NULL,

    UNIQUE INDEX `streaming_providers_tmdb_provider_id_key`(`tmdb_provider_id`),
    UNIQUE INDEX `streaming_providers_slug_key`(`slug`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `streaming_availability` (
    `id` INTEGER NOT NULL AUTO_INCREMENT,
    `anime_id` INTEGER NOT NULL,
    `provider_id` INTEGER NOT NULL,
    `country_code` CHAR(2) NOT NULL DEFAULT 'ID',
    `monetization_type` ENUM('FLATRATE', 'FREE', 'ADS', 'RENT', 'BUY') NOT NULL,
    `watch_url` VARCHAR(1000) NULL,
    `source` ENUM('KITSU', 'TMDB', 'MANUAL') NOT NULL DEFAULT 'TMDB',
    `verified_at` DATETIME(3) NULL,
    `created_at` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `updated_at` DATETIME(3) NOT NULL,

    INDEX `streaming_availability_country_code_provider_id_idx`(`country_code`, `provider_id`),
    UNIQUE INDEX `streaming_availability_anime_id_provider_id_country_code_mon_key`(`anime_id`, `provider_id`, `country_code`, `monetization_type`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `user_anime` (
    `id` INTEGER NOT NULL AUTO_INCREMENT,
    `user_id` INTEGER NOT NULL,
    `anime_id` INTEGER NOT NULL,
    `status` ENUM('PLANNING', 'WATCHING', 'COMPLETED', 'ON_HOLD', 'DROPPED') NOT NULL DEFAULT 'PLANNING',
    `progress_episodes` INTEGER NOT NULL DEFAULT 0,
    `score` INTEGER NULL,
    `is_favorite` BOOLEAN NOT NULL DEFAULT false,
    `rewatch_count` INTEGER NOT NULL DEFAULT 0,
    `notes` TEXT NULL,
    `visibility` ENUM('PUBLIC', 'PRIVATE') NOT NULL DEFAULT 'PUBLIC',
    `started_at` DATE NULL,
    `completed_at` DATE NULL,
    `created_at` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `updated_at` DATETIME(3) NOT NULL,

    INDEX `user_anime_user_id_status_idx`(`user_id`, `status`),
    INDEX `user_anime_anime_id_status_idx`(`anime_id`, `status`),
    UNIQUE INDEX `user_anime_user_id_anime_id_key`(`user_id`, `anime_id`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `user_preferences` (
    `id` INTEGER NOT NULL AUTO_INCREMENT,
    `user_id` INTEGER NOT NULL,
    `preferred_pacing` ENUM('SLOW', 'MEDIUM', 'FAST') NULL,
    `default_available_minutes` INTEGER NULL,
    `max_episodes` INTEGER NULL,
    `min_episode_duration` INTEGER NULL,
    `max_episode_duration` INTEGER NULL,
    `hide_adult_content` BOOLEAN NOT NULL DEFAULT true,
    `hide_spoilers` BOOLEAN NOT NULL DEFAULT true,
    `created_at` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `updated_at` DATETIME(3) NOT NULL,

    UNIQUE INDEX `user_preferences_user_id_key`(`user_id`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `user_genre_preferences` (
    `id` INTEGER NOT NULL AUTO_INCREMENT,
    `preference_id` INTEGER NOT NULL,
    `genre_id` INTEGER NOT NULL,
    `signal` ENUM('LIKE', 'DISLIKE', 'AVOID') NOT NULL DEFAULT 'LIKE',
    `weight` DECIMAL(4, 2) NOT NULL DEFAULT 1,

    INDEX `user_genre_preferences_genre_id_signal_idx`(`genre_id`, `signal`),
    UNIQUE INDEX `user_genre_preferences_preference_id_genre_id_key`(`preference_id`, `genre_id`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `user_tag_preferences` (
    `id` INTEGER NOT NULL AUTO_INCREMENT,
    `preference_id` INTEGER NOT NULL,
    `tag_id` INTEGER NOT NULL,
    `signal` ENUM('LIKE', 'DISLIKE', 'AVOID') NOT NULL DEFAULT 'LIKE',
    `weight` DECIMAL(4, 2) NOT NULL DEFAULT 1,

    INDEX `user_tag_preferences_tag_id_signal_idx`(`tag_id`, `signal`),
    UNIQUE INDEX `user_tag_preferences_preference_id_tag_id_key`(`preference_id`, `tag_id`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `recommendation_sessions` (
    `id` INTEGER NOT NULL AUTO_INCREMENT,
    `user_id` INTEGER NULL,
    `available_minutes` INTEGER NULL,
    `preferred_pacing` ENUM('SLOW', 'MEDIUM', 'FAST') NULL,
    `criteria` JSON NOT NULL,
    `created_at` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),

    INDEX `recommendation_sessions_user_id_created_at_idx`(`user_id`, `created_at`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `recommendation_results` (
    `id` INTEGER NOT NULL AUTO_INCREMENT,
    `session_id` INTEGER NOT NULL,
    `anime_id` INTEGER NOT NULL,
    `match_score` DECIMAL(5, 2) NOT NULL,
    `rank` INTEGER NOT NULL,
    `reasons` JSON NOT NULL,
    `selected_at` DATETIME(3) NULL,
    `created_at` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),

    INDEX `recommendation_results_anime_id_match_score_idx`(`anime_id`, `match_score`),
    UNIQUE INDEX `recommendation_results_session_id_anime_id_key`(`session_id`, `anime_id`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `recommendation_weights` (
    `id` INTEGER NOT NULL AUTO_INCREMENT,
    `factor` ENUM('GENRE', 'TAG', 'MOOD', 'PACING', 'WATCH_HISTORY', 'DURATION', 'NOVELTY', 'CONTENT_SAFETY') NOT NULL,
    `weight` DECIMAL(5, 2) NOT NULL,
    `description` VARCHAR(255) NULL,
    `is_active` BOOLEAN NOT NULL DEFAULT true,
    `updated_at` DATETIME(3) NOT NULL,

    UNIQUE INDEX `recommendation_weights_factor_key`(`factor`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `taste_profiles` (
    `id` INTEGER NOT NULL AUTO_INCREMENT,
    `user_id` INTEGER NOT NULL,
    `preferred_pacing` ENUM('SLOW', 'MEDIUM', 'FAST') NULL,
    `average_score` DECIMAL(4, 2) NULL,
    `completion_rate` DECIMAL(5, 2) NULL,
    `total_anime` INTEGER NOT NULL DEFAULT 0,
    `total_episodes` INTEGER NOT NULL DEFAULT 0,
    `calculated_at` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `updated_at` DATETIME(3) NOT NULL,

    UNIQUE INDEX `taste_profiles_user_id_key`(`user_id`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `taste_genres` (
    `id` INTEGER NOT NULL AUTO_INCREMENT,
    `taste_profile_id` INTEGER NOT NULL,
    `genre_id` INTEGER NOT NULL,
    `score` DECIMAL(5, 2) NOT NULL,
    `sample_count` INTEGER NOT NULL DEFAULT 0,
    `rank` INTEGER NULL,

    INDEX `taste_genres_genre_id_score_idx`(`genre_id`, `score`),
    UNIQUE INDEX `taste_genres_taste_profile_id_genre_id_key`(`taste_profile_id`, `genre_id`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `taste_tags` (
    `id` INTEGER NOT NULL AUTO_INCREMENT,
    `taste_profile_id` INTEGER NOT NULL,
    `tag_id` INTEGER NOT NULL,
    `score` DECIMAL(5, 2) NOT NULL,
    `sample_count` INTEGER NOT NULL DEFAULT 0,
    `rank` INTEGER NULL,

    INDEX `taste_tags_tag_id_score_idx`(`tag_id`, `score`),
    UNIQUE INDEX `taste_tags_taste_profile_id_tag_id_key`(`taste_profile_id`, `tag_id`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `taste_compatibilities` (
    `id` INTEGER NOT NULL AUTO_INCREMENT,
    `user_a_id` INTEGER NOT NULL,
    `user_b_id` INTEGER NOT NULL,
    `score` DECIMAL(5, 2) NOT NULL,
    `details` JSON NULL,
    `calculated_at` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),

    INDEX `taste_compatibilities_user_b_id_idx`(`user_b_id`),
    UNIQUE INDEX `taste_compatibilities_user_a_id_user_b_id_key`(`user_a_id`, `user_b_id`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `reviews` (
    `id` INTEGER NOT NULL AUTO_INCREMENT,
    `user_id` INTEGER NOT NULL,
    `anime_id` INTEGER NOT NULL,
    `rating` INTEGER NOT NULL,
    `title` VARCHAR(191) NULL,
    `body` TEXT NOT NULL,
    `contains_spoiler` BOOLEAN NOT NULL DEFAULT false,
    `spoiler_episode` INTEGER NULL,
    `status` ENUM('PUBLISHED', 'PENDING', 'HIDDEN', 'REMOVED') NOT NULL DEFAULT 'PUBLISHED',
    `created_at` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `updated_at` DATETIME(3) NOT NULL,

    INDEX `reviews_anime_id_status_created_at_idx`(`anime_id`, `status`, `created_at`),
    UNIQUE INDEX `reviews_user_id_anime_id_key`(`user_id`, `anime_id`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `review_likes` (
    `user_id` INTEGER NOT NULL,
    `review_id` INTEGER NOT NULL,
    `created_at` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),

    INDEX `review_likes_review_id_idx`(`review_id`),
    PRIMARY KEY (`user_id`, `review_id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `forum_threads` (
    `id` INTEGER NOT NULL AUTO_INCREMENT,
    `user_id` INTEGER NOT NULL,
    `anime_id` INTEGER NULL,
    `title` VARCHAR(191) NOT NULL,
    `category` ENUM('GENERAL', 'DISCUSSION', 'EPISODE', 'THEORY', 'RECOMMENDATION', 'NEWS') NOT NULL DEFAULT 'DISCUSSION',
    `status` ENUM('PUBLISHED', 'PENDING', 'HIDDEN', 'REMOVED') NOT NULL DEFAULT 'PUBLISHED',
    `view_count` INTEGER NOT NULL DEFAULT 0,
    `is_pinned` BOOLEAN NOT NULL DEFAULT false,
    `is_locked` BOOLEAN NOT NULL DEFAULT false,
    `created_at` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `updated_at` DATETIME(3) NOT NULL,

    INDEX `forum_threads_category_status_updated_at_idx`(`category`, `status`, `updated_at`),
    INDEX `forum_threads_anime_id_updated_at_idx`(`anime_id`, `updated_at`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `forum_posts` (
    `id` INTEGER NOT NULL AUTO_INCREMENT,
    `thread_id` INTEGER NOT NULL,
    `user_id` INTEGER NOT NULL,
    `parent_post_id` INTEGER NULL,
    `body` TEXT NOT NULL,
    `contains_spoiler` BOOLEAN NOT NULL DEFAULT false,
    `spoiler_episode` INTEGER NULL,
    `status` ENUM('PUBLISHED', 'PENDING', 'HIDDEN', 'REMOVED') NOT NULL DEFAULT 'PUBLISHED',
    `is_edited` BOOLEAN NOT NULL DEFAULT false,
    `created_at` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `updated_at` DATETIME(3) NOT NULL,

    INDEX `forum_posts_thread_id_status_created_at_idx`(`thread_id`, `status`, `created_at`),
    INDEX `forum_posts_user_id_created_at_idx`(`user_id`, `created_at`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `forum_post_likes` (
    `user_id` INTEGER NOT NULL,
    `post_id` INTEGER NOT NULL,
    `created_at` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),

    INDEX `forum_post_likes_post_id_idx`(`post_id`),
    PRIMARY KEY (`user_id`, `post_id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `thread_subscriptions` (
    `user_id` INTEGER NOT NULL,
    `thread_id` INTEGER NOT NULL,
    `created_at` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),

    INDEX `thread_subscriptions_thread_id_idx`(`thread_id`),
    PRIMARY KEY (`user_id`, `thread_id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `api_cache` (
    `key` VARCHAR(191) NOT NULL,
    `source` ENUM('KITSU', 'TMDB', 'MANUAL') NOT NULL,
    `payload` JSON NOT NULL,
    `expires_at` DATETIME(3) NOT NULL,
    `created_at` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `updated_at` DATETIME(3) NOT NULL,

    INDEX `api_cache_source_expires_at_idx`(`source`, `expires_at`),
    PRIMARY KEY (`key`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `sync_jobs` (
    `id` INTEGER NOT NULL AUTO_INCREMENT,
    `source` ENUM('KITSU', 'TMDB', 'MANUAL') NOT NULL,
    `resource` VARCHAR(100) NOT NULL,
    `status` ENUM('RUNNING', 'SUCCESS', 'PARTIAL', 'FAILED') NOT NULL DEFAULT 'RUNNING',
    `cursor` VARCHAR(500) NULL,
    `fetched_count` INTEGER NOT NULL DEFAULT 0,
    `created_count` INTEGER NOT NULL DEFAULT 0,
    `updated_count` INTEGER NOT NULL DEFAULT 0,
    `failed_count` INTEGER NOT NULL DEFAULT 0,
    `error_message` TEXT NULL,
    `started_at` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `completed_at` DATETIME(3) NULL,

    INDEX `sync_jobs_source_status_started_at_idx`(`source`, `status`, `started_at`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- AddForeignKey
ALTER TABLE `refresh_tokens` ADD CONSTRAINT `refresh_tokens_user_id_fkey` FOREIGN KEY (`user_id`) REFERENCES `users`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `password_reset_tokens` ADD CONSTRAINT `password_reset_tokens_user_id_fkey` FOREIGN KEY (`user_id`) REFERENCES `users`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `email_verification_tokens` ADD CONSTRAINT `email_verification_tokens_user_id_fkey` FOREIGN KEY (`user_id`) REFERENCES `users`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `anime_genres` ADD CONSTRAINT `anime_genres_anime_id_fkey` FOREIGN KEY (`anime_id`) REFERENCES `anime`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `anime_genres` ADD CONSTRAINT `anime_genres_genre_id_fkey` FOREIGN KEY (`genre_id`) REFERENCES `genres`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `anime_tags` ADD CONSTRAINT `anime_tags_anime_id_fkey` FOREIGN KEY (`anime_id`) REFERENCES `anime`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `anime_tags` ADD CONSTRAINT `anime_tags_tag_id_fkey` FOREIGN KEY (`tag_id`) REFERENCES `tags`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `anime_studios` ADD CONSTRAINT `anime_studios_anime_id_fkey` FOREIGN KEY (`anime_id`) REFERENCES `anime`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `anime_studios` ADD CONSTRAINT `anime_studios_studio_id_fkey` FOREIGN KEY (`studio_id`) REFERENCES `studios`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `anime_relations` ADD CONSTRAINT `anime_relations_from_anime_id_fkey` FOREIGN KEY (`from_anime_id`) REFERENCES `anime`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `anime_relations` ADD CONSTRAINT `anime_relations_to_anime_id_fkey` FOREIGN KEY (`to_anime_id`) REFERENCES `anime`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `streaming_availability` ADD CONSTRAINT `streaming_availability_anime_id_fkey` FOREIGN KEY (`anime_id`) REFERENCES `anime`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `streaming_availability` ADD CONSTRAINT `streaming_availability_provider_id_fkey` FOREIGN KEY (`provider_id`) REFERENCES `streaming_providers`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `user_anime` ADD CONSTRAINT `user_anime_user_id_fkey` FOREIGN KEY (`user_id`) REFERENCES `users`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `user_anime` ADD CONSTRAINT `user_anime_anime_id_fkey` FOREIGN KEY (`anime_id`) REFERENCES `anime`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `user_preferences` ADD CONSTRAINT `user_preferences_user_id_fkey` FOREIGN KEY (`user_id`) REFERENCES `users`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `user_genre_preferences` ADD CONSTRAINT `user_genre_preferences_preference_id_fkey` FOREIGN KEY (`preference_id`) REFERENCES `user_preferences`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `user_genre_preferences` ADD CONSTRAINT `user_genre_preferences_genre_id_fkey` FOREIGN KEY (`genre_id`) REFERENCES `genres`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `user_tag_preferences` ADD CONSTRAINT `user_tag_preferences_preference_id_fkey` FOREIGN KEY (`preference_id`) REFERENCES `user_preferences`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `user_tag_preferences` ADD CONSTRAINT `user_tag_preferences_tag_id_fkey` FOREIGN KEY (`tag_id`) REFERENCES `tags`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `recommendation_sessions` ADD CONSTRAINT `recommendation_sessions_user_id_fkey` FOREIGN KEY (`user_id`) REFERENCES `users`(`id`) ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `recommendation_results` ADD CONSTRAINT `recommendation_results_session_id_fkey` FOREIGN KEY (`session_id`) REFERENCES `recommendation_sessions`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `recommendation_results` ADD CONSTRAINT `recommendation_results_anime_id_fkey` FOREIGN KEY (`anime_id`) REFERENCES `anime`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `taste_profiles` ADD CONSTRAINT `taste_profiles_user_id_fkey` FOREIGN KEY (`user_id`) REFERENCES `users`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `taste_genres` ADD CONSTRAINT `taste_genres_taste_profile_id_fkey` FOREIGN KEY (`taste_profile_id`) REFERENCES `taste_profiles`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `taste_genres` ADD CONSTRAINT `taste_genres_genre_id_fkey` FOREIGN KEY (`genre_id`) REFERENCES `genres`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `taste_tags` ADD CONSTRAINT `taste_tags_taste_profile_id_fkey` FOREIGN KEY (`taste_profile_id`) REFERENCES `taste_profiles`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `taste_tags` ADD CONSTRAINT `taste_tags_tag_id_fkey` FOREIGN KEY (`tag_id`) REFERENCES `tags`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `taste_compatibilities` ADD CONSTRAINT `taste_compatibilities_user_a_id_fkey` FOREIGN KEY (`user_a_id`) REFERENCES `users`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `taste_compatibilities` ADD CONSTRAINT `taste_compatibilities_user_b_id_fkey` FOREIGN KEY (`user_b_id`) REFERENCES `users`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `reviews` ADD CONSTRAINT `reviews_user_id_fkey` FOREIGN KEY (`user_id`) REFERENCES `users`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `reviews` ADD CONSTRAINT `reviews_anime_id_fkey` FOREIGN KEY (`anime_id`) REFERENCES `anime`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `review_likes` ADD CONSTRAINT `review_likes_user_id_fkey` FOREIGN KEY (`user_id`) REFERENCES `users`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `review_likes` ADD CONSTRAINT `review_likes_review_id_fkey` FOREIGN KEY (`review_id`) REFERENCES `reviews`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `forum_threads` ADD CONSTRAINT `forum_threads_user_id_fkey` FOREIGN KEY (`user_id`) REFERENCES `users`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `forum_threads` ADD CONSTRAINT `forum_threads_anime_id_fkey` FOREIGN KEY (`anime_id`) REFERENCES `anime`(`id`) ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `forum_posts` ADD CONSTRAINT `forum_posts_thread_id_fkey` FOREIGN KEY (`thread_id`) REFERENCES `forum_threads`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `forum_posts` ADD CONSTRAINT `forum_posts_user_id_fkey` FOREIGN KEY (`user_id`) REFERENCES `users`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `forum_posts` ADD CONSTRAINT `forum_posts_parent_post_id_fkey` FOREIGN KEY (`parent_post_id`) REFERENCES `forum_posts`(`id`) ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `forum_post_likes` ADD CONSTRAINT `forum_post_likes_user_id_fkey` FOREIGN KEY (`user_id`) REFERENCES `users`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `forum_post_likes` ADD CONSTRAINT `forum_post_likes_post_id_fkey` FOREIGN KEY (`post_id`) REFERENCES `forum_posts`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `thread_subscriptions` ADD CONSTRAINT `thread_subscriptions_user_id_fkey` FOREIGN KEY (`user_id`) REFERENCES `users`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `thread_subscriptions` ADD CONSTRAINT `thread_subscriptions_thread_id_fkey` FOREIGN KEY (`thread_id`) REFERENCES `forum_threads`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;
