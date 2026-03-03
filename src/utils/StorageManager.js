class StorageManager {
  constructor() {
    this.STORAGE_KEY = 'wuicc-front-app-data';
    this.eventTarget = new EventTarget();
    this._cache = null; // 缓存本地存储数据
    this.migrateOldData();
  }

  // 迁移旧数据到统一存储
  migrateOldData() {
    const oldKeys = [
      'userLanguage', 'serverTimezone', 'useLocalTimezone', 'theme',
      'timeline-time-format', 'activityStatus', 'userGameSelections',
      'gameList', 'auth_token'
    ];
    const currentData = this.getAllData();
    let needsUpdate = false;

    oldKeys.forEach(key => {
      const value = localStorage.getItem(key);
      if (value !== null) {
        try {
          currentData[key] = JSON.parse(value);
        } catch {
          currentData[key] = value;
        }
        localStorage.removeItem(key);
        needsUpdate = true;
      }
    });

    if (needsUpdate) {
      this.saveAllData(currentData);
    }
  }

  getAllData() {
    // 如果缓存存在，直接返回缓存数据
    if (this._cache !== null) {
      return this._cache;
    }
    
    const data = localStorage.getItem(this.STORAGE_KEY);
    this._cache = data ? JSON.parse(data) : {};
    return this._cache;
  }

  saveAllData(data) {
    localStorage.setItem(this.STORAGE_KEY, JSON.stringify(data));
    // 更新缓存
    this._cache = data;
  }

  get(key) {
    return this.getAllData()[key];
  }

  set(key, value) {
    const data = this.getAllData();
    data[key] = value;
    
    // 当更新activityStatus时，记录最后写入时间
    if (key === 'activityStatus') {
      data['activityStatusLastUpdated'] = new Date().toLocaleString();
    }
    
    this.saveAllData(data);
    this.eventTarget.dispatchEvent(new CustomEvent('storageChange', {
      detail: { key, value }
    }));
  }

  remove(key) {
    const data = this.getAllData();
    delete data[key];
    this.saveAllData(data);
  }

  onStorageChange(callback) {
    this.eventTarget.addEventListener('storageChange', (e) => callback(e.detail));
  }
}

// 导出单例实例
export default new StorageManager();