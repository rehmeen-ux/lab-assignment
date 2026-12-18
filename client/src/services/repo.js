export class LocalStorageRepo {
  constructor(key = 'taskboard.tasks', storage = localStorage) {
    this.key = key;
    this.storage = storage;
    if (storage.getItem(key) === null) this.write([]);
  }
  find() {
    const items = JSON.parse(this.storage.getItem(this.key) || '[]');
    if (!Array.isArray(items)) throw new Error('Invalid repository data in ' + this.key);
    return items;
  }
  write(items) { this.storage.setItem(this.key, JSON.stringify(items)); }
  findOneBy(field, value) { return this.find().find(item => item[field] === value); }
  save(item) {
    const items = this.find();
    const id = Math.max(0, ...items.map(entry => entry.id)) + 1;
    const saved = { ...item, id };
    items.push(saved);
    this.write(items);
    return saved;
  }
  update(id, data) {
    const items = this.find();
    const index = items.findIndex(item => item.id === id);
    if (index === -1) return undefined;
    items[index] = { ...items[index], ...data, id };
    this.write(items);
    return items[index];
  }
  delete(id) {
    const items = this.find();
    const next = items.filter(item => item.id !== id);
    this.write(next);
    return next.length !== items.length;
  }
}

export class User {
  constructor(name, email, passwordHash) {
    this.id = null;
    this.name = name;
    this.email = email;
    this.passwordHash = passwordHash;
  }
}
