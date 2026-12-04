const SHEET_NAME = 'APPS';
const SPREADSHEET_ID_KEY = 'URL_SPREADSHEET_ID';
const HEADERS = ['id', 'name', 'url', 'description', 'createdAt', 'updatedAt'];

function doGet() {
  return HtmlService.createHtmlOutputFromFile('index')
    .setTitle('AFL Engenharia - Apps');
}

function getSpreadsheet_() {
  var props = PropertiesService.getScriptProperties();
  var id = props.getProperty(SPREADSHEET_ID_KEY);
  var ss = null;

  if (id) {
    try {
      ss = SpreadsheetApp.openById(id);
    } catch (e) {
      ss = null;
    }
  }

  if (!ss) {
    ss = SpreadsheetApp.create('Cadastro de Apps - Dados');
    props.setProperty(SPREADSHEET_ID_KEY, ss.getId());
  }

  return ss;
}

function getSheet_() {
  var ss = getSpreadsheet_();
  var sheet = ss.getSheetByName(SHEET_NAME);
  if (!sheet) {
    // Backward compatibility with previously created sheet name
    var legacy = ss.getSheetByName('URLs');
    if (legacy) {
      legacy.setName(SHEET_NAME);
      sheet = legacy;
    } else {
      sheet = ss.insertSheet(SHEET_NAME);
    }
  }

  ensureHeaders_(sheet);
  return sheet;
}

function ensureHeaders_(sheet) {
  var range = sheet.getRange(1, 1, 1, HEADERS.length);
  var values = range.getValues()[0];
  var same = HEADERS.every(function(header, index) {
    return String(values[index] || '').trim() === header;
  });

  if (!same && sheet.getLastRow() === 0) {
    range.setValues([HEADERS]);
    sheet.setFrozenRows(1);
    return;
  }

  if (!same) {
    // If the first row is empty or doesn't match, set headers only when sheet is effectively empty.
    var isEmpty = values.every(function(v) { return String(v || '').trim() === ''; });
    if (isEmpty) {
      range.setValues([HEADERS]);
      sheet.setFrozenRows(1);
    }
  } else if (sheet.getFrozenRows() < 1) {
    sheet.setFrozenRows(1);
  }
}

function toIso_(value) {
  if (Object.prototype.toString.call(value) === '[object Date]' && !isNaN(value.getTime())) {
    return value.toISOString();
  }
  var str = String(value || '').trim();
  if (!str) return '';
  var date = new Date(str);
  return isNaN(date.getTime()) ? str : date.toISOString();
}

function rowToItem_(row) {
  return {
    id: String(row[0] || ''),
    name: String(row[1] || ''),
    url: String(row[2] || ''),
    description: String(row[3] || ''),
    createdAt: toIso_(row[4]),
    updatedAt: toIso_(row[5])
  };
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

function findRowById_(sheet, id) {
  var lastRow = sheet.getLastRow();
  if (lastRow < 2) return -1;
  var ids = sheet.getRange(2, 1, lastRow - 1, 1).getValues();
  for (var i = 0; i < ids.length; i++) {
    if (String(ids[i][0]) === String(id)) return i + 2;
  }
  return -1;
}

function listUrls() {
  var sheet = getSheet_();
  var lastRow = sheet.getLastRow();
  if (lastRow < 2) return [];

  var values = sheet.getRange(2, 1, lastRow - 1, HEADERS.length).getValues();
  return values
    .filter(function(row) { return String(row[0] || '').trim() !== ''; })
    .map(rowToItem_)
    .sort(function(a, b) {
      return String(b.updatedAt || '').localeCompare(String(a.updatedAt || ''));
    });
}

function createUrl(data) {
  var sheet = getSheet_();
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

  sheet.appendRow([
    item.id,
    item.name,
    item.url,
    item.description,
    item.createdAt,
    item.updatedAt
  ]);

  return item;
}

function updateUrl(id, data) {
  if (!id) throw new Error('ID é obrigatório.');
  var sheet = getSheet_();
  var rowIndex = findRowById_(sheet, id);
  if (rowIndex === -1) throw new Error('Registro não encontrado.');

  var payload = validatePayload_(data);
  var existing = rowToItem_(sheet.getRange(rowIndex, 1, 1, HEADERS.length).getValues()[0]);
  var item = {
    id: existing.id,
    name: payload.name,
    url: payload.url,
    description: payload.description,
    createdAt: existing.createdAt || new Date().toISOString(),
    updatedAt: new Date().toISOString()
  };

  sheet.getRange(rowIndex, 1, 1, HEADERS.length).setValues([[
    item.id,
    item.name,
    item.url,
    item.description,
    item.createdAt,
    item.updatedAt
  ]]);

  return item;
}

function deleteUrl(id) {
  if (!id) throw new Error('ID é obrigatório.');
  var sheet = getSheet_();
  var rowIndex = findRowById_(sheet, id);
  if (rowIndex === -1) throw new Error('Registro não encontrado.');
  sheet.deleteRow(rowIndex);
  return { success: true };
}
