import { useEffect, useState } from 'react';
import {
    Typography,
    Box,
    LinearProgress,
    Grid,
    Paper,
    Slider,
    Button
} from '@mui/material';
import { styled } from '@mui/system';
import { Link } from 'react-router-dom';

const config = require('../config.json');

const CenteredBox = styled(Box)({
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    padding: '2rem',
    minHeight: '100vh',
});

const StatCard = styled(Paper)({
    padding: '1.5rem',
    minWidth: '200px',
    textAlign: 'center',
    boxShadow: '0 2px 10px rgba(0, 0, 0, 0.1)',
    borderRadius: '12px',
    backgroundColor: 'rgba(255, 255, 255, 0.9)',
});

const PlaceholderChart = styled(Box)({
    width: '80%',
    height: '300px',
    backgroundColor: 'rgba(255,255,255,0.8)',
    borderRadius: '12px',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: '2rem',
    boxShadow: 'inset 0 0 10px rgba(0,0,0,0.2)',
});

const graphLabels = [
    'Valence',
    'Historic Releases',
    'Filtered Episodes',
    'Appearances',
    'Language Split',
    'Region Rank',
    'Top Episodes',
    'Avg Improvement',
    'No.1 Episodes',
    'Monthly Activity',
];
const chartDescriptions = {
    Valence: "Number of songs grouped by ranges of valence",
    'Historic Releases': "Number of podcasts released in each week and orders the results by the week’s start date",
    'Filtered Episodes': "Filter/Sort Podcasts by Rank, Recency, Language, Duration, Explicit dynamically",
    Appearances: "Episodes with Most Frequent Appearances in Top 10",
    'Language Split': "Language Distribution of Top 100 Ranked Podcasts",
    'Region Rank': "Most Frequently Top-Ranked Episodes by Region",
    'Top Episodes': "Podcast Shows with 3 or More Ranked Episodes on the Latest U.S. Chart : Average Rank and Episode Details",
    'Avg Improvement': "Podcast Shows with Multiple Episodes Gaining Rank on the Latest Chart: Average Improvement and Episode Details",
    'No.1 Episodes': "Number of times each show had a #1 ranked episode to learn show and episode popularity",
    'Monthly Activity': "Most Active Podcast Shows (By Number of Episodes Released Per Month)",
};

const sliderMarks = graphLabels.map((label, idx) => ({
    value: idx,
    label: label.length > 16 ? `${label.slice(0, 14)}...` : label,
}));

export default function StatisticsPage() {
    const [stats, setStats] = useState(null);
    const [author, setAuthor] = useState('Group 1');
    const [selectedIndex, setSelectedIndex] = useState(0);

    useEffect(() => {
        fetch(`http://${config.server_host}:${config.server_port}/stats`)
            .then(res => res.json())
            .then(data => setStats(data))
            .catch(err => console.error('Error fetching stats:', err));

        fetch(`http://${config.server_host}:${config.server_port}/author/name`)
            .then(res => res.json())
            .then(resJson => setAuthor(resJson.data));
    }, []);

    const selectedTag = graphLabels[selectedIndex];

    return (
        <Box
            sx={{
                minHeight: '100vh',
                backgroundImage: 'url(/images/headphones.jpg)',
                backgroundSize: 'cover',
                backgroundPosition: 'center',
                backgroundRepeat: 'no-repeat',
                position: 'relative',
                overflow: 'hidden',
            }}
        >
            {/* Blur overlay */}
            <Box
                sx={{
                    position: 'absolute',
                    top: 0,
                    left: 0,
                    width: '100%',
                    height: '100%',
                    backdropFilter: 'blur(6px)',
                    WebkitBackdropFilter: 'blur(6px)',
                    zIndex: 0,
                }}
            />

            {/* Foreground content */}
            <Box sx={{ position: 'relative', zIndex: 1 }}>
                {/* Back button */}
                <Box sx={{ position: 'absolute', top: 20, right: 20 }}>
                    <Link to="/" style={{ textDecoration: 'none' }}>
                        <Button
                            variant="outlined"
                            sx={{
                                color: 'white',
                                borderColor: 'white',
                                '&:hover': {
                                    backgroundColor: 'rgba(255,255,255,0.1)',
                                    borderColor: 'white',
                                }
                            }}
                        >
                            ← Back to Recommender
                        </Button>
                    </Link>
                </Box>

                <CenteredBox>
                    <Typography variant="h4" fontWeight="light" gutterBottom sx={{ color: 'white' }}>
                        PODCAST
                    </Typography>
                    <Typography variant="h4" fontWeight="medium" gutterBottom sx={{ color: 'white' }}>
                        STATISTICS
                    </Typography>
                    <Typography variant="body2" marginBottom={4} sx={{ color: 'white' }}>
                        An overview of your dataset stats
                    </Typography>

                    {!stats || Object.keys(stats).length === 0 ? (
                        <Box sx={{ width: '100%', position: 'fixed', bottom: 0, left: 0 }}>
                            <LinearProgress color="secondary" />
                        </Box>
                    ) : (
                        <Grid container spacing={3} justifyContent="center" mb={5}>
                            <Grid item>
                                <StatCard>
                                    <Typography variant="h6">Total Podcasts</Typography>
                                    <Typography variant="h4">{stats.totalPodcasts}</Typography>
                                </StatCard>
                            </Grid>
                            <Grid item>
                                <StatCard>
                                    <Typography variant="h6">Total Episodes</Typography>
                                    <Typography variant="h4">{stats.totalEpisodes}</Typography>
                                </StatCard>
                            </Grid>
                            <Grid item>
                                <StatCard>
                                    <Typography variant="h6">Average Duration</Typography>
                                    <Typography variant="h4">{stats.avgDuration} min</Typography>
                                </StatCard>
                            </Grid>
                        </Grid>
                    )}

                    <Typography variant="h6" gutterBottom sx={{ color: 'white' }}>
                        Choose a Graph:
                    </Typography>
                    <Box sx={{ width: '80%', mt: 2 }}>
                        <Slider
                            value={selectedIndex}
                            onChange={(e, val) => setSelectedIndex(val)}
                            step={1}
                            min={0}
                            max={graphLabels.length - 1}
                            marks={sliderMarks}
                            valueLabelDisplay="off"
                            sx={{
                                '& .MuiSlider-markLabel': {
                                    fontSize: '0.7rem',
                                    whiteSpace: 'nowrap',
                                    color: 'white',
                                },
                                '& .MuiSlider-thumb': { backgroundColor: 'white' },
                                '& .MuiSlider-track': { color: 'white' },
                                '& .MuiSlider-rail': { color: 'rgba(255,255,255,0.3)' },
                            }}
                        />
                    </Box>

                    <Typography variant="subtitle1" mt={5} sx={{ color: 'white' }}>
                        {selectedTag} (Chart)
                    </Typography>
                    <Typography variant="body2" sx={{ color: 'white', fontStyle: 'italic', mb: 2 }}>
                        {chartDescriptions[selectedTag] || "Chart description goes here."}
                    </Typography>
                    <PlaceholderChart>
                        <Typography variant="body1">[Chart for {selectedTag}]</Typography>
                    </PlaceholderChart>

                    <Typography variant="caption" mt={6} sx={{ color: 'white' }}>
                        Created by {author}
                    </Typography>
                </CenteredBox>
            </Box>
        </Box>
    );
}
