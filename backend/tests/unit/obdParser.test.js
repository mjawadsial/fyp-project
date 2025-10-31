const obdParser = require('../../src/services/obdParser');
const fs = require('fs');
const path = require('path');

describe('OBD Parser', () => {
  test('should parse sample CSV correctly', async () => {
    const csvPath = path.join(__dirname, '../fixtures/sample_obd.csv');
    const csvData = fs.readFileSync(csvPath, 'utf8');
    
    const result = await obdParser.parseCSV(csvData);
    
    expect(result.headers).toEqual(['Timestamp', 'DTC_Codes', 'Engine_RPM', 'Engine_Temp', 'Fuel_Level']);
    expect(result.dtcColumns).toEqual([1]); // DTC_Codes column
    expect(result.totalRows).toBe(6);
    expect(result.totalDTCs).toBe(7); // P0300, P0171, P0420, P0440, P0505, P0301, P0302
    
    // Check specific row
    const firstRow = result.rows[0];
    expect(firstRow.dtcs).toEqual(['P0300', 'P0171']);
    expect(firstRow.timestamp).toBe('2024-01-01 10:00:00');
  });

  test('should calculate health score correctly', async () => {
    const csvData = `DTC_Codes
P0300,P0171
P0420`;
    
    const result = await obdParser.parseCSV(csvData);
    const analysis = obdParser.analyzeHealth(result);
    
    expect(analysis.uniqueDTCs).toBeGreaterThan(0);
    expect(analysis.healthScore).toBeLessThan(1.0);
    expect(analysis.dtcList.length).toBeGreaterThan(0);
  });

  test('should handle empty CSV gracefully', async () => {
    const result = await obdParser.parseCSV('');
    
    expect(result.rows).toEqual([]);
    expect(result.headers).toEqual([]);
    expect(result.totalRows || 0).toBe(0);
  });

  test('should detect DTC columns by name', () => {
    const headers = ['timestamp', 'DTC_Codes', 'engine_rpm'];
    const dtcColumns = obdParser.detectDTCColumns(headers);
    
    expect(dtcColumns).toEqual([1]);
  });

  test('should parse DTC string with multiple separators', () => {
    const dtcString = 'P0300|P0171;P0420,P0440';
    const codes = obdParser.parseDTCString(dtcString);
    
    expect(codes).toEqual(['P0300', 'P0171', 'P0420', 'P0440']);
  });
});
