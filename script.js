const GITHUB_USER = 'viztini';

const GITHUB_FALLBACK = {
    user: {
        public_repos: 72,
        followers: 10,
        following: 4,
        company: 'vizware',
        bio: 'rust & linux | contributor @google'
    },
    totalStars: 49
};

document.addEventListener('DOMContentLoaded', () => {
    loadGitHubStats();
    loadContributionTotal();
});

async function loadGitHubStats() {
    const stats = document.getElementById('github-stats');
    if (!stats) return;

    try {
        const [userResponse, repoResponse] = await Promise.all([
            fetch(`https://api.github.com/users/${GITHUB_USER}`),
            fetch(`https://api.github.com/users/${GITHUB_USER}/repos?per_page=100&sort=updated`)
        ]);

        if (!userResponse.ok || !repoResponse.ok) {
            throw new Error(`GitHub API responded ${userResponse.status}/${repoResponse.status}`);
        }

        const user = await userResponse.json();
        const repos = await repoResponse.json();
        const totalStars = repos.reduce((sum, repo) => sum + (repo.stargazers_count || 0), 0);

        renderGitHubStats(user, totalStars);
        setPanelHint(`Live uplink · @${user.login}`);
    } catch (error) {
        console.warn('GitHub API unavailable, using cached snapshot:', error);
        renderGitHubStats(GITHUB_FALLBACK.user, GITHUB_FALLBACK.totalStars);
        setPanelHint('Cached uplink · live GitHub API unavailable');
    }
}

function renderGitHubStats(user, totalStars) {
    setText('gh-repos', user.public_repos ?? '--');
    setText('gh-followers', user.followers ?? '--');
    setText('gh-stars', totalStars ?? '--');
}

async function loadContributionTotal() {
    const contributions = document.getElementById('gh-contribs');
    if (!contributions) return;

    try {
        const response = await fetch(`https://github-contributions-api.jogruber.de/v4/${GITHUB_USER}?y=last`);
        if (!response.ok) throw new Error(`Contribution API responded ${response.status}`);

        const data = await response.json();
        const total = data.total && data.total.lastYear;

        if (typeof total === 'number') {
            setText('gh-contribs', total);
        }
    } catch (error) {
        console.warn('Contribution total unavailable:', error);
    }
}

function setText(id, value) {
    const element = document.getElementById(id);
    if (element) element.textContent = value;
}

function setPanelHint(message) {
    const hint = document.getElementById('github-panel-hint');
    if (hint) hint.textContent = message;
}
