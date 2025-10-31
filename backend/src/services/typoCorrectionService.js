class TypoCorrectionService {
  constructor() {
    // Common car brand typos and corrections
    this.brandCorrections = {
      'toyotal': 'Toyota',
      'toyota': 'Toyota',
      'honda': 'Honda',
      'suzuki': 'Suzuki',
      'nissan': 'Nissan',
      'hyundai': 'Hyundai',
      'kia': 'Kia',
      'audi': 'Audi',
      'bmw': 'BMW',
      'mercedes': 'Mercedes',
      'volkswagen': 'Volkswagen',
      'ford': 'Ford',
      'chevrolet': 'Chevrolet',
      'mazda': 'Mazda',
      'mitsubishi': 'Mitsubishi',
      'subaru': 'Subaru',
      'lexus': 'Lexus',
      'infiniti': 'Infiniti',
      'acura': 'Acura',
      'volvo': 'Volvo',
      'saab': 'Saab',
      'jaguar': 'Jaguar',
      'land rover': 'Land Rover',
      'range rover': 'Range Rover',
      'porsche': 'Porsche',
      'ferrari': 'Ferrari',
      'lamborghini': 'Lamborghini',
      'maserati': 'Maserati',
      'bentley': 'Bentley',
      'rolls royce': 'Rolls Royce',
      'aston martin': 'Aston Martin',
      'mclaren': 'McLaren',
      'bugatti': 'Bugatti',
      'pagani': 'Pagani',
      'koenigsegg': 'Koenigsegg'
    };

    // Common model name corrections
    this.modelCorrections = {
      'civic': 'Civic',
      'accord': 'Accord',
      'cr-v': 'CR-V',
      'pilot': 'Pilot',
      'fit': 'Fit',
      'insight': 'Insight',
      'ridgeline': 'Ridgeline',
      'passport': 'Passport',
      'hr-v': 'HR-V',
      'odyssey': 'Odyssey',
      'corolla': 'Corolla',
      'camry': 'Camry',
      'rav4': 'RAV4',
      'highlander': 'Highlander',
      'prius': 'Prius',
      'avalon': 'Avalon',
      'yaris': 'Yaris',
      'c-hr': 'C-HR',
      'venza': 'Venza',
      'sienna': 'Sienna',
      'tacoma': 'Tacoma',
      'tundra': 'Tundra',
      '4runner': '4Runner',
      'sequoia': 'Sequoia',
      'land cruiser': 'Land Cruiser',
      'supra': 'Supra',
      'gr86': 'GR86',
      'gr corolla': 'GR Corolla',
      'swift': 'Swift',
      'vitara': 'Vitara',
      's-cross': 'S-Cross',
      'ignis': 'Ignis',
      'baleno': 'Baleno',
      'ciaz': 'Ciaz',
      'dzire': 'Dzire',
      'ertiga': 'Ertiga',
      'xl6': 'XL6',
      's-presso': 'S-Presso',
      'wagon r': 'Wagon R',
      'alto': 'Alto',
      'celerio': 'Celerio',
      'santana': 'Santana',
      'polo': 'Polo',
      'golf': 'Golf',
      'jetta': 'Jetta',
      'passat': 'Passat',
      'tiguan': 'Tiguan',
      'atlas': 'Atlas',
      'arteon': 'Arteon',
      'id.4': 'ID.4',
      'id.buzz': 'ID.Buzz',
      'a3': 'A3',
      'a4': 'A4',
      'a6': 'A6',
      'a8': 'A8',
      'q3': 'Q3',
      'q5': 'Q5',
      'q7': 'Q7',
      'q8': 'Q8',
      'tt': 'TT',
      'r8': 'R8',
      'e-tron': 'e-tron',
      'rs3': 'RS3',
      'rs4': 'RS4',
      'rs5': 'RS5',
      'rs6': 'RS6',
      'rs7': 'RS7',
      's3': 'S3',
      's4': 'S4',
      's5': 'S5',
      's6': 'S6',
      's7': 'S7',
      's8': 'S8',
      'sq5': 'SQ5',
      'sq7': 'SQ7',
      'sq8': 'SQ8',
      '3 series': '3 Series',
      '5 series': '5 Series',
      '7 series': '7 Series',
      'x1': 'X1',
      'x3': 'X3',
      'x5': 'X5',
      'x7': 'X7',
      'z4': 'Z4',
      'i3': 'i3',
      'i4': 'i4',
      'i8': 'i8',
      'ix': 'iX',
      'm2': 'M2',
      'm3': 'M3',
      'm4': 'M4',
      'm5': 'M5',
      'm6': 'M6',
      'm8': 'M8',
      'x3 m': 'X3 M',
      'x4 m': 'X4 M',
      'x5 m': 'X5 M',
      'x6 m': 'X6 M',
      'c-class': 'C-Class',
      'e-class': 'E-Class',
      's-class': 'S-Class',
      'a-class': 'A-Class',
      'cla': 'CLA',
      'cls': 'CLS',
      'glc': 'GLC',
      'gle': 'GLE',
      'gls': 'GLS',
      'g-class': 'G-Class',
      'sl': 'SL',
      'slt': 'SLT',
      'amg gt': 'AMG GT',
      'eqa': 'EQA',
      'eqb': 'EQB',
      'eqc': 'EQC',
      'eqe': 'EQE',
      'eqs': 'EQS',
      'eqv': 'EQV'
    };

    // Common color corrections
    this.colorCorrections = {
      'white': 'White',
      'black': 'Black',
      'silver': 'Silver',
      'gray': 'Gray',
      'grey': 'Gray',
      'red': 'Red',
      'blue': 'Blue',
      'green': 'Green',
      'brown': 'Brown',
      'beige': 'Beige',
      'yellow': 'Yellow',
      'orange': 'Orange',
      'purple': 'Purple',
      'pink': 'Pink',
      'gold': 'Gold',
      'bronze': 'Bronze',
      'copper': 'Copper',
      'maroon': 'Maroon',
      'navy': 'Navy',
      'teal': 'Teal',
      'turquoise': 'Turquoise',
      'lime': 'Lime',
      'olive': 'Olive',
      'tan': 'Tan',
      'cream': 'Cream',
      'ivory': 'Ivory',
      'pearl': 'Pearl',
      'metallic': 'Metallic',
      'matte': 'Matte',
      'chrome': 'Chrome'
    };
  }

  /**
   * Correct typos in car data
   * @param {Object} carData - Car data object
   * @returns {Object} Corrected car data
   */
  correctTypos(carData) {
    const corrected = { ...carData };
    const corrections = [];

    // Correct brand
    if (corrected.brand) {
      const originalBrand = corrected.brand;
      const correctedBrand = this.correctBrand(originalBrand);
      if (correctedBrand !== originalBrand) {
        corrected.brand = correctedBrand;
        corrections.push(`Brand corrected: "${originalBrand}" → "${correctedBrand}"`);
      }
    }

    // Correct model
    if (corrected.model) {
      const originalModel = corrected.model;
      const correctedModel = this.correctModel(originalModel);
      if (correctedModel !== originalModel) {
        corrected.model = correctedModel;
        corrections.push(`Model corrected: "${originalModel}" → "${correctedModel}"`);
      }
    }

    // Correct color
    if (corrected.color) {
      const originalColor = corrected.color;
      const correctedColor = this.correctColor(originalColor);
      if (correctedColor !== originalColor) {
        corrected.color = correctedColor;
        corrections.push(`Color corrected: "${originalColor}" → "${correctedColor}"`);
      }
    }

    return {
      correctedData: corrected,
      corrections: corrections
    };
  }

  /**
   * Correct brand name
   * @param {string} brand - Brand name
   * @returns {string} Corrected brand name
   */
  correctBrand(brand) {
    if (!brand) return brand;
    
    const normalized = brand.toLowerCase().trim();
    return this.brandCorrections[normalized] || brand;
  }

  /**
   * Correct model name
   * @param {string} model - Model name
   * @returns {string} Corrected model name
   */
  correctModel(model) {
    if (!model) return model;
    
    const normalized = model.toLowerCase().trim();
    return this.modelCorrections[normalized] || model;
  }

  /**
   * Correct color name
   * @param {string} color - Color name
   * @returns {string} Corrected color name
   */
  correctColor(color) {
    if (!color) return color;
    
    const normalized = color.toLowerCase().trim();
    return this.colorCorrections[normalized] || color;
  }

  /**
   * Get all available brand corrections
   * @returns {Object} Brand corrections mapping
   */
  getBrandCorrections() {
    return { ...this.brandCorrections };
  }

  /**
   * Get all available model corrections
   * @returns {Object} Model corrections mapping
   */
  getModelCorrections() {
    return { ...this.modelCorrections };
  }

  /**
   * Get all available color corrections
   * @returns {Object} Color corrections mapping
   */
  getColorCorrections() {
    return { ...this.colorCorrections };
  }
}

module.exports = new TypoCorrectionService();
