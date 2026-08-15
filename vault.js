// ==========================================================================
// Vocabulary Vault - JavaScript (Search Functionality)
// ==========================================================================

// Free Dictionary API endpoint
const DICTIONARY_API_URL = 'https://api.dictionaryapi.dev/api/v2/entries/en/';

// Wait for the DOM content to fully load before initializing
document.addEventListener('DOMContentLoaded', () => {
    // DOM Element References
    const wordInput = document.getElementById('wordInput');
    const searchBtn = document.getElementById('searchBtn');
    const searchResultSection = document.getElementById('searchResultSection');

    // Automatically focus on the input field when the page opens
    if (wordInput) {
        wordInput.focus();
    }

    // --------------------------------------------------------------------------
    // Event Listeners
    // --------------------------------------------------------------------------

    // 1. Click event on the Search button
    if (searchBtn) {
        searchBtn.addEventListener('click', handleSearch);
    }

    // 2. "Enter" key press inside the text input
    if (wordInput) {
        wordInput.addEventListener('keydown', (event) => {
            if (event.key === 'Enter') {
                handleSearch();
            }
        });
    }

    // --------------------------------------------------------------------------
    // Search Handler Function
    // --------------------------------------------------------------------------
    async function handleSearch() {
        const query = wordInput.value.trim();

        // Step 1: Input Validation
        // If the user hasn't typed anything, show a friendly warning and do not search
        if (!query) {
            showFeedbackMessage(
                'warning-card',
                '⚠️',
                'Please enter a word to search.'
            );
            return;
        }

        // Step 2: Display loading state
        showLoadingState(query);

        // Step 3: Fetch word definition from Dictionary API using async/await
        try {
            const response = await fetch(`${DICTIONARY_API_URL}${encodeURIComponent(query)}`);

            // If the API returns a 404 or other non-OK status, the word was not found
            if (!response.ok) {
                showFeedbackMessage(
                    'error-card',
                    '🔍',
                    "Sorry, we couldn't find this word. Please check the spelling and try again."
                );
                return;
            }

            const data = await response.json();

            // Verify that we received valid array data
            if (Array.isArray(data) && data.length > 0) {
                renderResultCard(data[0]);
            } else {
                showFeedbackMessage(
                    'error-card',
                    '🔍',
                    "Sorry, we couldn't find this word. Please check the spelling and try again."
                );
            }
        } catch (error) {
            // Handle network issues or other unexpected errors
            console.error('Error fetching word data:', error);
            showFeedbackMessage(
                'error-card',
                '⚠️',
                "Sorry, we couldn't find this word. Please check the spelling and try again."
            );
        }
    }

    // --------------------------------------------------------------------------
    // UI Helper Functions
    // --------------------------------------------------------------------------

    // Function to show a loading state while fetching data
    function showLoadingState(word) {
        searchResultSection.style.display = 'block';
        searchResultSection.innerHTML = `
            <div class="status-card loading-card">
                <div class="spinner"></div>
                <p class="loading-text">Searching for "<strong>${escapeHtml(word)}</strong>"...</p>
            </div>
        `;
    }

    // Function to show info/warning/error feedback cards
    function showFeedbackMessage(cardClass, icon, message) {
        searchResultSection.style.display = 'block';
        searchResultSection.innerHTML = `
            <div class="status-card ${cardClass}">
                <span class="status-icon">${icon}</span>
                <p class="status-message">${message}</p>
            </div>
        `;
    }

    // Function to render the search result in a card matching the Vault design
    function renderResultCard(entry) {
        const word = entry.word || 'Unknown Word';
        let partOfSpeech = '';
        let englishMeaning = 'No definition available.';
        let exampleSentence = '';

        // Extract the first available part of speech, definition, and example
        if (entry.meanings && entry.meanings.length > 0) {
            const firstMeaning = entry.meanings[0];
            partOfSpeech = firstMeaning.partOfSpeech || '';

            // Find definition
            if (firstMeaning.definitions && firstMeaning.definitions.length > 0) {
                englishMeaning = firstMeaning.definitions[0].definition || englishMeaning;
            }

            // Look for the first valid example sentence across all definitions in meanings
            for (const meaning of entry.meanings) {
                if (meaning.definitions) {
                    for (const def of meaning.definitions) {
                        if (def.example) {
                            exampleSentence = def.example;
                            break;
                        }
                    }
                }
                if (exampleSentence) break;
            }
        }

        // Build HTML for Part of Speech badge (if available)
        const posTagHtml = partOfSpeech 
            ? `<span class="pos-tag">${escapeHtml(partOfSpeech)}</span>` 
            : '';

        // Build HTML for Example row (if available)
        const exampleRowHtml = exampleSentence
            ? `
                <div class="detail-row example-row">
                    <span class="detail-badge badge-example">Example</span>
                    <p class="detail-text example-sentence">"${escapeHtml(exampleSentence)}"</p>
                </div>
              `
            : '';

        // Render the complete result card
        searchResultSection.style.display = 'block';
        searchResultSection.innerHTML = `
            <article class="vocab-card">
                <div class="card-top-row">
                    <div class="word-group">
                        <h3 class="vocab-word">${escapeHtml(word)}</h3>
                        ${posTagHtml}
                    </div>
                    <span class="result-tag">Search Result</span>
                </div>
                
                <div class="vocab-details">
                    <div class="detail-row">
                        <span class="detail-badge badge-english">English</span>
                        <p class="detail-text english-meaning">${escapeHtml(englishMeaning)}</p>
                    </div>
                    
                    ${exampleRowHtml}
                </div>
            </article>
        `;
    }

    // Helper function to safely escape HTML characters in dynamic data
    function escapeHtml(string) {
        if (!string) return '';
        return String(string)
            .replace(/&/g, '&amp;')
            .replace(/</g, '&lt;')
            .replace(/>/g, '&gt;')
            .replace(/"/g, '&quot;')
            .replace(/'/g, '&#039;');
    }
});
