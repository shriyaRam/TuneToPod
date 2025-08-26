import React, { useState } from 'react';

function PodcastSearch() {
    const [results, setResults] = useState([]);
    const [query, setQuery] = useState('');

    const handleSearch = async () => {
        try {
            const response = await fetch('http://localhost:5000/podcasts/episodes/recommendation', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({ query }), // send the search query to the backend
            });
            const data = await response.json();
            setResults(data);
        } catch (error) {
            console.error('Error fetching recommendations:', error);
        }
    };

    return (
        <div>
            <input
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search podcasts..."
            />
            <button onClick={handleSearch}>Search</button>

            <ul>
                {results.map((item, index) => (
                    <li key={index}>{item.title}</li>
                ))}
            </ul>
        </div>
    );
}

export default PodcastSearch;
