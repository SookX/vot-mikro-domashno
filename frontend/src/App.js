import React, { useState, useEffect } from 'react';
import axios from 'axios';
import './App.css';

// Use relative URL - nginx will proxy /api requests to backend
const API_URL = process.env.REACT_APP_API_URL || '';

function App() {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(false);
  const [formData, setFormData] = useState({ name: '', description: '' });
  const [editingId, setEditingId] = useState(null);

  useEffect(() => {
    fetchItems();
  }, []);

  const fetchItems = async () => {
    try {
      setLoading(true);
      const response = await axios.get(`${API_URL}/api/items`);
      setItems(response.data);
    } catch (error) {
      console.error('Error fetching items:', error);
      alert('Грешка при зареждане на данните');
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      if (editingId) {
        await axios.put(`${API_URL}/api/items/${editingId}`, formData);
      } else {
        await axios.post(`${API_URL}/api/items`, formData);
      }
      setFormData({ name: '', description: '' });
      setEditingId(null);
      fetchItems();
    } catch (error) {
      console.error('Error saving item:', error);
      alert('Грешка при запазване');
    }
  };

  const handleEdit = (item) => {
    setFormData({ name: item.name, description: item.description || '' });
    setEditingId(item.id);
  };

  const handleDelete = async (id) => {
    if (window.confirm('Сигурни ли сте, че искате да изтриете този елемент?')) {
      try {
        await axios.delete(`${API_URL}/api/items/${id}`);
        fetchItems();
      } catch (error) {
        console.error('Error deleting item:', error);
        alert('Грешка при изтриване');
      }
    }
  };

  return (
    <div className="App">
      <div className="container">
        <h1>Микросървисна Архитектура</h1>
        <p className="subtitle">Управление на елементи</p>

        <div className="form-container">
          <h2>{editingId ? 'Редактиране' : 'Добавяне на нов елемент'}</h2>
          <form onSubmit={handleSubmit}>
            <input
              type="text"
              placeholder="Име"
              value={formData.name}
              onChange={(e) => setFormData({ ...formData, name: e.target.value })}
              required
            />
            <textarea
              placeholder="Описание"
              value={formData.description}
              onChange={(e) => setFormData({ ...formData, description: e.target.value })}
              rows="3"
            />
            <button type="submit">
              {editingId ? 'Запази промените' : 'Добави'}
            </button>
            {editingId && (
              <button type="button" onClick={() => {
                setFormData({ name: '', description: '' });
                setEditingId(null);
              }}>
                Отмени
              </button>
            )}
          </form>
        </div>

        <div className="items-container">
          <h2>Списък с елементи</h2>
          {loading ? (
            <p>Зареждане...</p>
          ) : items.length === 0 ? (
            <p className="empty">Няма елементи</p>
          ) : (
            <div className="items-list">
              {items.map((item) => (
                <div key={item.id} className="item-card">
                  <h3>{item.name}</h3>
                  {item.description && <p>{item.description}</p>}
                  <div className="item-meta">
                    <span>ID: {item.id}</span>
                    <span>
                      {new Date(item.created_at).toLocaleString('bg-BG')}
                    </span>
                  </div>
                  <div className="item-actions">
                    <button onClick={() => handleEdit(item)}>Редактирай</button>
                    <button onClick={() => handleDelete(item.id)} className="delete">
                      Изтрий
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

export default App;
