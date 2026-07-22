
export default function DynamicForm({ schema, data, onChange }) {
  const handleChange = (name, value) => {
    onChange({ ...data, [name]: value });
  };

  return (
    <div className="perfect-grid grid-cols-1 md:grid-cols-2">
      {schema.map((field) => (
        <div key={field.id} className="perfect-panel flex flex-col justify-end">
          <div className="flex justify-between items-center mb-4">
            <label className="text-xs text-matrix-text/50 uppercase tracking-[0.2em]">
              [ {field.label} ]
            </label>
            {!field.is_public && <span className="text-[10px] text-matrix-red border border-matrix-red px-2">PRIVATE</span>}
          </div>

          {field.type === 'text' || field.type === 'url' ? (
            <input
              type={field.type}
              value={data[field.name] || ''}
              onChange={(e) => handleChange(field.name, e.target.value)}
              className="perfect-input"
              placeholder={`Enter ${field.label.toLowerCase()}...`}
            />
          ) : field.type === 'number' ? (
            <input
              type="number"
              value={data[field.name] || ''}
              onChange={(e) => handleChange(field.name, e.target.value)}
              className="perfect-input"
            />
          ) : field.type === 'boolean' ? (
            <button
              type="button"
              onClick={() => handleChange(field.name, !data[field.name])}
              className={`perfect-input text-left ${data[field.name] ? 'bg-matrix-acid text-black border-matrix-acid' : ''}`}
            >
              {data[field.name] ? 'TRUE : ACTIVE' : 'FALSE : INACTIVE'}
            </button>
          ) : null}
        </div>
      ))}
    </div>
  );
}