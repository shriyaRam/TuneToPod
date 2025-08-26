const { Pool, types } = require('pg');
const config = require('./config.json');

// Override the default parsing for BIGINT (PostgreSQL type ID 20)
types.setTypeParser(20, val => parseInt(val, 10)); //DO NOT DELETE THIS

// Create PostgreSQL connection using database credentials provided in config.json
// Do not edit. If the connection fails, make sure to check that config.json is filled out correctly
const connection = new Pool({
    host: config.rds_host,
    user: config.rds_user,
    password: config.rds_password,
    port: config.rds_port,
    database: config.rds_db,
    ssl: {
        rejectUnauthorized: false,
    },
});
connection.connect((err) => err && console.log(err));

/**
 * @swagger
 * /test-connection:
 *  get:
 *      summary: Test the connection to the database
 *      description: Tests the connection to the database by querying 10 random songs.
 *      responses:
 *        200:
 *         description: Success
 *        500:
 *         description: Internal Server Error
 */
const test_connection = async function (req, res) {
    connection.query(`
    SELECT *
    FROM Songs
    ORDER BY RANDOM()
    LIMIT 10
  `, (err, data) => {
        if (err) {
            console.log(err);
            res.status(500).json({});
        } else {
            result = data.rows.map((row) => ({
                song_id: row.song_id,
                title: row.title,
                artist: row.artist,
                album: row.album,
                release_date: row.release_date,
                genre: row.genre,
                duration_ms: row.duration_ms,
                popularity: row.popularity,
            }));
            res.status(200).json(result);
        }
    });
}

/**
 * @swagger
 * /songs/stats/valence:
 *  get:
 *      summary: Get valence statistics for songs
 *      description: Endpoint to list all songs in different valence ranges
 *      parameters:
 *      responses:
 *        200:
 *         description: Success
 *        500:
 *         description: Internal Server Error
 */
const s_valence = async function (req, res) {
    try {
        const result = await connection.query(`
            SELECT
                CASE
                    WHEN valence BETWEEN 0 AND 0.2 THEN '0-0.2'
                    WHEN valence BETWEEN 0.21 AND 0.4 THEN '0.21-0.4'
                    WHEN valence BETWEEN 0.41 AND 0.6 THEN '0.41-0.6'
                    WHEN valence BETWEEN 0.61 AND 0.8 THEN '0.61-0.8'
                    WHEN valence BETWEEN 0.81 AND 1.0 THEN '0.81-1.0'
                    ELSE 'Out of range'
                END AS valence_range,
                COUNT(*) AS number_of_songs
            FROM songs
            GROUP BY valence_range
            ORDER BY valence_range;
        `);
        res.status(200).json(result.rows);
    } catch (err) {
        console.error(err);
        res.status(500).json({});
    }
};

/**
 * @swagger
 * /podcasts/episodes/stats/historic-releases:
 *  get:
 *    summary: Get weekly podcast release statistics
 *    description: Returns the number of podcasts released in each week.
 *    responses:
 *      200:
 *        description: Success
 *      500:
 *        description: Internal Server Error
 */

const pe_historic_releases = async function (req, res) {
    try {
        const result = await connection.query(`
            SELECT
              TO_CHAR(DATE_TRUNC('week', release_date), 'YYYY-MM-DD') AS week_start,
              COUNT(*) AS number_of_podcasts
            FROM podcastepisodes
            GROUP BY week_start
            ORDER BY week_start;
        `);
        res.status(200).json(result.rows);
    } catch (err) {
        console.error(err);
        res.status(500).json({});
    }
};

/**
 * @swagger
 * /podcasts/episodes/stats/filtered:
 *  get:
 *    summary: Get filtered podcast episode statistics
 *    description: Returns statistics based on genre, language, duration, etc.
 *    parameters:
 *      - name: max_rank
 *        in: query
 *        schema:
 *          type: string
 *      - name: language
 *        in: query
 *        schema:
 *          type: string
 *      - name: min_release_date
 *        in: query
 *        schema:
 *          type: string
 *      - name: max_duration
 *        in: query
 *        schema:
 *          type: integer
 *      - name: explicit
 *        in: query
 *        schema:
 *          type: string
 *    responses:
 *      200:
 *        description: Filtered podcast episodes
 *      500:
 *        description: Internal Server Error
 */
const pe_filtered = async function (req, res) {
    try {
        const { max_rank, min_release_date, language, max_duration, explicit } = req.query;
        const result = await connection.query(`
            SELECT p.*
            FROM podcastepisodes p
            JOIN ranking r ON r.episode_uri = p.episode_uri
            WHERE ($1::int IS NULL OR r.rank <= $1)
              AND ($2::date IS NULL OR p.release_date >= $2)
              AND ($3::text IS NULL OR p.language = $3)
              AND ($4::int IS NULL OR p.duration_ms <= $4)
              AND ($5::boolean IS NULL OR p.explicit = $5)
            ORDER BY r.rank ASC, p.release_date DESC, p.language ASC, p.duration_ms ASC, p.explicit ASC;
        `, [max_rank, min_release_date, language, max_duration, explicit]);
        res.status(200).json(result.rows);
    } catch (err) {
        console.error(err);
        res.status(500).json({});
    }
};

/**
 * @swagger
 * /podcasts/episodes/stats/appearances:
 *  get:
 *    summary: Count episode appearances in top 10
 *    description: Returns number of times each podcast episode appeared in the top 10.
 *    responses:
 *      200:
 *        description: Success
 *      500:
 *        description: Internal Server Error
 */

const pe_appearances = async function (req, res) {
    try {
        const result = await connection.query(`
            SELECT p.name, COUNT(*) AS top_10_appearances
            FROM podcastepisodes p
            JOIN ranking r ON p.episode_uri = r.episode_uri
            WHERE r.rank <= 10
            GROUP BY p.name
            ORDER BY top_10_appearances DESC
            LIMIT 10;
        `);
        res.status(200).json(result.rows);
    } catch (err) {
        console.error(err);
        res.status(500).json({});
    }
};
/**
 * @swagger
 * /podcasts/episodes/stats/lang_distribution:
 *  get:
 *    summary: Get episode language distribution
 *    description: Returns distribution of podcast episodes by language.
 *    responses:
 *      200:
 *        description: Success
 *      500:
 *        description: Internal Server Error
 */
const pe_lang_distribution = async function (req, res) {
    try {
        const result = await connection.query(`
            SELECT p.language, COUNT(*) AS count
            FROM podcastepisodes p
            JOIN ranking r ON p.episode_uri = r.episode_uri
            WHERE r.rank <= 100
            GROUP BY p.language
            ORDER BY count DESC;
        `);
        res.status(200).json(result.rows);
    } catch (err) {
        console.error(err);
        res.status(500).json({});
    }
};

/**
 * @swagger
 * /podcasts/shows/stats/rank_region:
 *  get:
 *    summary: Get #1 rankings by region
 *    description: Provides number of times a podcast ranked #1 within a specified region.
 *    responses:
 *      200:
 *        description: Success
 *      500:
 *        description: Internal Server Error
 */

const ps_rank_region = async function (req, res) {
    try {
        const result = await connection.query(`
            SELECT r.region, p.name AS episode_name,
                   COUNT(*) FILTER (WHERE r.rank = 1) AS num_times_ranked_1
            FROM ranking r
            JOIN podcastepisodes p ON r.episode_uri = p.episode_uri
            GROUP BY r.region, p.name
            ORDER BY r.region, num_times_ranked_1 DESC;
        `);
        res.status(200).json(result.rows);
    } catch (err) {
        console.error(err);
        res.status(500).json({});
    }
};

/**
 * @swagger
 * /podcasts/shows/stats/episode-rankings-us:
 *  get:
 *    summary: Get top-ranked U.S. podcast episodes
 *    description: Returns detailed info on podcast shows with 3+ episodes ranked in the U.S. chart.
 *    responses:
 *      200:
 *        description: Success
 *      500:
 *        description: Internal Server Error
 */

const ps_episode_rankings_us = async function (req, res) {
    try {
        const result = await connection.query(`
            WITH latest_us_date AS (
                SELECT MAX(date) AS latest_date
                FROM ranking
                WHERE region = 'us'
            ),
            recent_us_rankings AS (
                SELECT r.*, p.name AS episode_name, p.description, p.show_uri, p.release_date
                FROM ranking r
                JOIN podcastepisodes p ON r.episode_uri = p.episode_uri
                JOIN latest_us_date l ON r.date = l.latest_date
                WHERE r.region = 'us'
            ),
            ranked_episodes_with_latest AS (
                SELECT *,
                    ROW_NUMBER() OVER (PARTITION BY episode_uri ORDER BY date DESC) AS rn
                FROM recent_us_rankings
            ),
            latest_ranked_episodes AS (
                SELECT *
                FROM ranked_episodes_with_latest
                WHERE rn = 1
            ),
            showstats AS (
                SELECT ps.show_uri,
                    ps.name AS show_name,
                    ps.publisher,
                    COUNT(DISTINCT lre.episode_uri) AS num_ranked_episodes,
                    AVG(lre.rank) AS avg_rank
                FROM latest_ranked_episodes lre
                JOIN podcastshows ps ON lre.show_uri = ps.show_uri
                GROUP BY ps.show_uri, ps.name, ps.publisher
                HAVING COUNT(DISTINCT lre.episode_uri) >= 3
            )
            SELECT
                ss.show_name,
                ss.publisher,
                ss.num_ranked_episodes,
                ss.avg_rank,
                lre.episode_name,
                lre.description,
                lre.rank AS latest_rank,
                lre.date AS latest_rank_date,
                lre.release_date
            FROM showstats ss
            JOIN latest_ranked_episodes lre ON ss.show_uri = lre.show_uri
            ORDER BY ss.avg_rank ASC, lre.rank ASC;
        `);
        res.status(200).json(result.rows);
    } catch (err) {
        console.error(err);
        res.status(500).json({});
    }
};

/**
 * @swagger
 * /podcasts/shows/stats/avg-improvement:
 *  get:
 *    summary: Get average chart improvement
 *    description: Returns podcast shows with 2+ episodes that improved in ranking, sorted by average improvement.
 *    responses:
 *      200:
 *        description: Success
 *      500:
 *        description: Internal Server Error
 */
const ps_avg_improvement = async function (req, res) {
    try {
        const result = await connection.query(`
            WITH rankchanges AS (
                SELECT 
                    r.episode_uri, 
                    p.name AS episode_name,
                    p.show_uri,
                    r.region, 
                    r.date,
                    r.rank,
                    LAG(r.rank) OVER (PARTITION BY r.episode_uri, r.region ORDER BY r.date) AS previous_rank
                FROM ranking r
                JOIN podcastepisodes p ON r.episode_uri = p.episode_uri
            ),
            positivechanges AS (
                SELECT *,
                    previous_rank - rank AS rank_change
                FROM rankchanges
                WHERE previous_rank IS NOT NULL AND previous_rank > rank
            ),
            latestdate AS (
                SELECT MAX(date) AS latest_date FROM ranking
            ),
            latestpositivechanges AS (
                SELECT pc.*
                FROM positivechanges pc
                JOIN latestdate ld ON pc.date = ld.latest_date
            ),
            showlevelchanges AS (
                SELECT ps.name AS show_name,
                    ps.publisher,
                    COUNT(DISTINCT ep.episode_uri) AS improved_episodes,
                    AVG(pc.rank_change) AS avg_improvement
                FROM latestpositivechanges pc
                JOIN podcastepisodes ep ON pc.episode_uri = ep.episode_uri
                JOIN podcastshows ps ON ep.show_uri = ps.show_uri
                GROUP BY ps.name, ps.publisher
                HAVING COUNT(DISTINCT ep.episode_uri) >= 2
            )
            SELECT 
                s.show_name,
                s.publisher,
                s.improved_episodes,
                s.avg_improvement,
                lpc.episode_name,
                lpc.region,
                lpc.date,
                lpc.rank_change
            FROM showlevelchanges s
            JOIN latestpositivechanges lpc ON s.show_name = (
                SELECT ps.name FROM podcastepisodes p
                JOIN podcastshows ps ON p.show_uri = ps.show_uri
                WHERE p.episode_uri = lpc.episode_uri
                LIMIT 1
            )
            ORDER BY s.avg_improvement DESC, lpc.rank_change DESC;
        `);
        res.status(200).json(result.rows);
    } catch (err) {
        console.error(err);
        res.status(500).json({});
    }
};
/**
 * @swagger
 * /podcasts/shows/stats/episodes-number-one:
 *  get:
 *    summary: Get shows with #1 ranked episodes
 *    description: Retrieves episodes from shows based on how often they hit rank 1.
 *    responses:
 *      200:
 *        description: Success
 *      500:
 *        description: Internal Server Error
 */

const ps_episodes_number_one = async function (req, res) {
    try {
        const result = await connection.query(`
            WITH show_popularity AS (
            SELECT 
                ps.show_uri,
                COUNT(*) FILTER (WHERE r.rank = 1) AS rank_1_count
            FROM podcastshows ps
            JOIN podcastepisodes pe ON ps.show_uri = pe.show_uri
            JOIN ranking r ON pe.episode_uri = r.episode_uri
            GROUP BY ps.show_uri
            )

            SELECT 
            ps.publisher,
            ps.name AS show_name,
            ps.show_uri,
            pe.name AS episode_name,
            pe.episode_uri,
            pe.release_date,
            sp.rank_1_count
            FROM podcastshows ps
            JOIN podcastepisodes pe ON ps.show_uri = pe.show_uri
            JOIN show_popularity sp ON ps.show_uri = sp.show_uri
            ORDER BY sp.rank_1_count DESC, ps.name, pe.release_date;
        `);
        res.status(200).json(result.rows);
    } catch (err) {
        console.error(err);
        res.status(500).json({});
    }
};

/**
 * @swagger
 * /podcasts/shows/stats/monthly-activity:
 *  get:
 *    summary: Get monthly podcast activity
 *    description: Returns number of episodes released per month for each show.
 *    responses:
 *      200:
 *        description: Success
 *      500:
 *        description: Internal Server Error
 */

const ps_monthly_activity = async function (req, res) {
    try {
        const result = await connection.query(`
            WITH monthly_episode_counts AS (
            SELECT 
                ps.show_uri,
                DATE_TRUNC('month', pe.release_date) AS release_month,
                COUNT(*) AS episode_count
            FROM podcastshows ps
            JOIN podcastepisodes pe ON ps.show_uri = pe.show_uri
            GROUP BY ps.show_uri, DATE_TRUNC('month', pe.release_date)
            )

            SELECT 
            ps.publisher,
            ps.name AS show_name,
            ps.show_uri,
            pe.name AS episode_name,
            pe.episode_uri,
            pe.release_date,
            DATE_TRUNC('month', pe.release_date) AS release_month,
            mec.episode_count
            FROM podcastshows ps
            JOIN podcastepisodes pe ON ps.show_uri = pe.show_uri
            JOIN monthly_episode_counts mec 
            ON ps.show_uri = mec.show_uri 
            AND DATE_TRUNC('month', pe.release_date) = mec.release_month
            ORDER BY mec.episode_count DESC, release_month DESC, ps.name, pe.release_date;
        `);
        res.status(200).json(result.rows);
    } catch (err) {
        console.error(err);
        res.status(500).json({});
    }
};

/**
 * @swagger
 * /podcasts/episodes/recommendation:
 *  get:
 *    summary: Get podcast recommendations for a song
 *    description: Finds top 20 podcast episodes semantically similar to a given song.
 *    responses:
 *      200:
 *        description: Success
 *      500:
 *        description: Internal Server Error
 */

const pe_recommendation = async function (req, res) {
    console.log('recommendation route hit');
    console.log('req.body:', req.body);
    const title = req.body.query || 'Mr. Saxobeat';

    try {
        console.log('Query will be processed');
        const result = await connection.query(`
            WITH matched_song AS (
                SELECT * 
                FROM songs 
                WHERE title ILIKE $1
                ORDER BY title ASC
                LIMIT 1
            )
            SELECT 
                s1.artist, 
                s1.title, 
                s1.lyrics, 
                pe.show_uri, 
                pe.name, 
                pe.description,
                1 - (s1.embedding <=> pe.embedding) AS similarity
            FROM matched_song s1
            CROSS JOIN podcastepisodes pe
            WHERE s1.embedding IS NOT NULL AND pe.embedding IS NOT NULL
              AND s1.embedding <=> pe.embedding BETWEEN 0 AND 1
            ORDER BY similarity DESC
            LIMIT 20;
        `, [`${title}%`]);

        if (!result || !result.rows || result.rows.length === 0) {
            return res.status(404).json({ error: 'No recommendations found for this song.' });
        }
        console.log('Query processed', result.rows);
        res.status(200).json(result.rows);
        console.log('Recommendation result:', result.rows);
    } catch (err) {
        console.error('Recommendation error:', err);
        res.status(500).json({ error: 'Failed to retrieve recommendations' });
    }
};

module.exports = {
    test_connection,
    s_valence,
    pe_historic_releases,
    pe_filtered,
    pe_appearances,
    pe_lang_distribution,
    ps_rank_region,
    ps_episode_rankings_us,
    ps_avg_improvement,
    ps_episodes_number_one,
    ps_monthly_activity,
    pe_recommendation,
};