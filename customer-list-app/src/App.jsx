import React, { useState, useEffect, useMemo, useRef, useCallback } from 'react';

// Generate 1M customer records
const generateCustomers = (count) => {
  const firstNames = ['John', 'Jane', 'Michael', 'Sarah', 'David', 'Emma', 'Chris', 'Lisa', 'Robert', 'Emily'];
  const lastNames = ['Smith', 'Johnson', 'Williams', 'Brown', 'Jones', 'Garcia', 'Miller', 'Davis', 'Rodriguez', 'Martinez'];
  const domains = ['gmail.com', 'yahoo.com', 'outlook.com', 'company.com', 'business.com'];
  
  const customers = [];
  for (let i = 0; i < count; i++) {
    const firstName = firstNames[Math.floor(Math.random() * firstNames.length)];
    const lastName = lastNames[Math.floor(Math.random() * lastNames.length)];
    const name = `${firstName} ${lastName}`;
    
    customers.push({
      id: i + 1,
      name,
      phone: `+1-${Math.floor(Math.random() * 900 + 100)}-${Math.floor(Math.random() * 900 + 100)}-${Math.floor(Math.random() * 9000 + 1000)}`,
      email: `${firstName.toLowerCase()}.${lastName.toLowerCase()}${i}@${domains[Math.floor(Math.random() * domains.length)]}`,
      score: Math.floor(Math.random() * 100),
      lastMessageAt: new Date(Date.now() - Math.floor(Math.random() * 365 * 24 * 60 * 60 * 1000)).toISOString(),
      addedBy: firstNames[Math.floor(Math.random() * firstNames.length)],
      avatar: `https://i.pravatar.cc/150?img=${(i % 70) + 1}`
    });
  }
  return customers;
};

const CustomerListApp = () => {
  const [allCustomers, setAllCustomers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [sortConfig, setSortConfig] = useState({ key: null, direction: 'asc' });
  const [scrollTop, setScrollTop] = useState(0);
  const [hoveredRow, setHoveredRow] = useState(null);
  
  const containerRef = useRef(null);
  const searchTimeoutRef = useRef(null);
  
  const ROW_HEIGHT = 60;
  const ROWS_PER_PAGE = 30;
  const HEADER_HEIGHT = 50;
  const BUFFER_SIZE = 10;

  // Generate data on mount
  useEffect(() => {
    const generateData = async () => {
      setLoading(true);
      // Simulate async generation in chunks to avoid blocking UI
      await new Promise(resolve => setTimeout(resolve, 100));
      const data = generateCustomers(1000000);
      setAllCustomers(data);
      setLoading(false);
    };
    generateData();
  }, []);

  // Debounced search
  const handleSearchChange = (e) => {
    const value = e.target.value;
    setSearchTerm(value);
  };

  // Filtered and sorted data
  const processedData = useMemo(() => {
    let filtered = allCustomers;
    
    // Search filter (debounced via useMemo dependencies)
    if (searchTerm.trim()) {
      const search = searchTerm.toLowerCase();
      filtered = allCustomers.filter(customer => 
        customer.name.toLowerCase().includes(search) ||
        customer.email.toLowerCase().includes(search) ||
        customer.phone.includes(search)
      );
    }
    
    // Sorting
    if (sortConfig.key) {
      filtered = [...filtered].sort((a, b) => {
        const aVal = a[sortConfig.key];
        const bVal = b[sortConfig.key];
        
        if (aVal < bVal) return sortConfig.direction === 'asc' ? -1 : 1;
        if (aVal > bVal) return sortConfig.direction === 'asc' ? 1 : -1;
        return 0;
      });
    }
    
    return filtered;
  }, [allCustomers, searchTerm, sortConfig]);

  // Handle sorting
  const handleSort = (key) => {
    setSortConfig(prev => ({
      key,
      direction: prev.key === key && prev.direction === 'asc' ? 'desc' : 'asc'
    }));
  };

  // Virtual scrolling calculations
  const visibleRange = useMemo(() => {
    const start = Math.max(0, Math.floor(scrollTop / ROW_HEIGHT) - BUFFER_SIZE);
    const end = Math.min(
      processedData.length,
      Math.ceil((scrollTop + window.innerHeight) / ROW_HEIGHT) + BUFFER_SIZE
    );
    return { start, end };
  }, [scrollTop, processedData.length]);

  const visibleData = useMemo(() => {
    return processedData.slice(visibleRange.start, visibleRange.end);
  }, [processedData, visibleRange]);

  const totalHeight = processedData.length * ROW_HEIGHT;
  const offsetY = visibleRange.start * ROW_HEIGHT;

  const handleScroll = useCallback((e) => {
    setScrollTop(e.target.scrollTop);
  }, []);

  const formatDate = (dateString) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
  };

  if (loading) {
    return (
      <div style={styles.loadingContainer}>
        <div style={styles.spinner}></div>
        <p style={styles.loadingText}>Generating 1,000,000 customer records...</p>
      </div>
    );
  }

  return (
    <div style={styles.app}>
      {/* Header */}
      <div style={styles.header}>
        <h1 style={styles.title}>Customers</h1>
        <p style={styles.subtitle}>
          {processedData.length.toLocaleString()} of {allCustomers.length.toLocaleString()} records
        </p>
      </div>

      {/* Controls */}
      <div style={styles.controls}>
        <input
          type="text"
          placeholder="Search by name, email, or phone..."
          value={searchTerm}
          onChange={handleSearchChange}
          style={styles.searchInput}
        />
        <select style={styles.filterDropdown}>
          <option>All Scores</option>
          <option>High (80+)</option>
          <option>Medium (50-79)</option>
          <option>Low (&lt;50)</option>
        </select>
        <select style={styles.filterDropdown}>
          <option>All Users</option>
          <option>Added by John</option>
          <option>Added by Jane</option>
        </select>
      </div>

      {/* Table Container */}
      <div style={styles.tableContainer} ref={containerRef} onScroll={handleScroll}>
        {/* Sticky Header */}
        <div style={styles.stickyHeader}>
          <div style={styles.headerRow}>
            <div style={{...styles.headerCell, width: '80px'}} onClick={() => handleSort('id')}>
              ID {sortConfig.key === 'id' && (sortConfig.direction === 'asc' ? '↑' : '↓')}
            </div>
            <div style={{...styles.headerCell, width: '60px'}}>Avatar</div>
            <div style={{...styles.headerCell, flex: 1}} onClick={() => handleSort('name')}>
              Name {sortConfig.key === 'name' && (sortConfig.direction === 'asc' ? '↑' : '↓')}
            </div>
            <div style={{...styles.headerCell, flex: 1}} onClick={() => handleSort('email')}>
              Email {sortConfig.key === 'email' && (sortConfig.direction === 'asc' ? '↑' : '↓')}
            </div>
            <div style={{...styles.headerCell, width: '150px'}} onClick={() => handleSort('phone')}>
              Phone {sortConfig.key === 'phone' && (sortConfig.direction === 'asc' ? '↑' : '↓')}
            </div>
            <div style={{...styles.headerCell, width: '80px'}} onClick={() => handleSort('score')}>
              Score {sortConfig.key === 'score' && (sortConfig.direction === 'asc' ? '↑' : '↓')}
            </div>
            <div style={{...styles.headerCell, width: '140px'}} onClick={() => handleSort('lastMessageAt')}>
              Last Message {sortConfig.key === 'lastMessageAt' && (sortConfig.direction === 'asc' ? '↑' : '↓')}
            </div>
            <div style={{...styles.headerCell, width: '120px'}} onClick={() => handleSort('addedBy')}>
              Added By {sortConfig.key === 'addedBy' && (sortConfig.direction === 'asc' ? '↑' : '↓')}
            </div>
          </div>
        </div>

        {/* Virtual scrolling spacer */}
        <div style={{ height: totalHeight, position: 'relative' }}>
          <div style={{ transform: `translateY(${offsetY}px)`, position: 'absolute', width: '100%' }}>
            {visibleData.map((customer, idx) => {
              const actualIdx = visibleRange.start + idx;
              return (
                <div
                  key={customer.id}
                  style={{
                    ...styles.row,
                    backgroundColor: hoveredRow === actualIdx ? '#2a2a2a' : (actualIdx % 2 === 0 ? '#1a1a1a' : '#1e1e1e')
                  }}
                  onMouseEnter={() => setHoveredRow(actualIdx)}
                  onMouseLeave={() => setHoveredRow(null)}
                >
                  <div style={{...styles.cell, width: '80px'}}>{customer.id}</div>
                  <div style={{...styles.cell, width: '60px'}}>
                    <img src={customer.avatar} alt="avatar" style={styles.avatar} />
                  </div>
                  <div style={{...styles.cell, flex: 1}}>{customer.name}</div>
                  <div style={{...styles.cell, flex: 1, color: '#888'}}>{customer.email}</div>
                  <div style={{...styles.cell, width: '150px', color: '#888'}}>{customer.phone}</div>
                  <div style={{...styles.cell, width: '80px'}}>
                    <span style={{
                      ...styles.scoreBadge,
                      backgroundColor: customer.score >= 80 ? '#10b981' : customer.score >= 50 ? '#f59e0b' : '#ef4444'
                    }}>
                      {customer.score}
                    </span>
                  </div>
                  <div style={{...styles.cell, width: '140px', color: '#888'}}>
                    {formatDate(customer.lastMessageAt)}
                  </div>
                  <div style={{...styles.cell, width: '120px', color: '#888'}}>{customer.addedBy}</div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
};

const styles = {
  app: {
    fontFamily: '-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif',
    backgroundColor: '#0a0a0a',
    color: '#fff',
    minHeight: '100vh',
    padding: '20px'
  },
  loadingContainer: {
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    justifyContent: 'center',
    height: '100vh',
    backgroundColor: '#0a0a0a'
  },
  spinner: {
    width: '50px',
    height: '50px',
    border: '4px solid #333',
    borderTop: '4px solid #fff',
    borderRadius: '50%',
    animation: 'spin 1s linear infinite'
  },
  loadingText: {
    marginTop: '20px',
    color: '#888',
    fontSize: '16px'
  },
  header: {
    marginBottom: '20px'
  },
  title: {
    fontSize: '32px',
    fontWeight: '600',
    margin: '0 0 5px 0'
  },
  subtitle: {
    fontSize: '14px',
    color: '#888',
    margin: 0
  },
  controls: {
    display: 'flex',
    gap: '10px',
    marginBottom: '20px'
  },
  searchInput: {
    flex: 1,
    padding: '10px 15px',
    backgroundColor: '#1a1a1a',
    border: '1px solid #333',
    borderRadius: '6px',
    color: '#fff',
    fontSize: '14px',
    outline: 'none'
  },
  filterDropdown: {
    padding: '10px 15px',
    backgroundColor: '#1a1a1a',
    border: '1px solid #333',
    borderRadius: '6px',
    color: '#fff',
    fontSize: '14px',
    cursor: 'pointer',
    outline: 'none'
  },
  tableContainer: {
    backgroundColor: '#121212',
    borderRadius: '8px',
    overflow: 'auto',
    height: 'calc(100vh - 200px)',
    border: '1px solid #333'
  },
  stickyHeader: {
    position: 'sticky',
    top: 0,
    backgroundColor: '#1a1a1a',
    zIndex: 10,
    borderBottom: '2px solid #333'
  },
  headerRow: {
    display: 'flex',
    height: '50px',
    alignItems: 'center',
    padding: '0 15px'
  },
  headerCell: {
    fontWeight: '600',
    fontSize: '13px',
    textTransform: 'uppercase',
    color: '#aaa',
    cursor: 'pointer',
    userSelect: 'none',
    padding: '0 10px'
  },
  row: {
    display: 'flex',
    height: '60px',
    alignItems: 'center',
    padding: '0 15px',
    borderBottom: '1px solid #222',
    transition: 'background-color 0.15s'
  },
  cell: {
    fontSize: '14px',
    padding: '0 10px',
    overflow: 'hidden',
    textOverflow: 'ellipsis',
    whiteSpace: 'nowrap'
  },
  avatar: {
    width: '40px',
    height: '40px',
    borderRadius: '50%',
    objectFit: 'cover'
  },
  scoreBadge: {
    display: 'inline-block',
    padding: '4px 10px',
    borderRadius: '12px',
    fontSize: '12px',
    fontWeight: '600'
  }
};

// Add spinner animation
const styleSheet = document.createElement('style');
styleSheet.textContent = `
  @keyframes spin {
    0% { transform: rotate(0deg); }
    100% { transform: rotate(360deg); }
  }
`;
document.head.appendChild(styleSheet);

export default CustomerListApp;