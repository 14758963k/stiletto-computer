import React, { useState } from 'react';

export default function MemoryPanel({ items, onAdd, onDelete }) {
  const [newKey, setNewKey] = useState('');
  const [newValue, setNewValue] = useState('');
  const [searchTerm, setSearchTerm] = useState('');
  const [editingKey, setEditingKey] = useState(null);
  const [editValue, setEditValue] = useState('');

  const handleAdd = () => {
    if (newKey.trim()) {
      onAdd(newKey.trim(), newValue);
      setNewKey('');
      setNewValue('');
    }
  };

  const handleKeyDown = (e) => {
    if (e.key === 'Enter') {
      handleAdd();
    }
  };

  const handleEdit = (key, value) => {
    setEditingKey(key);
    setEditValue(value);
  };

  const handleSaveEdit = () => {
    if (editingKey && editValue !== undefined) {
      onAdd(editingKey, editValue);
      setEditingKey(null);
      setEditValue('');
    }
  };

  const filteredItems = items.filter(item => 
    item.key.toLowerCase().includes(searchTerm.toLowerCase()) ||
    String(item.value).toLowerCase().includes(searchTerm.toLowerCase())
  );

  const getAgentBadge = (agent) => {
    const colors = {
      JARVIS: '#00d4ff',
      FRIDAY: '#7c6eff',
      VERONICA: '#00ff9d',
      system: '#ffb700',
    };
    return {
      background: colors[agent] || colors.system,
      color: '#07070f',
    };
  };

  return (
    <div style={styles.container}>
      {/* Search */}
      <div style={styles.searchBar}>
        <input
          type="text"
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          placeholder="Search memory..."
          style={styles.searchInput}
        />
        <span style={styles.count}>{filteredItems.length} items</span>
      </div>

      {/* Add new */}
      <div style={styles.addForm}>
        <input
          type="text"
          value={newKey}
          onChange={(e) => setNewKey(e.target.value)}
          onKeyDown={handleKeyDown}
          placeholder="Key"
          style={{ ...styles.input, flex: 1 }}
        />
        <input
          type="text"
          value={newValue}
          onChange={(e) => setNewValue(e.target.value)}
          onKeyDown={handleKeyDown}
          placeholder="Value"
          style={{ ...styles.input, flex: 2 }}
        />
        <button onClick={handleAdd} style={styles.addButton}>
          + Add
        </button>
      </div>

      {/* Memory list */}
      <div style={styles.list}>
        {filteredItems.length === 0 ? (
          <div style={styles.empty}>
            <div style={styles.emptyIcon}>◉</div>
            <div>No memory items</div>
            <div style={styles.emptyHint}>
              Agents write to memory automatically
            </div>
          </div>
        ) : (
          filteredItems.map((item) => (
            <div key={item.key} style={styles.item}>
              <div style={styles.itemHeader}>
                <span style={styles.itemKey}>{item.key}</span>
                <span style={{ ...styles.agentBadge, ...getAgentBadge(item.agent) }}>
                  {item.agent}
                </span>
                <button
                  onClick={() => onDelete(item.key)}
                  style={styles.deleteButton}
                  title="Delete"
                >
                  ×
                </button>
              </div>
              
              {editingKey === item.key ? (
                <div style={styles.editForm}>
                  <textarea
                    value={editValue}
                    onChange={(e) => setEditValue(e.target.value)}
                    style={styles.editTextarea}
                    rows={3}
                  />
                  <div style={styles.editActions}>
                    <button onClick={handleSaveEdit} style={styles.saveButton}>
                      Save
                    </button>
                    <button onClick={() => setEditingKey(null)} style={styles.cancelButton}>
                      Cancel
                    </button>
                  </div>
                </div>
              ) : (
                <div style={styles.itemValue}>
                  <pre style={styles.valueText}>
                    {typeof item.value === 'object' 
                      ? JSON.stringify(item.value, null, 2)
                      : String(item.value)
                    }
                  </pre>
                  <button
                    onClick={() => handleEdit(item.key, item.value)}
                    style={styles.editButton}
                  >
                    Edit
                  </button>
                </div>
              )}
              
              <div style={styles.itemMeta}>
                Updated: {new Date(item.updatedAt).toLocaleString()}
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}

const styles = {
  container: {
    display: 'flex',
    flexDirection: 'column',
    height: '100%',
    gap: '12px',
  },
  searchBar: {
    display: 'flex',
    alignItems: 'center',
    gap: '12px',
  },
  searchInput: {
    flex: 1,
    padding: '10px 12px',
    background: 'var(--b)',
    border: '1px solid var(--t3)',
    borderRadius: '4px',
    color: 'var(--t)',
    fontSize: '12px',
    fontFamily: '"JetBrains Mono", monospace',
  },
  count: {
    fontSize: '11px',
    color: 'var(--t2)',
    fontFamily: '"JetBrains Mono", monospace',
  },
  addForm: {
    display: 'flex',
    gap: '8px',
    padding: '12px',
    background: 'var(--b)',
    borderRadius: '8px',
    border: '1px solid var(--t3)',
  },
  input: {
    padding: '8px 12px',
    background: 'var(--bg)',
    border: '1px solid var(--t3)',
    borderRadius: '4px',
    color: 'var(--t)',
    fontSize: '12px',
    fontFamily: '"JetBrains Mono", monospace',
  },
  addButton: {
    padding: '8px 16px',
    background: 'var(--g)',
    border: 'none',
    borderRadius: '4px',
    color: 'var(--bg)',
    fontSize: '12px',
    cursor: 'pointer',
    fontFamily: '"JetBrains Mono", monospace',
  },
  list: {
    flex: 1,
    overflow: 'auto',
    display: 'flex',
    flexDirection: 'column',
    gap: '8px',
  },
  empty: {
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    justifyContent: 'center',
    height: '200px',
    color: 'var(--t2)',
    gap: '8px',
  },
  emptyIcon: {
    fontSize: '32px',
    opacity: 0.3,
  },
  emptyHint: {
    fontSize: '11px',
    opacity: 0.6,
  },
  item: {
    padding: '12px',
    background: 'var(--b)',
    borderRadius: '8px',
    border: '1px solid var(--t3)',
  },
  itemHeader: {
    display: 'flex',
    alignItems: 'center',
    gap: '8px',
    marginBottom: '8px',
  },
  itemKey: {
    fontWeight: 'bold',
    color: 'var(--c)',
    fontSize: '13px',
    fontFamily: '"JetBrains Mono", monospace',
    flex: 1,
  },
  agentBadge: {
    padding: '2px 8px',
    borderRadius: '10px',
    fontSize: '10px',
    fontWeight: 'bold',
  },
  deleteButton: {
    background: 'transparent',
    border: 'none',
    color: 'var(--r)',
    cursor: 'pointer',
    fontSize: '16px',
    padding: '0 4px',
  },
  itemValue: {
    display: 'flex',
    alignItems: 'flex-start',
    gap: '12px',
  },
  valueText: {
    flex: 1,
    margin: 0,
    fontSize: '11px',
    color: 'var(--t)',
    fontFamily: '"JetBrains Mono", monospace',
    whiteSpace: 'pre-wrap',
    wordBreak: 'break-word',
  },
  editButton: {
    padding: '4px 10px',
    background: 'var(--t3)',
    border: 'none',
    borderRadius: '4px',
    color: 'var(--t)',
    fontSize: '10px',
    cursor: 'pointer',
    fontFamily: '"JetBrains Mono", monospace',
  },
  editForm: {
    display: 'flex',
    flexDirection: 'column',
    gap: '8px',
  },
  editTextarea: {
    padding: '8px',
    background: 'var(--bg)',
    border: '1px solid var(--t3)',
    borderRadius: '4px',
    color: 'var(--t)',
    fontSize: '11px',
    fontFamily: '"JetBrains Mono", monospace',
    resize: 'vertical',
  },
  editActions: {
    display: 'flex',
    gap: '8px',
  },
  saveButton: {
    padding: '6px 12px',
    background: 'var(--g)',
    border: 'none',
    borderRadius: '4px',
    color: 'var(--bg)',
    fontSize: '11px',
    cursor: 'pointer',
  },
  cancelButton: {
    padding: '6px 12px',
    background: 'transparent',
    border: '1px solid var(--t3)',
    borderRadius: '4px',
    color: 'var(--t)',
    fontSize: '11px',
    cursor: 'pointer',
  },
  itemMeta: {
    marginTop: '8px',
    fontSize: '10px',
    color: 'var(--t2)',
  },
};