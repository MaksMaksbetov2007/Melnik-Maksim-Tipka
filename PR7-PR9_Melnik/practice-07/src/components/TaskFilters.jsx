const EMPTY_FILTERS = { q: '', completed: '', priority: '', categoryId: '' };
const STATUSES = [['', 'Все'], ['false', 'В работе'], ['true', 'Завершенные']];

export default function TaskFilters({ filters, categories, onChange }) {
  function update(name, value) {
    onChange({ ...filters, [name]: value });
  }
  return (
    <section aria-label="Фильтры">
      <h2>Фильтры</h2>
      <label htmlFor="filter-q">Поиск</label>
      <input id="filter-q" type="search" value={filters.q} onChange={event => update('q', event.target.value)} />

      <div className="form-row">
        <span id="status-label">Статус</span>
        <div className="task-filters" role="group" aria-labelledby="status-label">
          {STATUSES.map(([value, label]) => (
            <button
              key={value}
              type="button"
              className={filters.completed === value ? 'is-active' : ''}
              aria-pressed={filters.completed === value}
              onClick={() => update('completed', value)}
            >
              {label}
            </button>
          ))}
        </div>
      </div>

      <label htmlFor="filter-priority">Приоритет</label>
      <select id="filter-priority" value={filters.priority} onChange={event => update('priority', event.target.value)}>
        <option value="">Любой</option>
        <option value="low">Низкий</option>
        <option value="medium">Средний</option>
        <option value="high">Высокий</option>
      </select>

      <label htmlFor="filter-category">Категория</label>
      <select id="filter-category" value={filters.categoryId} onChange={event => update('categoryId', event.target.value)}>
        <option value="">Любая</option>
        {categories.map(category => (
          <option key={category.id} value={String(category.id)}>{category.name}</option>
        ))}
      </select>

      <div>
        <button type="button" onClick={() => onChange({ ...EMPTY_FILTERS })}>Сбросить фильтры</button>
      </div>
    </section>
  );
}
