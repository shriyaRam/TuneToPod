const express = require('express');
const cors = require('cors');
const app = express();
app.use(cors({
    origin: '*',
}));
const config = require('./config');
const routes = require('./routes');
const swaggerJsdoc = require('swagger-jsdoc');
const swaggerUi = require('swagger-ui-express');


app.use(express.json());

// Swagger configuration
const swaggerOptions = {
    definition: {
        openapi: '3.0.0',
        info: {
            title: 'Podcast Recommendation API',
            version: '1.0.0',
            description: 'API documentation for the Podcast Recommendation service',
        },
        servers: [
            {
                url: `http://${config.server_host}:${config.server_port}`,
            },
        ],
    },
    apis: ['./routes.js'], // Reference to the file where route documentation will be added
};

const swaggerDocs = swaggerJsdoc(swaggerOptions);
app.use('/api-docs', swaggerUi.serve, swaggerUi.setup(swaggerDocs));

// We use express to define our various API endpoints and
// provide their handlers that we implemented in routes.js
app.get('/test-connection', routes.test_connection);
app.get('/songs/stats/valence', routes.s_valence);
app.get('/podcasts/episodes/stats/historic-releases', routes.pe_historic_releases);
app.get('/podcasts/episodes/stats/filtered', routes.pe_filtered);
app.get('/podcasts/episodes/stats/appearances', routes.pe_appearances);
app.get('/podcasts/episodes/stats/lang_distribution', routes.pe_lang_distribution);
app.get('/podcasts/shows/stats/rank_region', routes.ps_rank_region);
app.get('/podcasts/shows/stats/episode-rankings-us', routes.ps_episode_rankings_us);
app.get('/podcasts/shows/stats/avg-improvement', routes.ps_avg_improvement);
app.get('/podcasts/shows/stats/episodes-number-one', routes.ps_episodes_number_one);
app.get('/podcasts/shows/stats/monthly-activity', routes.ps_monthly_activity);
app.post('/podcasts/episodes/recommendation', routes.pe_recommendation);

app.listen(config.server_port, () => {
    console.log(`Server running at http://${config.server_host}:${config.server_port}/`)
    console.log(`Swagger Docs available at http://${config.server_host}:${config.server_port}/api-docs`);
});

module.exports = app;
