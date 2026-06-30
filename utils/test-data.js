const path = require('path');
const fs = require('fs');

class TestData {
  constructor() {
    this._data = null;
  }

  load() {
    const dataPath = path.join(__dirname, '..', 'data', 'users.json');
    if (fs.existsSync(dataPath)) {
      this._data = JSON.parse(fs.readFileSync(dataPath, 'utf-8'));
    } else {
      this._data = { users: [], config: {} };
    }
    return this;
  }

  getUser(key = 'default') {
    if (!this._data) this.load();
    return this._data.users.find(u => u.key === key) || this._data.users[0];
  }

  getConfig() {
    if (!this._data) this.load();
    return this._data.config;
  }

  getDocumentTypes() {
    return this.getConfig().documentTypes || ['CC', 'CE'];
  }

  static generateRandomPhone() {
    return '3' + Math.random().toString().slice(2, 11);
  }
}

module.exports = { TestData };
