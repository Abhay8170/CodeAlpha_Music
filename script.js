const preloadedSongs = [
    {
        title: "Tum Ho",
        artist: "Rahat Fateh Ali Khan",
        duration: 316,
        url: "https://www.soundhelix.com/examples/mp3/SoundHelix-Song-1.mp3"
    },
    {
        title: "Teri Yaad Mein",
        artist: "Rahat Fateh Ali Khan",
        duration: 287,
        url: "https://www.soundhelix.com/examples/mp3/SoundHelix-Song-2.mp3"
    },
    {
        title: "Yeh Zindagi Hai",
        artist: "Rahat Fateh Ali Khan",
        duration: 298,
        url: "https://www.soundhelix.com/examples/mp3/SoundHelix-Song-3.mp3"
    },
    {
        title: "Dil Ke Armaan",
        artist: "Rahat Fateh Ali Khan",
        duration: 305,
        url: "https://www.soundhelix.com/examples/mp3/SoundHelix-Song-4.mp3"
    },
    {
        title: "Ghazal Night",
        artist: "Rahat Fateh Ali Khan",
        duration: 342,
        url: "https://www.soundhelix.com/examples/mp3/SoundHelix-Song-5.mp3"
    }
];
const state = {
    currentTrack: 0,
    isPlaying: false,
    isShuffle: false,
    repeatMode: 'off',
    autoplay: true,
    volume: 70,
    playlist: []
};
const audio = document.getElementById('audioPlayer');
const playBtn = document.getElementById('playBtn');
const prevBtn = document.getElementById('prevBtn');
const nextBtn = document.getElementById('nextBtn');
const songTitle = document.getElementById('songTitle');
const songArtist = document.getElementById('songArtist');
const progressBar = document.getElementById('progressBar');
const progressContainer = document.getElementById('progressContainer');
const currentTimeEl = document.getElementById('currentTime');
const durationEl = document.getElementById('duration');
const volumeSlider = document.getElementById('volumeSlider');
const volumePercent = document.getElementById('volumePercent');
const volumeIcon = document.getElementById('volumeIcon');
const shuffleBtn = document.getElementById('shuffleBtn');
const repeatBtn = document.getElementById('repeatBtn');
const autoplayBtn = document.getElementById('autoplayBtn');
const playlistContainer = document.getElementById('playlistContainer');
const albumArt = document.getElementById('albumArt');
const notification = document.getElementById('notification');
const addSongBtn = document.getElementById('addSongBtn');
const songUrlInput = document.getElementById('songUrlInput');
const preloadedContainer = document.getElementById('preloadedContainer');
const formatTime = (seconds) => {
    if (!seconds || isNaN(seconds)) return '0:00';
    const mins = Math.floor(seconds / 60);
    const secs = Math.floor(seconds % 60);
    return `${mins}:${secs < 10 ? '0' : ''}${secs}`;
};

const showNotification = (message, type = 'success') => {
    notification.textContent = message;
    notification.className = `notification ${type} show`;
    setTimeout(() => {
        notification.classList.remove('show');
    }, 3000);
};

const getAlbumArt = (index) => {
    const emojis = ['🎵', '🎶', '🎤', '🎧', '🎸', '🎹', '🎼', '🎺'];
    return emojis[index % emojis.length];
};
const convertSpotifyUrl = (url) => {
    if (url.includes('open.spotify.com')) {
        const trackId = url.match(/track\/([a-zA-Z0-9]+)/);
        if (trackId) {
            return {
                isValid: true,
                message: 'Spotify link detected.',
                url: url
            };
        }
    }
    return { isValid: false, message: '' };
};

const convertYouTubeUrl = (url) => {
    let videoId = null;

    if (url.includes('youtube.com')) {
        const match = url.match(/[?&]v=([^&]+)/);
        videoId = match ? match[1] : null;
    } else if (url.includes('youtu.be')) {
        videoId = url.split('/').pop().split('?')[0];
    }

    if (videoId) {
        const audioUrl = `https://www.youtube.com/watch?v=${videoId}`;
        return {
            isValid: true,
            videoId: videoId,
            message: 'YouTube link detected.',
            url: audioUrl
        };
    }
    return { isValid: false, message: '' };
};

const processUrl = (url) => {
    if (!url) return { isValid: false, url: '', message: 'No URL provided' };

    if (url.includes('spotify.com')) {
        return convertSpotifyUrl(url);
    }

    if (url.includes('youtube.com') || url.includes('youtu.be')) {
        return convertYouTubeUrl(url);
    }

    if (url.includes('.mp3') || url.includes('.wav') || url.includes('.ogg') || 
        url.includes('blob:') || url.includes('data:audio')) {
        return {
            isValid: true,
            url: url,
            message: 'Direct audio link detected'
        };
    }

    return {
        isValid: true,
        url: url,
        message: 'Processing as direct audio URL'
    };
};
const extractMetadataFromUrl = async (url) => {
    if (url.includes('spotify.com')) {
        const match = url.match(/track\/([a-zA-Z0-9]+)/);
        if (match) {
            return {
                title: 'Spotify Track',
                artist: 'Unknown Artist',
                duration: 0
            };
        }
    }
    if (url.includes('youtube.com') || url.includes('youtu.be')) {
        return {
            title: 'YouTube Video',
            artist: 'Unknown Artist',
            duration: 0
        };
    }

    return {
        title: 'Audio Track',
        artist: 'Unknown Artist',
        duration: 0
    };
};
const loadTrack = (index) => {
    if (state.playlist.length === 0) {
        songTitle.textContent = 'No Song Loaded';
        songArtist.textContent = 'Add songs to get started';
        return;
    }

    if (index < 0 || index >= state.playlist.length) {
        state.currentTrack = 0;
        index = 0;
    }

    state.currentTrack = index;
    const track = state.playlist[index];

    songTitle.textContent = track.title;
    songArtist.textContent = track.artist;
    durationEl.textContent = track.duration ? formatTime(track.duration) : '--:--';
    albumArt.textContent = getAlbumArt(index);
    audio.src = track.url;
    audio.volume = state.volume / 100;

    updatePlaylist();
};

const playTrack = () => {
    if (state.playlist.length === 0) {
        showNotification('❌ Add a song first!', 'error');
        return;
    }

    state.isPlaying = true;
    audio.play().catch((error) => {
        console.error('Play error:', error);
        showNotification('❌ Cannot play song. Check URL or try another source.', 'error');
        state.isPlaying = false;
        playBtn.textContent = '▶';
    });
    playBtn.textContent = '⏸';
    albumArt.classList.add('playing');
};

const pauseTrack = () => {
    state.isPlaying = false;
    audio.pause();
    playBtn.textContent = '▶';
    albumArt.classList.remove('playing');
};

const togglePlayPause = () => {
    if (state.isPlaying) {
        pauseTrack();
    } else {
        playTrack();
    }
};

const nextTrack = () => {
    if (state.playlist.length === 0) return;

    let nextIndex;
    if (state.isShuffle) {
        nextIndex = Math.floor(Math.random() * state.playlist.length);
    } else {
        nextIndex = (state.currentTrack + 1) % state.playlist.length;
    }
    loadTrack(nextIndex);
    if (state.isPlaying) playTrack();
};

const prevTrack = () => {
    if (state.playlist.length === 0) return;

    const prevIndex = (state.currentTrack - 1 + state.playlist.length) % state.playlist.length;
    loadTrack(prevIndex);
    if (state.isPlaying) playTrack();
};
const updateProgress = () => {
    if (audio.duration) {
        const percent = (audio.currentTime / audio.duration) * 100;
        progressBar.style.width = percent + '%';
        currentTimeEl.textContent = formatTime(audio.currentTime);
    }
};

const seekTrack = (e) => {
    if (state.playlist.length === 0) return;

    const rect = progressContainer.getBoundingClientRect();
    const percent = (e.clientX - rect.left) / rect.width;
    audio.currentTime = Math.max(0, percent * audio.duration);
};

const updateVolume = () => {
    state.volume = parseInt(volumeSlider.value);
    audio.volume = state.volume / 100;
    volumePercent.textContent = state.volume + '%';

    if (state.volume === 0) {
        volumeIcon.textContent = '🔇';
    } else if (state.volume < 50) {
        volumeIcon.textContent = '🔉';
    } else {
        volumeIcon.textContent = '🔊';
    }
};
const toggleShuffle = () => {
    state.isShuffle = !state.isShuffle;
    shuffleBtn.classList.toggle('active');
    showNotification(state.isShuffle ? '✅ Shuffle ON' : '❌ Shuffle OFF', 'success');
};

const toggleRepeat = () => {
    const modes = ['off', 'all', 'one'];
    const currentIndex = modes.indexOf(state.repeatMode);
    state.repeatMode = modes[(currentIndex + 1) % modes.length];

    const icons = { 'off': '🔁 Off', 'all': '🔁 All', 'one': '🔁 One' };
    repeatBtn.textContent = icons[state.repeatMode];
    repeatBtn.classList.toggle('active', state.repeatMode !== 'off');

    showNotification(`Repeat: ${state.repeatMode.toUpperCase()}`, 'success');
};

const toggleAutoplay = () => {
    state.autoplay = !state.autoplay;
    autoplayBtn.classList.toggle('active');
    showNotification(state.autoplay ? '✅ Autoplay ON' : '❌ Autoplay OFF', 'success');
};
const updatePlaylist = () => {
    if (state.playlist.length === 0) {
        playlistContainer.innerHTML = '<p style="text-align: center; color: var(--color-text-secondary); font-size: 12px; margin: 20px 0;">No songs yet. Add one above!</p>';
        return;
    }

    playlistContainer.innerHTML = '';
    state.playlist.forEach((track, index) => {
        const item = document.createElement('div');
        item.className = `playlist-item ${index === state.currentTrack ? 'active' : ''}`;
        
        const duration = track.duration ? formatTime(track.duration) : '?:??';
        
        item.innerHTML = `
            <div class="playlist-item-info">
                <p class="playlist-item-title">${track.title}</p>
                <p class="playlist-item-artist">${track.artist} • ${duration}</p>
            </div>
            <button class="playlist-item-delete" data-index="${index}">🗑️</button>
        `;

        item.querySelector('.playlist-item-info').addEventListener('click', () => {
            loadTrack(index);
            playTrack();
        });

        item.querySelector('.playlist-item-delete').addEventListener('click', (e) => {
            e.stopPropagation();
            deleteSong(index);
        });

        playlistContainer.appendChild(item);
    });
};

const addPreloadedSong = (song) => {
    state.playlist.push({
        title: song.title,
        artist: song.artist,
        duration: song.duration,
        url: song.url,
        sourceUrl: song.url,
        type: 'preloaded'
    });

    if (state.playlist.length === 1) {
        loadTrack(0);
        showNotification(`✅ Added "${song.title}"! Click play to start.`, 'success');
    } else {
        updatePlaylist();
        showNotification(`✅ Added "${song.title}" to playlist!`, 'success');
    }
};

const addSongFromUrl = () => {
    const urlInput = songUrlInput.value.trim();

    if (!urlInput) {
        showNotification('❌ Please paste a song URL', 'error');
        songUrlInput.focus();
        return;
    }

    const processedUrl = processUrl(urlInput);
    
    if (!processedUrl.isValid) {
        showNotification('❌ Invalid URL format. Try Spotify, YouTube, or MP3 link', 'error');
        return;
    }
    const metadata = extractMetadataFromUrl(urlInput);

    state.playlist.push({
        title: metadata.title,
        artist: metadata.artist,
        duration: metadata.duration,
        url: processedUrl.url,
        sourceUrl: urlInput,
        type: urlInput.includes('spotify') ? 'spotify' : 
              urlInput.includes('youtube') ? 'youtube' : 'mp3'
    });

    songUrlInput.value = '';

    if (state.playlist.length === 1) {
        loadTrack(0);
        showNotification(`✅ Added "${metadata.title}"! Click play to start.`, 'success');
    } else {
        updatePlaylist();
        showNotification(`✅ Song added to playlist!`, 'success');
    }

    songUrlInput.focus();
};

const deleteSong = (index) => {
    const deleted = state.playlist.splice(index, 1);
    showNotification(`🗑️ Removed "${deleted[0].title}"`, 'success');

    if (state.playlist.length === 0) {
        pauseTrack();
        loadTrack(0);
    } else if (index >= state.playlist.length) {
        loadTrack(state.playlist.length - 1);
        if (state.isPlaying) playTrack();
    } else {
        loadTrack(index);
        if (state.isPlaying) playTrack();
    }
};
const loadPreloadedSongs = () => {
    preloadedContainer.innerHTML = '';
    preloadedSongs.forEach((song) => {
        const btn = document.createElement('button');
        btn.className = 'preloaded-btn';
        btn.innerHTML = `<span class="preloaded-title">${song.title}</span><span class="preloaded-duration">${formatTime(song.duration)}</span>`;
        btn.addEventListener('click', () => addPreloadedSong(song));
        preloadedContainer.appendChild(btn);
    });
};
playBtn.addEventListener('click', togglePlayPause);
nextBtn.addEventListener('click', nextTrack);
prevBtn.addEventListener('click', prevTrack);
volumeSlider.addEventListener('input', updateVolume);
shuffleBtn.addEventListener('click', toggleShuffle);
repeatBtn.addEventListener('click', toggleRepeat);
autoplayBtn.addEventListener('click', toggleAutoplay);
progressContainer.addEventListener('click', seekTrack);
audio.addEventListener('timeupdate', updateProgress);
audio.addEventListener('loadedmetadata', () => {
    if (state.playlist[state.currentTrack] && !state.playlist[state.currentTrack].duration) {
        state.playlist[state.currentTrack].duration = audio.duration;
        durationEl.textContent = formatTime(audio.duration);
    }
});
audio.addEventListener('ended', () => {
    if (state.repeatMode === 'one') {
        audio.currentTime = 0;
        playTrack();
    } else if (state.autoplay) {
        nextTrack();
    } else {
        pauseTrack();
    }
});
addSongBtn.addEventListener('click', addSongFromUrl);
songUrlInput.addEventListener('keypress', (e) => {
    if (e.key === 'Enter') addSongFromUrl();
});
document.addEventListener('keydown', (e) => {
    if (e.target.id === 'songUrlInput') return;

    switch(e.code) {
        case 'Space':
            e.preventDefault();
            togglePlayPause();
            break;
        case 'ArrowRight':
            nextTrack();
            break;
        case 'ArrowLeft':
            prevTrack();
            break;
        case 'ArrowUp':
            e.preventDefault();
            volumeSlider.value = Math.min(100, state.volume + 10);
            updateVolume();
            break;
        case 'ArrowDown':
            e.preventDefault();
            volumeSlider.value = Math.max(0, state.volume - 10);
            updateVolume();
            break;
        case 'KeyS':
            toggleShuffle();
            break;
        case 'KeyR':
            toggleRepeat();
            break;
        case 'KeyA':
            toggleAutoplay();
            break;
    }
});
updateVolume();
autoplayBtn.classList.add('active');
loadPreloadedSongs();
console.log('✅ Music Player initialized successfully!');
console.log('Pre-loaded: Rahat Fateh Ali Khan songs');
console.log('Paste URLs: Spotify | YouTube | MP3');