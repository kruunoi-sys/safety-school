/**
 * Google Apps Script Backend for Safe School Management System
 * This script connects Google Sheets to the frontend via REST API.
 */

const SPREADSHEET_ID = 'YOUR_SPREADSHEET_ID_HERE';

function doGet(e) {
  const action = e.parameter.action;
  const ss = SpreadsheetApp.openById(SPREADSHEET_ID);
  
  switch(action) {
    case 'getSchools':
      return renderJson(getDataFromSheet(ss, 'schools'));
    case 'getIncidents':
      return renderJson(getDataFromSheet(ss, 'incidents'));
    case 'getNews':
      return renderJson(getDataFromSheet(ss, 'news'));
    case 'getDocuments':
      return renderJson(getDataFromSheet(ss, 'documents'));
    case 'getStats':
      return renderJson(calculateStats(ss));
    default:
      return renderJson({ error: 'Invalid action' });
  }
}

function doPost(e) {
  const ss = SpreadsheetApp.openById(SPREADSHEET_ID);
  const data = JSON.parse(e.postData.contents);
  const action = data.action;
  
  switch(action) {
    case 'reportIncident':
      return renderJson(saveIncident(ss, data));
    case 'login':
      return renderJson(validateUser(ss, data));
    default:
      return renderJson({ error: 'Invalid action' });
  }
}

function getDataFromSheet(ss, sheetName) {
  const sheet = ss.getSheetByName(sheetName);
  const values = sheet.getDataRange().getValues();
  const headers = values[0];
  const data = [];
  
  for (let i = 1; i < values.length; i++) {
    const obj = {};
    for (let j = 0; j < headers.length; j++) {
      obj[headers[j]] = values[i][j];
    }
    data.push(obj);
  }
  return data;
}

function saveIncident(ss, data) {
  const sheet = ss.getSheetByName('incidents');
  const id = sheet.getLastRow();
  sheet.appendRow([
    id,
    data.school_id,
    data.category,
    data.subcategory,
    data.description,
    data.incident_date,
    'pending',
    data.image_url
  ]);
  return { success: true, id: id };
}

function validateUser(ss, data) {
  const users = getDataFromSheet(ss, 'users');
  const user = users.find(u => u.username === data.username && u.password_hash === data.password);
  if (user) {
    return { success: true, user: user };
  }
  return { success: false };
}

function calculateStats(ss) {
  const schools = getDataFromSheet(ss, 'schools');
  const incidents = getDataFromSheet(ss, 'incidents');
  
  // Basic stats logic here
  return {
    totalSchools: schools.length,
    totalIncidents: incidents.length
  };
}

function renderJson(data) {
  return ContentService.createTextOutput(JSON.stringify(data))
    .setMimeType(ContentService.MimeType.JSON);
}
