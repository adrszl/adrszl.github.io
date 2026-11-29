module.exports = {
  ci: {
    collect: {
      startServerCommand: 'npx http-server . -p 4174 -c-1',
      startServerReadyPattern: 'Available on:',
      url: [
        'http://127.0.0.1:4174/revenue-studio/',
        'http://127.0.0.1:4174/revenue-studio/en.html',
        'http://127.0.0.1:4174/revenue-studio/restaurants/',
        'http://127.0.0.1:4174/revenue-studio/restaurants/en.html',
        'http://127.0.0.1:4174/revenue-studio/poznan/',
        'http://127.0.0.1:4174/revenue-studio/lubon/'
      ],
      numberOfRuns: 1
    },
    assert: {
      assertions: {
        'categories:performance': ['warn', { minScore: 0.65 }],
        'categories:accessibility': ['error', { minScore: 0.90 }],
        'categories:best-practices': ['warn', { minScore: 0.85 }],
        'categories:seo': ['error', { minScore: 0.90 }]
      }
    },
    upload: { target: 'temporary-public-storage' }
  }
};