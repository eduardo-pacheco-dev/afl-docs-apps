const STORAGE_KEY = 'URL_REGISTRY';

function doGet() {
  return HtmlService.createHtmlOutputFromFile('index')
    .setTitle('Cadastro de URLs');
}

function getStore_() {
  var raw = PropertiesService.getScriptProperties().getProperty(STORAGE_KEY);
  return raw ? JSON.parse(raw) : [];
}

function saveStore_(items) {
  PropertiesService.getScriptProperties().setProperty(STORAGE_KEY, JSON.stringify(items));
}

function generateId_() {
  return Utilities.getUuid();
}

function normalizeUrl_(url) {
  var value = String(url || '').trim();
  if (!value) throw new Error('URL é obrigatória.');
  var withProtocol = /^[a-zA-Z][a-zA-Z0-9+.-]*:/.test(value) ? value : 'https://' + value;
  if (!/^https?:\/\/[^\s/$.?#].[^\s]*$/i.test(withProtocol)) {
    throw new Error('URL inválida.');
  }
  return withProtocol;
}

function validatePayload_(data) {
  var name = String(data && data.name || '').trim();
  if (!name) throw new Error('Nome é obrigatório.');
  return {
    name: name,
    url: normalizeUrl_(data && data.url),
    description: String(data && data.description || '').trim()
  };
}

function listUrls() {
  return getStore_().sort(function(a, b) {
    return String(b.updatedAt || '').localeCompare(String(a.updatedAt || ''));
  });
}

function createUrl(data) {
  var items = getStore_();
  var payload = validatePayload_(data);
  var now = new Date().toISOString();
  var item = {
    id: generateId_(),
    name: payload.name,
    url: payload.url,
    description: payload.description,
    createdAt: now,
    updatedAt: now
  };
  items.push(item);
  saveStore_(items);
  return item;
}

function updateUrl(id, data) {
  if (!id) throw new Error('ID é obrigatório.');
  var items = getStore_();
  var index = items.findIndex(function(item) { return item.id === id; });
  if (index === -1) throw new Error('Registro não encontrado.');
  var payload = validatePayload_(data);
  items[index] = {
    id: items[index].id,
    name: payload.name,
    url: payload.url,
    description: payload.description,
    createdAt: items[index].createdAt,
    updatedAt: new Date().toISOString()
  };
  saveStore_(items);
  return items[index];
}

function deleteUrl(id) {
  if (!id) throw new Error('ID é obrigatório.');
  var items = getStore_();
  var next = items.filter(function(item) { return item.id !== id; });
  if (next.length === items.length) throw new Error('Registro não encontrado.');
  saveStore_(next);
  return { success: true };
}
