/*
┌──────────────────────────────────────────────────────────────┐
│ FILE:      script-loadProjects-github.js                     │
│ PURPOSE:   lists public GitHub repos in the projects.exe     │
│            window                                            │
│ LOADED BY: index.html, after script-donutSpin-loop.js        │
│ USES:      CONFIG.ALIAS, #projects-content, GitHub API       │
│ PROVIDES:  loadProjects (run by WINDOW_ON_OPEN when          │
│            projects.exe opens)                               │
└──────────────────────────────────────────────────────────────┘
*/

/*
┌──────────────────────────────────────────────────────────────┐
│ CONFIG                                                       │
└──────────────────────────────────────────────────────────────┘
*/
const PROJECTS_API_URL     = 'https://api.github.com/users';
const PROJECTS_SORT        = 'updated';
const PROJECTS_PER_PAGE    = 12;
const PROJECTS_LOCALE      = 'en-GB';
const PROJECTS_EMPTY_TEXT  = 'No public repos found.';
const PROJECTS_ERROR_TEXT  = 'GitHub API error. Check connection.';
const PROJECTS_NO_DESC     = 'No description';
const PROJECTS_LINK_PREFIX = 'https://github.com/';

/*
┌──────────────────────────────────────────────────────────────┐
│ STATE                                                        │
└──────────────────────────────────────────────────────────────┘
*/
let PROJECTS_LOADED = false;

/*
┌──────────────────────────────────────────────────────────────┐
│ LOAD_PROJECTS                                                │
│ Fetches the newest repos once and writes a card per repo     │
│ into #projects-content.                                      │
│ Called by: WINDOW_ON_OPEN, when projects.exe opens.          │
│ Calls:     fetch (GitHub API).                               │
└──────────────────────────────────────────────────────────────┘
*/
async function loadProjects() {
  if (PROJECTS_LOADED) return;
  const CONTENT = document.getElementById('projects-content');
  try {
    const RESPONSE = await fetch(`${PROJECTS_API_URL}/${CONFIG.ALIAS}/repos?sort=${PROJECTS_SORT}&per_page=${PROJECTS_PER_PAGE}`);
    const REPOS    = await RESPONSE.json();
    if (!Array.isArray(REPOS) || !REPOS.length) {
      CONTENT.replaceChildren(makeElement('span', 'dim-t', PROJECTS_EMPTY_TEXT));
      return;
    }
    PROJECTS_LOADED = true;
    CONTENT.replaceChildren(...REPOS.map(buildProjectCard));
  } catch (ERROR) {
    CONTENT.replaceChildren(makeElement('span', 'dim-t', PROJECTS_ERROR_TEXT));
  }
}

/*
┌──────────────────────────────────────────────────────────────┐
│ BUILD_PROJECT_CARD                                           │
│ Builds one repo card. Repo text goes in as plain text, never │
│ as                                                           │
│ HTML, and the card only links to addresses on                │
│ PROJECTS_LINK_PREFIX.                                        │
│ Called by: loadProjects, once per repo.                      │
│ Calls:     makeElement.                                      │
└──────────────────────────────────────────────────────────────┘
*/
function buildProjectCard(REPO) {
  const CARD = makeElement('div', 'project-card', '');
  const DESC = makeElement('div', 'pd', REPO.description || '');
  if (!REPO.description) DESC.appendChild(makeElement('span', 'dim-t', PROJECTS_NO_DESC));
  const META = `${REPO.language ? `[${REPO.language}]` : ''} ★${REPO.stargazers_count} · ${new Date(REPO.updated_at).toLocaleDateString(PROJECTS_LOCALE)}`;
  CARD.append(makeElement('div', 'pn', `📂 ${REPO.name}`), DESC, makeElement('div', 'pm', META));
  if (String(REPO.html_url).startsWith(PROJECTS_LINK_PREFIX)) {
    CARD.addEventListener('click', () => window.open(REPO.html_url, '_blank', 'noopener'));
  }
  return CARD;
}

/*
┌──────────────────────────────────────────────────────────────┐
│ MAKE_ELEMENT                                                 │
│ Returns a new TAG element with CLASS_NAME and TEXT set as    │
│ plain text.                                                  │
│ Called by: loadProjects, buildProjectCard.                   │
│ Calls:     nothing.                                          │
└──────────────────────────────────────────────────────────────┘
*/
function makeElement(TAG, CLASS_NAME, TEXT) {
  const ELEMENT = document.createElement(TAG);
  ELEMENT.className   = CLASS_NAME;
  ELEMENT.textContent = TEXT;
  return ELEMENT;
}
