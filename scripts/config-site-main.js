/*
┌──────────────────────────────────────────────────────────────┐
│ FILE:      config-site-main.js                               │
│ PURPOSE:   every site-wide value: identity, about text,      │
│            skills, resume links, colours, matrix, donut and  │
│            layout sizes                                      │
│ LOADED BY: index.html, first script                          │
│ USES:      nothing                                           │
│ PROVIDES:  CONFIG                                            │
└──────────────────────────────────────────────────────────────┘
*/

/*
┌──────────────────────────────────────────────────────────────┐
│ CONFIG                                                       │
└──────────────────────────────────────────────────────────────┘
*/
const CONFIG = {

/*
┌──────────────────────────────────────────────────────────────┐
│ ID                                                           │
└──────────────────────────────────────────────────────────────┘
*/
  NAME:          'Johannes Willem Kotze',
  ALIAS:         'Varagan77',
  ROLE:          'Student',
  LOCATION:      'South Africa',
  GITHUB:        'https://github.com/Varagan77',
  GITHUB_HANDLE: 'github.com/Varagan77',
  EMAIL:         'johanneswillemkotze@gmail.com',
  OS_VERSION:    'v0.77',

/*
┌──────────────────────────────────────────────────────────────┐
│ ABOUT                                                        │
└──────────────────────────────────────────────────────────────┘
*/
  ABOUT: {
    SPECIALTY:  'Backend, Systems & App Development',
    AESTHETIC:  'Retro Freak',
    PHILOSOPHY: 'If it works, it works / A Fool admires Complexity, a Genius admires Simplicity',
  },

/*
┌──────────────────────────────────────────────────────────────┐
│ SKILLS                                                       │
└──────────────────────────────────────────────────────────────┘
*/
  SKILLS: {
    'BACKEND':        ['C#', 'C++', 'Lua', 'Python', 'SQL'],
    'FRONTEND':       ['HTML', 'CSS', 'JavaScript'],
    'DEVOPS & TOOLS': ['Git'],
    'SOFT SKILLS':    ['Enjoys Solving Difficult Bugs', 'Learns by Building', 'Mentor to others'],
  },

/*
┌──────────────────────────────────────────────────────────────┐
│ RESUME/CV                                                    │
└──────────────────────────────────────────────────────────────┘
*/
  RESUME_URL: '',
  CV_URL:     '',

/*
┌──────────────────────────────────────────────────────────────┐
│ COLOUR PALETTE                                               │
└──────────────────────────────────────────────────────────────┘
*/
  COLOURS: {
    ACCENT:     '#ff6a00',
    ACCENT_DIM: '#8a3800',
    BG:         '#080600',
    BG_2:       '#100c00',
    BG_3:       '#181200',
    BG_4:       '#1f1800',
    GREEN:      '#39ff14',
    TEXT_MUTED: '#7a5020',
    WIN_BG:     'rgba(10,7,0,0.97)',
  },

  FONT_STACK: "'Share Tech Mono','Courier New',monospace",

/*
┌──────────────────────────────────────────────────────────────┐
│ MATRIX                                                       │
└──────────────────────────────────────────────────────────────┘
*/
  MATRIX: {
    OPACITY:     0.20,
    SPEED:       200,
    FONT_SIZE:   13,
    FADE_ALPHA:  0.014,
    BRIGHT_FREQ: 0.95,
    MID_FREQ:    0.78,
  },

/*
┌──────────────────────────────────────────────────────────────┐
│ DONUT                         ((o))                          │
└──────────────────────────────────────────────────────────────┘
*/
  DONUT: {
    COLS:        88,
    ROWS:        60,
    FONT_SIZE:   '5px',
    LINE_HEIGHT: '0.82em',
    OPACITY:     0.85,
    SPEED_A:     0.005,
    SPEED_B:     0.0018,
    CHARS:       '.:-=+#%@',
  },

/*
┌──────────────────────────────────────────────────────────────┐
│ TASKBAR                                                      │
└──────────────────────────────────────────────────────────────┘
*/
  TASKBAR_HEIGHT: '40px',

/*
┌──────────────────────────────────────────────────────────────┐
│ PANEL                                                        │
└──────────────────────────────────────────────────────────────┘
*/
  WIDGET_WIDTH:    '162px',
  WIDGET_FADE_OUT: 0.50,

};
