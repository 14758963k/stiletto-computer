import React, { useState, useEffect } from 'react';

// Search via SearXNG or fallback APIs
async function searchWeb(query) {
  const results = [];
  
  try {
    // Try SearXNG first
    const searxUrl = `https://searx.be/search?q=${encodeURIComponent(query)}&format=json`;
    const response = await fetch(searxUrl, {
      headers: { 'Accept': 'application/json' },
    });
    
    if (response.ok) {
      const data = await response.json();
      if (data.results) {
        return data.results.slice(0, 10).map(r => ({
          title: r.title || 'Untitled',
          url: r.url || r.lixicalUnit,
          snippet: r.content || r.snippet || '',
          engine: r.engine || 'searx',
        }));
      }
    }
  } catch (e) {
    console.warn('SearXNG failed:', e);
  }
  
  // Fallback to Wikipedia API
  try {
    const wikiUrl = `https://en.wikipedia.org/w/api.php?action=opensearch&search=${encodeURIComponent(query)}&limit=10&format=json&origin=*`;
    const response = await fetch(wikiUrl);
    if (response.ok) {
      const data = await response.json();
      if (data[1]) {
        return data[1].map((title, i) => ({
          title,
          url: data[3][i],
          snippet: '',
          engine: 'wikipedia',
        }));
      }
    }
  } catch (e) {
    console.warn('Wikipedia API failed:', e);
  }
  
  // Final fallback - return empty with message
  return [{
    title: 'Search unavailable',
    url: '#',
    snippet: 'Could not reach search services. Try adding URLs manually.',
    engine: 'none',
  }];
}

// Fetch and parse a web page
async function fetchPage(url) {
  try {
    const proxyUrl = `https://api.allorigins.win/raw?url=${encodeURIComponent(url)}`;
    const response = await fetch(proxyUrl);
    
    if (!response.ok) throw new Error(`HTTP ${response.status}`);
    
    const html = await response.text();
    
    // Parse with DOMParser
    const parser = new DOMParser();
    const doc = parser.parseFromString(html, 'text/html');
    
    // Remove scripts and styles
    doc.querySelectorAll('script, style, nav, footer, header, aside').forEach(el => el.remove());
    
    // Get title
    const title = doc.querySelector('title')?.textContent || '';
    
    // Get main content - try common selectors
    let content = '';
    const mainSelectors = ['article', 'main', '[role="main"]', '.content', '#content', '.post', '.article'];
    
    for (const selector of mainSelectors) {
      const el = doc.querySelector(selector);
      if (el) {
        content = el.textContent;
        break;
      }
    }
    
    if (!content) {
      content = doc.body?.textContent || '';
    }
    
    // Clean up whitespace
    content = content.replace(/\s+/g, ' ').trim();
    
    return {
      title,
      content: content.substring(0, 5000), // Limit content
      url,
      success: true,
    };
  } catch (error) {
    return {
      title: '',
      content: '',
      url,
      success: false,
      error: error.message,
    };
  }
}

export default function ResearchPanel({ query, onClose }) {
  const [searchQuery, setSearchQuery] = useState(query || '');
  const [results, setResults] = useState([]);
  const [sources, setSources] = useState([]);
  const [steps, setSteps] = useState([]);
  const [isSearching, setIsSearching] = useState(false);
  const [currentSource, setCurrentSource] = useState(null);
  const [manualUrl, setManualUrl] = useState('');
  const [synthesized, setSynthesized] = useState(null);

  const addStep = (step) => {
    setSteps(prev => [...prev, { id: Date.now(), text: step, timestamp: new Date() }]);
  };

  const updateSourceStatus = (url, status) => {
    setSources(prev => prev.map(s => 
      s.url === url ? { ...s, status } : s
    ));
  };

  const handleSearch = async () => {
    if (!searchQuery.trim()) return;
    
    setIsSearching(true);
    setResults([]);
    setSources([]);
    setSteps([]);
    setSynthesized(null);
    
    addStep(`Starting research query: "${searchQuery}"`);
    
    // Decompose query into search vectors
    addStep('Decomposing query into search vectors...');
    const vectors = [
      searchQuery,
      `${searchQuery} history`,
      `${searchQuery} facts information`,
    ];
    
    addStep(`Generated ${vectors.length} search vectors`);
    
    // Search each vector
    const allResults = [];
    for (const vector of vectors) {
      addStep(`Searching: "${vector}"`);
      const results = await searchWeb(vector);
      allResults.push(...results);
    }
    
    // Deduplicate by URL
    const seen = new Set();
    const uniqueResults = allResults.filter(r => {
      if (seen.has(r.url)) return false;
      seen.add(r.url);
      return true;
    }).slice(0, 8);
    
    setResults(uniqueResults);
    addStep(`Found ${uniqueResults.length} unique results`);
    
    // Initialize sources with found status
    setSources(uniqueResults.map(r => ({
      ...r,
      status: 'found',
    })));
    
    // Fetch top 4 pages
    const pagesToFetch = uniqueResults.slice(0, 4);
    addStep(`Fetching content from ${pagesToFetch.length} sources...`);
    
    const fetchedSources = [];
    for (const source of pagesToFetch) {
      updateSourceStatus(source.url, 'reading');
      setCurrentSource(source.url);
      
      addStep(`Reading: ${source.title}`);
      const pageContent = await fetchPage(source.url);
      
      if (pageContent.success) {
        updateSourceStatus(source.url, 'read');
        fetchedSources.push({
          ...source,
          content: pageContent.content,
          pageTitle: pageContent.title,
        });
        addStep(`✓ Read: ${source.title}`);
      } else {
        updateSourceStatus(source.url, 'error');
        addStep(`✗ Failed: ${source.title}`);
      }
    }
    
    setSources(prev => prev.map(s => ({
      ...s,
      content: fetchedSources.find(f => f.url === s.url)?.content || '',
    })));
    
    setCurrentSource(null);
    addStep('Research complete! Sources ready for synthesis.');
    setIsSearching(false);
  };

  const handleManualAdd = async () => {
    if (!manualUrl.trim()) return;
    
    let url = manualUrl.trim();
    if (!url.startsWith('http://') && !url.startsWith('https://')) {
      url = 'https://' + url;
    }
    
    const newSource = {
      title: 'Manual URL',
      url,
      snippet: 'Manually added source',
      engine: 'manual',
      status: 'reading',
    };
    
    setSources(prev => [...prev, newSource]);
    addStep(`Added manual source: ${url}`);
    
    const pageContent = await fetchPage(url);
    
    if (pageContent.success) {
      setSources(prev => prev.map(s => 
        s.url === url ? { 
          ...s, 
          status: 'read',
          content: pageContent.content,
          pageTitle: pageContent.title,
          title: pageContent.title || url,
        } : s
      ));
      addStep(`✓ Read: ${pageContent.title || url}`);
    } else {
      setSources(prev => prev.map(s => 
        s.url === url ? { ...s, status: 'error' } : s
      ));
      addStep(`✗ Failed to read: ${url}`);
    }
    
    setManualUrl('');
  };

  const getStatusIcon = (status) => {
    switch (status) {
      case 'found': return '◈';
      case 'reading': return '👁';
      case 'read': return '✓';
      case 'error': return '✗';
      default: return '○';
    }
  };

  const getStatusColor = (status) => {
    switch (status) {
      case 'found': return 'var(--a)';
      case 'reading': return 'var(--c)';
      case 'read': return 'var(--g)';
      case 'error': return 'var(--r)';
      default: return 'var(--t2)';
    }
  };

  return (
    <div style={styles.container}>
      {/* Header */}
      <div style={styles.header}>
        <span style={styles.headerIcon}>◎</span>
        <span style={styles.headerTitle}>VERONICA Research</span>
        <button onClick={onClose} style={styles.closeButton}>×</button>
      </div>

      <div style={styles.content}>
        {/* Left: Pipeline steps */}
        <div style={styles.leftPanel}>
          <div style={styles.sectionTitle}>Pipeline Steps</div>
          <div style={styles.stepsList}>
            {steps.map((step) => (
              <div key={step.id} style={styles.step}>
                <span style={styles.stepIcon}>▸</span>
                <span style={styles.stepText}>{step.text}</span>
              </div>
            ))}
            {steps.length === 0 && (
              <div style={styles.emptySteps}>
                Enter a query to start research...
              </div>
            )}
          </div>
        </div>

        {/* Right: Sources and synthesis */}
        <div style={styles.rightPanel}>
          {/* Search input */}
          <div style={styles.searchBar}>
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Research query..."
              style={styles.searchInput}
              onKeyDown={(e) => e.key === 'Enter' && handleSearch()}
            />
            <button 
              onClick={handleSearch} 
              disabled={isSearching}
              style={styles.searchButton}
            >
              {isSearching ? 'Searching...' : 'Research'}
            </button>
          </div>

          {/* Manual URL add */}
          <div style={styles.manualAdd}>
            <input
              type="text"
              value={manualUrl}
              onChange={(e) => setManualUrl(e.target.value)}
              placeholder="Add URL manually..."
              style={styles.manualInput}
              onKeyDown={(e) => e.key === 'Enter' && handleManualAdd()}
            />
            <button onClick={handleManualAdd} style={styles.addButton}>+</button>
          </div>

          {/* Sources grid */}
          <div style={styles.sectionTitle}>
            Sources ({sources.length})
            {currentSource && (
              <span style={styles.reading}> Reading: {currentSource.substring(0, 30)}... </span>
            )}
          </div>
          
          <div style={styles.sourcesGrid}>
            {sources.map((source, idx) => (
              <div
                key={idx}
                style={{
                  ...styles.sourceCard,
                  borderColor: getStatusColor(source.status),
                }}
              >
                <div style={styles.sourceHeader}>
                  <span style={{ ...styles.sourceStatus, color: getStatusColor(source.status) }}>
                    {getStatusIcon(source.status)}
                  </span>
                  <a 
                    href={source.url} 
                    target="_blank" 
                    rel="noopener noreferrer"
                    style={styles.sourceTitle}
                  >
                    {source.title.substring(0, 60)}{source.title.length > 60 ? '...' : ''}
                  </a>
                </div>
                {source.snippet && (
                  <div style={styles.sourceSnippet}>
                    {source.snippet.substring(0, 100)}...
                  </div>
                )}
                {source.pageTitle && (
                  <div style={styles.sourceMeta}>
                    Page: {source.pageTitle.substring(0, 40)}
                  </div>
                )}
              </div>
            ))}
            
            {sources.length === 0 && (
              <div style={styles.noSources}>
                No sources yet. Enter a query to begin research.
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

const styles = {
  container: {
    display: 'flex',
    flexDirection: 'column',
    height: '100%',
    background: 'var(--bg)',
    borderRadius: '12px',
    border: '1px solid var(--t3)',
    overflow: 'hidden',
  },
  header: {
    display: 'flex',
    alignItems: 'center',
    gap: '12px',
    padding: '16px',
    background: 'var(--g)',
    color: 'var(--bg)',
  },
  headerIcon: {
    fontSize: '24px',
  },
  headerTitle: {
    flex: 1,
    fontSize: '16px',
    fontWeight: 'bold',
    fontFamily: '"Syne", sans-serif',
  },
  closeButton: {
    background: 'transparent',
    border: 'none',
    color: 'var(--bg)',
    fontSize: '24px',
    cursor: 'pointer',
    padding: '0',
  },
  content: {
    flex: 1,
    display: 'grid',
    gridTemplateColumns: '280px 1fr',
    overflow: 'hidden',
  },
  leftPanel: {
    background: 'var(--b)',
    borderRight: '1px solid var(--t3)',
    padding: '16px',
    display: 'flex',
    flexDirection: 'column',
    overflow: 'hidden',
  },
  rightPanel: {
    padding: '16px',
    display: 'flex',
    flexDirection: 'column',
    gap: '12px',
    overflow: 'auto',
  },
  sectionTitle: {
    fontSize: '12px',
    fontWeight: 'bold',
    color: 'var(--c)',
    marginBottom: '12px',
    fontFamily: '"JetBrains Mono", monospace',
  },
  stepsList: {
    flex: 1,
    overflow: 'auto',
    display: 'flex',
    flexDirection: 'column',
    gap: '4px',
  },
  step: {
    display: 'flex',
    gap: '8px',
    padding: '6px 8px',
    background: 'var(--bg)',
    borderRadius: '4px',
    fontSize: '11px',
  },
  stepIcon: {
    color: 'var(--g)',
  },
  stepText: {
    color: 'var(--t)',
    fontFamily: '"JetBrains Mono", monospace',
  },
  emptySteps: {
    color: 'var(--t2)',
    fontSize: '11px',
    textAlign: 'center',
    padding: '20px',
  },
  searchBar: {
    display: 'flex',
    gap: '8px',
  },
  searchInput: {
    flex: 1,
    padding: '10px 12px',
    background: 'var(--b)',
    border: '1px solid var(--t3)',
    borderRadius: '6px',
    color: 'var(--t)',
    fontSize: '12px',
    fontFamily: '"JetBrains Mono", monospace',
  },
  searchButton: {
    padding: '10px 20px',
    background: 'var(--g)',
    border: 'none',
    borderRadius: '6px',
    color: 'var(--bg)',
    fontSize: '12px',
    fontWeight: 'bold',
    cursor: 'pointer',
    fontFamily: '"JetBrains Mono", monospace',
  },
  manualAdd: {
    display: 'flex',
    gap: '8px',
  },
  manualInput: {
    flex: 1,
    padding: '8px 12px',
    background: 'var(--b)',
    border: '1px solid var(--t3)',
    borderRadius: '6px',
    color: 'var(--t)',
    fontSize: '11px',
    fontFamily: '"JetBrains Mono", monospace',
  },
  addButton: {
    padding: '8px 16px',
    background: 'var(--c)',
    border: 'none',
    borderRadius: '6px',
    color: 'var(--bg)',
    fontSize: '14px',
    cursor: 'pointer',
  },
  sourcesGrid: {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))',
    gap: '12px',
  },
  sourceCard: {
    padding: '12px',
    background: 'var(--b)',
    borderRadius: '8px',
    border: '1px solid',
  },
  sourceHeader: {
    display: 'flex',
    alignItems: 'flex-start',
    gap: '8px',
    marginBottom: '8px',
  },
  sourceStatus: {
    fontSize: '14px',
    flexShrink: 0,
  },
  sourceTitle: {
    fontSize: '12px',
    fontWeight: 'bold',
    color: 'var(--t)',
    textDecoration: 'none',
  },
  sourceSnippet: {
    fontSize: '11px',
    color: 'var(--t2)',
    lineHeight: '1.4',
    marginBottom: '6px',
  },
  sourceMeta: {
    fontSize: '10px',
    color: 'var(--t2)',
    fontStyle: 'italic',
  },
  reading: {
    color: 'var(--c)',
    fontWeight: 'normal',
  },
  noSources: {
    gridColumn: '1 / -1',
    textAlign: 'center',
    padding: '40px',
    color: 'var(--t2)',
    fontSize: '12px',
  },
};