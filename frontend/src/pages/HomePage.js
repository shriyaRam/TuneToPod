import { useEffect, useState } from 'react';
import {
    TextField,
    Button,
    Typography,
    Box,
    MenuItem,
    FormControl,
    InputLabel,
    Select
} from '@mui/material';
import { styled } from '@mui/system';
import { Link } from 'react-router-dom';

const config = require('../config.json');

const CenteredBox = styled(Box)({
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    justifyContent: 'center',
    minHeight: '100vh',
    textAlign: 'center',
});

const GlassCard = styled(Box)({
    background: 'rgba(255, 255, 255, 0.1)',
    backdropFilter: 'blur(10px)',
    WebkitBackdropFilter: 'blur(10px)',
    borderRadius: '16px',
    padding: '2.5rem',
    width: '90%',
    maxWidth: '500px',
    boxShadow: '0 4px 30px rgba(0, 0, 0, 0.3)',
    display: 'flex',
    flexDirection: 'column',
    gap: '1.2rem',
});

const inputSx = {
    input: { color: 'white' },
    label: { color: 'white' },
    '& .MuiOutlinedInput-root': {
        '& fieldset': { borderColor: 'white' },
        '&:hover fieldset': { borderColor: 'white' },
    },
};

export default function HomePage() {
    const [song, setSong] = useState('');
    const [recommendations, setRecommendations] = useState([]);
    const [author, setAuthor] = useState('Group 1');

    const [mediaType, setMediaType] = useState('show');
    const [explicit, setExplicit] = useState('');
    const [durationMin, setDurationMin] = useState('');
    const [durationMax, setDurationMax] = useState('');
    const [language, setLanguage] = useState('');
    const [yearMin, setYearMin] = useState('');
    const [yearMax, setYearMax] = useState('');

    useEffect(() => {
        fetch(`http://${config.server_host}:${config.server_port}/author/name`)
            .then(res => res.json())
            .then(resJson => setAuthor(resJson.data));
    }, []);

    const handleSearch = async () => {
        try {
            const response = await fetch(`http://localhost:8080/podcasts/episodes/recommendation`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    query: song,
                    mediaType,
                    explicit,
                    durationMin,
                    durationMax,
                    language,
                    yearMin,
                    yearMax
                }),
            });

            const text = await response.text();
            if (!response.ok) throw new Error(`Server error ${response.status}`);
            const data = JSON.parse(text);
            setRecommendations(data);
        } catch (error) {
            console.error('Error fetching recommendations:', error);
        }
    };

    return (
        <Box sx={{ position: 'relative', minHeight: '100vh' }}>
            {/* Top-right button */}
            <Box sx={{ position: 'absolute', top: 20, right: 20 }}>
                <Link to="/stats" style={{ textDecoration: 'none' }}>
                    <Button
                        variant="outlined"
                        sx={{
                            color: 'white',
                            borderColor: 'white',
                            '&:hover': {
                                borderColor: 'white',
                                backgroundColor: 'rgba(255, 255, 255, 0.1)',
                            },
                        }}
                    >
                        View Statistics →
                    </Button>
                </Link>
            </Box>

            <CenteredBox>
                <GlassCard>
                    <Typography variant="h4" fontWeight="light" sx={{ color: 'white', fontFamily: '"Space Grotesk", sans-serif' }}>PODCAST</Typography>
                    <Typography variant="h4" fontWeight="medium" sx={{ color: 'white', fontFamily: '"Space Grotesk", sans-serif' }}>RECOMMENDER</Typography>
                    <Typography variant="body2" sx={{ color: 'white' }}>
                        Enter a song and customize your filters!
                    </Typography>

                    <TextField
                        label="SONG"
                        value={song}
                        onChange={(e) => setSong(e.target.value)}
                        placeholder='"Can’t Stop the Feeling!" by Justin Timberlake'
                        fullWidth
                        sx={inputSx}
                    />

                    <FormControl fullWidth>
                        <InputLabel sx={{ color: 'white' }}>Media Type</InputLabel>
                        <Select
                            value={mediaType}
                            onChange={(e) => setMediaType(e.target.value)}
                            label="Media Type"
                            sx={{
                                color: 'white',
                                '.MuiOutlinedInput-notchedOutline': { borderColor: 'white' },
                                '&:hover .MuiOutlinedInput-notchedOutline': { borderColor: 'white' }
                            }}
                        >
                            <MenuItem value="audio">audio only</MenuItem>
                            <MenuItem value="video">audio & video</MenuItem>
                        </Select>
                    </FormControl>

                    <FormControl fullWidth>
                        <InputLabel sx={{ color: 'white' }}>Explicit Content</InputLabel>
                        <Select
                            value={explicit}
                            onChange={(e) => setExplicit(e.target.value)}
                            label="Explicit Content"
                            sx={{
                                color: 'white',
                                '.MuiOutlinedInput-notchedOutline': { borderColor: 'white' },
                                '&:hover .MuiOutlinedInput-notchedOutline': { borderColor: 'white' }
                            }}
                        >
                            <MenuItem value="">Any</MenuItem>
                            <MenuItem value="true">Yes</MenuItem>
                            <MenuItem value="false">No</MenuItem>
                        </Select>
                    </FormControl>

                    <Box sx={{ display: 'flex', gap: 2 }}>
                        <TextField
                            label="Duration Min"
                            type="number"
                            value={durationMin}
                            onChange={(e) => setDurationMin(e.target.value)}
                            fullWidth
                            sx={inputSx}
                        />
                        <TextField
                            label="Duration Max"
                            type="number"
                            value={durationMax}
                            onChange={(e) => setDurationMax(e.target.value)}
                            fullWidth
                            sx={inputSx}
                        />
                    </Box>

                    <TextField
                        label="Language (e.g. en)"
                        value={language}
                        onChange={(e) => setLanguage(e.target.value)}
                        fullWidth
                        sx={inputSx}
                    />

                    <Box sx={{ display: 'flex', gap: 2 }}>
                        <TextField
                            label="Year From"
                            type="number"
                            value={yearMin}
                            onChange={(e) => setYearMin(e.target.value)}
                            fullWidth
                            sx={inputSx}
                        />
                        <TextField
                            label="Year To"
                            type="number"
                            value={yearMax}
                            onChange={(e) => setYearMax(e.target.value)}
                            fullWidth
                            sx={inputSx}
                        />
                    </Box>

                    <Button
                        variant="contained"
                        onClick={handleSearch}
                        sx={{
                            backgroundColor: '#F3C56B',
                            color: 'black',
                            fontWeight: 'bold',
                            width: '100%',
                        }}
                    >
                        SEARCH
                    </Button>

                    {recommendations.length > 0 && (
                        <Box>
                            <Typography variant="subtitle1" sx={{ fontWeight: 'medium', color: 'white' }}>
                                PODCASTS:
                            </Typography>
                            {recommendations.map((podcast, idx) => (
                                <Typography key={idx} sx={{ fontSize: 14, color: 'white' }}>
                                    "{podcast.name}" – {podcast.host}
                                </Typography>
                            ))}
                        </Box>
                    )}

                    <Typography variant="caption" mt={1} sx={{ color: 'white' }}>
                        Created by {author}
                    </Typography>
                </GlassCard>
            </CenteredBox>
        </Box>
    );
}
